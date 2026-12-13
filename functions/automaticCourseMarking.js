const { updateSwahiliDeliveryStatus } = require("./swahiliDeliveryStatus");
const { upsertScoreRows } = require("./scoreSheetUpsert.cjs");
const { resultAnswerReference } = require('./resultAnswerReference.cjs');
const crypto = require('node:crypto');
const { familyRecordingReference } = require('./a1FamilyRecordingReference');
const { withMarkingTransport } = require('./automaticMarkingContext');
const { referenceVersionProblem, scoreProblems, isTransientMarkingError } = require('./markingReliability');
const RESULTS_URL = 'https://www.falowen.app/campus/results';
// These mixed workbooks need an authenticated, server-owned speaking receipt.
const A1_SPEAKING_REVIEW_ASSIGNMENTS = new Set(['A1-2', 'A1-4', 'A1-11']);
async function verifiedSpeakingAssessment(db, text, studentId, assignmentKey) {
  const matches = [...text.matchAll(/^Verified speaking assessment: ([A-Za-z0-9_-]{1,128})\s*$/gm)];
  if (matches.length !== 1) return null;
  const snap = await db.collection('verifiedTutorSpeakingAssessments').doc(matches[0][1]).get();
  const data = snap.exists ? snap.data() : null;
  if (!data || data.uid !== studentId || data.assignmentKey !== assignmentKey
    || data.source !== 'authenticated_tutor_speaking' || data.version !== 'v1'
    || typeof data.score !== 'number' || !Number.isFinite(data.score) || data.score < 0 || data.score > 10
    || data.maxScore !== 10 || !data.feedback || !data.createdAt) return null;
  return { ...data, assessmentId: snap.id || matches[0][1] };
}
const idForPath = path => `auto_${crypto.createHash('sha256').update(path).digest('hex')}`;
const clean = value => JSON.parse(JSON.stringify(value));
const assignmentTitle = (...values) => values.find(value => typeof value === 'string'
  && value.trim() && !/^(true|false)$/i.test(value.trim()))?.trim() || '';

