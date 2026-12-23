import { parseSubmissionSections } from "./submissionSections.js";
import { getTeachingSlideByAssignmentId } from "../data/teachingSlides.js";
import { A1_WRITING_RUBRIC_VERSION, getA1WritingTaskSpec } from "../data/a1WritingTaskSpecs.js";
import { A2_WRITING_RUBRIC_VERSION, getA2WritingTaskSpec } from "../data/a2WritingTaskSpecs.js";
import { B1_WRITING_RUBRIC_VERSION, getB1WritingTaskSpec } from "../data/b1WritingTaskSpecs.js";
import { getCachedAssignmentRegistryEntry } from "./assignmentRegistryCache.js";
import { toQuestionAwareWritingTask } from "./assignmentRegistry.js";
import { calculateWeightedMarkingOutcome } from "./markingScorePolicy.js";
import { resolveA2B1WritingRequirement } from "./a2B1WritingCadence.js";
import { heuristicWritingMarker } from "./autoMarking.js";
import { evaluateWritingTaskEvidence, missingTaskPointsFromEvidence, taskEvidenceSummary } from "./writingTaskEvidence.js";
import { evaluateA1WritingTaskEvidence } from "./a1WritingTaskEvidence.js";
import { evaluateB1WritingTaskEvidence } from "./b1WritingTaskEvidence.js";
import { evaluateWritingStructureReview } from "./writingStructureReview.js";
import {
  detectWritingTextType,
  extractWritingTaskPoints,
  inferExpectedWritingTextType,
  inferWritingRegister,
  writingTextTypesCompatible,
} from "./writingTaskSchema.js";

const clean = (value = "") => String(value || "").replace(/\s+/g, " ").trim();

function applyAuthoritativeWritingOverride(task = {}) {
  const assignmentKey = normalizeAssignmentKey(task.assignmentKey || "");
  const a1Spec = getA1WritingTaskSpec(assignmentKey);
  const a2Spec = getA2WritingTaskSpec(assignmentKey);
  const b1Spec = getB1WritingTaskSpec(assignmentKey);
  // A verified learner-published task outranks historical Admin rubrics.
  // Preserve the tested English evidence labels only while all German task
  // points still match; changed prompts require review instead of stale rules.
  const publishedA2 = task.source === "learner-coursebook"
    && Boolean(task.sourceVersion) && a2Spec
    && Array.isArray(task.taskPointsDe) && task.taskPointsDe.length === 3
    && clean(task.taskText);
  const samePoints = publishedA2
    && JSON.stringify(task.taskPointsDe.map(clean)) === JSON.stringify((a2Spec.taskPointsDe || []).map(clean));
  const publishedB1 = task.source === "learner-coursebook"
    && Boolean(task.sourceVersion) && b1Spec && clean(task.taskText);
  const publishedA1 = task.source === "learner-coursebook" && task.sourceVersion
    && a1Spec && task.taskVersion === 'A1-12.3-INVITATION-COURSE-V2';
  // The current learner workbook publishes B1 Day 8's four communicative
  // instructions as one situation paragraph. Expand that verified prompt
  // into four explicit requirements; a conclusion is useful essay structure,
  // but is not a separate mandatory point in this published instruction.
  // Do not re-use these rules when the published question changes.
  const currentB1SportPrompt = publishedB1 && assignmentKey === "B1-3.8"
    && task.taskPointsDe?.length === 1
    && /\bMax\s+sagt\b/i.test(task.taskSituationDe || "")
    && /Vorteile\s+von\s+Sport/i.test(task.taskSituationDe || "")
    && /Rolle\s+von\s+Ern[aä]hrung/i.test(task.taskSituationDe || "")
    && /pers[oö]nlich\s+im\s+Alltag/i.test(task.taskSituationDe || "");
  // The three exact learner-published complaint requirements must match before
  // applying the historical Day 25 deterministic evidence rules.
  const currentB1ComplaintPrompt = publishedB1 && assignmentKey === "B1-8.25"
    && task.taskPointsDe?.length === 3
    && /ElectroWorld/i.test(task.taskSituationDe || "")
    && /^Grund des Schreibens: Geben Sie Ihren Kauf an \(Datum, Produkt und Bestellnummer\)\.$/i.test(clean(task.taskPointsDe[0]))
    && /^Problem beschreiben: Was ist besch[aä]digt oder funktioniert nicht\?$/i.test(clean(task.taskPointsDe[1]))
    && /^L[oö]sung \/ Forderung: Bitten Sie um Umtausch, Reparatur oder R[uü]ckerstattung des Geldes\.$/i.test(clean(task.taskPointsDe[2]));
  const next = publishedA1 ? {
    ...a1Spec, ...task, level: 'A1', taskPoints: [...task.taskPointsDe],
    rubricVersion: task.taskVersion,
  } : publishedB1 ? {
    ...b1Spec, ...task, level: "B1",
    taskPoints: task.taskPointsDe?.length ? [...task.taskPointsDe] : [task.taskSituationDe],
    rubricVersion: `learner-${task.sourceVersion}`,
  } : publishedA2
    ? {
      ...a2Spec, ...task, level: "A2",
      taskPoints: samePoints ? [...a2Spec.taskPoints] : [...task.taskPointsDe],
      rubricVersion: `learner-${task.sourceVersion}`,
    }
    : a1Spec
      ? { ...task, ...a1Spec, level: "A1" }
      : a2Spec
        ? { ...task, ...a2Spec, level: "A2" }
        : b1Spec
          ? { ...task, ...b1Spec, level: "B1" }
          : task;
  if (!next?.assignmentKey) return next;

  const a1Guidance = next.level === "A1"
    ? "At A1, reward simple correct task-appropriate German. Do not require advanced connectors, complex sentence structures, or vocabulary the task does not teach. Keep corrections and suggested model phrases short, simple, and tied to the task vocabulary."
    : "";

  return {
    ...next,
    ...(currentB1SportPrompt ? {
      taskPoints: [
        "Respond to Max and state a view on regular sport and health",
        "Explain at least one health benefit of regular sport",
        "Explain how healthy nutrition helps health or fitness",
        "Describe personal exercise habits or a concrete improvement plan",
      ],
      semanticEvidenceRuleSet: "B1-3.8-published",
    } : {}),
    ...(currentB1ComplaintPrompt ? { semanticEvidenceRuleSet: "B1-8.25-published" } : {}),
    gradingInstruction: [
      next.level === "A2" && next.textType === "message"
        ? "One informal SMS, 20–30 words. Accept a short natural du message without an email greeting, closing, subject or paragraph breaks. Check each of the three points separately."
        : next.level === "A2" ? "One email, 30–40 words. Check greeting, closing and the requested register. Treat length as guidance, never as an automatic zero." : "",
      "Grade the " + next.level + " writing against this exact assignment task, not merely against the general topic: " + next.taskText,
      "Check every required communicative point separately. Return taskCompletion, missingTaskPoints, and evidence for every task point.",
      "Expected text type: " + next.textType + ". Expected register: " + next.register + ".",
      "A greeting, question mark, or closing only counts when it performs the communicative function required by the task.",
      "Topic relevance, fluent grammar, connectors, length, or vocabulary cannot compensate for missing required task points.",
      "Do not double-penalize the same issue as both genre and register when the student still wrote the requested correspondence genre.",
      "Never award 100% writing when a required task point is missing or the requested text type/register is materially wrong.",
      a1Guidance,
    ].filter(Boolean).join(" "),
  };
}

function normalizeAssignmentKey(value = "") {
  const source = clean(value).toUpperCase();
  const match = source.match(/\b(A1|A2|B1)-\d+(?:\.\d+)?\b/);
  return match?.[0] || source;
}

function assignmentKeyFromOptions(options = {}) {
  return normalizeAssignmentKey(
    options.referenceEntry?.assignmentKey
      || options.referenceEntry?.assignmentId
      || options.referenceEntry?.assignment_id
      || options.submission?.assignmentKey
      || options.submission?.assignmentId
      || options.assignmentKey
      || options.submission?.assignment
      || "",
  );
}

function levelFromOptions(options = {}, assignmentKey = "") {
  const explicit = clean(options.referenceEntry?.level || options.submission?.level || options.level).toUpperCase();
  const match = explicit.match(/\b(A1|A2|B1)\b/) || assignmentKey.match(/^(A1|A2|B1)-/);
  return match?.[1] || "";
}

function writingPartFromSlide(slide = {}) {
  const parts = Array.isArray(slide.workbookConnection?.parts) ? slide.workbookConnection.parts : [];
  return parts.find((part) => /(?:teil\s*2.*schreiben|schreiben|writing)/i.test(`${part?.label || ""} ${part?.detailEn || ""} ${part?.detailDe || ""}`)) || null;
}

function b1FriendshipTaskPoints() {
  return [
    "Explain how you and the friend met",
    "Explain why this specific friendship is special",
    "Make a concrete suggestion for a meeting",
  ];
}

