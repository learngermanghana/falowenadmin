export const isB2LessonKey = day => typeof day === "string" && /^b2-day-(?:[1-9]|1[0-9]|20)$/.test(day);
export const submissionDocId = day => isB2LessonKey(day) ? day : [26, 27, 28].includes(day) ? `b1-day-${day}` : `day-${day}`;
export const submissionLessonId = day => "swahili-" + submissionDocId(day);
export const swahiliLessonKey = id => {
  const key = String(id || "").replace(/^swahili-/, "");
  if (key.startsWith("b2-")) return isB2LessonKey(key) ? key : NaN;
  return Number(key.split("-").at(-1));
};

// Firestore user-owned lesson documents may contain learner-controlled fields.
// The canonical path determines ownership; never derive review recipient IDs
// from a submitted studentId, userId or display name.
export function canonicalSwahiliSubmission(entry, day = 1) {
  if (!isB2LessonKey(day) && (!Number.isInteger(day) || (!(day >= 1 && day <= 20) && ![26, 27, 28].includes(day)))) return null;
  const path = String(entry?.ref?.path || "");
  const parts = path.split("/");
  if (parts.length !== 4 || parts[0] !== "users" || !parts[1] || parts[2] !== "swahiliLessons" || parts[3] !== submissionDocId(day)) return null;
  const ownerId = parts[1];
  const data = entry.data() || {};
  if (data.studentId && data.studentId !== ownerId) return null;
  if (data.userId && data.userId !== ownerId) return null;
  if (data.program !== "swahili" || data.lessonId !== submissionLessonId(day) || data.status !== "submitted") return null;
  if (isB2LessonKey(day) && data.level !== "B2") return null;
  return { ...data, studentId: ownerId, userId: ownerId, path };
}

export function swahiliReviewDocId(studentId, day) {
  return day === 1 ? studentId : `${studentId}_${submissionDocId(day)}`;
}

export function getSwahiliReviewStatus(submission, review) {
  if (!review || review.studentId !== submission.studentId || review.lessonId !== submission.lessonId) {
    return "awaiting_review";
  }
  // A review applies only to the exact submitted workbook version. A learner
  // who submits an updated Day 1/6 workbook must return to the To mark queue.
  const submittedVersion = submission.submittedAt?.seconds != null
    ? `${submission.submittedAt.seconds}:${submission.submittedAt.nanoseconds || 0}`
    : "";
  if (review.submissionVersion && submittedVersion && review.submissionVersion !== submittedVersion) {
    return "awaiting_review";
  }
  const submittedAt = submission.submittedAt?.toMillis?.();
  const reviewedAt = review.reviewedAt?.toMillis?.();
  if (submittedAt && (!reviewedAt || reviewedAt < submittedAt)) return "awaiting_review";
  return review.status === "reviewed" || review.status === "needs_revision" ? review.status : "awaiting_review";
}


// As in the German Marking queue, display only actionable, unreviewed work.
// Finished scores remain in Results; do not duplicate an archive in Marking.
// "Needs revision" is a completed tutor decision until the learner resubmits.
export const isSwahiliMarkedStatus = (status) =>
  status === "reviewed" || status === "needs_revision";

export function filterSwahiliMarkingRows(rows = [], statusesByPath = {}) {
  return rows.filter((row) => !isSwahiliMarkedStatus(statusesByPath[row.path]));
}

export function getSwahiliMarkingIssue(submission, now = Date.now()) {
  if (submission.markingStatus === "needs_review") return submission.markingReason || "uncertain_marking";
  const submittedAt = submission.regradeForVersion?.isEqual?.(submission.submittedAt)
    ? submission.regradeRequestedAt?.toMillis?.() ?? submission.submittedAt?.toMillis?.()
    : submission.submittedAt?.toMillis?.();
  if (submission.autoMarkingContract && ["pending", "processing"].includes(submission.markingStatus) &&
      Number.isFinite(submittedAt) && now - submittedAt > 15 * 60 * 1000) return "delayed";
  return "";
}