function eligible(submission, level, assignmentKey) {
  return ['A1', 'A2', 'B1'].includes(level)
    && new RegExp(`^${level}-[0-9]+(?:[._][0-9]+)*$`).test(assignmentKey)
    && !submission.reassessmentVoided && !['draft', 'cancelled', 'deleted', 'voided_reassessment'].includes(String(submission.status || '').toLowerCase())
    && !submission.examTask && !submission.mockAttemptId && !submission.courseSpeakingAttemptId
    && !/mock|exam-speaking/i.test(String(submission.source || submission.type || ''));
}
// The objective scorer already chooses this revision from the version tag in the
// student's work. The outer Firebase worker must use that SAME reference for
// completeness checks and the student-facing answer reference, otherwise the
// old three-part A1-12.1 key incorrectly requires a nonexistent Teil 2.
function selectSubmittedWorkbookReference(referenceEntry = {}, assignmentKey = '', submissionText = '') {
  if (String(assignmentKey).trim().toUpperCase() === 'B1-1.2') {
    const dictionary = require('../src/data/answers_dictionary.json');
    const source = Object.values(dictionary).find(entry => entry.assignment_id === 'B1-1.2');
    const isV2 = String(submissionText || '').split(/\r?\n/).some(line => line.trim() === 'B1-1.2-HOEREN-V2');
    const selected = isV2 ? source : source?.workbookRevisions?.['b1-day2-legacy'];
    const objective = ['teil3', 'teil4'];
    if (!selected?.answers || Object.keys(selected.answers.teil3 || {}).length !== 7 || Object.keys(selected.answers.teil4 || {}).length !== 5) {
      throw new Error('Missing B1 Day 2 answer-key revision; tutor review required');
    }
    const parts = Object.fromEntries(objective.map(id => [id, {
      answers: Object.entries(selected.answers[id]).map(([questionKey, rawCorrectAnswer]) => ({ questionKey, rawCorrectAnswer: String(rawCorrectAnswer) })),
      answerCount: Object.keys(selected.answers[id]).length,
    }]));
    return {
      ...referenceEntry, ...selected, parts, rawAnswers: selected.answers,
      expectedParts: objective, referenceAnswerParts: objective, excludedParts: [],
      writingParts: [], aiGradedParts: [], totalAnswers: 12,
      partGrading: Object.fromEntries(objective.map(id => [id, { label: id, hasReferenceAnswers: true, gradingMode: 'answer_key' }])),
      selectedWorkbookRevision: isV2 ? 'B1-1.2-HOEREN-V2' : 'b1-day2-legacy',
    };
  }
  if (String(assignmentKey).trim().toUpperCase() !== 'A1-12.1') return referenceEntry;
  const tags = [...new Set((String(submissionText).match(/\bA1-12\.1-(?:BAHNHOF-HOEREN-V3|READING-V2)\b/gi) || [])
    .map(value => value.toUpperCase()))];
  if (!tags.length) return referenceEntry;
  if (tags.length > 1) throw new Error('Conflicting A1-12.1 workbook revision tags; tutor review required');
  const revisionId = tags[0].endsWith('BAHNHOF-HOEREN-V3')
    ? 'a1-12.1-bahnhof-hoeren-v3'
    : 'a1-12.1-bahn-auto-beruf-v2';
  // Never trust a versioned submission tag as permission to bypass required
  // parts. The declared requirements must exist in the bundled answer key.
  const revision = referenceEntry.workbookRevisions?.[revisionId];
  const expected = revision?.expectedParts;
  const objective = revision?.referenceAnswerParts;
  if (!revision?.answers || !Array.isArray(expected) || !Array.isArray(objective)
      || !objective.length || expected.length !== objective.length
      || expected.some(part => !objective.includes(part)))
    throw new Error(`Missing or invalid A1-12.1 answer-key revision ${revisionId}; tutor review required`);
  const parts = Object.fromEntries(Object.entries(revision.answers).map(([label, answers]) => [
    String(label).trim().toLowerCase().replace(/\s+/g, ''),
    { answers: Object.entries(answers).map(([questionKey, rawCorrectAnswer]) => ({
      questionKey, rawCorrectAnswer: String(rawCorrectAnswer),
    })) },
  ]));
  if (objective.some(part => !parts[part]?.answers?.length))
    throw new Error(`Incomplete A1-12.1 answer-key revision ${revisionId}; tutor review required`);
  return {
    ...referenceEntry, ...revision,
    parts, rawAnswers: revision.answers,
    expectedParts: expected, referenceAnswerParts: objective,
    excludedParts: ['teil2'], writingParts: [], aiGradedParts: [],
    partGrading: Object.fromEntries(objective.map(part => [part, {
      label: part, hasReferenceAnswers: true, gradingMode: 'answer_key',
    }])),
    totalAnswers: Object.values(parts).reduce((sum, part) => sum + part.answers.length, 0),
    selectedWorkbookRevision: revisionId,
  };
}

function missingObjectiveSubmissionParts(referenceEntry = {}, result = {}) {
  const expected = Array.isArray(referenceEntry.referenceAnswerParts) ? referenceEntry.referenceAnswerParts
    : Array.isArray(referenceEntry.reference_answer_parts) ? referenceEntry.reference_answer_parts : [];
  const writing = new Set((referenceEntry.writingParts || referenceEntry.writing_parts || []).map(value => String(value).toLowerCase()));
  const excluded = new Set((referenceEntry.excludedParts || referenceEntry.excluded_parts || []).map(value => String(value).toLowerCase()));
  const details = Object.values(result.objectiveDetails || {});
  return expected.map(value => String(value).trim().toLowerCase()).filter(partId => {
    if (!partId || writing.has(partId) || excluded.has(partId)) return false;
    const grading = referenceEntry.partGrading?.[partId] || referenceEntry.partGrading?.[partId.replace(/^teil/i, 'Teil ')] || {};
    if (grading.gradingMode && !['answer_key', 'objective', 'deterministic_objective'].includes(String(grading.gradingMode).toLowerCase())) return false;
    const rows = details.filter(row => String(row?.partId || '').trim().toLowerCase() === partId);
    return !rows.length || rows.every(row => !String(row.student ?? row.submitted ?? row.studentAnswer ?? '').trim());
  });
}
function holdIncompleteObjectiveResult(result = {}, referenceEntry = {}, submissionText = '') {
  // The original Day 18 contract has three parts. The two tagged revisions
  // removed Teil 2; require exactly the objective parts in the matching key.
  let requiredReference = referenceEntry;
  if ((referenceEntry.assignmentKey || referenceEntry.assignment_id) === 'A1-12.1') {
    const tag = /A1-12\.1-(BAHNHOF-HOEREN-V3|READING-V2)/i.exec(submissionText);
    if (tag) {
      const revision = tag[1].toUpperCase() === 'READING-V2'
        ? 'a1-12.1-bahn-auto-beruf-v2' : 'a1-12.1-bahnhof-hoeren-v3';
      requiredReference = referenceEntry.workbookRevisions?.[revision] || referenceEntry;
    }
  }
  const missingRequiredParts = missingObjectiveSubmissionParts(requiredReference, result);
  if (!missingRequiredParts.length) return result;
  return {
    ...result, status: 'needs_review', score: null, finalScore: null, passed: false,
    incompleteAssessment: true, missingRequiredParts, shouldSendAutomatically: false,
    suggestedScore: result.suggestedScore ?? result.finalScore ?? result.score ?? null,
    reviewReasons: [...(result.reviewReasons || []), {
      code: 'missing_required_objective_parts',
      message: `Required objective section(s) have no submitted answers: ${missingRequiredParts.join(', ')}.`,
    }],
  };
}