export function resolveQuestionAwareWritingTask(options = {}) {
  // A manifest can replace a former writing task with an objective reading part.
  // Honour that declaration before cached tasks or historical practice specs.
  const reference = options.referenceEntry || {};
  const writingParts = reference.writingParts ?? reference.writing_parts;
  const aiParts = reference.aiGradedParts ?? reference.ai_graded_parts;
  if (Array.isArray(writingParts) && writingParts.length === 0
    && Array.isArray(aiParts) && aiParts.length === 0) return null;
  const existing = options.referenceEntry?.questionAwareWritingTask || options.submission?.questionAwareWritingTask;
  const assignmentKey = normalizeAssignmentKey(existing?.assignmentKey || assignmentKeyFromOptions(options));
  const level = clean(existing?.level || levelFromOptions(options, assignmentKey)).toUpperCase();
  if (!assignmentKey || !["A1", "A2", "B1"].includes(level)) return null;

  if (["A2", "B1"].includes(level)) {
    const writingRequirement = resolveA2B1WritingRequirement({
      level,
      assignmentId: assignmentKey,
      assignmentKey,
      referenceEntry: options.referenceEntry,
    });
    if (writingRequirement === false) return null;
  }

  // A verified recorded-workbook reference supplies the spoken task; historical
  // writing specs must not impose handwriting, letter form or five support ideas.
  if (existing?.source === "a1-3-recorded-family-v1" && existing.modality === "spoken_transcript"
    && assignmentKey === "A1-3" && reference.version === existing.source) return existing;
  if (existing?.assignmentKey) return applyAuthoritativeWritingOverride(existing);

  const a1Spec = getA1WritingTaskSpec(assignmentKey);
  if (a1Spec) return applyAuthoritativeWritingOverride({ assignmentKey, level, ...a1Spec, source: "a1WritingTaskSpecs" });

  const publishedTask = toQuestionAwareWritingTask(getCachedAssignmentRegistryEntry(assignmentKey) || {});
  if (publishedTask) return applyAuthoritativeWritingOverride(publishedTask);

  const slide = getTeachingSlideByAssignmentId(assignmentKey);
  const writingPart = writingPartFromSlide(slide || {});
  const taskText = clean(writingPart?.detailDe || writingPart?.detailEn || "");
  if (!taskText) return null;

  const register = inferWritingRegister(taskText, slide || {});
  const textType = inferExpectedWritingTextType(taskText, slide || {}, register);
  const taskPoints = assignmentKey === "B1-1.2" ? b1FriendshipTaskPoints() : extractWritingTaskPoints(taskText);

  return applyAuthoritativeWritingOverride({
    assignmentKey,
    level,
    title: clean(slide?.title || options.referenceEntry?.title || options.submission?.assignment || assignmentKey),
    taskText,
    textType,
    register,
    taskPoints,
    source: "teachingSlides",
    gradingInstruction: [
      `Grade the ${level} writing against this exact assignment task, not merely against the general topic: ${taskText}`,
      "Check every required communicative point separately and return taskCompletion plus missingTaskPoints.",
      `Expected text type: ${textType}. Expected register: ${register}.`,
      "A greeting and closing alone do not make an essay-style body a correct email or letter.",
      "Topic relevance, fluent grammar, connectors, length, or vocabulary cannot compensate for missing required task points.",
      "Never award 100% writing when a required task point is missing or the requested text type/register is materially wrong.",
    ].join(" "),
  });
}

export function enrichOptionsWithQuestionAwareWritingTask(options = {}) {
  const task = resolveQuestionAwareWritingTask(options);
  if (!task) return options;

  const referenceEntry = { ...(options.referenceEntry || {}) };
  if (task.level === "A1") {
    const taskParts = Array.isArray(task.partIds)
      ? [...new Set(task.partIds.map((value) => String(value || "").trim().toLowerCase()).filter(Boolean))]
      : [];
    const existingExpectedParts = Array.isArray(referenceEntry.expectedParts)
      ? referenceEntry.expectedParts
      : Array.isArray(referenceEntry.expected_parts)
        ? referenceEntry.expected_parts
        : [];
    const existingWritingParts = Array.isArray(referenceEntry.writingParts)
      ? referenceEntry.writingParts
      : Array.isArray(referenceEntry.writing_parts)
        ? referenceEntry.writing_parts
        : [];
    const existingAiParts = Array.isArray(referenceEntry.aiGradedParts)
      ? referenceEntry.aiGradedParts
      : Array.isArray(referenceEntry.ai_graded_parts)
        ? referenceEntry.ai_graded_parts
        : [];
    const partGrading = { ...(referenceEntry.partGrading || referenceEntry.part_grading || {}) };

    taskParts.forEach((partId) => {
      const existing = partGrading[partId] || {};
      partGrading[partId] = {
        ...existing,
        label: existing.label || `${partId} Schreiben`,
        hasReferenceAnswers: false,
        gradingMode: "ai_written_response",
        instruction: existing.instruction || task.gradingInstruction || task.taskText,
      };
    });

    referenceEntry.expectedParts = [...new Set([...existingExpectedParts, ...taskParts])];
    referenceEntry.writingParts = [...new Set([...existingWritingParts, ...taskParts])];
    referenceEntry.aiGradedParts = [...new Set([...existingAiParts, ...taskParts])];
    referenceEntry.partGrading = partGrading;
  }

  referenceEntry.questionAwareWritingTask = task;
  return {
    ...options,
    referenceEntry,
    submission: { ...(options.submission || {}), questionAwareWritingTask: task },
  };
}

function normalizedPartId(value = "") {
  const match = String(value || "").trim().toLowerCase().match(/(?:teil|tiel|part)?\s*([1-4])\b/);
  return match ? `teil${match[1]}` : "";
}

function extractSubmissionPart(submissionText = "", partId = "") {
  const normalized = normalizedPartId(partId);
  return parseSubmissionSections(submissionText).filter(section => section.partId === normalized)
    .map(section => section.text).join("\n\n").trim();
}

function writingPartIds(task = {}) {
  const ids = Array.isArray(task.partIds) ? task.partIds : [];
  return [...new Set(ids.map(normalizedPartId).filter(Boolean))];
}

function primaryWritingPartId(task = {}) {
  return writingPartIds(task)[0] || "teil2";
}

function writingText(submissionText = "", task = {}) {
  const source = String(submissionText || "").trim();
  const declaredParts = writingPartIds(task);
  if (declaredParts.length) {
    const extracted = declaredParts
      .map((partId) => ({ partId, text: extractSubmissionPart(source, partId) }))
      .filter((item) => item.text);
    if (extracted.length) {
      return extracted.map((item) => `${item.partId}\n${item.text}`).join("\n\n");
    }
  }

  const writingSections = parseSubmissionSections(source).filter(section => section.partId === "teil2");
  if (writingSections.length) return writingSections.map(section => section.text).join("\n\n");
  let fallback = source;
  const laterPart = fallback.search(/(?:^|\n)\s*(?:teil\s*[34]|lesen|reading|h[oö]ren|hoeren|listening)\b/i);
  if (laterPart >= 0) fallback = fallback.slice(0, laterPart);
  return fallback.replace(/^\s*teil\s*2\b[^\n]*[:·]?\s*/i, "").trim();
}

function readStructuredTask(result = {}) {
  const task = result.taskCompletion || result.writing?.taskCompletion || result.ai?.taskCompletion || {};
  const completed = Number(task.completed ?? task.completedPoints ?? result.completedTaskPoints);
  const total = Number(task.total ?? task.totalPoints ?? result.totalTaskPoints);
  const missing = [
    ...(Array.isArray(task.missing) ? task.missing : []),
    ...(Array.isArray(task.missingPoints) ? task.missingPoints : []),
    ...(Array.isArray(result.missingTaskPoints) ? result.missingTaskPoints : []),
  ].map(clean).filter(Boolean);
  return {
    completed: Number.isFinite(completed) ? completed : null,
    total: Number.isFinite(total) ? total : null,
    missing: [...new Set(missing)],
  };
}

function a2Day1LocalMissing(source = "") {
  const missing = [];
  const hasReasonForWriting = /\bich\s+schreibe\s+(?:dir|ihnen|euch|felix)\b/i.test(source)
    && /\b(?:weil|denn|nachricht|erzählen|mitteilen|berichten|schreiben\s+möchte|schreiben\s+will)\b/i.test(source);
  const hasWorkOrStudy = /\b(?:ich\s+arbeite|arbeite\s+bei|meine?\s+arbeit|beruf|job|studier\w*|studium|schule|universit[aä]t|ausbildung)\b/i.test(source);
  const hasFamilyNews = /\b(?:familie|eltern|mutter|vater|bruder|schwester|geschwister|sohn|tochter|kind(?:er)?|ehemann|ehefrau|hund|katze)\b/i.test(source);
  const hasReasonConnector = /\b(?:weil|denn)\b/i.test(source);

  const signoffIndex = source.search(/(?:^|\n)\s*(?:viele|liebe|herzliche|beste)\s+gr(?:ü|u)(?:ß|ss)e\b/i);
  const body = signoffIndex >= 0 ? source.slice(0, signoffIndex) : source;
  const tail = body.slice(Math.floor(body.length * 0.55));
  const hasRelevantFinalQuestion = /\bwie\s+geht(?:\s+es|'?s)?\s+(?:dir|ihnen)\b|\bwas\s+(?:ist|gibt(?:\s+es)?)\s+(?:bei\s+(?:dir|ihnen)\s+)?(?:neu|neues)\b|\bund\s+(?:du|sie)\s*\?|\bwas\s+mach(?:st|en)\s+(?:du|sie)\b|\bwie\s+l[aä]uft(?:'s|\s+es)?\s+bei\s+(?:dir|ihnen)\b/i.test(tail);

  if (!hasReasonForWriting) missing.push("Explain why you are writing to Felix");
  if (!hasWorkOrStudy) missing.push("Write about your work or studies");
  if (!hasFamilyNews) missing.push("Tell Felix something new about your family");
  if (!hasReasonConnector) missing.push("Use at least one reason with weil or denn");
  if (!hasRelevantFinalQuestion) missing.push("At the end ask Felix a relevant personal question about how he is or what is new with him");
  return missing;
}

