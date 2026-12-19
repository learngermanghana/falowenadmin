const { createHash, randomUUID } = require("node:crypto");
const { isTransientMarkingError } = require("./markingReliability");
const { resolveDayFourAnswerReference } = require("./swahiliResults");
const { SWAHILI_DAY_EIGHT_KEY, SWAHILI_DAY_EIGHT_LESSON, SWAHILI_LEGACY_DAY_EIGHT_WRITING, swahiliDayEightVariant,
  hasCompleteSwahiliDayEightV2, validateSwahiliDayEightReference } = require("./swahiliDayEightContract.mjs");
const writingPrompts = require("./swahili-writing-prompts.json");

const CONTRACT = "swahili-workbook-v1";
const RUBRIC = "swahili-assignment-v2";
const PASS_MARK = 60;
const MIN_CONFIDENCE = 0.8;
const CRITERIA = ["task", "grammar", "vocabulary", "clarity"];

const versionOf = timestamp => Number.isFinite(timestamp?.seconds)
  ? `${timestamp.seconds}:${timestamp.nanoseconds || 0}` : "";
const normalize = value => String(value || "").normalize("NFKC").toLowerCase()
  .trim().replace(/[.!?,;:]+$/u, "").trim().replace(/\s+/gu, " ");
const option = value => normalize(value).match(/^([a-d])(?:\s*\)|$)/u)?.[1];
const list = value => normalize(value).split(/\s*[,;·]\s*|\s+/u).filter(Boolean);
const sameList = (a, b) => list(a).join("|") === list(b).join("|");
// Whole-answer alternatives tied to the exact question. Do not use fuzzy
// matching on numbers or substrings that can accept negated answers.
const marketAlternatives = {
  "reading/read-1": /^(?:(?:juma ni mwanafunzi na )?(?:juma )?anakwend[ae] sokoni(?: asubuhi)? (?:kupata|kununua)|(?:juma )?anakwend[ae] sokoni asubuhi kwa sababu anapata|kwa sababu (?:yeye )?alitaka kununua) matunda na chakula$/u,
  "reading/read-2": /^(?:juma )?ananun(?:ua|ha) maemb[ea] matatu,? machungwa matan[oi] na mayai kumi$/u,
  "reading/read-3": /^(?:juma )?analipa shilingi mia nne na hamsini(?: sokoni)?$/u,
  "reading/read-4": /^(?:juma )?anakaa karibu na dirisha kubwa$/u,
  "reading/read-5": /^(?:juma )?anaomba kikombe cha kahawa na maji(?: kahawani)?$/u,
};
function keyedDecision(lesson, row) {
  if (normalize(row.answer) === normalize(row.expected)) return true;
  // Version-2 Day 15 uses fixed multiple-choice text, not open responses.
  if (lesson === "swahili-day-15" && /^(reading\/daily-v2-read-|listening\/daily-v2-listen-)/.test(row.id)) return false;
  if (option(row.expected) && option(row.answer)) return option(row.expected) === option(row.answer);
  if (lesson === "swahili-day-1" && row.id === "listening/listen-vowels") return sameList(row.answer, row.expected);
  if (lesson === "swahili-day-10" && marketAlternatives[row.id]?.test(normalize(row.answer))) return true;
  if (lesson === "swahili-day-10" && row.id === "listening/onion-quantity" &&
      /^(?:kimoja|viwili|vinne|vitano|sita|saba|vinane|tisa|kumi)$/u.test(normalize(row.answer))) return false;
  return null;
}