function emptySubmissionResult() {
  return {
    status: 'marked', score: 0, finalScore: 0, confidence: 1,
    passed: false, writingMinimumMet: false, emptySubmission: true,
    feedback: 'Your submission was empty, so this attempt was marked as failed. Please reopen the assignment, add your answers, and submit again.',
  };
}
function releasable(result = {}) {
  if (result.emptySubmission === true) {
    return result.status === 'marked'
      && Number(result.finalScore ?? result.score) === 0
      && result.passed === false;
  }
  const score = result.finalScore ?? result.score;
  return result.status === 'marked' && result.incompleteAssessment !== true
    && !(Array.isArray(result.missingRequiredParts) && result.missingRequiredParts.length)
    && score !== null && score !== ''
    && Number.isFinite(Number(score)) && Number(score) >= 60 && Number(score) <= 100
    && result.passed !== false && result.writingMinimumMet !== false
    && Number(result.confidence) >= 0.8
    && !(result.consistencyWarnings || []).length && !(result.reviewReasons || []).length
    && !scoreProblems(result).length && !result.secondExaminer?.requiresTutorReview;
}

// Only a demonstrably newer submission may supersede a saved failed attempt.
// Compare submission times (not worker completion) so delayed jobs cannot win.
function timestampMillis(value) {
  if (value?.toMillis) return value.toMillis();
  if (value?.toDate) return value.toDate().getTime();
  if (typeof value?.seconds === 'number') return value.seconds * 1000;
  if (typeof value === 'number') return value;
  return value ? Date.parse(value) : NaN;
}
function replacesFailedAttempt(previous, submission, submissionPath, previousSubmission) {
  if (!previous || previous.score == null || previous.score === ''
    || !Number.isFinite(Number(previous.score)) || Number(previous.score) < 0
    || Number(previous.score) > 100) return false;
  const failed = Number(previous.score) < 60 || previous.passed === false || previous.writingMinimumMet === false;
  if (!failed || previous.submissionPath === submissionPath) return false;
  const submittedAt = timestampMillis(submission.resubmittedAt || submission.submittedAt
    || submission.createdAt || submission.timestamp || submission.date);
  // An earlier tutor correction belongs to the OLD attempt. A demonstrably
  // newer, independently graded retake can replace that failed attempt.
  // Prefer actual submission time: score-write timestamps may occur later.
  const previousAt = timestampMillis(previousSubmission?.resubmittedAt || previousSubmission?.submittedAt
    || previousSubmission?.createdAt || previousSubmission?.timestamp || previousSubmission?.date
    || previous.submissionSubmittedAt || previous.submittedAt
    || previous.markedAt || previous.scoredAt || previous.updatedAt || previous.createdAt || previous.date);
  return Number.isFinite(submittedAt) && Number.isFinite(previousAt) && submittedAt > previousAt;
}

