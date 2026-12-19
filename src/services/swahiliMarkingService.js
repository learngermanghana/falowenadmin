import { SWAHILI_DAY_EIGHT_KEY, validateSwahiliDayEightReference } from "../../functions/swahiliDayEightContract.mjs";
import { scoreB2PilotRubric } from "../utils/swahiliB2Rubric";
import { collection, collectionGroup, doc, getDoc, getDocs, limit, or, onSnapshot, orderBy, query, runTransaction, serverTimestamp, startAfter, where } from "firebase/firestore";
import { db } from "../firebase.js";
import { submissionDocId, submissionLessonId, canonicalSwahiliSubmission, getSwahiliReviewStatus, swahiliReviewDocId, swahiliLessonKey, isB2LessonKey } from "../utils/swahiliReviewQueue.js";

const PAGE_SIZE = 25;
const reviewRef = (studentId, day) => doc(db, "swahiliTeacherReviews", swahiliReviewDocId(studentId, day));

export async function loadSwahiliDayEightReference() {
  const snapshot = await getDoc(doc(db, "answerKeyRegistry", SWAHILI_DAY_EIGHT_KEY));
  return validateSwahiliDayEightReference(snapshot.data());
}

export async function loadSwahiliRoster(cursor) {
  const constraints = [or(where("program", "==", "swahili"), where("secondaryProgram", "==", "swahili"))];
  if (cursor) constraints.push(startAfter(cursor));
  const snapshot = await getDocs(query(collection(db, "students"), ...constraints, limit(PAGE_SIZE)));
  return {
    students: Array.from(new Map(snapshot.docs.map(entry => entry.data())
      .filter(student => typeof student.uid === "string" && student.uid && !student.uid.includes("/"))
      .map(student => [student.uid, student])).values()),
    nextCursor: snapshot.size === PAGE_SIZE ? snapshot.docs.at(-1) : null,
  };
}

export async function loadSwahiliStudentSubmission(uid, day) {
  return canonicalSwahiliSubmission(await getDoc(doc(db, "users", uid, "swahiliLessons", submissionDocId(day))), day);
}

async function loadRosterSubmissions(day, cursor) {
  const roster = await loadSwahiliRoster(cursor);
  const documents = await Promise.all(roster.students.map(async student => {
    if (day) return loadSwahiliStudentSubmission(student.uid, day);
    const snapshot = await getDocs(collection(db, "users", student.uid, "swahiliLessons"));
    return snapshot.docs.map(entry => canonicalSwahiliSubmission(entry, swahiliLessonKey(entry.id)));
  }));
  return {
    rows: documents.flat().filter(Boolean).sort((a, b) => (b.submittedAt?.toMillis?.() || 0) - (a.submittedAt?.toMillis?.() || 0)),
    nextCursor: roster.nextCursor ? { rosterCursor: roster.nextCursor } : null,
  };
}

export function loadAllSwahiliMarkingPage(cursor) {
  return loadSwahiliMarkingPage(null, cursor);
}

export async function loadSwahiliMarkingPage(day, cursor) {
  if (cursor?.rosterCursor) return loadRosterSubmissions(day, cursor.rosterCursor);
  const constraints = [
    where("program", "==", "swahili"),
    day ? where("lessonId", "==", submissionLessonId(day)) : where("lessonId", "in",
      [...Array.from({ length: 20 }, (_, i) => i + 1), 26, 27, 28, "b2-day-1"].map(submissionLessonId)),
    where("status", "==", "submitted"),
    orderBy("submittedAt", "desc"),
  ];
  if (cursor) constraints.push(startAfter(cursor));
  let snapshot;
  try {
    snapshot = await getDocs(query(collectionGroup(db, "swahiliLessons"), ...constraints, limit(PAGE_SIZE)));
  } catch (error) {
    if (!cursor && error.code === "failed-precondition") return loadRosterSubmissions(day);
    throw error;
  }
  return {
    rows: snapshot.docs.map((entry) => canonicalSwahiliSubmission(entry, day || swahiliLessonKey(entry.id))).filter(Boolean),
    nextCursor: snapshot.size === PAGE_SIZE ? snapshot.docs.at(-1) : null,
  };
}

export async function loadSwahiliReview(submission, day) {
  const snapshot = await getDoc(reviewRef(submission.studentId, day));
  return snapshot.exists() ? snapshot.data() : null;
}

// Check only the displayed page, once per explicit page load / Load more /
// Refresh. Review status is stored separately from the learner's workbook.
// Preserve rows when a read fails: the editor itself disallows saving until
// the existing review can be loaded, avoiding accidental overwrites.
export async function loadSwahiliReviewStatuses(rows = []) {
  const entries = await Promise.all(rows.map(async (submission) => {
    const day = swahiliLessonKey(submission.lessonId);
    try {
      const review = await loadSwahiliReview(submission, day);
      return [submission.path, getSwahiliReviewStatus(submission, review)];
    } catch {
      return [submission.path, "unavailable"];
    }
  }));
  return Object.fromEntries(entries);
}

