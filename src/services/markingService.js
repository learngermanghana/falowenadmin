import { markDay2V3Introduction } from "../utils/a1Day2IntroductionMarking.js";
import { markVerifiedSpeakingSubmission } from "../utils/verifiedSpeakingMarking.js";
import { familyRecordingReference } from "../utils/a1FamilyRecordingReference.js";
import { computeObjectiveScore } from "../utils/objectiveMarking.js";
import { missingA1123Letters } from "../utils/a1WritingTaskEvidence.js";
import { mergeObjectiveScore } from "../utils/markingReview.js";
import { markingConsistencyWarnings, reconcileMarkingQuality, verifiedObjectiveZero } from "../utils/markingQuality.js";
import { stripMarkingEmojis, stripMarkingWorkflowFeedback } from "../utils/markingFeedbackText.js";
import { doc, setDoc } from "firebase/firestore";
import { db } from "../firebase.js";
import {
  buildTutorCalibrationEvent,
  compareExaminerResults,
  a2Day4WritingDeltaThreshold,
  ensureExplicitWritingLabel,
  hasLikelyUnlabelledWritingBeforeObjective,
  hasWritingEvidence,
} from "../utils/markingIntelligence.js";
import {
  applyQuestionAwareWritingGuard,
  enrichOptionsWithQuestionAwareWritingTask,
} from "../utils/questionAwareWritingMarking.js";
import { canonicalCourseReference } from "../utils/canonicalCourseReference.js";
import { loadLiveMarkingContract } from "./liveMarkingContractService.js";
import * as base from "./markingServiceBase.js";
import { withResubmissionComparison } from "../utils/resubmissionFeedback.js";
import { sanitizeFirestoreData } from "../utils/firestoreSanitizer.js";
import { dedupeRepeatedFeedback } from "../utils/feedbackPolicy.js";

export * from "./markingServiceBase.js";

const BLOCKED_SCORE_MESSAGE = "Score save blocked because the final score is 0 or invalid. Please retry the marking before saving.";