// Transcript-only evidence cannot establish pronunciation, timing or live interaction.
async function assessDay19Transcript(callAi, text) {
  const assessment = await callAi({
    assignmentKey: 'A1-5.9', level: 'A1', day19TranscriptOnly: true,
    submissionText: text,
  });
  const parts = assessment?.parts;
  const expected = ['teil1', 'teil2', 'teil3'];
  const valid = Array.isArray(parts) && parts.length === 3 && expected.every(id =>
    parts.filter(part => part.partId === id && typeof part.score === 'number'
      && Number.isFinite(part.score) && part.score >= 0 && part.score <= 100
      && typeof part.feedback === 'string' && part.feedback.trim()).length === 1);
  if (!valid) throw new Error('Invalid Day 19 AI transcript assessment; tutor review required');
  const score = Math.round(parts.reduce((sum, part) => sum + part.score, 0) / 3);
  return {
    status: 'needs_review', score, finalScore: score, suggestedScore: score,
    transcriptOnly: true, shouldSendAutomatically: false,
    parts, confidence: assessment.confidence,
    feedback: 'Provisional transcript assessment only. ' + parts.map(part => part.partId + ': ' + part.feedback).join(' '),
    reviewReasons: ['AI assessed the transcript. Tutor must verify pronunciation, fluency and interaction from the recordings before publishing an official speaking score.'],
  };
}