function workbookEvidence(work, revisedDayEightReference) {
  const dayEight = work.lessonId === SWAHILI_DAY_EIGHT_LESSON;
  const variant = dayEight && swahiliDayEightVariant(work);
  if (dayEight && !variant) return null;
  const reference = variant === "revised" ? revisedDayEightReference
    : resolveDayFourAnswerReference(work.lessonId, work.readingVersion, work.contentVersion);
  const prompts = variant === "legacy" ? {
    response: SWAHILI_LEGACY_DAY_EIGHT_WRITING,
  } : writingPrompts[work.lessonId];
  if (!reference || !prompts || (work.listeningTeacherLed === true && work.lessonId !== "swahili-day-8") || (work.lessonId === "swahili-day-4" && work.readingVersion !== 2)
      || (work.lessonId === "swahili-day-12" && work.contentVersion !== 3)
      || (work.lessonId === "swahili-day-13" && ![3,4].includes(work.contentVersion))) return null;
  const optionalListeningSkipped = work.lessonId === "swahili-day-1" &&
    !Object.values(work.listeningAnswers || {}).some(value => typeof value === "string" && value.trim());
  const sections = optionalListeningSkipped || variant === "legacy" ? ["reading"] : ["reading", "listening"];
  const objective = sections.flatMap(section =>
    Object.entries(reference[section] || {}).map(([id, key]) => ({
      id: `${section}/${id}`, prompt: key.prompt, expected: key.answer,
      answer: work[`${section}Answers`]?.[id],
    })));
  const writing = Object.entries(prompts).map(([id, prompt]) => ({ id, prompt, answer: work.writing?.[id] }));
  const unexpectedAnswer = ["reading", "listening"].some(section =>
    Object.entries(work[`${section}Answers`] || {}).some(([id, answer]) => typeof answer === "string" &&
      answer.trim() && !Object.hasOwn(reference[section] || {}, id)));
  if (unexpectedAnswer || !objective.length || [...objective, ...writing].some(row => !row.prompt || typeof row.answer !== "string"
      || !row.answer.trim() || row.answer.length > 4000)
      || objective.some(row => typeof row.expected !== "string" || !row.expected.trim())) return null;
  return { referenceVersion: reference.version, objective, writing };
}

function validateExaminer(result, questions, writing, { checkEvidence = true } = {}) {
  const scores = result?.writing;
  if (!result || typeof result.confidence !== "number" || !Number.isFinite(result.confidence) ||
      result.confidence < 0 || result.confidence > 1 || typeof result.feedback !== "string" ||
      !result.feedback.trim() || result.feedback.length > 2500 || typeof result.requiresReview !== "boolean" ||
      !scores || Object.keys(scores).length !== CRITERIA.length ||
      CRITERIA.some(key => !Number.isInteger(scores[key]) || scores[key] < 0 || scores[key] > 5) ||
      !Array.isArray(result.objective) || result.objective.length !== questions.length ||
      (checkEvidence && (!Array.isArray(result.evidence) || result.evidence.length !== writing.length ||
      writing.some(row => {
        const matches = result.evidence.filter(entry => entry?.id === row.id);
        const quote = matches[0]?.quote;
        return matches.length !== 1 || typeof quote !== "string" || !quote.trim() || !row.answer.includes(quote);
      })))) return null;
  const decisions = new Map(result.objective.map(row => [row?.id, row?.correct]));
  if (decisions.size !== questions.length || questions.some(row => typeof decisions.get(row.id) !== "boolean")) return null;
  return { decisions, writingScore: 5 * CRITERIA.reduce((sum, key) => sum + scores[key], 0), result };
}

