import { collection, doc, getDoc, getDocs, query, where, runTransaction } from "firebase/firestore";
import { auth, db } from "../firebase.js";
import { assignmentIdentity, studentIdentity, isVoidedReassessment, validateReassessment, voidedSubmissionPatch, resolveHistoricalFailure, REASSESSMENT_STATUS } from "../utils/penaltyFreeReassessment.js";

const find = (name, field, value) => getDocs(query(collection(db, name), where(field, "==", value)));
const uniqueDocs = snapshots => [...new Map(snapshots.flatMap(snapshot => snapshot.docs).map(row => [row.ref.path, row])).values()];
const safeId = value => value.replace(/[/#?[\]]+/g, "_");

export async function grantPenaltyFreeReassessment({ submissionPath, reason, note }) {
  const tutorUid = auth.currentUser?.uid;
  if (!tutorUid || !/^submissions\/[^/]+$/.test(submissionPath || "")) throw new Error("A signed-in tutor and a verified course submission are required.");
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
  const relevantScores = uniqueDocs([scoresByCode,scoresByLegacyCode,scoresByUid]).filter(row => assignmentIdentity(row.data()) === key || row.data().submissionPath === submissionPath);
  const canonicalScoreRef = doc(db,"scores",safeId(code+"__"+key));
  const sameAssignment = submissions.docs.filter(row => row.id !== original.id && assignmentIdentity(row.data()) === key);
  const historicalLocks = locks.docs.filter(lock => sameAssignment.some(work =>
    lock.data().submissionPath === work.ref.path || lock.data().submissionId === work.id));
  const candidateLocks = exactLocks.length ? exactLocks : historicalLocks;
  if (candidateLocks.length !== 1) throw new Error("Could not identify exactly one matching submission lock.");
  const scoreRefs = [canonicalScoreRef, ...relevantScores.map(row => row.ref).filter(ref => ref.path !== canonicalScoreRef.path)];
  const markingRefs = markings.docs.map(row => row.ref);
  const jobRefs = jobs.docs.map(row => row.ref);
  const reviewRef = doc(collection(db,"markingResults",original.id,"tutorReviews"));
  const timestamp = new Date().toISOString();
  await runTransaction(db, async tx => {
    const [work, lock, registered, ...related] = await Promise.all([
      tx.get(submissionRef), tx.get(candidateLocks[0].ref), tx.get(profile.ref),
      ...markingRefs.map(ref => tx.get(ref)), ...jobRefs.map(ref => tx.get(ref)), ...sameAssignment.map(row => tx.get(row.ref)), ...scoreRefs.map(ref => tx.get(ref))
    ]);
    if (!work.exists() || !registered.exists() || studentIdentity(work.data()) !== uid || assignmentIdentity(work.data()) !== key || String(registered.data().studentCode || registered.data().studentcode || "") !== code) throw new Error("Student or assignment changed. Reopen the review.");
    const markingRows = related.slice(0,markingRefs.length);
    const jobRows = related.slice(markingRefs.length,markingRefs.length+jobRefs.length);
    const offset = markingRefs.length + jobRefs.length;
    const otherRows = related.slice(offset, offset + sameAssignment.length);
    const scores = related.slice(offset + sameAssignment.length).filter(row => row.exists()).map(row => row.data());
    const older = otherRows.filter(row => row.exists() && !isVoidedReassessment(row.data()))
      .map(row => ({path:row.ref.path,data:row.data()}));
    const historicalFailurePath = exactLocks.length ? null : resolveHistoricalFailure({
      submission: work.data(), path: submissionPath, older, scores, markingRows: markingRows.filter(row => row.exists()).map(row => row.data()), lock: lock.data(),
    });
    validateReassessment({submission:work.data(), reason, note, path:submissionPath, lock:lock.data(),
      historicalFailurePath, hasScore:(scores.length > 0 && !historicalFailurePath) || markingRows.some(row => row.data()?.sentToStudent || row.data()?.publicationStatus === "published"),
      hasOtherAttempt:otherRows.some(row => row.exists() && !isVoidedReassessment(row.data())),
      jobs:jobRows.map(row => row.data() || {})});
    const before = work.data();
    tx.set(reviewRef, {action:"penalty_free_reassessment", reason, note:note.trim(), tutorUid, createdAt:timestamp, submissionPath,
      previousScore:before.finalScore ?? before.score ?? null, previousStatus:before.status || "", previousMarkingStatus:before.markingStatus || "", previousAttempt:before.attempt || before.attemptNumber || 1,
      historicalFailurePath:historicalFailurePath || null, previousFeedback:before.aiFeedback || "", previousSubmissionText:before.submissionText || before.answer || before.text || ""});
    tx.update(submissionRef, {...voidedSubmissionPatch({reason,note,tutorUid,timestamp}), reassessmentOriginalAttempt:before.attemptNumber || before.attempt || 1});
    for (const row of markingRows) if (row.exists()) tx.set(row.ref, {status:REASSESSMENT_STATUS,publicationStatus:REASSESSMENT_STATUS,reassessmentVoided:true,reassessmentReason:reason,reassessmentMessage:note.trim(),reviewClosedAt:timestamp,reviewClosedBy:tutorUid,updatedAt:timestamp,sentToStudent:false},{merge:true});
    for (const row of jobRows) if (row.exists()) tx.set(row.ref,{status:REASSESSMENT_STATUS,token:null,leaseUntil:0,updatedAt:timestamp},{merge:true});
    if (!historicalFailurePath) tx.delete(candidateLocks[0].ref);
    const notification = {type:"Assignments",category:"feedback",title:"Reassessment available",body:note.trim()+(historicalFailurePath ? " The latest attempt will not use a retry. Your earlier result has not changed." : " Your previous attempt will not count against your academic record.")+" Open the course workbook and submit again.",studentCode:code.toLowerCase(),studentCodeOriginal:code,assignmentId:key,route:"/campus/course",timestamp:Date.now(),createdAt:timestamp,data:{type:"assignment_reassessment",assignmentId:key,route:"/campus/course"}};
    tx.set(doc(db,"studentNotifications",reviewRef.id),notification);
    tx.set(doc(db,profile.ref.path,"notifications",reviewRef.id),notification);
  });
}