function createCourseMarkingWorker({ admin, db, loadReference, callAi, mark, now = () => Date.now() }) {
  return async function processJob(event) {
    const jobRef = event.data.ref;
    const job = event.data.data();
    if (!job.automatic || !/^submissions\/[^/]+(?:\/[^/]+\/[^/]+)?$/.test(job.submissionPath || '')) return;
    const submissionRef = db.doc(job.submissionPath);
    const snap = await submissionRef.get();
    if (!snap.exists) return;
    const submission = snap.data();
    if (!eligible(submission, job.level, job.assignmentKey)) return;
    const token = crypto.randomUUID();
    const claimed = await db.runTransaction(async tx => {
      const fresh = (await tx.get(jobRef)).data();
      const currentSubmission = (await tx.get(submissionRef)).data() || {};
      if (!eligible(currentSubmission, job.level, job.assignmentKey) || ['marked', 'needs_review', 'voided_reassessment'].includes(fresh.status)) return false;
      if (fresh.status === 'marking' && fresh.leaseUntil > now()) throw new Error('Marking lease is still active');
      if ((fresh.attempts || 0) >= 2) {
        tx.set(jobRef, { status: 'needs_review', error: 'Automatic marking retry limit reached' }, { merge: true });
        tx.set(submissionRef, { markingStatus: 'needs_review' }, { merge: true });
        return false;
      }
      tx.set(jobRef, { status: 'marking', leaseUntil: now() + 540000, token, attempts: (fresh.attempts || 0) + 1 }, { merge: true });
      tx.set(submissionRef, { markingStatus: 'marking' }, { merge: true });
      return true;
    });
    if (!claimed) return;
    try {
      // Resolve identity from the server-owned student record, never from form fields.
      const requestedUid = String(submission.studentId || submission.uid || submission.userId || '').trim();
      const pathSegments = snap.ref.path.split('/');
      const pathCode = pathSegments.length === 4 && pathSegments[2] !== 'posts' ? pathSegments[2] : '';
      const serverCode = String(job.studentCode || pathCode || '').trim();
      let studentSnap = requestedUid ? await db.collection('students').doc(requestedUid).get() : null;
      if (requestedUid && !studentSnap?.exists) {
        const matches = await db.collection('students').where('uid', '==', requestedUid).limit(1).get();
        studentSnap = matches.docs[0] || null;
      }
      if (!studentSnap?.exists && serverCode) {
        studentSnap = await db.collection('students').doc(serverCode).get();
        for (const field of ['studentCode', 'studentcode']) {
          if (studentSnap?.exists) break;
          const matches = await db.collection('students').where(field, '==', serverCode).limit(1).get();
          studentSnap = matches.docs[0] || null;
        }
      }
      const student = studentSnap?.exists ? studentSnap.data() : null;
      const registeredCode = String(student?.studentCode || student?.studentcode || '').trim();
      const studentId = String(student?.uid || requestedUid || student?.userId || student?.studentId || studentSnap?.id || '').trim();
      if (!registeredCode || !studentId || (requestedUid && studentId !== requestedUid)) {
        throw new Error('Registered student identity unavailable; tutor review required');
      }
      const text = String(submission.submissionText || submission.text || submission.answer || submission.workContent || '').trim();
      const tutorSpeakingWorkbook = job.assignmentKey === 'A1-5.9'
        && (!submission.workbookRevision || submission.workbookRevision === 'a1-5.9-tutor-speaking-v1');
      const emptySubmission = !text;
      let referenceEntry;
      if (emptySubmission || tutorSpeakingWorkbook) {
        referenceEntry = { parts: [], referenceAnswerParts: [], title: assignmentTitle(submission.assignmentTitle, submission.title, job.assignmentKey) };
      } else {
        referenceEntry = await loadReference(job.assignmentKey);
        if (!referenceEntry?.parts) throw new Error('No registered answer key; tutor review required');
        // New submissions may carry their immutable marking-key revision; never grade them against a changed key.
        const versionProblem = referenceVersionProblem(submission, referenceEntry);
        if (versionProblem) throw new Error(versionProblem);
        referenceEntry = familyRecordingReference(referenceEntry, submission, job.assignmentKey);
        referenceEntry = selectSubmittedWorkbookReference(referenceEntry, job.assignmentKey, text);
      }
      const speakingRequired = A1_SPEAKING_REVIEW_ASSIGNMENTS.has(String(job.assignmentKey || "").toUpperCase())
        && (Boolean(referenceEntry.speakingParts?.length) || Object.values(referenceEntry.partGrading || {}).some(part => part.gradingMode === 'tutor_verified_speaking'));
      const serverSpeakingAssessment = speakingRequired
        ? await verifiedSpeakingAssessment(db, text, studentId, job.assignmentKey) : null;
      const markedResult = tutorSpeakingWorkbook
        ? emptySubmission
          ? { status: 'needs_review', score: null, finalScore: null,
              reviewReasons: ['No speaking transcript is available; review any saved recordings.'] }
          : await assessDay19Transcript(callAi, text)
        : emptySubmission ? emptySubmissionResult()
        : await withMarkingTransport(callAi, () => mark({
          submission: { ...submission, id: snap.id, path: snap.ref.path, text },
          submissionText: text, referenceEntry, serverSpeakingAssessment,
        }));
      const result = emptySubmission ? markedResult : holdIncompleteObjectiveResult(markedResult, referenceEntry, text);
      const speakingReviewRequired = !emptySubmission && speakingRequired && !serverSpeakingAssessment;
      const answerReference = resultAnswerReference(referenceEntry, job.assignmentKey);
      const release = !tutorSpeakingWorkbook && !speakingReviewRequired && releasable(result);
      const timestamp = new Date(now()).toISOString();
      const studentCode = registeredCode;
      if (!studentCode || !studentId) throw new Error('Student identity missing; tutor review required');
      const scoreId = `${studentCode}__${job.assignmentKey}`.replace(/[/#?[\]]+/g, '_');
      const scoreRef = db.collection('scores').doc(scoreId);
      await db.runTransaction(async tx => {
        const fresh = (await tx.get(jobRef)).data();
        const existingScore = await tx.get(scoreRef);
        const currentSubmission = (await tx.get(submissionRef)).data();
        if (fresh.token !== token || fresh.status === 'voided_reassessment' || currentSubmission.reassessmentVoided || currentSubmission.markingStatus === 'marked') return;
        // A saved score for this exact, already-published automatic attempt is
        // not a *second* attempt requiring teacher approval. Respect the saved
        // result and never recreate the Sheet outbox or notification.
        const previous = existingScore.exists ? existingScore.data() || {} : null;
        const existingSameAttempt = Boolean(previous
          && previous.source === 'automatic_course_marking'
          && previous.submissionPath === snap.ref.path
          && !previous.reviewedByTutor && !previous.manualScoreOverride
          && !previous.tutorReviewed && !previous.reviewedBy
          && Number.isFinite(Number(previous.score))
          && Number(previous.score) === Number(result.finalScore ?? result.score));
        const previousSubmission = previous?.submissionPath
          && previous.submissionPath !== snap.ref.path
          && /^submissions\/[^/]+(?:\/[^/]+\/[^/]+)?$/.test(previous.submissionPath)
          ? (await tx.get(db.doc(previous.submissionPath))).data() : null;
        const replacesFailed = replacesFailedAttempt(previous, submission, snap.ref.path, previousSubmission);
        const publish = release && (!existingScore.exists || existingSameAttempt || replacesFailed);
        const status = publish ? 'marked' : 'needs_review';
        const publicationReviewReasons = publish ? [] : tutorSpeakingWorkbook ? result.reviewReasons : [
          ...(!result.incompleteAssessment && (Number(result.finalScore ?? result.score) < 60 || result.passed === false || result.writingMinimumMet === false) ? ['Failed assessment requires tutor review before publication.'] : []),
          ...(result.incompleteAssessment ? ['A required workbook section was not submitted or scored; the assessment is incomplete and has no final pass/fail status.'] : []),
          ...(speakingReviewRequired ? ['Speaking checkpoint requires verified server assessment or tutor review; student-supplied score is not authoritative.'] : []),
          ...(existingScore.exists && !existingSameAttempt && !replacesFailed ? ['An existing score is saved for this assignment; automatic marking cannot overwrite it.'] : []),
          ...(result.status !== 'marked' && !(result.reviewReasons || []).length && !result.incompleteAssessment ? ['The marking pipeline requested tutor review.'] : []),
          ...(!Number.isFinite(Number(result.confidence)) || Number(result.confidence) < 0.8 ? ['AI confidence is below the automatic-release threshold.'] : []),
          ...(result.consistencyWarnings || []).map(value => typeof value === 'string' ? value : value.message || value.code || 'Marking consistency warning.'),
          ...(result.reviewReasons || []).map(value => typeof value === 'string' ? value : value.message || value.code || 'Marking validation requires review.'),
          ...(result.secondExaminer?.requiresTutorReview && !(result.reviewReasons || []).some(reason => reason?.source === 'second_examiner') ? ['The second examiner requested tutor review.'] : []),
          ...scoreProblems(result),
          ...(!result.incompleteAssessment && ((result.finalScore ?? result.score) == null || !Number.isFinite(Number(result.finalScore ?? result.score))) ? ['A valid final score is unavailable.'] : []),
        ];
        tx.set(db.collection('markingResults').doc(snap.id), clean({
          ...submission, submissionId: snap.id, submissionPath: snap.ref.path,
          studentId, studentCode, studentName: student.name || student.fullName || student.studentName || [student.firstName, student.lastName].filter(Boolean).join(' ') || submission.studentName || submission.name || '', assignmentId: job.assignmentKey,
          assignmentTitle: assignmentTitle(submission.assignmentTitle, submission.title, referenceEntry.title, job.assignmentKey),
          result, answerReference, status, publicationReviewReasons, publicationStatus: publish ? 'published' : 'awaiting_approval', finalScore: result.finalScore ?? result.score, feedback: result.feedback,
          sentToStudent: publish, source: 'automatic_course_marking', createdAt: timestamp, updatedAt: timestamp,
        }));
        tx.set(db.collection('aiMarkingAudit').doc(idForPath(snap.ref.path)), clean({
          submissionId: snap.id, submissionPath: snap.ref.path, submission,
          referenceEntry, referenceVersion: referenceEntry.version || referenceEntry.updatedAt || '',
          result, status, publicationReviewReasons, automatic: true, createdAt: timestamp,
          ...(publish && replacesFailed ? { replacedScore: previous } : {}),
        }));
        tx.set(submissionRef, clean({
          markingStatus: status, markingUpdatedAt: timestamp,
          ...(publish ? {
            finalScore: existingSameAttempt ? previous.score : (result.finalScore ?? result.score),
            aiFeedback: existingSameAttempt ? (previous.comments || previous.feedback || result.feedback) : result.feedback,
            feedbackSentToStudent: true, resultUrl: RESULTS_URL, automaticMarking: true,
          } : {}),
        }), { merge: true });
        tx.set(jobRef, { status, publicationReviewReasons, completedAt: timestamp, leaseUntil: 0 }, { merge: true });
        // An idempotent reconciliation must not overwrite an existing score,
        // repeat a notification, or create a second Sheet sync.
        if (!publish || existingSameAttempt) return;
        const row = clean({
          language: "german", studentcode: studentCode, studentCode, studentId,
          studentEmail: student.email || student.studentEmail || '',
          studentName: student.name || student.fullName || student.studentName || [student.firstName, student.lastName].filter(Boolean).join(' ') || submission.studentName || submission.name || '', name: student.name || student.fullName || student.studentName || [student.firstName, student.lastName].filter(Boolean).join(' ') || submission.studentName || submission.name || '',
          assignment: assignmentTitle(submission.assignmentTitle, submission.title, submission.assignment,
            referenceEntry.title, job.assignmentKey),
          assignment_id: job.assignmentKey, assignmentId: job.assignmentKey,
          score: result.finalScore ?? result.score, comments: result.feedback,
          ...(replacesFailed ? {
            previousScore: previous.score, previousSubmissionPath: previous.submissionPath || '',
            markingHistory: [...(Array.isArray(previous.markingHistory) ? previous.markingHistory : []), {
              score: previous.score, comments: previous.comments || previous.feedback || '',
              submissionPath: previous.submissionPath || '', source: previous.source || '',
              savedAt: previous.updatedAt || previous.createdAt || previous.date || '',
            }].slice(-5),
          } : {}),
          passed: result.passed, passStatus: result.passStatus, writingMinimumMet: result.writingMinimumMet,
          markingRubricVersion: result.markingRubricVersion,
          objectiveScore: result.objectiveScore, objectiveCorrect: result.objectiveCorrect, objectiveTotal: result.objectiveTotal,
          writingScore: result.writingScore, writingScorePercent: result.writingScorePercent, maxWritingScore: result.maxWritingScore,
          speakingScore: result.speakingScore, maxSpeakingScore: result.maxSpeakingScore, speakingAssessmentId: result.speakingAssessmentId,
          date: timestamp, createdAt: timestamp, updatedAt: timestamp, level: job.level,
          link: RESULTS_URL, source: 'automatic_course_marking', dedupe_id: scoreId,
          objective_score: result.objectiveScore ?? '', objective_correct: result.objectiveCorrect ?? '',
          objective_total: result.objectiveTotal ?? '', writing_score: result.writingScorePercent ?? result.writingScore ?? '',
          corrections: JSON.stringify(result.corrections || []), sheetSaved: false,
          submissionId: snap.id, submissionPath: snap.ref.path,
          answerReferenceId: answerReference ? idForPath(snap.ref.path) : "",
          ...(Number.isFinite(timestampMillis(submission.resubmittedAt || submission.submittedAt
            || submission.createdAt || submission.timestamp || submission.date))
            ? { submissionSubmittedAt: new Date(timestampMillis(submission.resubmittedAt || submission.submittedAt
              || submission.createdAt || submission.timestamp || submission.date)).toISOString() } : {}),
        });
        tx.set(scoreRef, row);
        if (answerReference) tx.set(db.collection('publishedAnswerReferences').doc(idForPath(snap.ref.path)), {
          studentId, ...answerReference,
        });
        // Persist the same inbox event used by tutor marking, atomically with the score.
        // The existing notification consumer mirrors it and delivers device push.
        const notificationId = idForPath(snap.ref.path);
        const score = Number(row.score);
        const passed = typeof result.passed === 'boolean'
          ? result.passed : result.writingMinimumMet !== false && score >= 60;
        const body = `Score: ${score}/100 · ${passed ? 'Passed' : 'Needs improvement'}. Open Results to read your feedback and correction points.`;
        const notification = {
          type: 'Scores', category: 'feedback', title: 'Your assignment has been marked',
          body, message: body, timestamp: now(), createdAt: timestamp, sentAt: timestamp,
          route: '/campus/results', source: 'automatic_course_marking',
          studentCode: studentCode.toLowerCase(), studentCodeOriginal: studentCode,
          studentName: row.studentName, assignment: row.assignment, assignmentId: job.assignmentKey,
          level: job.level, score, status: passed ? 'passed' : 'needs_improvement', read: false,
          data: { type: 'marked_assignment', category: 'feedback', route: '/campus/results',
            assignmentId: job.assignmentKey, submissionId: snap.id, score: String(score),
            status: passed ? 'passed' : 'needs_improvement' },
        };
        tx.set(db.collection('studentNotifications').doc(notificationId), notification);
        tx.set(db.doc(`${studentSnap.ref.path}/notifications/${notificationId}`), notification);
        tx.create(db.collection('automaticScoreSync').doc(idForPath(snap.ref.path)), { row, scorePath: scoreRef.path, status: 'pending', attempts: 0 });
      });
    } catch (error) {
      // Retry transport/AI outages through the existing Firebase event retry policy.
      // Incorrect keys, grading ambiguity, missing identity and exhausted attempts stay in tutor review.
      const transient = isTransientMarkingError(error);
      await db.runTransaction(async tx => {
        const fresh = (await tx.get(jobRef)).data();
        if (fresh.token !== token || fresh.status === 'voided_reassessment') return;
        const retry = transient && Number(fresh.attempts || 0) < 2;
        const status = retry ? 'pending' : 'needs_review';
        const message = String(error?.message || error || 'Unknown marking failure').slice(0, 500);
        const errorKind = transient ? 'temporary_service_failure' : 'marking_validation';
        const timestamp = new Date(now()).toISOString();
        // A failure before an AI result (missing key, identity, service outage)
        // must still be visible in Admin's AI-marking tab. The previous flow only
        // changed the job status, leaving the AI review list empty.
        const reviewRef = db.collection('markingResults').doc(snap.id);
        const existingReview = retry ? null : await tx.get(reviewRef);
        tx.set(jobRef, { status, error: message, errorKind,
          lastErrorAt: timestamp, leaseUntil: 0 }, { merge: true });
        tx.set(submissionRef, { markingStatus: status }, { merge: true });
        if (!retry && !existingReview.exists) {
          const reason = 'Automatic marking could not finish: ' + message;
          tx.set(reviewRef, clean({
            submissionId: snap.id, submissionPath: snap.ref.path,
            studentId: submission.studentId || submission.uid || submission.userId || '',
            studentCode: job.studentCode || submission.studentCode || submission.studentcode || '',
            studentName: submission.studentName || submission.name || '',
            level: job.level, assignmentId: job.assignmentKey,
            assignmentTitle: assignmentTitle(submission.assignmentTitle, submission.title, job.assignmentKey),
            status: 'needs_review', publicationStatus: 'awaiting_approval', sentToStudent: false,
            publicationReviewReasons: [reason], errorKind, attempts: fresh.attempts || 0,
            result: { status: 'needs_review', reviewReasons: [reason] },
            source: 'automatic_course_marking', createdAt: timestamp, updatedAt: timestamp,
          }));
        }
      });
      if (transient) {
        // On the second failure the job becomes needs_review; do not make unbounded AI calls.
        const final = (await jobRef.get()).data();
        if (final?.status === 'pending') throw error;
      }
    }
  };
}

function createScoreSyncWorker({ db, config, post = fetch }) {
  return async event => {
    const ref = event.data.ref;
    const job = (await ref.get()).data();
    if (!job) return;
    const updateSheetStatus = async sheetDelivery => {
      if (job.source === 'swahili_tutor' && job.reviewPath && job.reviewedAt) {
        await updateSwahiliDeliveryStatus(db, db.doc(job.reviewPath), job.reviewedAt, { sheetDelivery });
      }
    };
    if (job.status === 'synced' || job.status === 'needs_review') {
      await updateSheetStatus(job.status === 'synced' ? 'synced' : 'failed');
      return;
    }
    const attempts = Number(job.attempts || 0) + 1;
    await ref.set({ attempts }, { merge: true });
    try {
      const settings = config();
      if (!settings.url || !settings.token) throw new Error('Score Sheet webhook is not configured');
      // Read the latest saved score so a later tutor correction wins over a retry.
      const score = await db.doc(job.scorePath).get();
      if (!score.exists) throw new Error('Saved score is missing');
      const { answerReferenceId, ...row } = score.data();
      const { body: receipt } = await upsertScoreRows(settings, { rows: [row], eventId: ref.id }, post);
      const batch = db.batch();
      batch.set(ref, { status: 'synced', receipt: clean(receipt) }, { merge: true });
      batch.set(db.doc(job.scorePath), { sheetSaved: true }, { merge: true });
      if (job.source === 'course_speaking_mock') {
        batch.set(db.doc(job.scorePath), { sheetSyncStatus: 'complete', sheetSyncError: '', sheetSyncLeaseUntil: 0 }, { merge: true });
      }
      await batch.commit();
    } catch (error) {
      await ref.set({ status: attempts >= 5 ? 'needs_review' : 'pending', error: String(error.message).slice(0, 500) }, { merge: true });
      await updateSheetStatus(attempts >= 5 ? 'failed' : 'retrying');
      if (attempts < 5) throw error;
      return;
    }
    await updateSheetStatus('synced');
  };
}
module.exports = { idForPath, eligible, releasable, emptySubmissionResult, selectSubmittedWorkbookReference, missingObjectiveSubmissionParts, holdIncompleteObjectiveResult, replacesFailedAttempt, createCourseMarkingWorker, createScoreSyncWorker };
