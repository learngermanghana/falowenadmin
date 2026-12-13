import { collection, doc, getDoc, getDocs, query, where, runTransaction, updateDoc } from "firebase/firestore";
import { auth, db } from "../firebase.js";
import { saveAnnouncementRow } from "./communicationService.js";
import { fetchIntegrationHealth } from "./integrationEventService.js";
import { assignmentIdentity, studentIdentity, isVoidedReassessment, validateReassessment, voidedSubmissionPatch, REASSESSMENT_STATUS, buildReassessmentAnnouncement } from "../utils/penaltyFreeReassessment.js";

const find = (name, field, value) => getDocs(query(collection(db, name), where(field, "==", value)));
const uniqueDocs = snapshots => [...new Map(snapshots.flatMap(snapshot => snapshot.docs).map(row => [row.ref.path, row])).values()];
const safeId = value => value.replace(/[/#?[\]]+/g, "_");

export async function grantPenaltyFreeReassessment({ submissionPath, reason, note }) {
  const tutorUid = auth.currentUser?.uid;
  if (!tutorUid || !/^submissions\/[^/]+$/.test(submissionPath || "")) throw new Error("A signed-in tutor and a verified course submission are required.");
  // The existing announcement integration is administrator-only. Check access
  // and configuration before changing the assignment, without widening permissions.
  const health = await fetchIntegrationHealth();
  if (!health?.integrations?.communication?.configured) throw new Error("Announcement email delivery is not configured. The assignment was not reopened.");
  const submissionRef = doc(db, submissionPath);
  const original = await getDoc(submissionRef);
  if (!original.exists()) throw new Error("Submission not found.");
  const initial = original.data();
  const uid = studentIdentity(initial);
  const key = assignmentIdentity(initial);
  const code = String(initial.studentCode || initial.studentcode || "").trim();
  if (!uid || !key || !code) throw new Error("Registered student identity is missing.");
  const [profileByUid, profiles, locks, submissions, markings, jobs, scoresByCode, scoresByLegacyCode, scoresByUid] = await Promise.all([
    getDoc(doc(db, "students", uid)),
    find("students", "uid", uid),
    find("submissionLocks", "studentId", uid),
    find("submissions", "studentId", uid),
    find("markingResults", "submissionPath", submissionPath),
    find("markingJobs", "submissionPath", submissionPath),
    find("scores", "studentCode", code),
    find("scores", "studentcode", code),
    find("scores", "studentId", uid),
  ]);
  const profile = profileByUid.exists() ? profileByUid : profiles.docs.find(row => String(row.data().studentCode || row.data().studentcode || "") === code);
  if (!profile || String(profile.data().studentCode || profile.data().studentcode || "") !== code) throw new Error("Could not verify the registered student.");
  const exactLocks = locks.docs.filter(row => row.data().submissionPath === submissionPath || row.data().submissionId === original.id);
  if (exactLocks.length !== 1) throw new Error("Could not identify exactly one matching submission lock.");
  const relevantScores = uniqueDocs([scoresByCode,scoresByLegacyCode,scoresByUid]).filter(row => assignmentIdentity(row.data()) === key || row.data().submissionPath === submissionPath);
  if (relevantScores.length) throw new Error("A published grade exists. Reconcile the grade and external results before reopening.");
  const canonicalScoreRef = doc(db,"scores",safeId(code+"__"+key));
  const sameAssignment = submissions.docs.filter(row => row.id !== original.id && assignmentIdentity(row.data()) === key);
  const markingRefs = markings.docs.map(row => row.ref);
  const jobRefs = jobs.docs.map(row => row.ref);
  const reviewRef = doc(collection(db,"markingResults",original.id,"tutorReviews"));
  const timestamp = new Date().toISOString();
  const eventId = "reassessment_" + reviewRef.id;
  let announcement;
  await runTransaction(db, async tx => {
    const [work, lock, score, registered, ...related] = await Promise.all([
      tx.get(submissionRef), tx.get(exactLocks[0].ref), tx.get(canonicalScoreRef), tx.get(profile.ref),
      ...markingRefs.map(ref => tx.get(ref)), ...jobRefs.map(ref => tx.get(ref)), ...sameAssignment.map(row => tx.get(row.ref))
    ]);
    if (!work.exists() || !registered.exists() || studentIdentity(work.data()) !== uid || assignmentIdentity(work.data()) !== key || String(registered.data().studentCode || registered.data().studentcode || "") !== code) throw new Error("Student or assignment changed. Reopen the review.");
    const markingRows = related.slice(0,markingRefs.length);
    const jobRows = related.slice(markingRefs.length,markingRefs.length+jobRefs.length);
    const otherRows = related.slice(markingRefs.length+jobRefs.length);
    validateReassessment({submission:work.data(), reason, note, path:submissionPath, lock:lock.data(),
      hasScore:score.exists() || markingRows.some(row => row.data()?.sentToStudent || row.data()?.publicationStatus === "published"),
      hasOtherAttempt:otherRows.some(row => row.exists() && !isVoidedReassessment(row.data())),
      jobs:jobRows.map(row => row.data() || {})});
    // Resolve the email from the registered profile inside the same transaction.
    announcement = buildReassessmentAnnouncement({student: {...registered.data(), uid}, assignmentKey:key, note, eventId});
    const before = work.data();
    tx.set(reviewRef, {action:"penalty_free_reassessment", reason, note:note.trim(), tutorUid, createdAt:timestamp, submissionPath,
      previousScore:before.finalScore ?? before.score ?? null, previousStatus:before.status || "", previousMarkingStatus:before.markingStatus || "", previousAttempt:before.attempt || before.attemptNumber || 1,
      previousFeedback:before.aiFeedback || "", previousSubmissionText:before.submissionText || before.answer || before.text || "", emailEventId:eventId, emailDeliveryStatus:"pending", emailAnnouncement:announcement});
    tx.update(submissionRef, {...voidedSubmissionPatch({reason,note,tutorUid,timestamp}), reassessmentEmailReviewPath:reviewRef.path});
    for (const row of markingRows) if (row.exists()) tx.set(row.ref, {status:REASSESSMENT_STATUS,publicationStatus:REASSESSMENT_STATUS,reassessmentVoided:true,reassessmentReason:reason,reassessmentMessage:note.trim(),reviewClosedAt:timestamp,reviewClosedBy:tutorUid,updatedAt:timestamp,sentToStudent:false},{merge:true});
    for (const row of jobRows) if (row.exists()) tx.set(row.ref,{status:REASSESSMENT_STATUS,token:null,leaseUntil:0,updatedAt:timestamp},{merge:true});
    tx.delete(exactLocks[0].ref);
  });
  return deliverReassessmentEmail(reviewRef, announcement);
}

async function deliverReassessmentEmail(reviewRef, announcement) {
  // The assignment is already reopened. An email failure must never undo it
  // or present the tutor with an invitation to void the same attempt twice.
  let emailAccepted = false;
  let emailMessage = "";
  try {
    const receipt = await saveAnnouncementRow(announcement);
    emailAccepted = receipt?.sheet?.success === true;
    emailMessage = receipt?.sheet?.message || "Announcement delivery could not be confirmed.";
  } catch (error) {
    emailMessage = error.message || "Announcement email delivery could not be confirmed.";
  }
  try {
    await updateDoc(reviewRef, {emailDeliveryStatus:emailAccepted ? "accepted" : "unconfirmed", emailDeliveryMessage:emailMessage, emailUpdatedAt:new Date().toISOString()});
  } catch (error) {
    console.warn("Could not update reassessment delivery audit.", error);
  }
  return {reassessmentGranted:true, emailAccepted, emailMessage, emailEventId:announcement.integrationEventId};
}