async function assessSwahiliWorkbook(work, examine, loadReference = async () => null) {
  const revised = swahiliDayEightVariant(work) === "revised";
  if (revised && !hasCompleteSwahiliDayEightV2(work)) return { reason: "missing_reference_or_work" };
  const reference = revised && validateSwahiliDayEightReference(await loadReference(SWAHILI_DAY_EIGHT_KEY));
  if (revised && !reference) return { reason: "missing_reference_or_work" };
  const evidence = workbookEvidence(work, reference);
  if (!evidence) return { reason: "missing_reference_or_work" };
  const undecided = [];
  let exactCorrect = 0;
  for (const row of evidence.objective) {
    const decision = revised ? normalize(row.answer) === normalize(row.expected) : keyedDecision(work.lessonId, row);
    if (decision === null) undecided.push(row);
    else exactCorrect += Number(decision);
  }
  const input = {
    level: work.lessonId.startsWith("swahili-b1-") ? "B1" : "A1",
    lessonId: work.lessonId,
    objective: undecided, writing: evidence.writing.map(row => work.lessonId === "swahili-day-1" && ["vowels", "syllables"].includes(row.id)
      ? { ...row, exactListCorrect: sameList(row.answer, row.id === "vowels" ? "a,e,i,o,u" : "ba,be,bi,bo,bu") } : row),
  };
  const grade = async () => {
    const raw = (await examine(input)) ?? null;
    return { raw, core: validateExaminer(raw, undecided, evidence.writing, { checkEvidence: false }),
      validated: validateExaminer(raw, undecided, evidence.writing) };
  };
  const firstResponse = await grade();
  const secondResponse = await grade();
  const first = firstResponse.validated;
  const second = secondResponse.validated;
  const audit = { referenceVersion: evidence.referenceVersion, rubricVersion: RUBRIC,
    first: firstResponse.raw, second: secondResponse.raw,
    firstValidated: Boolean(first), secondValidated: Boolean(second) };
  const reliable = assessment => assessment && !assessment.result.requiresReview &&
    assessment.result.confidence >= MIN_CONFIDENCE;
  const writingPass = assessment => assessment.writingScore >= PASS_MARK && assessment.result.writing.task >= 3;
  const objectiveScoreFor = assessment => 100 * (exactCorrect +
    [...assessment.decisions.values()].filter(Boolean).length) / evidence.objective.length;
  const passes = assessment => reliable(assessment) && writingPass(assessment) &&
    Math.round((objectiveScoreFor(assessment) + assessment.writingScore) / 2) >= PASS_MARK;
  const sameObjective = (a, b) => undecided.every(row => a.decisions.get(row.id) === b.decisions.get(row.id));
  const agree = (a, b) => Math.abs(a.writingScore - b.writingScore) <= 10 &&
    CRITERIA.every(key => Math.abs(a.result.writing[key] - b.result.writing[key]) <= 1) &&
    undecided.every(row => a.decisions.get(row.id) === b.decisions.get(row.id));
  let pair = [first, second];
  if (!reliable(first) || !reliable(second) || !agree(first, second)) {
    // Only evidence-format defects may be recovered. Validate the substantive
    // fields independently of evidence and retain every original response in
    // the private audit. A malformed quote cannot hide a review flag, low
    // confidence, failing task/score or conflicting objective decision.
    const reason = !reliable(first) ? "uncertain_marking" : "examiner_disagreement";
    if (!passes(firstResponse.core) || !passes(secondResponse.core) ||
        (!first && !second) || !sameObjective(firstResponse.core, secondResponse.core)) {
      return { reason, audit };
    }
    // One additional blind examiner, only on exceptional submissions.
    const thirdResponse = await grade();
    const third = thirdResponse.validated;
    audit.third = thirdResponse.raw;
    audit.thirdValidated = Boolean(third);
    audit.reconciliation = "unresolved";
    if (!passes(third) || !sameObjective(firstResponse.core, third)) return { reason, audit };
    const candidates = [...(first ? [[first, third]] : []), ...(second ? [[second, third]] : [])]
      .filter(([a, b]) => agree(a, b))
      .sort((a, b) => Math.min(...a.map(x => x.writingScore)) - Math.min(...b.map(x => x.writingScore)));
    if (!candidates.length) return { reason, audit };
    pair = candidates[0];
    audit.reconciliation = pair[0] === first ? "first_and_third" : "second_and_third";
  }
  const correct = exactCorrect + [...pair[0].decisions.values()].filter(Boolean).length;
  const objectiveScore = 100 * correct / evidence.objective.length;
  const conservative = pair[0].writingScore <= pair[1].writingScore ? pair[0] : pair[1];
  const writingScore = conservative.writingScore;
  const score = Math.round((objectiveScore + writingScore) / 2);
  if (score < PASS_MARK || writingScore < PASS_MARK || Math.min(...pair.map(x => x.result.writing.task)) < 3) return { reason: "failed_assessment", audit: { ...audit, score, objectiveScore, writingScore } };
  return { score, audit: { ...audit, score, objectiveScore, writingScore }, feedback: `Kusoma na kusikiliza: ${correct}/${evidence.objective.length}. Kuandika: ${writingScore}/100. ${conservative.result.feedback.trim()}` };
}

// Use the same saved-result policy before buying an assessment and before
// publishing it: a tutor may save a result while the examiner is running.
function existingReviewDisposition(prior, { uid, lessonId, submissionVersion }) {
  if (!prior) return null;
  const sameOwnerAndLesson = prior.studentId === uid && prior.lessonId === lessonId;
  const alreadyReviewed = sameOwnerAndLesson && prior.submissionVersion === submissionVersion;
  if (sameOwnerAndLesson && !alreadyReviewed && prior.markingMethod === "automatic" && !(prior.score >= PASS_MARK)) {
    return null;
  }
  return {
    markingStatus: alreadyReviewed ? "completed" : "needs_review",
    markingReason: alreadyReviewed ? "" : "existing_result",
    markingLeaseUntil: 0,
  };
}