function normalizeStudentCode(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function hasUsableStudentCode(row = {}) {
  const code = normalizeStudentCode(row.studentCode || row.studentcode || row.code);
  if (!code) return false;

  return !new Set([
    "nocode",
    "unknown",
    "unknownstudent",
    "undefined",
    "null",
    "missing",
  ]).has(code);
}

function normalizePercent(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return null;
  return Math.max(0, Math.min(100, Math.round(numeric)));
}

function scoreValueFromResult(result = {}) {
  return result.finalScore ?? result.score ?? null;
}

function writingScoreValueFromResult(result = {}) {
  return normalizePercent(
    result.writingScorePercent
      ?? result.writingScore
      ?? result.writing?.score
      ?? result.ai?.writingScorePercent
      ?? result.ai?.writingScore,
  );
}

function hasSuspiciousZeroWriting(result = {}) {
  return Boolean(result.ai?.suspiciousWritingZero)
    || writingScoreValueFromResult(result) === 0
      && Number(result.taskCompletion?.completed || 0) > 0
      && Number(result.taskCompletion?.completed || 0) >= Number(result.taskCompletion?.total || 0);
}

function isBlockedScore(value) {
  if (value === "" || value === null || value === undefined) return true;
  const numeric = Number(value);
  return !Number.isFinite(numeric) || numeric <= 0;
}

function assertSavableScore(value, evidence = {}) {
  if (value !== null && value !== "" && value !== undefined && Number(value) === 0 && verifiedObjectiveZero({ ...evidence, finalScore: value })) return 0;
  if (!isBlockedScore(value)) return Number(value);
  const saveError = new Error(BLOCKED_SCORE_MESSAGE);
  saveError.code = "MARKING_SCORE_BLOCKED";
  saveError.score = value;
  throw saveError;
}

function savedScoreLabel(receipt = {}, fallbackScore) {
  const numeric = Number(receipt?.row?.score ?? fallbackScore);
  return Number.isFinite(numeric) ? `${Math.round(numeric)}/100` : "unknown score";
}

function withConfirmedScoreMessage(target = {}, scoreLabel) {
  if (!target || typeof target !== "object") return target;
  const prefix = target.success ? `Score saved: ${scoreLabel}.` : `Score attempted: ${scoreLabel}.`;
  const message = String(target.message || "").trim();
  return {
    ...target,
    message: message ? `${prefix} ${message}` : prefix,
  };
}

function stripBoldMarkdown(value = "") {
  return String(value || "").replace(/\*\*/g, "");
}

function cleanLegacyObjectiveTail(feedback = "") {
  let text = String(feedback || "");

  // The old browser-side fallback appended this after the new smart feedback:
  // "Objective score: ... Review these exact answers: ...". Keep the structured
  // 📌/📊/🛠 feedback and remove only the legacy tail.
  text = text.replace(
    /\s*Objective score:\s*\d+\s*\/\s*\d+\s*correct\s*\(\s*\d+\s*%\s*\)\.\s*Review these exact answers:[\s\S]*$/i,
    "",
  );
  text = text.replace(
    /\s*Objective score:\s*\d+\s*\/\s*\d+\s*correct\s*\(\s*\d+\s*%\s*\)\.\s*All objective answers were correct\.\s*$/i,
    "",
  );

  return text;
}

function cleanDuplicateWritingScores(feedback = "", result = {}) {
  let text = String(feedback || "");
  const writingPercent = normalizePercent(result.writingScorePercent ?? result.writingScore);

  if (writingPercent === null) {
    return text;
  }

  const hasWritingHeader = /✍️\s*Writing feedback/i.test(text);
  if (!hasWritingHeader) {
    return text;
  }

  // Remove every AI-generated "Writing score: NN%" phrase, then write one
  // trusted score from the structured marking result. This prevents cases like
  // "Writing score: 60% ... Writing score: 71%" appearing together.
  text = text.replace(/\bWriting score:\s*\d+\s*%\s*\.?/gi, "");
  text = text.replace(
    /✍️\s*Writing feedback\s*-?\s*/i,
    `✍️ Writing feedback - Writing score: ${writingPercent}% `,
  );

  return text;
}

function sanitizeFeedback(feedback = "", result = {}) {
  return dedupeRepeatedFeedback(
    cleanDuplicateWritingScores(cleanLegacyObjectiveTail(stripBoldMarkdown(feedback)), result)
      .replace(/[ \t]{2,}/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim(),
  );
}

function sanitizeMarkingResult(result = {}) {
  const feedback = sanitizeFeedback(result.feedback || "", result);
  return {
    ...result,
    feedback,
    improvementSummary: stripMarkingWorkflowFeedback(stripMarkingEmojis(stripBoldMarkdown(result.improvementSummary || ""))) || feedback,
    aiOriginalFeedback: stripMarkingEmojis(result.aiOriginalFeedback || ""),
  };
}

function withReviewReason(result = {}, { code, message, source = "marking_service" } = {}) {
  if (!message) return result;
  const existing = Array.isArray(result.reviewReasons) ? result.reviewReasons : [];
  const next = [...existing, { code: code || "marking_review", message, source }];
  const seen = new Set();
  return {
    ...result,
    reviewReasons: next.filter((item) => {
      const key = `${item?.code || ""}|${item?.message || item?.reason || item || ""}`.toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    }),
  };
}

// A missing AI writing grade must never be silently converted into an
// objective-only failure on a workbook that explicitly requires Schreiben.
function holdUnscoredRequiredWriting(result = {}, referenceEntry = {}) {
  const writingParts = Array.isArray(referenceEntry.writingParts) ? referenceEntry.writingParts : [];
  if (!writingParts.length) return result;
  const score = result.writingScorePercent ?? result.writingScore;
  if (score !== null && score !== undefined && score !== "" && Number.isFinite(Number(score))) return result;
  return withReviewReason({
    ...result, status: "needs_review", shouldSendAutomatically: false,
    incompleteAssessment: true, missingRequiredParts: writingParts,
    passed: false,
  }, {
    code: "required_writing_unscored",
    message: "This assignment requires Schreiben, but no reliable writing mark was produced. Tutor review is required; do not publish the objective-only score as a final result.",
    source: "writing_marking_contract",
  });
}

function finalizeMarkingResult(result = {}, submission = {}) {
  const warnings = markingConsistencyWarnings(result, submission);
  return sanitizeMarkingResult(withResubmissionComparison({ ...result, consistencyWarnings: warnings, shouldSendAutomatically: false, ...(warnings.length ? { status: "needs_review" } : {}) }, submission));
}

function safeFirestoreId(value) {
  return String(value || "")
    .trim()
    .replace(/[/#?[\]]+/g, "_")
    .replace(/_{2,}/g, "_");
}

function primaryConfidence(result = {}) {
  const value = Number(result.confidence);
  return Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0.5;
}

async function prepareMarkingOptions(options = {}) {
  const originalText = options.submissionText || options.submission?.text || "";
  const preparedText = ensureExplicitWritingLabel(originalText);
  const assignmentKey = options.referenceEntry?.assignmentKey
    || options.referenceEntry?.assignment_id
    || options.submission?.assignmentKey || options.submission?.assignmentId || "";
  const canonical = canonicalCourseReference(assignmentKey);
  if (canonical) options = { ...options, referenceEntry: canonical };
  // On each marking, read the deployed learner's staff-only contract. Failing
  // to fetch never authorizes using unverified keys from a public document.
  const live = await loadLiveMarkingContract(assignmentKey, {
    ...(options.referenceEntry || {}), assignmentKey,
  });
  return {
    ...enrichOptionsWithQuestionAwareWritingTask({
      ...options,
      submissionText: preparedText,
      referenceEntry: familyRecordingReference(live?.referenceEntry || options.referenceEntry,
        { ...(options.submission || {}), submissionText: originalText }, assignmentKey),
    }),
    learnerContractWarning: live?.warning || "",
    learnerContractSourceVersion: live?.sourceVersion || "",
  };
}

function routeMissedWritingToReview(result = {}, submissionText = "") {
  if (!hasLikelyUnlabelledWritingBeforeObjective(submissionText) || hasWritingEvidence(result)) return result;

  const objectiveScore = normalizePercent(result.objectiveScore);
  const safeFinalScore = objectiveScore ?? normalizePercent(scoreValueFromResult(result)) ?? 0;
  const warning = "A writing section was detected before the objective parts, but no reliable writing score was returned. The writing score was not treated as zero; tutor review is required.";

  return sanitizeMarkingResult(withReviewReason({
    ...result,
    score: safeFinalScore,
    finalScore: safeFinalScore,
    writingScore: null,
    writingScorePercent: null,
    status: "needs_review",
    shouldSendAutomatically: false,
    feedback: [result.feedback, warning].filter(Boolean).join(" "),
    improvementSummary: [result.improvementSummary, warning].filter(Boolean).join(" "),
    ai: {
      ...(result.ai || {}),
      unlabelledWritingDetected: true,
      writingScoreMissing: true,
    },
  }, {
    code: "writing_score_missing",
    message: warning,
    source: "writing_detection",
  }));
}

function reconcileExaminerObjectives(result, options, text) {
  if (!options.referenceEntry) return result;
  const objective = computeObjectiveScore(options.referenceEntry, text);
  if (!objective.totalCount && !(Array.isArray(options.referenceEntry.referenceAnswerParts) && options.referenceEntry.referenceAnswerParts.length===0 && options.referenceEntry.writingParts?.length)) return result;
  return mergeObjectiveScore({
    ...result,
    level: result.level || options.referenceEntry.level || options.submission?.level,
    assignmentKey: result.assignmentKey || options.referenceEntry.assignmentKey || options.submission?.assignmentKey,
  }, objective);
}

async function requestSecondExaminer(options = {}) {
  const originalText = options.submissionText || options.submission?.text || "";
  const payload = {
    submission: options.submission || {},
    referenceEntry: options.referenceEntry || null,
    assignmentKey: options.referenceEntry?.assignmentKey || options.submission?.assignmentKey || options.submission?.assignmentId || "",
    level: options.referenceEntry?.level || options.submission?.level || "",
    submissionText: ensureExplicitWritingLabel(originalText),
    markingMode: "second_examiner",
    secondExaminerInstruction: "Act as an independent second German examiner. Re-mark from scratch using the same answer key and rubric; never copy the first examiner. Evaluate each requested writing point separately, then language quality. At A2, isolated noun-capitalization or punctuation errors are minor when meaning stays clear: do not deduct as though a required content point were missing. For A2 future-plan emails, distinguish content completion from language accuracy: credit clear study or career plans, personal wishes and questions to a friend even with understandable grammar mistakes. Apply deductions only to the relevant rubric dimension and explain substantive language deductions with quotations. A confirmed missing point merits a content deduction, not by itself an uncertainty flag. Report genuine missing points, confusing language, and the concrete reason for any tutor-review request. Return your own evidence-based result.",
  };

  const response = await fetch("/api/marking/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || body?.status === "error") {
    throw new Error(body?.message || "Second examiner request failed");
  }

  return reconcileExaminerObjectives(applyQuestionAwareWritingGuard(
    sanitizeMarkingResult(body.result || body),
    options,
    originalText,
  ), options, originalText);
}

function mergeSecondExaminer(primary = {}, secondary = null, error = null, assignmentKey = "") {
  const primaryScore = normalizePercent(scoreValueFromResult(primary));

  if (!secondary) {
    const secondExaminer = {
      enabled: true,
      status: "unavailable",
      primaryScore,
      secondaryScore: null,
      scoreDelta: null,
      agreement: "unknown",
      requiresTutorReview: true,
      error: String(error?.message || error || "Second examiner unavailable"),
    };
    return withReviewReason({
      ...primary,
      verifiedAiScore: primaryScore,
      status: "needs_review",
      shouldSendAutomatically: false,
      secondExaminer,
      ai: { ...(primary.ai || {}), secondExaminer },
    }, {
      code: "second_examiner_unavailable",
      message: "The independent second examiner was unavailable, so tutor review is required.",
      source: "second_examiner",
    });
  }

  const comparison = compareExaminerResults(primary, secondary, {
    writingDeltaThreshold: a2Day4WritingDeltaThreshold(primary, secondary, assignmentKey),
    assignmentKey,
  });
  const agreementConfidence = comparison.scoreDelta === null
    ? 0.5
    : Math.max(0.35, Math.min(1, 1 - (comparison.scoreDelta / 50)));
  const confidence = Math.min(primaryConfidence(primary), primaryConfidence(secondary), agreementConfidence);
  const scoreDisagreement = (comparison.scoreDelta ?? 0) > comparison.scoreDeltaThreshold
    || (comparison.writingScoreDelta ?? 0) > comparison.writingDeltaThreshold;
  const secondExaminer = {
    ...comparison,
    status: comparison.requiresTutorReview
      ? scoreDisagreement ? "disagreed" : "review_flagged"
      : "agreed",
  };

  const merged = {
    ...primary,
    verifiedAiScore: primaryScore,
    confidence: Number(confidence.toFixed(2)),
    status: comparison.requiresTutorReview ? "needs_review" : comparison.confirmedOmission ? "marked" : primary.status,
    shouldSendAutomatically: !comparison.requiresTutorReview && (comparison.confirmedOmission || Boolean(primary.shouldSendAutomatically)),
    ...(comparison.confirmedOmission && !comparison.requiresTutorReview ? {
      reviewReasons: primary.reviewReasons.filter(reason => !["missing_task_points","partial_task_points"].includes(reason.code)),
    } : {}),
    secondExaminer,
    ai: { ...(primary.ai || {}), secondExaminer },
  };
  return comparison.requiresTutorReview
    ? withReviewReason(merged, {
      code: scoreDisagreement ? "second_examiner_disagreement" : "second_examiner_review_flag",
      message: scoreDisagreement
        ? `Independent examiners disagree beyond score thresholds (score delta: ${comparison.scoreDelta ?? "unknown"}, writing delta: ${comparison.writingScoreDelta ?? "unknown"}); tutor review required.`
        : comparison.hardSecondaryReviewSignal
          ? "The second examiner confirms that a required writing point may be missing or uncertain; tutor review is needed for that writing evidence, not because the examiners' scores disagree."
          : "The second examiner needs tutor review because of incomplete scores or low confidence.",
      source: "second_examiner",
    })
    : merged;
}

function hasTutorDecisionMarker(result = {}) {
  return Object.prototype.hasOwnProperty.call(result, "manualOverride");
}

function enrichTutorCalibration(result = {}) {
  if (!hasTutorDecisionMarker(result)) return result;

  const aiScore = result.secondExaminer?.primaryScore ?? result.verifiedAiScore ?? result.aiOriginalScore ?? null;
  const calibration = buildTutorCalibrationEvent({
    aiScore,
    tutorScore: scoreValueFromResult(result),
    aiFeedback: result.aiOriginalFeedback || "",
    tutorFeedback: result.feedback || "",
    secondExaminer: result.secondExaminer || null,
    source: result.tutorCalibration?.source || "marking_page",
  });

  return {
    ...result,
    manualOverride: calibration.manualOverride,
    tutorCalibration: calibration,
  };
}

async function syncIntelligenceAudit({ submissionId, submissionPath, result = {} } = {}) {
  if (!result.secondExaminer && !result.tutorCalibration) return;
  const safeId = safeFirestoreId(submissionId || submissionPath || "");
  if (!safeId) return;

  const patch = {
    updatedAt: new Date().toISOString(),
  };
  if (result.secondExaminer) {
    patch.secondExaminer = result.secondExaminer;
    patch.examinerAgreement = result.secondExaminer.agreement || null;
    patch.secondExaminerRequiresTutorReview = Boolean(result.secondExaminer.requiresTutorReview);
  }
  if (result.tutorCalibration) {
    patch.tutorCalibration = result.tutorCalibration;
    patch.manualOverride = Boolean(result.tutorCalibration.manualOverride);
  }

  await setDoc(doc(db, "aiMarkingAudit", safeId), sanitizeFirestoreData(patch), { merge: true });
}

export async function loadSubmissions(options = {}) {
  const rows = await base.loadSubmissions(options);
  return rows.filter(hasUsableStudentCode);
}

export async function markSubmissionWithAI(options = {}) {
  if (options.serverSpeakingAssessment) return markVerifiedSpeakingSubmission(options);
  const originalSubmissionText = options.submissionText || options.submission?.text || "";
  const finalSubmission = { ...(options.submission || {}), text: originalSubmissionText };
  const preparedOptions = await prepareMarkingOptions(options);
  const reference = preparedOptions.referenceEntry;
  const withPublishedContractAudit = (result) => {
    const versioned = preparedOptions.learnerContractSourceVersion
      ? { ...result, learnerContractSourceVersion: preparedOptions.learnerContractSourceVersion }
      : result;
    if (!preparedOptions.learnerContractWarning) return versioned;
    return withReviewReason({
      ...versioned, status: "needs_review", shouldSendAutomatically: false,
    }, {
      code: "learner_answer_key_disagreement",
      message: preparedOptions.learnerContractWarning,
      source: "learner_marking_contract",
    });
  };
  // This fixed five-point beginner task needs no independent AI score.
  const day2 = reference && markDay2V3Introduction(reference, originalSubmissionText,
    options.submission?.assignmentKey || options.submission?.assignmentId || "");
  if (day2) return withPublishedContractAudit(finalizeMarkingResult(day2, finalSubmission));
  if (reference && Array.isArray(reference.writingParts) && reference.writingParts.length === 0
    && !hasLikelyUnlabelledWritingBeforeObjective(originalSubmissionText)
    && !/\b(?:schreiben|writing)\b/i.test(originalSubmissionText)) {
    const objective = computeObjectiveScore(reference, originalSubmissionText);
    if (objective.totalCount > 0) {
      const exact = mergeObjectiveScore({ level: reference.level || options.submission?.level, assignmentKey: reference.assignmentKey || reference.assignment_id, writingScore: null, writingScorePercent: null, confidence: 1, status: "marked" }, objective);
      return withPublishedContractAudit(sanitizeMarkingResult(reconcileMarkingQuality(exact, objective, { ...(options.submission || {}), text: originalSubmissionText }, { wordTarget: options.feedbackWordTarget })));
    }
  }

  const holdIncompleteLetters = (result) => {
    if(reference?.assignmentKey !== "A1-12.3") return result;
    const missing=missingA1123Letters(originalSubmissionText);
    // Only use this completeness check for explicitly labelled submissions;
    // older two-letter pasted text may use a different layout.
    if(!/^\s*(?:teil|tiel|part)\s*[12]\b/im.test(originalSubmissionText)||!missing.length)return result;
    return withReviewReason({...result,suggestedScore:result.suggestedScore??result.finalScore??result.score??null,score:null,finalScore:null,passed:null,incompleteAssessment:true,missingRequiredParts:missing,status:"needs_review",shouldSendAutomatically:false},{code:"missing_required_writing_parts",message:"Incomplete writing: "+missing.map(p=>p.replace("teil","Teil ")).join(", ")+" has no substantive letter. Complete the missing letter before a final score is released."});
  };
  const finalizeVerified = (result) => holdIncompleteLetters(finalizeVerifiedCore(result));
  const finalizeVerifiedCore = (result) => {
    if (!reference || isBlockedScore(scoreValueFromResult(result))) return withPublishedContractAudit(finalizeMarkingResult(result, finalSubmission));
    const objective = computeObjectiveScore(reference, originalSubmissionText);
    const writingExpected = Array.isArray(reference.writingParts) ? reference.writingParts.length > 0 : hasWritingEvidence(result);
    const cleaned = writingExpected ? result : { ...result, writingScore: null, writingScorePercent: null };
    return withPublishedContractAudit(holdUnscoredRequiredWriting(finalizeMarkingResult(reconcileMarkingQuality(mergeObjectiveScore(cleaned, objective), objective, { ...(options.submission || {}), text: originalSubmissionText }, {
      writingExpected, wordTarget: options.feedbackWordTarget,
    }), finalSubmission), reference));
  };

  let primary = applyQuestionAwareWritingGuard(
    sanitizeMarkingResult(await base.markSubmissionWithAI(preparedOptions)),
    preparedOptions,
    originalSubmissionText,
  );
  if (isBlockedScore(scoreValueFromResult(primary)) || hasSuspiciousZeroWriting(primary)) {
    console.warn("AI marking returned a zero/invalid final or writing score. Retrying once before allowing any save.", {
      score: scoreValueFromResult(primary),
      writingScore: writingScoreValueFromResult(primary),
      assignment: options?.submission?.assignment || options?.submission?.assignmentId || options?.submission?.assignmentKey || "",
    });
    primary = applyQuestionAwareWritingGuard(
      sanitizeMarkingResult(await base.markSubmissionWithAI(preparedOptions)),
      preparedOptions,
      originalSubmissionText,
    );
  }

  primary = routeMissedWritingToReview(primary, originalSubmissionText);
  primary = reconcileExaminerObjectives(primary, preparedOptions, originalSubmissionText);

  if (isBlockedScore(scoreValueFromResult(primary)) || !hasWritingEvidence(primary)) {
    return finalizeVerified(primary);
  }

  try {
    const secondary = await requestSecondExaminer(preparedOptions);
    if (hasSuspiciousZeroWriting(primary) && !hasSuspiciousZeroWriting(secondary) && (writingScoreValueFromResult(secondary) || 0) > 0) {
      const recovered = mergeSecondExaminer({
        ...secondary,
        status: "needs_review",
        shouldSendAutomatically: false,
        ai: {
          ...(secondary.ai || {}),
          recoveredFromSuspiciousPrimaryWritingZero: true,
        },
      }, primary);
      return finalizeVerified(withReviewReason({
        ...recovered,
        status: "needs_review",
        shouldSendAutomatically: false,
      }, {
        code: "writing_zero_recovered_by_second_examiner",
        message: "The primary examiner returned an impossible zero writing score; the second examiner recovered a usable score, so tutor review is required.",
        source: "second_examiner",
      }));
    }
    return finalizeVerified(mergeSecondExaminer(primary, secondary, null, reference?.assignmentKey || options.submission?.assignmentKey));
  } catch (error) {
    console.warn("Second examiner unavailable; routing writing submission to tutor review.", {
      assignment: options?.submission?.assignment || options?.submission?.assignmentId || options?.submission?.assignmentKey || "",
      message: error?.message || String(error),
    });
    return finalizeVerified(mergeSecondExaminer(primary, null, error));
  }
}

export async function saveMarkingResult(options = {}) {
  const result = enrichTutorCalibration(options.result || {});
  assertSavableScore(scoreValueFromResult(result), result);
  const response = await base.saveMarkingResult({ ...options, result });

  try {
    await syncIntelligenceAudit({
      submissionId: options.submissionId,
      submissionPath: options.submissionPath,
      result,
    });
  } catch (error) {
    console.warn("Could not sync second-examiner/calibration metadata into AI audit.", error);
  }

  return response;
}

export async function saveScoreRow(options = {}) {
  assertSavableScore(options.score, options.markingDetails || {});
  const original = stripMarkingEmojis(options.comments);
  const comments = stripMarkingWorkflowFeedback(original);
  if (original && !comments) throw new Error("Enter student-specific feedback before saving the final score.");
  const receipt = await base.saveScoreRow({ ...options, comments });
  const scoreLabel = savedScoreLabel(receipt, options.score);

  return {
    ...receipt,
    savedScore: Number(receipt?.row?.score ?? options.score),
    savedScoreLabel: scoreLabel,
    sheet: withConfirmedScoreMessage(receipt.sheet, scoreLabel),
    firestore: withConfirmedScoreMessage(receipt.firestore, scoreLabel),
  };
}