export function watchSwahiliReview(submission, day, onReview, onError) {
  return onSnapshot(reviewRef(submission.studentId, day), snapshot => {
    if (!snapshot.metadata.hasPendingWrites) onReview(snapshot.data() || null);
  }, onError);
}

// A queued review can be retriggered after the result worker has been restored.
// Only untouched, fully queued reviews are eligible; never resend a delivered score.
export async function retryQueuedSwahiliDelivery({ submission, day }) {
  const target = reviewRef(submission.studentId, day);
  await runTransaction(db, async (transaction) => {
    const [reviewSnapshot, submissionSnapshot] = await Promise.all([
      transaction.get(target),
      transaction.get(doc(db, submission.path)),
    ]);
    const current = reviewSnapshot.data() || {};
    const latest = canonicalSwahiliSubmission(submissionSnapshot, day);
    const version = latest?.submittedAt
      ? `${latest.submittedAt.seconds}:${latest.submittedAt.nanoseconds}`
      : "";
    if (!latest || current.studentId !== latest.studentId
      || current.lessonId !== latest.lessonId
      || !version || current.submissionVersion !== version) {
      throw new Error("The learner submitted newer work. Refresh before retrying delivery.");
    }
    if (current.sheetDelivery !== "queued" || current.emailDelivery !== "queued") {
      throw new Error("Delivery has already started or completed. Refresh to view its status.");
    }
    if (!["reviewed", "needs_revision"].includes(current.status)
      || !Number.isInteger(current.score) || current.score < 0 || current.score > 100) {
      throw new Error("This review is not ready for result delivery.");
    }
    // One unchanged grade, new event timestamp: existing server-side publisher.
    transaction.update(target, {
      reviewedAt: serverTimestamp(),
      deliveryRetryRequestedAt: serverTimestamp(),
    });
  });
}

export async function saveSwahiliReview({ submission, day, status, feedback, score, rubric }) {
  if (isB2LessonKey(day)) throw new Error("B2 pilot marking is unavailable until a replacement task and protected tutor reference are approved.");
  if (isB2LessonKey(day) && (scoreB2PilotRubric(rubric) === null || scoreB2PilotRubric(rubric) !== score)) throw new Error("Complete all B2 rubric scores before saving.");
  if (!["reviewed", "needs_revision"].includes(status)) throw new Error("Choose a valid review decision.");
  if (!Number.isInteger(score) || score < 0 || score > 100) throw new Error("Enter a whole-number score from 0 to 100.");
  await runTransaction(db, async (transaction) => {
    const latest = canonicalSwahiliSubmission(await transaction.get(doc(db, submission.path)), day);
    if (!latest || !latest.submittedAt?.isEqual?.(submission.submittedAt)) {
      throw new Error("The learner updated this workbook. Refresh the queue and review the latest submission.");
    }
    transaction.set(reviewRef(latest.studentId, day), {
      studentId: latest.studentId,
      lessonId: latest.lessonId,
      program: "swahili",
      status,
      markingMethod: "tutor",
      score,
      ...(isB2LessonKey(day) ? { rubric } : {}),
      submissionVersion: `${latest.submittedAt.seconds}:${latest.submittedAt.nanoseconds}`,
      feedback: feedback.trim().slice(0, 3000),
      reviewedAt: serverTimestamp(),
      sheetDelivery: "queued",
      emailDelivery: "queued",
      emailBccRequested: false,
    }, { merge: true });
  });
}

export const canRetrySwahiliMarking = submission => !isB2LessonKey(swahiliLessonKey(submission?.lessonId)) && submission?.autoMarkingContract === "swahili-workbook-v1" &&
  submission.markingStatus === "needs_review" &&
  ["missing_reference_or_work", "uncertain_marking", "examiner_disagreement", "marking_service_error"].includes(submission.markingReason) &&
  Boolean(submission.submittedAt) && !submission.regradeForVersion?.isEqual?.(submission.submittedAt);

export async function retrySwahiliMarking(submission) {
  const day = swahiliLessonKey(submission.lessonId);
  const target = doc(db, submission.path);
  await runTransaction(db, async transaction => {
    const [snapshot, review] = await Promise.all([
      transaction.get(target), transaction.get(reviewRef(submission.studentId, day)),
    ]);
    const latest = canonicalSwahiliSubmission(snapshot, day);
    if (!latest || !latest.submittedAt?.isEqual?.(submission.submittedAt) ||
        review.exists() || !canRetrySwahiliMarking(latest)) {
      throw new Error("This workbook is no longer eligible for automatic reassessment. Refresh the queue.");
    }
    transaction.update(target, {
      regradeForVersion: latest.submittedAt, regradeRequestedAt: serverTimestamp(), markingStatus: "pending",
      markingAttempts: 0, markingReason: "", markingLeaseUntil: 0,
    });
  });
}
