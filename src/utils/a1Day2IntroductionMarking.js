import { A1_DAY2_V3_MARKER, isA1Day2Assignment } from "./a1Day2VersionedReference.js";
import { computeObjectiveScore } from "./objectiveMarking.js";
import { mergeObjectiveScore } from "./markingReview.js";
import { parseSubmissionSections } from "./submissionSections.js";

const labels = ["Greeting", "Name", "Residence", "Learning German", "Spelling the name"];
const word = String.raw`[\p{L}\p{M}]+(?:[-’'][\p{L}\p{M}]+)*`;
const words = new RegExp("^(?:" + word + ")(?:\\s+" + word + ")*$", "u");
const canonicalName = value => value.normalize("NFC").toLocaleLowerCase("de").replace(/[\s\-’']/g, "");

// Written transcriptions of German letter names are common in this beginner task.
// Match whole, separated letter names only, and verify the decoded name below.
const letterSounds = {
  a: ["ah"], b: ["be", "beh"], c: ["ce", "tse", "tseh", "zeh"],
  d: ["de", "deh"], e: ["eh", "ay"], f: ["ef", "eff"], g: ["ge", "geh"],
  h: ["ha", "hah"], i: ["ih", "ee"], j: ["jot", "yot"], k: ["ka", "kah"],
  l: ["el", "ell"], m: ["em", "emm"], n: ["en", "enn"], o: ["oh"],
  p: ["pe", "peh"], q: ["ku", "kuh"], r: ["er", "ehr", "err"],
  s: ["es", "ess"], t: ["te", "teh"], u: ["uh"], v: ["vau", "fau"],
  w: ["we", "weh", "veh"], x: ["iks", "ix"], y: ["ypsilon", "upsilon"],
  z: ["zett", "zet"],
};
const soundToLetter = new Map(Object.entries(letterSounds).flatMap(([letter, sounds]) =>
  sounds.map(sound => [sound, letter])));
function decodeLetterSounds(line) {
  const tokens = line.toLocaleLowerCase("de").trim().split(/[\s\-–—]+/u);
  if (tokens.length < 2 || !tokens.some(token => soundToLetter.has(token))) return null;
  const letters = tokens.map(token => /^[a-z]$/u.test(token) ? token : soundToLetter.get(token));
  return letters.every(Boolean) ? { name: letters.join(""), marks: tokens.some(token => ["ay", "upsilon", "ee", "yot"].includes(token)) ? 3 : 4 } : null;
}

export function isDay2V3Introduction(reference = {}, text = "", assignmentKey = "") {
  return isA1Day2Assignment(assignmentKey, reference.assignmentKey, reference.assignmentId, reference.assignment_id)
    && String(text).split(/\r?\n/).some(line => line.trim() === A1_DAY2_V3_MARKER);
}

// Recognizable beginner responses receive credit and corrections; ambiguous answers remain reviewable.
// Unrecognized, incomplete or conflicting text is not treated as wrong.
export function assessDay2Introduction(text = "") {
  const sections = parseSubmissionSections(text).filter(part => part.partId === "teil5");
  const evidence = {};
  const uncertain = [];
  const corrections = [];
  const add = (key, value, raw, marks = 4) => {
    if (evidence[key]) uncertain.push("Repeated or conflicting " + labels[key]);
    else evidence[key] = { value, raw, marks };
  };
  if (sections.length !== 1 || !sections[0]?.text.trim()) uncertain.push("Missing or repeated Teil 5");
  const body = sections.length === 1 ? sections[0].text : "";
  // Keep literal letters separate from optional phonetic annotations.
  const sentences = body.split(/\r?\n|[.!?;]+/u).flatMap(line =>
    line.trim().split(/^(Hallo|Hi|Guten (?:Morgen|Tag|Abend)|Moin)[ \t]*,[ \t]*(?=ich\b|mein\b)/i).filter(Boolean)
  ).map(line => line.trim()).filter(Boolean);
  for (const raw of sentences) {
    const line = raw.replace(/^\d+\s*[):]\s*/, "").trim();
    if (/^(?:hallo|hi|guten (?:morgen|tag|abend)|moin)(?:[ ,]+(?:lehrer(?:in)?|herr|frau))?$/iu.test(line)) {
      add(0, line, raw);
      continue;
    }
    const name = line.match(/^ich\s+(?:heiße|heisse|heibe|bin)\s+(.+)$/iu)
      || line.match(/^mein\s+name\s+ist\s+(.+)$/iu);
    if (name && words.test(name[1]) && !/\b(?:nicht|kein(?:e|en)?|oder|aber|und)\b/i.test(name[1])) {
      const typo = /\bich\s+heibe\b/iu.test(line);
      add(1, name[1], raw, typo ? 3 : 4);
      if (typo) corrections.push({ from: raw, to: "Ich heiße " + name[1], message: "Write Ich heiße (with ß) or Ich heisse (with ss), not Ich heiBe." });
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
    const phonetic = decodeLetterSounds(line);
    if (phonetic) {
      add(4, phonetic.name, raw, phonetic.marks);
      if (phonetic.marks < 4) corrections.push({ from: raw, to: phonetic.name.toUpperCase().split("").join(" – "), message: "The name is recognizable. Practise the German letter sounds and write the individual letters clearly." });
      continue;
    }
    uncertain.push("Unrecognized introduction wording");
  }
  const points = labels.map((label, index) => ({
    label, status: evidence[index] ? "met" : "missing",
    evidence: evidence[index]?.raw || "",
    marks: evidence[index]?.marks ?? 0, maxMarks: 4,
  }));
  if (evidence[4] && (!evidence[1] || canonicalName(evidence[1].value) !== evidence[4].value)) {
    points[4] = { ...points[4], status: "partial", marks: 0 };
    uncertain.push("Spelled letters do not match the stated name");
  }
  const missing = points.filter(point => point.status !== "met").map(point => point.label);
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
  const writingMarks = assessed.points.reduce((total, point) => total + point.marks, 0);
  const writingFeedback = complete
    ? "All five introduction requirements are met (" + writingMarks + "/20). " + assessed.corrections.map(item => item.message).join(" ")
    : "Tutor review required: verify the introduction against the five four-mark requirements. " + [...assessed.missing, ...assessed.uncertain].join("; ");
  const feedback = [writingFeedback.trim(), "Objective: " + objective.correctCount + "/" + objective.totalCount + " correct.", objectiveFeedback].filter(Boolean).join(" ");
  const result = mergeObjectiveScore({
    level: "A1", assignmentKey: reference.assignmentKey || reference.assignment_id || assignmentKey,
    writingScore: complete ? writingMarks : null, maxWritingScore: 20, writingScorePercent: complete ? writingMarks * 5 : null,
    taskPointEvidence: assessed.points,
    taskCompletion: { total: 5, completed: assessed.points.filter(p => p.status === "met").length, missing: assessed.missing },
    corrections: assessed.corrections, feedback, improvementSummary: writingFeedback.trim(),
    confidence: complete ? 1 : 0.5, status: complete ? "marked" : "needs_review",
    shouldSendAutomatically: complete, ai: { deterministicWritingMarked: complete, writingRubric: "a1-day2-v3-introduction" },
    parts: [{ partId: "teil5", partType: "writing", score: complete ? writingMarks : null, maxScore: 20 }],
  }, objective);
  if (complete) return result;
  return { ...result, score: null, finalScore: null, passed: false, incompleteAssessment: true,
    missingRequiredParts: [...missingObjective, ...(!assessed.complete ? ["teil5"] : [])],
    reviewReasons: [{ code: "day2_introduction_review", message: "Introduction wording, spelling, completeness or objective reference requires tutor verification.", source: "day2_deterministic_rubric" }] };
}
