import { collection, doc, getDoc, getDocs, limit, orderBy, query, runTransaction, startAfter, where } from 'firebase/firestore';
import { auth, db } from '../firebase.js';
import { buildManualScoreCorrection } from '../utils/manualScoreCorrection.js';
import { assignmentTitle } from '../utils/assignmentTitle.js';
import { isAutomaticResultPublished } from '../utils/automaticReviewStatus.js';
import { loadAnswerKey, markSubmissionWithAI } from './markingService.js';
import { canonicalCourseReference } from '../utils/canonicalCourseReference.js';

const PAGE_SIZE = 25;
// Retakes of previously failed assessments may replace that result only after
// the teacher explicitly approves a new submission for the same identity.
const isFailedCourseScore = score => Boolean(score && score.score !== null && score.score !== ''
  && Number.isFinite(Number(score.score))
  && (Number(score.score) < 60 || score.passed === false || score.writingMinimumMet === false));
const submissionTime = data => {
  const value = data?.resubmittedAt || data?.submittedAt || data?.createdAt || data?.timestamp || data?.date;
  if (value?.toMillis) return value.toMillis();
  if (value?.toDate) return value.toDate().getTime();
  if (typeof value?.seconds === 'number') return value.seconds * 1000;
  return typeof value === 'number' ? value : Date.parse(value || '');
};
export async function loadAutomaticMarkingPage(cursor = null) {
  // A single-field date index is available without a new composite deployment.
  // Filter the bounded page by source; advance by the raw page cursor even if it contains other sources.
  const snapshot = await getDocs(query(collection(db, 'markingResults'),
    orderBy('createdAt', 'desc'),
    ...(cursor ? [startAfter(cursor)] : []), limit(PAGE_SIZE)));
  const rows = await Promise.all(snapshot.docs.filter(entry => entry.data().source === 'automatic_course_marking').map(async entry => {
    const row = { ...entry.data(), id: entry.id };
    if (String(row.studentName || row.name || '').trim() && !/^student$/i.test(String(row.studentName || row.name).trim())) return row;
    try {
      const work = /^submissions\/[^/]+(?:\/[^/]+\/[^/]+)?$/.test(row.submissionPath || '')
        ? (await getDoc(doc(db, row.submissionPath))).data() || {} : {};
      const uid = row.studentId || work.studentId || work.uid || work.userId;
      const code = row.studentCode || work.studentCode || work.studentcode;
      let student = uid ? await getDoc(doc(db, 'students', uid)) : null;
      if (!student?.exists() && uid) student = (await getDocs(query(collection(db, 'students'), where('uid', '==', uid), limit(1)))).docs[0];
      if (!student?.exists() && code) student = (await getDocs(query(collection(db, 'students'), where('studentCode', '==', code), limit(1)))).docs[0];
      const profile = student?.exists() ? student.data() : {};
      const name = [profile.name, profile.fullName, profile.studentName, [profile.firstName, profile.lastName].filter(Boolean).join(' '), work.studentName, work.name, row.name]
        .find(value => String(value || '').trim() && !/^student$/i.test(String(value).trim()));
      return { ...row, studentName: name || '', studentCode: profile.studentCode || profile.studentcode || code || '', studentEmail: profile.email || profile.studentEmail || work.studentEmail || work.email || row.studentEmail || '' };
    } catch { return { ...row, identityUnavailable: true }; }
  }));
  return { rows, cursor: snapshot.docs.at(-1) || null, hasMore: snapshot.size === PAGE_SIZE };
}

