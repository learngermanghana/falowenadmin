// Ordinary, unpublished first attempts only. Published grades and timed/exam
// attempts require separate reconciliation rather than silently deleting scores.
export const REASSESSMENT_STATUS = "voided_reassessment";
export const REASSESSMENT_REASONS = Object.freeze({
  curriculum: "Assignment or curriculum issue",
  marking: "AI marking error",
  technical: "Technical error",
  discretion: "Tutor-approved second chance",
});
export const assignmentIdentity = row => String(row?.canonicalAssignmentKey || row?.assignmentKey || row?.assignmentId || row?.assignment_id || "").trim().toUpperCase();
export const studentIdentity = row => String(row?.studentId || row?.uid || row?.userId || row?.ownerUid || "").trim();
export const isVoidedReassessment = row => row?.reassessmentVoided === true || row?.status === REASSESSMENT_STATUS;

// Admit only the immediately following, unpublished attempt after one explicitly
// linked, failing published attempt. Unknown score provenance fails closed.
export function resolveHistoricalFailure({ submission, path, older, scores, markingRows, lock }) {
  const attempt = row => Number(row?.attemptNumber || row?.attempt || 1);
  const courseFailure = row => {
    const score = row?.finalScore ?? row?.score ?? row?.result?.finalScore ?? row?.result?.score;
    return score !== null && score !== undefined && String(score).trim() !== "" &&
      Number.isFinite(Number(score)) && Number(score) >= 0 && Number(score) < 60 &&
      row?.passed !== true && !/^(approved|pass|passed|complete|completed)$/i.test(String(row?.status || ""));
  };
  if (submission.markingStatus !== "needs_review" || attempt(submission) !== 2 || older.length !== 1 ||
      !scores.length || !markingRows.length) return null;
  const prior = older[0];
  if (prior.path === path || attempt(prior.data) !== 1 || studentIdentity(prior.data) !== studentIdentity(submission) ||
      assignmentIdentity(prior.data) !== assignmentIdentity(submission)) return null;
  if (lock?.submissionPath !== prior.path && lock?.submissionId !== prior.path.split("/").at(-1)) return null;
  if (!scores.every(score => score.submissionPath === prior.path && courseFailure(score)) ||
      !markingRows.every(row => row.sentToStudent !== true && row.publicationStatus !== "published" && courseFailure(row))) return null;
  return prior.path;
}

export function validateReassessment({ submission, reason, note, hasScore, hasOtherAttempt, historicalFailurePath, jobs = [], lock, path }) {
  if (!Object.hasOwn(REASSESSMENT_REASONS, reason) || !String(note || "").trim() || String(note).length > 1000) throw new Error("Choose a reason and enter a short message for the student.");
  if (!submission || !studentIdentity(submission) || !assignmentIdentity(submission)) throw new Error("Student or assignment identity is missing.");
  if (isVoidedReassessment(submission)) throw new Error("Reassessment is already available for this submission.");
  if (hasScore || submission.feedbackSentToStudent || submission.resultUrl || submission.markingStatus === "marked") throw new Error("This assignment already has a published result. A published-grade correction is required.");
  if (!historicalFailurePath && (hasOtherAttempt || Number(submission.attempt || submission.attemptNumber || 1) > 1 || submission.isResubmission)) throw new Error("This is not an unpublished first attempt. Review previous attempts before reopening.");
  if (submission.examTask || submission.mockAttemptId || submission.courseSpeakingAttemptId || submission.timedAssignmentAttemptId || submission.timerRecord || /mock|exam|timed|self.practice/i.test(String(submission.source || submission.type || "")) || submission.assignment === false || submission.progressionEligible === false) throw new Error("Only ordinary course assignments can be reopened here.");
  if (submission.markingStatus === "marking" || jobs.some(job => ["marking","processing","running"].includes(job.status))) throw new Error("Marking is still active. Reopen the review after it finishes.");
  if (!lock || lock.timerRecord || studentIdentity(lock) !== studentIdentity(submission) || (assignmentIdentity(lock) && assignmentIdentity(lock) !== assignmentIdentity(submission)) || (lock.submissionPath !== (historicalFailurePath || path) && lock.submissionId !== (historicalFailurePath || path).split("/").at(-1))) throw new Error("Could not verify the matching ordinary assignment lock. Nothing was changed.");
  return true;
}
export function voidedSubmissionPatch({ reason, note, tutorUid, timestamp }) {
  return {
    status: REASSESSMENT_STATUS, markingStatus: REASSESSMENT_STATUS, reviewStatus: "reassessment_available",
    reassessmentVoided: true, reassessmentReason: reason, reassessmentMessage: note.trim(), reassessmentGrantedAt: timestamp, reassessmentGrantedBy: tutorUid,
    attempt: 0, attemptNumber: 0, isResubmission: false, previousScore: null, finalScore: null, score: null,
    progressionEligible: false, feedbackSentToStudent: false, aiFeedback: "", hiddenFromMarkingQueue: true,
    updatedAt: timestamp, markingUpdatedAt: timestamp,
  };
}
