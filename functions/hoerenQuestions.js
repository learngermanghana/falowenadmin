"use strict";
function norm(value) {
  return String(value || "").normalize("NFKC").replace(/\s+/g, " ").trim().toLocaleLowerCase("de-DE");
}
const OSD_KINDS = ["short-answer", "multi-select", "paired"];
const questionKindAt = (kind, index) => kind === "paired" ? (index % 2 === 0 ? "richtig-falsch" : "multiple-choice") : kind;

function validateQuestionSet({ script, kind, questions, expectedCount = 5 }) {
  if (!["richtig-falsch", "multiple-choice", ...OSD_KINDS].includes(kind) || !Array.isArray(questions) || questions.length !== expectedCount || expectedCount < 1 || expectedCount > 15) {
    throw new Error(`Exactly ${expectedCount} questions and a supported question type are required.`);
  }
  const source = norm(script);
  if (source.length < 35 || source.length > 7500) throw new Error("Invalid script length.");
  for (const [index, q] of questions.entries()) {
    const question = String(q?.question || "").trim();
    const evidence = String(q?.evidence || "").trim();
    if (question.length < 8 || question.length > 320 || evidence.length < 6 || evidence.length > 320 ||
        !source.includes(norm(evidence))) {
      throw new Error("Question " + (index + 1) + " needs a literal supporting quote from the script.");
    }
    const itemKind = questionKindAt(kind, index);
    if (itemKind === "short-answer" && (typeof q.answer !== "string" || !q.answer.trim() || q.answer.trim().length > 140)) {
      throw new Error("A short reference answer is required.");
    }
    if (itemKind === "multi-select") {
      const options = q.options;
      const indices = q.correctIndices;
      if (!Array.isArray(options) || ![5, 8].includes(options.length) ||
          options.some(v => typeof v !== "string" || !v.trim() || v.trim().length > 140) ||
          new Set(options.map(norm)).size !== options.length ||
          !Array.isArray(indices) || !indices.length || indices.length >= options.length ||
          new Set(indices).size !== indices.length ||
          indices.some(i => !Number.isInteger(i) || i < 0 || i >= options.length) ||
          (expectedCount === 1 ? options.length !== 8 || indices.length !== 4 : options.length !== 5)) {
        throw new Error("Invalid ÖSD selection answers.");
      }
      if (expectedCount === 5 && index && JSON.stringify(options.map(norm)) !== JSON.stringify(questions[0].options.map(norm))) {
        throw new Error("Use the same five options for all five speakers.");
      }
    }
    if (itemKind === "richtig-falsch" && !["Richtig", "Falsch"].includes(q?.answer)) throw new Error("Invalid correct answer.");
    if (itemKind === "multiple-choice" && (!Array.isArray(q?.options) || q.options.length !== 3 ||
        q.options.some(v => typeof v !== "string" || !v.trim()) ||
        !Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex > 2)) {
      throw new Error("Invalid multiple-choice answers.");
    }
  }
  return questions;
}
function extractLessonDraft(result = {}, expectedCount = 5) {
  const raw = (result.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("").trim()
    .replace(/^```(?:json)?\s*|\s*```$/g, "").trim();
  let obj;
  try { obj = JSON.parse(raw); }
  catch { throw new Error("Google did not return structured questions. Try again."); }
  const script = String(obj?.script || "").trim();
  const kind = String(obj?.kind || "richtig-falsch");
  validateQuestionSet({ script, kind, questions: obj?.questions, expectedCount });
  return { script, kind, questions: obj.questions };
}
function questionInstructions(kind, count = 5) {
  const task = kind === "short-answer" ? "Each question is a labelled note blank or short prompt. Return answer as a concise German string, with no options." :
    kind === "multi-select" ? "Each question has an options array and correctIndices (unique zero-based integers). For one question use eight options and four correct indices. For five questions use the same five ordered options for every speaker and mark their exact choices." :
    kind === "paired" ? "For each of five clips output two consecutive questions: first a Richtig/Falsch statement with answer 'Richtig' or 'Falsch', then an a–c question with three distinct options and correctIndex 0–2. Label each pair with its clip number." :
    kind === "multiple-choice"
    ? "Each question must have options: three distinct strings, and correctIndex: 0, 1 or 2. No answer field."
    : "Each question must be a true/false statement with answer: 'Richtig' or 'Falsch'. Mix true and false statements.";
  return "Return ONLY a JSON object with properties script (complete transcript), kind ('" + kind +
    "'), and questions (exactly " + count + " objects). Every question needs a question string and an evidence string copied verbatim as a contiguous quote from the transcript (6+ characters). " +
    task + " Confirm every correct answer against its own evidence. No explanations outside JSON.";
}
module.exports = { OSD_KINDS, norm, validateQuestionSet, extractLessonDraft, questionInstructions };
