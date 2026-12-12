import { A1_DAY2_V3_MARKER, isA1Day2Assignment } from "./a1Day2VersionedReference.js";
import { computeObjectiveScore } from "./objectiveMarking.js";
import { mergeObjectiveScore } from "./markingReview.js";
import { parseSubmissionSections } from "./submissionSections.js";

const labels = ["Greeting", "Name", "Residence", "Learning German", "Spelling the name"];
const word = String.raw`[\p{L}\p{M}]+(?:[-’'][\p{L}\p{M}]+)*`;
const words = new RegExp("^(?:" + word + ")(?:\\s+" + word + ")*$", "u");
const canonicalName = value => value.normalize("NFC").toLocaleLowerCase("de").replace(/[\s\-’']/g, "");

export function isDay2V3Introduction(reference = {}, text = "", assignmentKey = "") {
  return isA1Day2Assignment(assignmentKey, reference.assignmentKey, reference.assignmentId, reference.assignment_id)
    && String(text).split(/\r?\n/).some(line => line.trim() === A1_DAY2_V3_MARKER);
}

// Only exact, straightforward beginner responses are automatically released.
// Unrecognized, incomplete or conflicting text is not treated as wrong.
export function assessDay2Introduction(text = "") {
  const sections = parseSubmissionSections(text).filter(part => part.partId === "teil5");
  const evidence = {};
  const uncertain = [];
  const add = (key, value, raw) => {
    if (evidence[key]) uncertain.push("Repeated or conflicting " + labels[key]);
    else evidence[key] = { value, raw };
  };
  if (sections.length !== 1 || !sections[0]?.text.trim()) uncertain.push("Missing or repeated Teil 5");
  const body = sections.length === 1 ? sections[0].text : "";
  // Keep literal letters separate from optional phonetic annotations.
  const sentences = body.split(/\r?\n|[.!?;]+/u).flatMap(line =>
    line.trim().split(/^(Hallo|Hi|Guten (?:Morgen|Tag|Abend)|Moin)[ \t]*,[ \t]*/i).filter(Boolean)
  ).map(line => line.trim()).filter(Boolean);
  for (const raw of sentences) {
    const line = raw.replace(/^\d+\s*[):]\s*/, "").trim();
    if (/^(?:hallo|hi|guten (?:morgen|tag|abend)|moin)$/i.test(line)) {
      add(0, line, raw);
      continue;
    }
    const name = line.match(/^ich\s+(?:heiße|heisse|bin)\s+(.+)$/iu)
      || line.match(/^mein\s+name\s+ist\s+(.+)$/iu);
    if (name && words.test(name[1]) && !/\b(?:nicht|kein(?:e|en)?|oder|aber|und)\b/i.test(name[1])) {
      add(1, name[1], raw);
      continue;
    }
    const residence = line.match(/^ich\s+(?:wohne|lebe)\s+in\s+(.+)$/iu);
    if (residence && words.test(residence[1]) && !/\b(?:nicht|kein(?:e|en)?|oder|aber|und)\b/i.test(residence[1])) {
      add(2, residence[1], raw);
      continue;
    }
    if (/^ich\s+lerne\s+deutsch$/i.test(line)) {
      add(3, line, raw);
      continue;
    }
    const spelling = line.match(/^(?:(?:ich buchstabiere(?: meinen namen)?|buchstabieren|mein name)\s*:\s*)?([\p{L}](?:[\s\-–—]+[\p{L}])*)(?:\s*\([^()\n]*\))?$/u);
    if (spelling) {
      add(4, canonicalName(spelling[1].replace(/[–—]/g, "")), raw);
      continue;
    }
    uncertain.push("Unrecognized introduction wording");
  }
  const points = labels.map((label, index) => ({
    label, status: evidence[index] ? "met" : "missing",
    evidence: evidence[index]?.raw || "",
    marks: evidence[index] ? 4 : 0, maxMarks: 4,
  }));
  if (evidence[4] && (!evidence[1] || canonicalName(evidence[1].value) !== evidence[4].value)) {
    points[4] = { ...points[4], status: "partial", marks: 0 };
    uncertain.push("Spelled letters do not match the stated name");
  }
  const missing = points.filter(point => point.status !== "met").map(point => point.label);
  const corrections = [];
  if (evidence[3] && /\bdeutsch\b/.test(evidence[3].raw)) {
    corrections.push({ from: "deutsch", to: "Deutsch", message: "Capitalize the language name in Ich lerne Deutsch." });
  }
  return { points, missing, uncertain, corrections, complete: !uncertain.length && !missing.length };
}

export function markDay2V3Introduction(reference, text, assignmentKey = "") {
  if (!isDay2V3Introduction(reference, text, assignmentKey)) return null;
  const assessed = assessDay2Introduction(text);
  const objective = computeObjectiveScore(reference, text);
  const objectiveParts = ["teil1", "teil2", "teil3", "teil4"];
  const sections = parseSubmissionSections(text);
  const missingObjective = objectiveParts.filter(id =>
    sections.filter(part => part.partId === id).length !== 1 ||
    !Object.values(objective.details).some(row => row.partId === id && String(row.student || "").trim()));
  const complete = assessed.complete && objective.totalCount === 20 && missingObjective.length === 0;
  const objectiveFeedback = Object.entries(objective.details).filter(([,row]) => !row.correct)
    .map(([id,row]) => id.replace(/^teil/, "Teil ").replace(".", ", Q") + ": " + (row.student || "missing") + " → " + row.expectedDisplay).join("; ");
  const writingFeedback = complete
    ? "All five introduction requirements are met (20/20). " + assessed.corrections.map(item => item.message).join(" ")
    : "Tutor review required: verify the introduction against the five four-mark requirements. " + [...assessed.missing, ...assessed.uncertain].join("; ");
  const feedback = [writingFeedback.trim(), "Objective: " + objective.correctCount + "/" + objective.totalCount + " correct.", objectiveFeedback].filter(Boolean).join(" ");
  const result = mergeObjectiveScore({
    level: "A1", assignmentKey: reference.assignmentKey || reference.assignment_id || assignmentKey,
    writingScore: complete ? 20 : null, maxWritingScore: 20, writingScorePercent: complete ? 100 : null,
    taskPointEvidence: assessed.points,
    taskCompletion: { total: 5, completed: assessed.points.filter(p => p.status === "met").length, missing: assessed.missing },
    corrections: assessed.corrections, feedback, improvementSummary: writingFeedback.trim(),
    confidence: complete ? 1 : 0.5, status: complete ? "marked" : "needs_review",
    shouldSendAutomatically: complete, ai: { deterministicWritingMarked: complete, writingRubric: "a1-day2-v3-introduction" },
    parts: [{ partId: "teil5", partType: "writing", score: complete ? 20 : null, maxScore: 20 }],
  }, objective);
  if (complete) return result;
  return { ...result, score: null, finalScore: null, passed: false, incompleteAssessment: true,
    missingRequiredParts: [...missingObjective, ...(!assessed.complete ? ["teil5"] : [])],
    reviewReasons: [{ code: "day2_introduction_review", message: "Introduction wording, spelling, completeness or objective reference requires tutor verification.", source: "day2_deterministic_rubric" }] };
}