function a2Day1EndingAdvice(source = "") {
  const genericHelp = source.match(/\bK[oö]nnten\s+Sie\s+mir\s+helfen\s*\?/i);
  if (genericHelp) {
    return `“${genericHelp[0]}” is grammatically possible, but it does not answer the Felix task: no help request is explained, and the question is not about how Felix is or what is new with him. Ask a relevant personal question instead, for example “Wie geht es dir? Was ist bei dir neu?” Then close naturally with “Ich freue mich auf deine Antwort.” or “Schreib mir bald.” before “Viele Grüße”.`;
  }
  return "";
}

function b1FriendshipLocalMissing(source = "") {
  const missing = [];
  const hasMeetingStory = /\bkennengelernt\b/i.test(source)
    && /\b(?:wir|uns|ich|mein(?:e|en|em|er)?\s+(?:best(?:e|en|em|er)?\s+)?(?:freund|freundin))\b/i.test(source);
  const hasSpecificRelationship = /\b(?:mein(?:e|en|em|er)?\s+(?:best(?:e|en|em|er)?\s+)?(?:freund|freundin)|unsere\s+freundschaft|diese\s+freundschaft)\b/i.test(source);
  const hasPersonalReason = /\b(?:besonders|vertraue|unterstützt|unterstützen|hilft|ehrlich|zuverlässig|verständnisvoll|wichtig)\b/i.test(source);
  const hasMeetingSuggestion = /\b(?:wollen|können|sollen)\s+wir\b[^.!?]{0,90}\btreffen|\bwie\s+wäre\s+es\b[^.!?]{0,90}\btreffen|\bhast\s+du\b[^.!?]{0,70}\bzeit|\blass\s+uns\b[^.!?]{0,70}\btreffen|\btreffen\s+wir\s+uns\b|\bmöchtest\s+du\b[^.!?]{0,70}\btreffen/i.test(source);
  if (!hasMeetingStory) missing.push("Explain how you and the friend met");
  if (!(hasSpecificRelationship && hasPersonalReason)) missing.push("Explain why this specific friendship is special");
  if (!hasMeetingSuggestion) missing.push("Make a concrete suggestion for a meeting");
  return missing;
}

function emailBodyLooksLikeOpinionEssay(source = "") {
  const essayMarkers = [
    /\bmeine\s+meinung\s+ist\b/i,
    /\beinerseits\b/i,
    /\bandererseits\b/i,
    /\bzusammenfassend\b/i,
    /\bin\s+meinem\s+heimatland\b/i,
    /\bvor-?\s*und\s*nachteile\b/i,
  ].filter((pattern) => pattern.test(source)).length;
  const directInteraction = [
    /\b(?:du|dir|dich|dein(?:e|en|em|er)?)\b/i.test(source),
    /\?/.test(source),
    /\b(?:wir|uns)\b/i.test(source),
    /\b(?:schreib\s+mir|was\s+meinst\s+du|hast\s+du\s+zeit|wollen\s+wir|können\s+wir)\b/i.test(source),
  ].filter(Boolean).length;
  return essayMarkers >= 2 && directInteraction <= 2;
}

function registerMismatch(task = {}, source = "") {
  if (task.register === "informal") {
    return /\bsehr\s+geehrte(?:r|n)?\b|\bmit\s+freundlichen\s+gr(?:ü|u)(?:ß|ss)en\b/i.test(source);
  }
  if (task.register === "formal") {
    // "Lieber/Liebe <name>" may be used with formal Sie in learner emails.
    // Treat it as informal only when the body or closing also uses du language.
    const informalGreeting = /(?:^|\n)\s*(?:hallo|liebe?r?)\b/i.test(source);
    const informalClosing = /\b(?:liebe\s+grüße|viele\s+grüße|bis\s+bald)\b/i.test(source);
    if (informalClosing) return true;
    if (!informalGreeting) return false;
    const formalAddress = /\b(?:sie|ihnen|ihr(?:e|en|em|er|es)?)\b/i.test(source)
      || /\b(?:mit\s+freundlichen\s+grüßen|hochachtungsvoll)\b/i.test(source);
    const informalAddress = /\b(?:du|dir|dich|dein(?:e|en|em|er|es)?)\b/i.test(source);
    return informalAddress || !formalAddress;
  }
  return false;
}

function numericPercent(value) {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : null;
}

function guardCapForMissing(missingCount, total) {
  if (!missingCount) return 100;
  const effectiveTotal = Number.isFinite(total) && total > 0 ? total : Math.max(3, missingCount);
  const ratio = missingCount / effectiveTotal;
  if (ratio >= 0.99) return 55;
  if (ratio >= 0.66) return 65;
  if (ratio >= 0.33) return 80;
  return 85;
}

function updateWritingParts(parts = [], score, task = {}) {
  if (!Array.isArray(parts)) return parts;
  const declared = new Set(writingPartIds(task));
  const multiPartWriting = declared.size > 1;
  return parts.map((part) => {
    const partId = normalizedPartId(part?.partId || "");
    const isWriting = part?.partType === "writing" || declared.has(partId) || (!declared.size && partId === "teil2");
    if (!isWriting || multiPartWriting) return part;
    return {
      ...part,
      score,
      writingScore: score,
      result: part?.result && typeof part.result === "object" ? { ...part.result, score, writingScore: score } : part?.result,
    };
  });
}

function recomputeOutcome(result = {}, task = {}, writingScore) {
  return calculateWeightedMarkingOutcome({
    level: task.level || result.level || result.assignmentKey || "",
    assignmentId: result.assignmentId,
    assignmentKey: task.assignmentKey || result.assignmentKey,
    writingPercent: writingScore,
    objectiveScore: numericPercent(result.objectiveScore),
    objectiveDetails: result.objectiveDetails || {},
    hasWriting: true,
    writingRequiredOverride: true,
  });
}

function hasConcreteCorrections(result = {}) {
  return (Array.isArray(result.corrections) ? result.corrections : []).some((correction) => {
    if (!correction) return false;
    if (typeof correction === "string") return clean(correction).length > 0;
    return clean(correction.from || correction.to || correction.reason).length > 0;
  });
}

