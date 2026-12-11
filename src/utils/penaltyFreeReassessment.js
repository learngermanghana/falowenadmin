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
export function validateReassessment({ submission, reason, note, hasScore, hasOtherAttempt, jobs = [], lock, path }) {
  if (!Object.hasOwn(REASSESSMENT_REASONS, reason) || !String(note || "").trim() || String(note).length > 1000) throw new Error("Choose a reason and enter a short message for the student.");
  if (!submission || !studentIdentity(submission) || !assignmentIdentity(submission)) throw new Error("Student or assignment identity is missing.");
  if (isVoidedReassessment(submission)) throw new Error("Reassessment is already available for this submission.");
  if (hasScore || submission.feedbackSentToStudent || submission.resultUrl || submission.markingStatus === "marked") throw new Error("This assignment already has a published result. A published-grade correction is required.");
  if (hasOtherAttempt || Number(submission.attempt || submission.attemptNumber || 1) > 1 || submission.isResubmission) throw new Error("This is not an unpublished first attempt. Review previous attempts before reopening.");
  if (submission.examTask || submission.mockAttemptId || submission.courseSpeakingAttemptId || submission.timedAssignmentAttemptId || submission.timerRecord || /mock|exam|timed|self.practice/i.test(String(submission.source || submission.type || "")) || submission.assignment === false || submission.progressionEligible === false) throw new Error("Only ordinary course assignments can be reopened here.");
  if (submission.markingStatus === "marking" || jobs.some(job => ["marking","processing","running"].includes(job.status))) throw new Error("Marking is still active. Reopen the review after it finishes.");
  if (!lock || lock.timerRecord || studentIdentity(lock) !== studentIdentity(submission) || (assignmentIdentity(lock) && assignmentIdentity(lock) !== assignmentIdentity(submission)) || (lock.submissionPath !== path && lock.submissionId !== path.split("/").at(-1))) throw new Error("Could not verify the matching ordinary assignment lock. Nothing was changed.");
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

export function buildReassessmentAnnouncement({ student, assignmentKey, note, eventId }) {
  const email = String(student?.email || student?.studentEmail || student?.contactEmail || "").trim();
  // Never let a missing or multiple recipient address fall back to a class broadcast.
  if (!/^[^\s,;<>@]+@[^\s,;<>@]+\.[^\s,;<>@]+$/.test(email)) throw new Error("The registered student needs one valid email address before reassessment.");
  if (!String(assignmentKey || "").trim() || !String(note || "").trim() || !String(eventId || "").trim()) throw new Error("Reassessment email details are incomplete.");
  return {
    topic: "Assignment reassessment",
    subject: "Your assignment has been reopened — " + assignmentKey,
    announcement: "Assignment: " + assignmentKey + "\n\n" + note.trim() + "\n\nYour previous attempt will not count as a failure or affect your academic record. Please open your course workbook and submit again.",
    email, studentId: String(student.uid || student.id || "").trim(),
    studentName: String(student.name || student.fullName || student.studentName || "").trim(),
    studentCode: String(student.studentCode || student.studentcode || "").trim(),
    className: "", showClass: false, showDate: false, showProgress: false, showReview: false,
    attachCertificate: false, deliveryMode: "individual", emailType: "general",
    link: "https://www.falowen.app/campus/course", linkLabel: "Open course workbook",
    integrationEventId: eventId,
  };
}