export async function openAutomaticMarking(row) {
  if (!/^submissions\/[^/]+(?:\/[^/]+\/[^/]+)?$/.test(row.submissionPath || '')) throw new Error('Submission path unavailable.');
  const [submission, audits, reviews, jobs] = await Promise.all([
    getDoc(doc(db, row.submissionPath)),
    getDocs(query(collection(db, 'aiMarkingAudit'), where('submissionPath', '==', row.submissionPath), limit(1))),
    getDocs(query(collection(db, 'markingResults', row.id, 'tutorReviews'), orderBy('createdAt', 'desc'), limit(20))),
    getDocs(query(collection(db, 'markingJobs'), where('submissionPath', '==', row.submissionPath), limit(1))),
  ]);
  const work = submission.data() || row;
  const uid = row.studentId || work.studentId || work.uid || work.userId;
  let student = uid ? await getDoc(doc(db, 'students', uid)) : null;
  if (!student?.exists() && uid) student = (await getDocs(query(collection(db, 'students'), where('uid', '==', uid), limit(1)))).docs[0];
  if (!student?.exists() && row.studentCode) student = (await getDocs(query(collection(db, 'students'), where('studentCode', '==', row.studentCode), limit(1)))).docs[0];
  // Score identity is student + assignment. A new attempt has a new path,
  // so querying only by submissionPath silently hid the old failed score.
  const code = student?.exists() ? String(student.data()?.studentCode || student.data()?.studentcode || '').trim() : '';
  const key = row.assignmentId || row.result?.assignmentKey;
  const canonical = code && /^(A1|A2|B1)-[0-9]+(?:[._][0-9]+)*$/.test(key || '')
    ? `${code}__${key}`.replace(/[/#?[\]]+/g, '_') : '';
  const scoreDoc = canonical ? await getDoc(doc(db, 'scores', canonical)) : null;
  const score = scoreDoc?.exists() ? { ...scoreDoc.data(), id: canonical } : null;
  return { row, submission: submission.data() || row,
    score, priorFailedAttempt: Boolean(score && score.submissionPath !== row.submissionPath && isFailedCourseScore(score)),
    studentPath: student?.exists() ? student.ref.path : null,
    job: jobs.docs[0]?.data() || null,
    audit: audits.docs[0]?.data() || null, reviews: reviews.docs.map(entry => ({ ...entry.data(), id: entry.id })) };
}

// Reuse the normal examiner and verified answer-key flow; never grant AI consent here.
export async function retryAutomaticMarking(detail) {
  if (!auth.currentUser || !detail?.studentPath || isAutomaticResultPublished(detail.row) || detail.row.reassessmentVoided)
    throw new Error('Only an unpublished, registered student submission can be marked again.');
  if (['pending', 'marking'].includes(detail.job?.status))
    throw new Error('Automatic marking is still running. Refresh before retrying.');
  const assignmentKey = detail.row.assignmentId || detail.row.result?.assignmentKey;
  if (!/^(A1|A2|B1)-[0-9]+(?:[._][0-9]+)*$/.test(assignmentKey || ''))
    throw new Error('This assignment is not supported by this marking inbox.');
  const [student, saved] = await Promise.all([getDoc(doc(db, detail.studentPath)), getDoc(doc(db, detail.row.submissionPath))]);
  if (!student.exists() || !saved.exists()) throw new Error('Student or submission is no longer available.');
  const work = saved.data();
  if (work.reassessmentVoided || work.feedbackSentToStudent === true) throw new Error('This work is already marked or voided. Refresh the inbox.');
  const studentId = student.data().uid || detail.row.studentId;
  const workUid = work.studentId || work.uid || work.userId;
  if (!studentId || (workUid && workUid !== studentId)) throw new Error('Student identity could not be verified.');
  const submissionText = work.submissionText || work.text || work.answer || work.workContent || '';
  if (typeof submissionText !== 'string' || !submissionText.trim()) throw new Error('No submitted text is available to mark.');
  const referenceEntry = canonicalCourseReference(assignmentKey) || await loadAnswerKey(assignmentKey);
  if (!referenceEntry) throw new Error('No verified answer key is available for this assignment.');
  const result = await markSubmissionWithAI({
    referenceEntry, submissionText, skipDraftAudit: true,
    submission: { studentId, assignmentId: assignmentKey, assignmentKey, level: assignmentKey.split('-')[0] },
  });
  const value = result?.finalScore ?? result?.score;
  if (value == null || value === '' || !Number.isFinite(Number(value)) || Number(value) < 0 || Number(value) > 100 || !String(result?.feedback || '').trim())
    throw new Error('Marking did not return a complete score and feedback. Nothing was published.');
  return result;
}

export async function saveAutomaticMarkingReview(detail, { score, feedback, reason, approve = false, retryResult = null }) {
  if (!auth.currentUser || !detail.studentPath) throw new Error('A registered student and signed-in tutor are required.');
  if (!approve && (score === '' || !Number.isFinite(Number(score)) || Number(score) < 0 || Number(score) > 100)) throw new Error('Enter a score from 0 to 100.');
  if (!approve && (!feedback.trim() || !reason.trim())) throw new Error('Enter feedback and a reason for the correction.');
  const timestamp = new Date().toISOString();
  const markingRef = doc(db, 'markingResults', detail.row.id);
  const studentRef = doc(db, detail.studentPath);
  const profile = await getDoc(studentRef);
  const studentCode = profile.data()?.studentCode || profile.data()?.studentcode;
  const assignmentId = detail.row.assignmentId || detail.row.result?.assignmentKey;
  if (!studentCode || !/^(A1|A2|B1)-[0-9]+(?:[._][0-9]+)*$/.test(assignmentId || '')) throw new Error('Registered student code or assignment identity is missing.');
  const canonicalId = `${studentCode}__${assignmentId}`.replace(/[/#?[\]]+/g, '_');
  if (detail.score && detail.score.id !== canonicalId) throw new Error('Score identity changed. Reopen this result.');
  const scoreRef = doc(db, 'scores', canonicalId);
  const submissionRef = doc(db, detail.row.submissionPath);
  const reviewRef = doc(collection(markingRef, 'tutorReviews'));
  const syncRef = doc(collection(db, 'automaticScoreSync'));
  await runTransaction(db, async tx => {
    const [saved, marking, submission, registered] = await Promise.all([tx.get(scoreRef), tx.get(markingRef), tx.get(submissionRef), tx.get(studentRef)]);
    if (!marking.exists() || !submission.exists() || !registered.exists()) throw new Error('This result is no longer available.');
    if (marking.data().reassessmentVoided || submission.data().reassessmentVoided) throw new Error('This attempt was voided for reassessment. It cannot be published.');
    if ((registered.data().studentCode || registered.data().studentcode) !== studentCode) throw new Error('Student identity changed. Reopen the result.');
    const current = saved.data() || {};
    const student = registered.data();
    const storedCode = current.studentCode || current.studentcode;
    const storedAssignment = current.assignmentId || current.assignment_id;
    if ((storedCode && storedCode !== studentCode)
      || (storedAssignment && storedAssignment !== assignmentId)
      || (current.studentId && current.studentId !== (student.uid || detail.row.studentId)))
      throw new Error('The existing score belongs to another identity. Nothing was changed.');
    const sameAttempt = saved.exists() && current.submissionPath === detail.row.submissionPath;
    const replaceFailed = saved.exists() && !sameAttempt && isFailedCourseScore(current);
    if (marking.data().updatedAt !== detail.row.updatedAt || (detail.score
      ? !saved.exists() || current.updatedAt !== detail.score.updatedAt
        || Number(current.score) !== Number(detail.score.score)
        || current.submissionPath !== detail.score.submissionPath
        || (current.comments || current.feedback || '') !== (detail.score.comments || detail.score.feedback || '')
      : saved.exists()) || (saved.exists() && !sameAttempt && !replaceFailed))
      throw new Error('This score changed or another score already exists. Reopen the result before editing.');
    if (replaceFailed && current.submissionPath && /^submissions\/[^/]+(?:\/[^/]+\/[^/]+)?$/.test(current.submissionPath)) {
      const oldSubmission = await tx.get(doc(db, current.submissionPath));
      const oldTime = submissionTime(oldSubmission.data() || {});
      const newTime = submissionTime(submission.data() || {});
      if (Number.isFinite(oldTime) && Number.isFinite(newTime) && newTime <= oldTime)
        throw new Error('This submission is not newer than the saved attempt. No score was changed.');
    }
    if (retryResult && (!approve || isAutomaticResultPublished(marking.data())))
      throw new Error('Only unpublished results can be approved from a new marking attempt.');
    const ai = retryResult || marking.data().result || {};
    if (approve) { score = ai.finalScore ?? ai.score; feedback = ai.feedback; reason = retryResult ? 'Tutor verified AI re-marking' : 'Tutor verified AI assessment'; }
    if (score === null || score === undefined || score === '' || !Number.isFinite(Number(score)) || Number(score) < 0 || Number(score) > 100 || !String(feedback || '').trim()) throw new Error('A valid AI score and feedback are required to publish.');
    const correction = buildManualScoreCorrection(score, timestamp);
    if (approve && (typeof ai.passed === 'boolean' || ai.writingMinimumMet === false)) {
      const passed = typeof ai.passed === 'boolean' ? ai.passed : false;
      Object.assign(correction, { passed, failed: !passed, status: passed ? 'passed' : 'failed', result: passed ? 'passed' : 'failed' });
    }
    const evidence = Object.fromEntries([
      'objectiveScore', 'objectiveCorrect', 'objectiveTotal', 'objectiveDetails', 'wrongAnswers',
      'writingScore', 'writingScorePercent', 'maxWritingScore', 'writingMinimumMet',
      'markingRubricVersion', 'scoreBreakdown', 'taskPointEvidence', 'writingDimensions',
      'taskCompletion', 'missingTaskPoints', 'improvementSummary', 'confidence',
    ].filter(key => ai[key] !== undefined).map(key => [key, ai[key]]));
    Object.assign(evidence, {
      corrections: JSON.stringify(ai.corrections || []),
      objective_score: ai.objectiveScore ?? '', objective_correct: ai.objectiveCorrect ?? '',
      objective_total: ai.objectiveTotal ?? '', writing_score: ai.writingScorePercent ?? ai.writingScore ?? '',
    });
    // A retake cannot inherit the original attempt's grade breakdown.
    const base = { ...current };
    if (replaceFailed || retryResult) for (const key of [
      'objectiveScore', 'objectiveCorrect', 'objectiveTotal', 'objectiveDetails', 'wrongAnswers',
      'writingScore', 'writingScorePercent', 'maxWritingScore', 'writingMinimumMet',
      'markingRubricVersion', 'scoreBreakdown', 'taskPointEvidence', 'writingDimensions',
      'taskCompletion', 'missingTaskPoints', 'improvementSummary', 'confidence',
      'objective_score', 'objective_correct', 'objective_total', 'writing_score', 'corrections',
    ]) delete base[key];
    const updated = { ...base, ...evidence, ...correction, passStatus: correction.passed ? 'passed' : 'failed', comments: feedback.trim(), feedback: feedback.trim(),
      studentCode, studentcode: studentCode, studentId: student.uid || detail.row.studentId,
      studentEmail: student.email || '', name: student.name || student.fullName || detail.row.studentName || '',
      assignmentId, assignment_id: assignmentId, level: detail.row.level || assignmentId.split('-')[0],
      submissionId: detail.row.submissionId || detail.row.id, submissionPath: detail.row.submissionPath,
      source: 'automatic_course_marking', date: current.date || timestamp, createdAt: current.createdAt || timestamp,
      assignment: assignmentTitle(current.assignment, current.assignmentId, current.assignment_id),
      reviewedByTutor: true, reviewedBy: auth.currentUser.uid, sheetSaved: false,
      ...(replaceFailed ? {
        previousScore: current.score, previousSubmissionPath: current.submissionPath || '',
        markingHistory: [...(Array.isArray(current.markingHistory) ? current.markingHistory : []), {
          score: current.score, comments: current.comments || current.feedback || '',
          submissionPath: current.submissionPath || '', source: current.source || '',
          savedAt: current.updatedAt || current.createdAt || current.date || '',
        }].slice(-10),
      } : {}),
    };
    updated.assignment = assignmentTitle(current.assignment, detail.row.assignmentTitle, assignmentId);
    if (!updated.studentId) throw new Error('Registered student UID is missing.');
    const review = { score: correction.score, feedback: feedback.trim(), reason: reason.trim(),
      action: approve ? 'approve' : 'edit', tutorUid: auth.currentUser.uid, createdAt: timestamp,
      ...(retryResult ? { aiRetry: true, aiRetryEvidence: JSON.parse(JSON.stringify({
        ...evidence, finalScore: score, feedback, passed: ai.passed ?? null,
        reviewReasons: ai.reviewReasons || [], status: ai.status || '',
      })) } : {}) };
    tx.set(reviewRef, { ...review, previousScore: current.score ?? null, previousFeedback: current.comments || current.feedback || '',
      previousSubmissionPath: current.submissionPath || '' });
    const reference = marking.data().answerReference;
    if (!sameAttempt || !current.answerReferenceId) {
      updated.answerReferenceId = "";
      if (reference?.assignmentId === assignmentId) {
        const referenceRef = doc(collection(db, 'publishedAnswerReferences'));
        tx.set(referenceRef, { studentId: updated.studentId, ...reference });
        updated.answerReferenceId = referenceRef.id;
      }
    }
    tx.set(scoreRef, updated);
    // Keep the original AI result and its evidence intact; tutor changes have a separate history.
    tx.set(markingRef, { finalScore: correction.score, feedback: feedback.trim(), tutorReview: review,
      status: 'marked', sentToStudent: true, publicationStatus: 'published',
      reviewClosedAt: timestamp, reviewClosedBy: auth.currentUser.uid, updatedAt: timestamp }, { merge: true });
    tx.set(submissionRef, { finalScore: correction.score, aiFeedback: feedback.trim(), markingStatus: 'marked',
      feedbackSentToStudent: true, resultUrl: 'https://www.falowen.app/campus/results',
      markingUpdatedAt: timestamp, tutorReviewed: true }, { merge: true });
    const notification = { type: 'Scores', category: 'feedback', title: 'Your assignment has been marked',
      body: `Score: ${correction.score}/100. Open Results to read your feedback.`, score: correction.score,
      status: updated.passStatus,
      assignmentId, studentCode: studentCode.toLowerCase(), studentCodeOriginal: studentCode,
      route: '/campus/results', timestamp: Date.now(), createdAt: timestamp,
      data: { type: 'marked_assignment', route: '/campus/results', assignmentId } };
    tx.set(doc(db, 'studentNotifications', reviewRef.id || reviewRef.path.split('/').at(-1)), notification);
    tx.set(doc(db, `${detail.studentPath}/notifications/${reviewRef.id || reviewRef.path.split('/').at(-1)}`), notification);
    tx.set(syncRef, { scorePath: scoreRef.path, row: updated, status: 'pending', attempts: 0, createdAt: timestamp });
  });
}

export async function closeAutomaticMarkingReview(detail) {
  if (!auth.currentUser) throw new Error('Sign in before closing a review.');
  const ref = doc(db, 'markingResults', detail.row.id);
  await runTransaction(db, async tx => {
    const saved = await tx.get(ref);
    if (!saved.exists()) throw new Error('This result is no longer available.');
    if (!isAutomaticResultPublished(saved.data())) throw new Error('Approve or edit and publish this result before marking it reviewed.');
    // Closing acknowledges the review; it never changes the student's mark or AI evidence.
    tx.set(ref, { reviewClosedAt: new Date().toISOString(), reviewClosedBy: auth.currentUser.uid }, { merge: true });
  });
}


// Explicit owner action only: bounded Firestore job/sync samples from the server.
export async function loadMarkingHealth() {
  const user = auth.currentUser;
  if (!user) throw new Error('Sign in before checking marking health.');
  const response = await fetch('/api/admin/marking-health', {
    cache: 'no-store',
    headers: { Authorization: 'Bearer ' + await user.getIdToken() },
  });
  const body = await response.json().catch(() => null);
  if (!response.ok || body?.ok !== true)
    throw new Error(body?.error || 'Could not check marking health.');
  return body;
}