function deterministicLanguageCorrections(source = "", partId = "teil2", task = {}) {
  const corrections = [];

  if (String(task.register || "").toLowerCase() === "formal") {
    const informalFormalGreeting = String(source || "").match(/(?:^|\n)\s*(Lieber\s+Herr\s+[A-ZÄÖÜ][A-Za-zÄÖÜäöüß-]*)\s*,?/);
    if (informalFormalGreeting?.[1]) {
      const from = informalFormalGreeting[1];
      const surname = from.replace(/^Lieber\s+Herr\s+/i, "").trim();
      const rentalEnquiry = String(task.assignmentKey || "").toUpperCase() === "A2-3.7";
      const unknownLandlord = rentalEnquiry && /^Vermieter$/i.test(surname);
      corrections.push({
        partId,
        from,
        to: unknownLandlord ? "Sehr geehrte Damen und Herren" : `Sehr geehrter Herr ${surname}`,
        reason: rentalEnquiry
          ? "Use a formal salutation for a rental enquiry. If the landlord’s name is unknown, use a neutral formal greeting."
          : "Use a formal salutation for a formal hotel or business email.",
      });
    }
  }

  const hopeClause = String(source || "").match(/\bIch\s+hoffe\s+es\s+geht\s+dir\s+gut[.?]/i);
  if (hopeClause?.[0]) {
    corrections.push({
      partId,
      from: hopeClause[0],
      to: hopeClause[0].replace(/\bhoffe\s+/i, "hoffe, ").replace(/\?$/, "."),
      reason: "Set a comma after „Ich hoffe“ before the following clause; this is a statement, not a question.",
    });
  }

  const spacedQuestion = String(source || "").match(/\bWie\s+ist\s+dein(?:e)?\s+(?:Chef|Chefin)\s+\?/i);
  if (spacedQuestion?.[0]) {
    corrections.push({
      partId,
      from: spacedQuestion[0],
      to: spacedQuestion[0].replace(/\s+\?$/, "?"),
      reason: "Do not put a space before a German question mark.",
    });
  }

  if (String(task.assignmentKey || "").toUpperCase() === "A2-1.3") {
    const wrongPossessive = String(source || "").match(/\bmeine\s+Vater\b/i);
    if (wrongPossessive?.[0]) {
      corrections.push({
        partId,
        from: wrongPossessive[0],
        to: "mein Vater",
        reason: "Vater is masculine, so use mein, not meine.",
      });
    }

    const wrongKindergarten = String(source || "").match(/\bin\s+der\s+Kindergarten\b/i);
    if (wrongKindergarten?.[0]) {
      corrections.push({
        partId,
        from: wrongKindergarten[0],
        to: "im Kindergarten",
        reason: "Use im Kindergarten for the location.",
      });
    }

    const mixedParentQuestion = String(source || "").match(/Was\s+m[oö]gen\s+Sie\s+besonders\s+[uü]ber\s+deinen\s+Eltern\s*\?/i);
    if (mixedParentQuestion?.[0]) {
      corrections.push({
        partId,
        from: mixedParentQuestion[0],
        to: "Was magst du besonders an deinen Eltern?",
        reason: "Keep the informal du register with Felix and use an + Dativ for what someone likes about a person.",
      });
    }

    const commaAfterWeil = String(source || "").match(/\bweil\s*,\s*(ich|er|sie|wir|du)\b/i);
    if (commaAfterWeil?.[0]) {
      corrections.push({
        partId,
        from: commaAfterWeil[0],
        to: commaAfterWeil[0].replace(/weil\s*,\s*/i, "weil "),
        reason: "Do not put the comma after weil; the comma belongs before the weil-clause.",
      });
    }

    const missingCommaBeforeWeil = String(source || "").match(/\b(?:dir|Mutter|Vater|Eltern)\s+weil\b/i);
    if (missingCommaBeforeWeil?.[0]) {
      corrections.push({
        partId,
        from: missingCommaBeforeWeil[0],
        to: missingCommaBeforeWeil[0].replace(/\s+weil\b/i, ", weil"),
        reason: "Put a comma before the subordinate clause with weil.",
      });
    }

    const adverbComma = String(source || "").match(/\b(?:Zuerst|Zweitens|Außerdem)\s*,\s*/i);
    if (adverbComma?.[0]) {
      corrections.push({
        partId,
        from: adverbComma[0].trim(),
        to: adverbComma[0].replace(/,\s*$/, " ").trimEnd(),
        reason: "Do not place a comma after this sentence adverb.",
      });
    }

    const bothAre = String(source || "").match(/\bAußerdem\s*,?\s*beide\s+sind\b/i);
    if (bothAre?.[0]) {
      corrections.push({
        partId,
        from: bothAre[0],
        to: "Außerdem sind beide",
        reason: "Use normal verb-second word order: Außerdem sind beide ...",
      });
    }

    const reliableTypo = String(source || "").match(/\bzuverlassig\b/i);
    if (reliableTypo?.[0]) {
      corrections.push({
        partId,
        from: reliableTypo[0],
        to: "zuverlässig",
        reason: "Correct the spelling of zuverlässig.",
      });
    }
  }

  return corrections;
}

function isSemanticTaskRewrite(correction = {}, task = {}) {
  if (typeof correction !== "object" || !correction) return false;
  const from = clean(correction.from);
  const to = clean(correction.to);
  // This question is already grammatically valid. Changing it into an
  // unblocking request is task advice, not a correction of the student's words.
  return task.assignmentKey === "A2-7.18"
    && /\b(?:warum|weshalb|wieso)\b/i.test(from)
    && /\b(?:karte|bankkarte)\b/i.test(from)
    && /\b(?:entsperr\w*|freischalt\w*)\b/i.test(to)
    && !/\b(?:entsperr\w*|freischalt\w*)\b/i.test(from);
}

function removeSemanticRewriteAdvice(value = "", rejectedCorrections = []) {
  let text = String(value || "");
  for (const correction of rejectedCorrections) {
    const from = clean(correction.from);
    const to = clean(correction.to);
    if (!from || !to) continue;
    const pattern = new RegExp(`\\b(?:Correct|Change|Replace)\\s+[“"']?${escapeRegExp(from)}[”"']?\\s+(?:to|with|→)\\s+[“"']?${escapeRegExp(to)}[”"']?\\.?`, "gi");
    text = text.replace(pattern, " ");
  }
  return clean(text);
}