function createSwahiliAutomaticMarkingWorker({ db, examine, serverTimestamp, loadReference, now = Date.now }) {
  return async ({ data, params = {} }) => {
    const snap = data?.after;
    const work = snap?.data();
    const { uid, lessonDoc } = params;
    const submissionVersion = versionOf(work?.submittedAt);
    const retryVersion = versionOf(work?.regradeForVersion);
    const retryRequested = Boolean(submissionVersion && retryVersion === submissionVersion &&
      versionOf(data.before?.data()?.regradeForVersion) !== retryVersion && work.markingStatus === "pending");
    if (!uid || !lessonDoc || !work || work.autoMarkingContract !== CONTRACT || work.program !== "swahili" ||
        work.status !== "submitted" || !submissionVersion ||
        work.studentId !== uid || work.userId !== uid || work.lessonId !== `swahili-${lessonDoc}` ||
        snap.ref.path !== `users/${uid}/swahiliLessons/${lessonDoc}` ||
        (versionOf(data.before?.data()?.submittedAt) === submissionVersion && !retryRequested)) return;

    const reviewRef = db.doc(`swahiliTeacherReviews/${lessonDoc === "day-1" ? uid : `${uid}_${lessonDoc}`}`);
    const auditId = createHash("sha256").update(`${snap.ref.path}:${submissionVersion}${retryRequested ? ":regrade-v2" : ""}`).digest("hex");
    const auditRef = db.doc(`aiMarkingAudit/swahili_${auditId}`);
    const reviewScope = { uid, lessonId: work.lessonId, submissionVersion };
    const token = randomUUID();
    const attempt = await db.runTransaction(async tx => {
      const [latestSnapshot, priorSnapshot] = await Promise.all([tx.get(snap.ref), tx.get(reviewRef)]);
      const latest = latestSnapshot.data();
      if (retryRequested && priorSnapshot.data()) return 0;
      if (versionOf(latest?.submittedAt) !== submissionVersion || versionOf(latest?.regradeForVersion) !== retryVersion ||
          !["pending", "processing"].includes(latest.markingStatus)) return 0;
      if (latest.markingLeaseUntil > now()) throw new Error("Automatic marking is already processing");
      const disposition = existingReviewDisposition(priorSnapshot.data(), reviewScope);
      if (disposition) {
        tx.set(snap.ref, disposition, { merge: true });
        return 0;
      }
      const count = (latest.markingAttempts || 0) + 1;
      tx.set(snap.ref, { markingStatus: "processing", markingAttempts: count, markingToken: token,
        markingLeaseUntil: now() + 300000 }, { merge: true });
      return count;
    });
    if (!attempt) return;
    let assessment;
    let retryError;
    try {
      assessment = attempt > 2 ? { reason: "marking_service_error" } : await assessSwahiliWorkbook(work, async input => {
        await require("./learnerAiConsent").requireConsent(db, uid);
        return examine(input);
      }, loadReference);
    } catch (error) {
      assessment = { reason: error.code === "AI_CONSENT_REQUIRED" ? "tutor_review_requested" : "marking_service_error" };
      if (attempt < 2 && isTransientMarkingError(error)) retryError = error;
    }

    const retry = await db.runTransaction(async tx => {
      const [latest, priorReview] = await Promise.all([tx.get(snap.ref), tx.get(reviewRef)]);
      const current = latest.data();
      if (versionOf(current?.submittedAt) !== submissionVersion || current.markingToken !== token) return false;
      const disposition = existingReviewDisposition(priorReview.data(), reviewScope);
      if (disposition) {
        tx.set(snap.ref, disposition, { merge: true });
        return false;
      }
      if (retryError) {
        tx.set(snap.ref, { markingStatus: "pending", markingLeaseUntil: 0 }, { merge: true });
        return true;
      }
      tx.set(auditRef, { submissionPath: snap.ref.path, submissionVersion, work,
        result: assessment, createdAt: serverTimestamp() });
      tx.set(snap.ref, { markingStatus: assessment.reason ? "needs_review" : "completed",
        markingReason: assessment.reason || "", markingLeaseUntil: 0 }, { merge: true });
      if (!assessment.reason) tx.set(reviewRef, {
        studentId: uid, lessonId: work.lessonId, program: "swahili", status: "reviewed",
        score: assessment.score, feedback: assessment.feedback, submissionVersion, reviewedAt: serverTimestamp(),
        markingMethod: "automatic", sheetDelivery: "queued", emailDelivery: "queued", emailBccRequested: false,
      });
      return false;
    });
    if (retry) throw retryError;
  };
}

module.exports = { assessSwahiliWorkbook, createSwahiliAutomaticMarkingWorker };