function mergeCorrections(existing = [], additions = []) {
  const rows = [...(Array.isArray(existing) ? existing : []), ...(Array.isArray(additions) ? additions : [])];
  const seen = new Set();
  return rows.filter((item) => {
    if (item && typeof item === "object" && clean(item.from) === clean(item.to)) return false;
    const key = typeof item === "string"
      ? clean(item).toLowerCase()
      : [item?.partId, item?.from, item?.to, item?.reason].map(clean).join("|").toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function writingDimensions({
  result = {},
  completed,
  total,
  wrongRegister,
  genreMismatch,
} = {}) {
  const taskFulfilment = total > 0 ? Math.round((Math.max(0, completed) / total) * 100) : null;
  const existing = result.writingDimensions && typeof result.writingDimensions === "object"
    ? result.writingDimensions
    : {};
  const rubricDimensions = result.rubric?.dimensions && typeof result.rubric.dimensions === "object"
    ? result.rubric.dimensions
    : {};
  return {
    taskFulfilment,
    languageControl: numericPercent(existing.languageControl ?? rubricDimensions.languageControl ?? result.languageControl),
    coherence: numericPercent(existing.coherence ?? rubricDimensions.coherence ?? result.coherence),
    registerAndTextType: genreMismatch ? 40 : wrongRegister ? 60 : 100,
  };
}

function markingContradictions({
  result = {},
  task = {},
  currentWritingScore,
  completed,
  total,
  missingTaskPoints = [],
  wrongRegister = false,
} = {}) {
  const issues = [];
  const feedbackText = clean([result.feedback, result.improvementSummary].filter(Boolean).join(" ")).toLowerCase();
  if (currentWritingScore === 0 && completed > 0) {
    issues.push("Writing score is 0 although at least one required task point is completed.");
  }
  if (currentWritingScore >= 95 && missingTaskPoints.length > 0) {
    issues.push("Writing score is near-perfect although required task points are missing.");
  }
  const reportedCompleted = Number(result.taskCompletion?.completed);
  const reportedTotal = Number(result.taskCompletion?.total);
  if (Number.isFinite(reportedCompleted) && Number.isFinite(reportedTotal) && reportedTotal > 0
      && reportedCompleted >= reportedTotal && missingTaskPoints.length > 0) {
    issues.push("AI taskCompletion reports complete work while canonical task evidence shows missing points.");
  }
  if (task.register === "informal" && /\bformal\s+(?:tone|register)\b/.test(feedbackText)) {
    issues.push("Feedback asks for a formal tone although this assignment requires informal register.");
  }
  if (wrongRegister && /register.{0,30}(?:correct|appropriate)|appropriate register/.test(feedbackText)) {
    issues.push("Feedback describes the register as appropriate although the deterministic register check disagrees.");
  }
  return [...new Set(issues)];
}

function mergeReviewReasons(existing = [], additions = []) {
  const rows = [...(Array.isArray(existing) ? existing : []), ...(Array.isArray(additions) ? additions : [])]
    .map((item) => typeof item === "string"
      ? { code: "marking_review", message: clean(item), source: "marking" }
      : {
        code: clean(item?.code || "marking_review"),
        message: clean(item?.message || item?.reason || ""),
        source: clean(item?.source || "marking"),
      })
    .filter((item) => item.message);
  const seen = new Set();
  return rows.filter((item) => {
    const key = `${item.code}|${item.message}`.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function pruneResolvedWritingReviewReasons(existing = [], {
  missingTaskPoints = [],
  genreMismatch = false,
  wrongRegister = false,
} = {}) {
  return (Array.isArray(existing) ? existing : []).filter((item) => {
    const code = clean(typeof item === "string" ? "" : item?.code).toLowerCase();
    // An earlier keyword-only canonical check may have generated both a
    // missing-point warning and a contradiction with the examiner's full-credit
    // assessment. Do not retain those derived warnings after re-evaluation
    // confirms all communicative points; preserve independent examiner disputes.
    // Canonical task evidence is authoritative. Drop stale AI-derived task
    // warnings and rebuild only the genuinely missing or partial points below.
    if ([
      "missing_task_points", "partial_task_points", "task_completion_conflict", "writing_score_task_conflict",
    ].includes(code)) return false;
    if (!genreMismatch && code === "writing_text_type_mismatch") return false;
    if (!wrongRegister && code === "writing_register_mismatch") return false;
    return true;
  });
}

function escapeRegExp(value = "") {
  return String(value || "").replace(/[.*+?^$\{\}()|[\]\\]/g, "\\$&");
}

function pruneResolvedTaskClaims(value = "", taskPointEvidence = []) {
  let text = String(value || "");
  const evidence = Array.isArray(taskPointEvidence) ? taskPointEvidence : [];
  const resolved = evidence
    .filter((item) => clean(item?.status).toLowerCase() === "met")
    .map((item) => clean(item?.label))
    .filter(Boolean);
  const unresolved = evidence
    .filter((item) => clean(item?.status).toLowerCase() !== "met")
    .map((item) => clean(item?.label))
    .filter(Boolean);

  if (!resolved.length) return text.trim();

  const normalizedResolved = new Set(resolved.map((label) => label.toLowerCase()));

  // Rewrite canonical missing-point lists as a unit so removing one item cannot
  // strip the prefix and leave later resolved labels dangling as prose.
  text = text.replace(
    /Required writing points? (?:are|is) missing:\s*([^.!?\n]*)([.!?]?)/gi,
    (match, list, punctuation) => {
      const remaining = String(list || "")
        .split(/\s*;\s*/)
        .map((item) => clean(item))
        .filter(Boolean)
        .filter((item) => !normalizedResolved.has(item.toLowerCase()));

      if (!remaining.length) return " ";
      return `Required writing points are missing: ${remaining.join("; ")}${punctuation || "."}`;
    },
  );

  // Remove a bare task-point sentence left behind by older list-pruning logic,
  // for example "Compare their character." after the missing-list prefix vanished.
  text = text
    .split(/(?<=[.!?])\s+/)
    .filter((sentence) => {
      const normalizedSentence = clean(sentence).replace(/[.!?]+$/, "").toLowerCase();
      return !normalizedResolved.has(normalizedSentence);
    })
    .join(" ");

  // Free-form stale claims are removed only when they refer exclusively to a
  // resolved point. Sentences that also mention a genuinely missing point stay.
  const unresolvedPatterns = unresolved.map((label) => new RegExp(escapeRegExp(label), "i"));
  for (const label of resolved) {
    const resolvedPattern = new RegExp(escapeRegExp(label), "i");
    text = text.replace(
      /[^.!?\n]*(?:missing|not addressed|did not address|not covered)[^.!?\n]*[.!?]?/gi,
      (sentence) => {
        if (!resolvedPattern.test(sentence)) return sentence;
        if (unresolvedPatterns.some((pattern) => pattern.test(sentence))) return sentence;
        return " ";
      },
    );
  }

  return text.replace(/\s{2,}/g, " ").trim();
}


const TASK_FEEDBACK_STOPWORDS = new Set([
  "about", "after", "also", "and", "ask", "compare", "father", "felix", "from", "give",
  "mother", "parents", "point", "points", "their", "them", "they", "this", "with", "write",
  "your",
]);

function taskLabelKeywords(label = "") {
  const words = clean(label).toLowerCase().match(/[a-zäöüß]+/g) || [];
  return [...new Set(words.filter((word) => word.length >= 4 && !TASK_FEEDBACK_STOPWORDS.has(word)))];
}

function sentenceMentionsTaskPoint(sentence = "", label = "") {
  const normalized = clean(sentence).toLowerCase();
  return taskLabelKeywords(label).some((word) => normalized.includes(word));
}

function isStudentFacingTaskClaim(sentence = "", taskPointEvidence = []) {
  const normalized = clean(sentence).toLowerCase();
  if (!normalized) return false;

  if (/question-aware writing check|writing score is capped|language quality cannot replace task fulfilment/.test(normalized)) {
    return true;
  }
  if (/\byou\s+(?:covered|completed|addressed)\s+\d+\s+(?:of|out\s+of)\s+\d+\s+(?:required\s+)?(?:task\s+)?points?\b/.test(normalized)
    || /\b(?:you (?:covered|completed|addressed) all (?:(?:\d+|three)\s+)?(?:required\s+)?(?:task\s+)?points?|all (?:task\s+)?points? (?:are )?(?:complete|completed|covered|addressed)|you covered:|still missing:|next step: add)\b/.test(normalized)) {
    return true;
  }
  if (/\b(?:required (?:writing )?task|required writing points?|task points?|task completion|task fulfilment)\b/.test(normalized)) {
    return true;
  }

  const claimLanguage = /\b(?:address(?:ed|es|ing)?|cover(?:ed|s|ing)?|complet(?:e|ed|es|ing)|compar(?:e|ed|es|ing)|describ(?:e|ed|es|ing)|fulfil(?:led|s|ing)?|fulfill(?:ed|s|ing)?|includ(?:e|ed|es|ing)|mention(?:ed|s|ing)?|miss(?:ing|ed)|omit(?:ted|s|ting)?)\b|not addressed|not covered|did not address/i;
  if (!claimLanguage.test(normalized)) return false;

  return (Array.isArray(taskPointEvidence) ? taskPointEvidence : [])
    .some((item) => sentenceMentionsTaskPoint(normalized, item?.label));
}

function sanitizeStudentWritingFeedback(value = "", taskPointEvidence = []) {
  return String(value || "")
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => clean(sentence))
    .filter(Boolean)
    .filter((sentence) => !isStudentFacingTaskClaim(sentence, taskPointEvidence))
    .join(" ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function joinStudentFeedback(parts = []) {
  const seen = new Set();
  return (Array.isArray(parts) ? parts : [])
    .map((part) => clean(part))
    .filter(Boolean)
    .filter((part) => {
      const key = part.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .join(" ");
}

function buildCanonicalStudentTaskFeedback(taskPointEvidence = [], missingTaskPoints = [], total = 0) {
  const evidence = Array.isArray(taskPointEvidence) ? taskPointEvidence : [];
  const missing = [...new Set((Array.isArray(missingTaskPoints) ? missingTaskPoints : []).map(clean).filter(Boolean))];
  const met = evidence.filter((item) => clean(item?.status).toLowerCase() === "met").map((item) => clean(item?.label)).filter(Boolean);
  const partial = evidence.filter((item) => clean(item?.status).toLowerCase() === "partial");
  if (!missing.length && !partial.length) {
    const completedTotal = Number.isFinite(total) && total > 0 ? total : met.length;
    return completedTotal > 0 ? `You covered all ${completedTotal} required points.` : "";
  }
  const partialExplanation = partial.map((item) => {
    const details = (Array.isArray(item.missingDetails) ? item.missingDetails : []).map(clean).filter(Boolean);
    return `${clean(item.label)}${details.length ? ` (still add: ${details.join(", ")})` : ""}`;
  });
  return joinStudentFeedback([
    met.length ? `You covered: ${met.join("; ")}.` : "",
    partialExplanation.length ? `Partly covered: ${partialExplanation.join("; ")}.` : "",
    missing.length ? `Still missing: ${missing.join("; ")}.` : "",
  ]);
}

function humanizeWritingTextType(value = "") {
  return clean(String(value || "").replace(/_/g, " "));
}

function buildCanonicalStudentFormatFeedback(task = {}, { genreMismatch = false, wrongRegister = false } = {}) {
  return joinStudentFeedback([
    genreMismatch && task.textType
      ? `Use the required ${humanizeWritingTextType(task.textType)} format for this task.`
      : "",
    wrongRegister && task.register
      ? `Use the requested ${task.register} register consistently.`
      : "",
  ]);
}

function buildCanonicalStudentImprovement(missingTaskPoints = [], task = {}, evidence = []) {
  const missing = [...new Set((Array.isArray(missingTaskPoints) ? missingTaskPoints : []).map(clean).filter(Boolean))];
  if (task.assignmentKey === "A2-7.18" && missing.some((label) => /blocked card can be unblocked/i.test(label))) {
    return "Next step: keep your valid question about why the card is blocked and add a separate request, for example: „Könnten Sie meine Bankkarte bitte entsperren?“";
  }
  const partialDetails = (Array.isArray(evidence) ? evidence : [])
    .filter((point) => point.status === "partial")
    .flatMap((point) => (Array.isArray(point.missingDetails) ? point.missingDetails : []))
    .map(clean).filter(Boolean);
  return joinStudentFeedback([
    missing.length ? `Next step: add ${missing.join("; ")}.` : "",
    partialDetails.length ? `Next step: add the missing details: ${[...new Set(partialDetails)].join(", ")}.` : "",
  ]);
}

export function enforceA2B1WritingConsistency(result = {}, {
  task = {},
  taskPointEvidence = [],
  genreMismatch = false,
  wrongRegister = false,
  detectedTextType = {},
} = {}) {
  if (!["A2", "B1"].includes(task.level)) return result;

  const evidence = Array.isArray(taskPointEvidence) ? taskPointEvidence : [];
  if (!evidence.length) return result;

  const canonicalMissing = [...new Set(missingTaskPointsFromEvidence(evidence).map(clean).filter(Boolean))];
  const total = Math.max(
    Array.isArray(task.taskPoints) ? task.taskPoints.length : 0,
    evidence.length,
  );
  const partial = evidence.filter((item) => clean(item?.status).toLowerCase() === "partial");
  const partialLabels = partial.map((item) => clean(item.label));
  const completed = Math.max(0, total - canonicalMissing.length - partial.length);
  const hasConsistencyIssue = canonicalMissing.length > 0 || partial.length > 0 || genreMismatch || wrongRegister;

  let cap = guardCapForMissing(canonicalMissing.length, total);
  if (partial.length) cap = Math.min(cap, 90);
  if (genreMismatch) cap = Math.min(cap, 65);
  if (wrongRegister) cap = Math.min(cap, canonicalMissing.length ? 60 : 70);

  const currentWritingScore = numericPercent(result.writingScorePercent ?? result.writingScore);
  const consistentWritingScore = currentWritingScore === null
    ? currentWritingScore
    : hasConsistencyIssue
      ? Math.min(currentWritingScore, cap)
      : currentWritingScore;

  const repairs = [];
  const reportedMissing = (Array.isArray(result.missingTaskPoints) ? result.missingTaskPoints : []).map(clean).filter(Boolean);
  const reportedTaskCompletion = result.taskCompletion && typeof result.taskCompletion === "object"
    ? result.taskCompletion
    : {};

  if (Number(reportedTaskCompletion.completed) !== completed
      || Number(reportedTaskCompletion.total) !== total
      || JSON.stringify((reportedTaskCompletion.missing || []).map(clean)) !== JSON.stringify(canonicalMissing)) {
    repairs.push("task_completion");
  }
  if (JSON.stringify(reportedMissing) !== JSON.stringify(canonicalMissing)) {
    repairs.push("missing_task_points");
  }
  if (currentWritingScore !== null && consistentWritingScore !== currentWritingScore) {
    repairs.push("writing_score_cap");
  }

  const languageFeedback = sanitizeStudentWritingFeedback(
    pruneResolvedTaskClaims(result.feedback, evidence),
    evidence,
  );
  const languageImprovement = sanitizeStudentWritingFeedback(
    pruneResolvedTaskClaims(result.improvementSummary, evidence),
    evidence,
  );
  const canonicalFormatFeedback = buildCanonicalStudentFormatFeedback(task, { genreMismatch, wrongRegister });
  const feedback = joinStudentFeedback([
    languageFeedback,
    buildCanonicalStudentTaskFeedback(evidence, canonicalMissing, total),
    canonicalFormatFeedback,
  ]);
  const improvementSummary = joinStudentFeedback([
    languageImprovement,
    buildCanonicalStudentImprovement(canonicalMissing, task, evidence),
    canonicalFormatFeedback,
  ]);

  if (clean(result.feedback) !== clean(feedback)) repairs.push("feedback");
  if (clean(result.improvementSummary) !== clean(improvementSummary)) repairs.push("improvement_summary");

  const baseReviewReasons = pruneResolvedWritingReviewReasons(result.reviewReasons, {
    missingTaskPoints: canonicalMissing,
    genreMismatch,
    wrongRegister,
  });
  const canonicalReviewReasons = [
    ...(canonicalMissing.length ? [{
      code: "missing_task_points",
      message: `Required writing points are missing: ${canonicalMissing.join("; ")}.`,
      source: "question_aware_writing",
    }] : []),
    ...(partial.length ? [{
      code: "partial_task_points",
      message: "Required writing points are partly fulfilled: " + partial.map((point) =>
        clean(point.label) + " (missing: " + (point.missingDetails || []).join(", ") + ")").join("; ") + ".",
      source: "question_aware_writing",
    }] : []),
    ...(genreMismatch ? [{
      code: "writing_text_type_mismatch",
      message: `Detected ${detectedTextType.detectedType || "another text type"} instead of the required ${task.textType}.`,
      source: "question_aware_writing",
    }] : []),
    ...(wrongRegister ? [{
      code: "writing_register_mismatch",
      message: `The writing register does not match the required ${task.register} register.`,
      source: "question_aware_writing",
    }] : []),
  ];

  let next = {
    ...result,
    taskCompletion: { completed, total, missing: canonicalMissing, ...(partial.length ? { partial: partialLabels } : {}) },
    missingTaskPoints: canonicalMissing,
    partialTaskPoints: partial.map((point) => ({ label: clean(point.label), missingDetails: point.missingDetails || [] })),
    taskPointEvidence: evidence,
    feedback,
    improvementSummary,
    reviewReasons: mergeReviewReasons(baseReviewReasons, canonicalReviewReasons),
    writingDimensions: writingDimensions({
      result,
      completed,
      total,
      wrongRegister,
      genreMismatch,
    }),
    ...(hasConsistencyIssue ? {
      status: "needs_review",
      shouldSendAutomatically: false,
    } : {}),
  };

  if (currentWritingScore !== null && consistentWritingScore !== currentWritingScore) {
    const weightedOutcome = recomputeOutcome(next, task, consistentWritingScore);
    next = {
      ...next,
      score: weightedOutcome.finalScore,
      finalScore: weightedOutcome.finalScore,
      passed: weightedOutcome.passed,
      scoreBreakdown: weightedOutcome.scoreBreakdown || next.scoreBreakdown || null,
      writingMinimumMet: weightedOutcome.writingMinimumMet,
      markingPolicy: weightedOutcome.policy,
      writingScore: consistentWritingScore,
      writingScorePercent: consistentWritingScore,
      parts: updateWritingParts(next.parts, consistentWritingScore, task),
    };
  }

  const existingGuard = next.ai?.questionAwareWritingGuard;
  return {
    ...next,
    ai: {
      ...(next.ai || {}),
      ...(existingGuard ? {
        questionAwareWritingGuard: {
          ...existingGuard,
          guardedWritingScore: consistentWritingScore,
          genreMismatch,
          registerMismatch: wrongRegister,
          missingTaskPoints: canonicalMissing,
          taskEvidenceSummary: taskEvidenceSummary(evidence),
        },
      } : {}),
      questionAwareWritingConsistency: {
        checked: true,
        authority: "taskPointEvidence",
        completed,
        total,
        missingTaskPoints: canonicalMissing,
        partialTaskPoints: partialLabels,
        scoreCap: hasConsistencyIssue ? cap : null,
        repairs: [...new Set(repairs)],
      },
    },
  };
}

function contradictionReviewReasons(issues = []) {
  return (Array.isArray(issues) ? issues : []).map((message) => ({
    code: /Writing score is 0/i.test(message)
      ? "writing_zero_with_completed_task"
      : /near-perfect/i.test(message)
        ? "writing_score_task_conflict"
        : /taskCompletion reports complete/i.test(message)
          ? "task_completion_conflict"
          : /register|formal tone/i.test(message)
            ? "register_feedback_conflict"
            : "marking_contradiction",
    message,
    source: "question_aware_writing",
  }));
}

function calibratedCompleteWritingScore({
  result = {},
  task = {},
  structured = {},
  localMissing = [],
  detectedTextType = {},
  currentWritingScore,
  taskEvidence = [],
} = {}) {
  if (!Number.isFinite(currentWritingScore) || currentWritingScore < 85 || currentWritingScore >= 90) return currentWritingScore;
  if (hasConcreteCorrections(result)) return currentWritingScore;
  if (!writingTextTypesCompatible(task.textType, detectedTextType.detectedType)) return currentWritingScore;

  const configuredTotal = Array.isArray(task.taskPoints) ? task.taskPoints.length : 0;
  const structuredComplete = structured.total > 0
    && structured.completed === structured.total
    && (!configuredTotal || structured.total >= configuredTotal);
  const deterministicFriendshipComplete = task.assignmentKey === "B1-1.2"
    && configuredTotal === 3
    && localMissing.length === 0;
  // Semantic A1/A2/B1 evidence validates task completion; it does not manufacture a higher language score.
  if (taskEvidence.length > 0 || [A1_WRITING_RUBRIC_VERSION, A2_WRITING_RUBRIC_VERSION, B1_WRITING_RUBRIC_VERSION].includes(task.rubricVersion)) {
    return currentWritingScore;
  }
  if (!structuredComplete && !deterministicFriendshipComplete) return currentWritingScore;
  return 90;
}

export function applyQuestionAwareWritingGuard(result = {}, options = {}, rawSubmissionText = "") {
  const task = resolveQuestionAwareWritingTask(options);
  if (!task || !["A1", "A2", "B1"].includes(task.level)) return result;

  const source = writingText(rawSubmissionText || options.submissionText || options.submission?.text || "", task);
  let currentWritingScore = numericPercent(result.writingScorePercent ?? result.writingScore);

  if (currentWritingScore === null && source.split(/\s+/).filter(Boolean).length >= 5) {
    const recovered = numericPercent(
      heuristicWritingMarker({
        level: task.level,
        partId: primaryWritingPartId(task),
        text: source,
      })?.score,
    );

    if (recovered !== null && recovered > 0) {
      const weightedOutcome = recomputeOutcome(result, task, recovered);
      return applyQuestionAwareWritingGuard({
        ...result,
        score: weightedOutcome.finalScore,
        finalScore: weightedOutcome.finalScore,
        passed: weightedOutcome.passed,
        scoreBreakdown: weightedOutcome.scoreBreakdown || result.scoreBreakdown || null,
        writingMinimumMet: weightedOutcome.writingMinimumMet,
        markingPolicy: weightedOutcome.policy,
        writingScore: recovered,
        writingScorePercent: recovered,
        status: "needs_review",
        shouldSendAutomatically: false,
        ai: {
          ...(result.ai || {}),
          recoveredMissingWritingScore: true,
          recoveredWritingScore: recovered,
          recoveredWritingScoreSource: "local-writing-evidence",
        },
      }, options, rawSubmissionText);
    }
  }

  if (currentWritingScore === null) {
    const warning = "A writing section is required for this assignment, but no reliable writing score was available. Tutor review is required before a final score can be saved.";
    return {
      ...result,
      score: null,
      finalScore: null,
      passed: false,
      status: "needs_review",
      shouldSendAutomatically: false,
      reviewReasons: mergeReviewReasons(result.reviewReasons, [{
        code: "writing_score_missing",
        message: warning,
        source: "question_aware_writing",
      }]),
      ai: {
        ...(result.ai || {}),
        writingScoreMissing: true,
      },
    };
  }
  const deterministicCorrections = task.modality === "spoken_transcript" ? [] : deterministicLanguageCorrections(source, primaryWritingPartId(task), task);
  const rejectedCorrections = (Array.isArray(result.corrections) ? result.corrections : [])
    .filter((correction) => isSemanticTaskRewrite(correction, task));
  const acceptedCorrections = (Array.isArray(result.corrections) ? result.corrections : [])
    .filter((correction) => !isSemanticTaskRewrite(correction, task))
    .filter((correction) => !(task.assignmentKey === "A2-3.7"
      && /^lieber\s+herr\s+vermieter,?$/i.test(clean(correction?.from))
      && /^sehr\s+geehrter\s+herr\s+vermieter,?$/i.test(clean(correction?.to))));
  const safeCorrections = mergeCorrections(acceptedCorrections, deterministicCorrections);
  const structured = readStructuredTask(result);
  const currentA1123 = task.level === "A1" && task.assignmentKey === "A1-12.3"
    && task.taskVersion === "A1-12.3-INVITATION-COURSE-V2";
  const taskPointEvidence = task.level === "A1" && (task.rubricVersion === A1_WRITING_RUBRIC_VERSION || currentA1123)
    ? evaluateA1WritingTaskEvidence(task, source)
    : task.level === "A2"
      ? evaluateWritingTaskEvidence(task, source)
      : task.level === "B1" && (task.rubricVersion === B1_WRITING_RUBRIC_VERSION
        || ["B1-3.8-published", "B1-8.25-published"].includes(task.semanticEvidenceRuleSet))
        ? evaluateB1WritingTaskEvidence(task, source)
        : [];
  const canonicalSemanticMissing = taskPointEvidence.length
    ? missingTaskPointsFromEvidence(taskPointEvidence)
    : [];
  const localMissing = task.level === "B1" && task.rubricVersion !== B1_WRITING_RUBRIC_VERSION && task.assignmentKey === "B1-1.2"
    ? b1FriendshipLocalMissing(source)
    : canonicalSemanticMissing;
  const configuredPointSet = new Set((task.taskPoints || []).map(clean));
  const evidenceStatusByLabel = new Map(
    taskPointEvidence.map((item) => [clean(item?.label), clean(item?.status).toLowerCase()]),
  );
  const structuredMissing = taskPointEvidence.length
    ? structured.missing.filter((item) => {
      const label = clean(item);
      if (!configuredPointSet.has(label)) return false;
      return evidenceStatusByLabel.get(label) !== "met";
    })
    : structured.missing;
  // The published A1 12.3 rubric is authoritative too: historical AI task
  // labels must not replace its six current points.
  const evidenceAuthoritative = (["A2", "B1"].includes(task.level) || currentA1123) && taskPointEvidence.length > 0;
  const missingTaskPoints = evidenceAuthoritative
    ? [...new Set(canonicalSemanticMissing)]
    : [...new Set([...structuredMissing, ...localMissing])];
  const semanticTask = currentA1123 || taskPointEvidence.length > 0
    || [A1_WRITING_RUBRIC_VERSION, A2_WRITING_RUBRIC_VERSION, B1_WRITING_RUBRIC_VERSION].includes(task.rubricVersion);
  const total = semanticTask
    ? (task.taskPoints?.length || 0)
    : Math.max(structured.total || 0, task.taskPoints?.length || 0, missingTaskPoints.length ? 3 : 0);
  const detectedTextType = detectWritingTextType(source);
  const classifierMismatch = detectedTextType.confidence >= 0.72
    && !writingTextTypesCompatible(task.textType, detectedTextType.detectedType);
  const legacyEssayMismatch = /email|letter|message|invitation/.test(task.textType) && emailBodyLooksLikeOpinionEssay(source);
  const genreMismatch = classifierMismatch || legacyEssayMismatch;
  const wrongRegister = registerMismatch(task, source);
  const partialTaskPoints = taskPointEvidence.filter((point) => point.status === "partial");
  const hasGuardIssue = missingTaskPoints.length > 0 || partialTaskPoints.length > 0 || genreMismatch || wrongRegister;
  const baseReviewReasons = pruneResolvedWritingReviewReasons(result.reviewReasons, {
    missingTaskPoints,
    genreMismatch,
    wrongRegister,
  });
  const wordCount = source.split(/\s+/).filter(Boolean).length;
  const suspiciousZeroWriting = currentWritingScore === 0
    && wordCount >= 20
    && Math.max(0, total - missingTaskPoints.length) >= 1
    && !legacyEssayMismatch;
  const localRecoveredWritingScore = suspiciousZeroWriting
    ? numericPercent(heuristicWritingMarker({ level: task.level, partId: primaryWritingPartId(task), text: source })?.score)
    : null;
  const effectiveWritingScore = localRecoveredWritingScore && localRecoveredWritingScore > 0
    ? localRecoveredWritingScore
    : currentWritingScore;
  const recoveredSuspiciousZero = suspiciousZeroWriting && effectiveWritingScore > 0;
  const prunedFeedback = pruneResolvedTaskClaims(removeSemanticRewriteAdvice(result.feedback, rejectedCorrections), taskPointEvidence);
  const prunedImprovementSummary = pruneResolvedTaskClaims(removeSemanticRewriteAdvice(result.improvementSummary, rejectedCorrections), taskPointEvidence);
  const studentLanguageFeedback = sanitizeStudentWritingFeedback(prunedFeedback, taskPointEvidence);
  const studentLanguageImprovement = sanitizeStudentWritingFeedback(prunedImprovementSummary, taskPointEvidence);
  const canonicalTaskFeedback = buildCanonicalStudentTaskFeedback(taskPointEvidence, missingTaskPoints, total);
  const canonicalFormatFeedback = buildCanonicalStudentFormatFeedback(task, { genreMismatch, wrongRegister });
  const studentFeedback = joinStudentFeedback([
    studentLanguageFeedback,
    canonicalTaskFeedback,
    canonicalFormatFeedback,
  ]);
  const studentImprovementSummary = joinStudentFeedback([
    studentLanguageImprovement,
    buildCanonicalStudentImprovement(missingTaskPoints, task, taskPointEvidence),
    canonicalFormatFeedback,
  ]);
  const finalizeWritingResult = (nextResult) => enforceA2B1WritingConsistency({
    ...nextResult,
    // Structure indicators guide the tutor; they never cap or auto-inflate a score.
    writingStructureReview: evaluateWritingStructureReview(task, source),
  }, {
    task,
    taskPointEvidence,
    genreMismatch,
    wrongRegister,
    detectedTextType,
  });

  if (!hasGuardIssue) {
    const calibratedWritingScore = calibratedCompleteWritingScore({
      result,
      task,
      structured,
      localMissing,
      detectedTextType,
      currentWritingScore: effectiveWritingScore,
      taskEvidence: taskPointEvidence,
    });

    if (calibratedWritingScore === currentWritingScore && !recoveredSuspiciousZero) {
      const completed = semanticTask ? total : (structured.completed ?? total);
      const contradictions = markingContradictions({ result, task, currentWritingScore: effectiveWritingScore, completed, total, missingTaskPoints: [], wrongRegister });
      const dimensions = writingDimensions({ result, completed, total, wrongRegister, genreMismatch });
      return finalizeWritingResult({
        ...result,
        taskCompletion: semanticTask ? { completed, total, missing: [] } : result.taskCompletion,
        ...(semanticTask ? { missingTaskPoints: [] } : {}),
        taskPointEvidence,
        corrections: safeCorrections,
        writingDimensions: dimensions,
        reviewReasons: mergeReviewReasons(baseReviewReasons, contradictionReviewReasons(contradictions)),
        feedback: studentFeedback,
        improvementSummary: studentImprovementSummary,
        markingRubricVersion: task.rubricVersion || (task.level === "A1" ? A1_WRITING_RUBRIC_VERSION : task.level === "A2" ? A2_WRITING_RUBRIC_VERSION : task.level === "B1" ? B1_WRITING_RUBRIC_VERSION : "question-aware-v1"),
        status: suspiciousZeroWriting || contradictions.length ? "needs_review" : result.status,
        shouldSendAutomatically: suspiciousZeroWriting || contradictions.length ? false : result.shouldSendAutomatically,
        ai: {
          ...(result.ai || {}),
          questionAwareWritingTask: task,
          detectedWritingTextType: detectedTextType,
          ...(suspiciousZeroWriting ? { suspiciousWritingZero: true } : {}),
          ...(contradictions.length ? { markingContradictions: contradictions } : {}),
        },
      });
    }

    const weightedOutcome = recomputeOutcome(result, task, calibratedWritingScore);
    const completed = semanticTask ? total : (structured.completed ?? total);
    const contradictions = markingContradictions({ result, task, currentWritingScore: effectiveWritingScore, completed, total, missingTaskPoints: [], wrongRegister });
    const dimensions = writingDimensions({ result, completed, total, wrongRegister, genreMismatch });
    return finalizeWritingResult({
      ...result,
      score: weightedOutcome.finalScore,
      finalScore: weightedOutcome.finalScore,
      passed: weightedOutcome.passed,
      scoreBreakdown: weightedOutcome.scoreBreakdown || result.scoreBreakdown || null,
      writingMinimumMet: weightedOutcome.writingMinimumMet,
      markingPolicy: weightedOutcome.policy,
      writingScore: calibratedWritingScore,
      writingScorePercent: calibratedWritingScore,
      parts: updateWritingParts(result.parts, calibratedWritingScore, task),
      taskCompletion: { completed, total, missing: [] },
      missingTaskPoints: [],
      taskPointEvidence,
      corrections: safeCorrections,
      writingDimensions: dimensions,
      reviewReasons: mergeReviewReasons(baseReviewReasons, contradictionReviewReasons(contradictions)),
      feedback: studentFeedback,
      improvementSummary: studentImprovementSummary,
      markingRubricVersion: task.rubricVersion || (task.level === "A1" ? A1_WRITING_RUBRIC_VERSION : task.level === "A2" ? A2_WRITING_RUBRIC_VERSION : task.level === "B1" ? B1_WRITING_RUBRIC_VERSION : "question-aware-v1"),
      status: contradictions.length ? "needs_review" : result.status,
      shouldSendAutomatically: contradictions.length ? false : result.shouldSendAutomatically,
      ai: {
        ...(result.ai || {}),
        questionAwareWritingTask: task,
        detectedWritingTextType: detectedTextType,
        ...(contradictions.length ? { markingContradictions: contradictions } : {}),
        ...(!recoveredSuspiciousZero && suspiciousZeroWriting ? { suspiciousWritingZero: true } : {}),
        questionAwareWritingCalibration: {
          applied: true,
          originalWritingScore: currentWritingScore,
          ...(recoveredSuspiciousZero ? { recoveredWritingScore: effectiveWritingScore } : {}),
          calibratedWritingScore,
          reason: recoveredSuspiciousZero
            ? "A substantive task-complete response received an impossible zero, so Falowen recovered a local writing score before applying any calibration."
            : "Question-aware task completion confirmed the response without replacing the examiner's language score.",
        },
      },
    });
  }

  let cap = guardCapForMissing(missingTaskPoints.length, total);
  // A partially met compound point earns credit, but never full content credit.
  if (partialTaskPoints.length) cap = Math.min(cap, 90);
  if (genreMismatch) cap = Math.min(cap, 65);
  if (wrongRegister) cap = Math.min(cap, missingTaskPoints.length ? 60 : 70);
  const guardedWritingScore = Math.min(effectiveWritingScore, cap);

  const completed = Math.max(0, total - missingTaskPoints.length - partialTaskPoints.length);
  const weightedOutcome = recomputeOutcome(result, task, guardedWritingScore);
  const contradictions = markingContradictions({ result, task, currentWritingScore: guardedWritingScore, completed, total, missingTaskPoints, wrongRegister });
  const dimensions = writingDimensions({ result, completed, total, wrongRegister, genreMismatch });
  const endingAdvice = task.assignmentKey === "A2-1.1" ? a2Day1EndingAdvice(source) : "";
  // A small verified omission is a scoring deduction, not a marking-system
  // failure. Keep genuine uncertainty, failed grades and examiner disputes held.
  // The AI transport normalizes an omitted shouldSendAutomatically to false;
  // it is not an independently verified review reason. The Firebase publisher
  // instead enforces score, confidence, contradictions and examiner checks.
  const otherReviewReasons = (Array.isArray(result.reviewReasons) ? result.reviewReasons : [])
    .filter((reason) => clean(typeof reason === "string" ? "" : reason?.code) !== "missing_task_points");
  const verifiedA1Omission = currentA1123 && result.status === "marked"
    && otherReviewReasons.length === 0
    && taskPointEvidence.length === 6
    && taskPointEvidence.every((point) => ["met", "partial", "missing"].includes(point.status))
    && missingTaskPoints.length <= 1
    && !genreMismatch && !wrongRegister && !contradictions.length
    && !recoveredSuspiciousZero && !result.ai?.recoveredMissingWritingScore
    && !result.secondExaminer?.requiresTutorReview
    && !(result.consistencyWarnings || []).length
    && Number(result.confidence) >= 0.8
    && guardedWritingScore > 0 && weightedOutcome.finalScore >= 60
    && weightedOutcome.passed !== false;
  const guardReviewReasons = [
    ...(!verifiedA1Omission && missingTaskPoints.length ? [{
      code: "missing_task_points",
      message: `Required writing points are missing: ${missingTaskPoints.join("; ")}.`,
      source: "question_aware_writing",
    }] : []),
    ...(task.level === "B1" && partialTaskPoints.length ? [{
      code: "partial_task_points",
      message: "Required writing points are partly fulfilled: " + partialTaskPoints.map((point) =>
        clean(point.label) + " (missing: " + (point.missingDetails || []).join(", ") + ")").join("; ") + ".",
      source: "question_aware_writing",
    }] : []),
    ...(genreMismatch ? [{
      code: "writing_text_type_mismatch",
      message: `Detected ${detectedTextType.detectedType} instead of the required ${task.textType}.`,
      source: "question_aware_writing",
    }] : []),
    ...(wrongRegister ? [{
      code: "writing_register_mismatch",
      message: `The writing register does not match the required ${task.register} register.`,
      source: "question_aware_writing",
    }] : []),
    ...contradictionReviewReasons(contradictions),
  ];

  return finalizeWritingResult({
    ...result,
    score: weightedOutcome.finalScore,
    finalScore: weightedOutcome.finalScore,
    passed: weightedOutcome.passed,
    scoreBreakdown: weightedOutcome.scoreBreakdown || result.scoreBreakdown || null,
    writingMinimumMet: weightedOutcome.writingMinimumMet,
    markingPolicy: weightedOutcome.policy,
    writingScore: guardedWritingScore,
    writingScorePercent: guardedWritingScore,
    parts: updateWritingParts(result.parts, guardedWritingScore, task),
    taskCompletion: { completed, total, missing: missingTaskPoints, partial: partialTaskPoints.map((point) => point.label) },
    missingTaskPoints,
    partialTaskPoints: partialTaskPoints.map((point) => ({ label: point.label, missingDetails: point.missingDetails })),
    taskPointEvidence,
    corrections: safeCorrections,
    writingDimensions: dimensions,
    reviewReasons: mergeReviewReasons(
      verifiedA1Omission
        ? baseReviewReasons.filter((item) => item.code !== "missing_task_points")
        : baseReviewReasons,
      guardReviewReasons,
    ),
    markingRubricVersion: task.rubricVersion || (task.level === "A1" ? A1_WRITING_RUBRIC_VERSION : task.level === "A2" ? A2_WRITING_RUBRIC_VERSION : task.level === "B1" ? B1_WRITING_RUBRIC_VERSION : "question-aware-v1"),
    feedback: joinStudentFeedback([
      studentFeedback,
      ...(currentA1123 && partialTaskPoints.some(point => point.missingDetails?.includes("course times"))
        ? ["You asked about the cost, but also ask when the classes take place (for example: Wann findet der Unterricht statt?)."]
        : []),
      endingAdvice,
    ]),
    improvementSummary: joinStudentFeedback([
      studentImprovementSummary,
      ...(currentA1123 && partialTaskPoints.some(point => point.missingDetails?.includes("course times"))
        ? ["Next step: ask about course times as well as course costs."]
        : []),
      endingAdvice,
    ]),
    status: verifiedA1Omission ? "marked" : "needs_review",
    shouldSendAutomatically: verifiedA1Omission,
    ai: {
      ...(result.ai || {}),
      ...(!recoveredSuspiciousZero && suspiciousZeroWriting ? { suspiciousWritingZero: true } : {}),
      questionAwareWritingTask: task,
      detectedWritingTextType: detectedTextType,
      ...(contradictions.length ? { markingContradictions: contradictions } : {}),
      questionAwareWritingGuard: {
        applied: true,
        suspiciousWritingZero: suspiciousZeroWriting,
        ...(recoveredSuspiciousZero ? { recoveredWritingScore: effectiveWritingScore } : {}),
        originalWritingScore: currentWritingScore,
        guardedWritingScore,
        genreMismatch,
        registerMismatch: wrongRegister,
        missingTaskPoints,
        taskEvidenceSummary: taskEvidenceSummary(taskPointEvidence),
        ...(endingAdvice ? { endingAdvice } : {}),
        detectedWritingTextType: detectedTextType,
      },
    },
  });
}
