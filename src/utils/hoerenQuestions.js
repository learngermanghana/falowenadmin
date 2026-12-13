// Question drafts must be reviewed by the owner before they are published.
// The learner receives no answers or evidence until the server scores an attempt.
export const QUESTION_KINDS = Object.freeze({
  "richtig-falsch": "Richtig / Falsch",
  "multiple-choice": "Multiple choice (3 options)",
});
export const OSD_QUESTION_KINDS = Object.freeze({
  "short-answer": "Short answer / notes",
  "multi-select": "Select all correct answers",
  paired: "Paired Richtig/Falsch and a–c",
});
export const studioQuestionKindAt = (kind, index) => kind === "paired" ? (index % 2 === 0 ? "richtig-falsch" : "multiple-choice") : kind;
export const normalizeQuote = value => String(value || "").normalize("NFKC").replace(/\s+/g, " ").trim().toLocaleLowerCase("de-DE");

export function parseGeminiLessonDraft(text) {
  const value = String(text || "").trim().replace(/^```(?:json)?\s*|\s*```$/g, "").trim();
  let parsed;
  try { parsed = JSON.parse(value); }
  catch { throw new Error("Google did not return structured script and question data. Try again."); }
  if (!parsed || typeof parsed.script !== "string" || parsed.script.trim().length < 30) {
    throw new Error("Google did not return a usable dialogue.");
  }
  return {
    script: parsed.script.trim(),
    questions: Array.isArray(parsed.questions) ? parsed.questions : [],
    kind: ["richtig-falsch", "multiple-choice"].includes(parsed.kind) ? parsed.kind : "richtig-falsch",
  };
}

export function validateDraftQuestions({ script, questions, kind, expectedCount = 5 }) {
  if (!QUESTION_KINDS[kind] && !OSD_QUESTION_KINDS[kind]) throw new Error("Choose a supported question type.");
  if (!Array.isArray(questions) || questions.length !== expectedCount) throw new Error(expectedCount === 5 ? "Review exactly five listening questions." : `Review exactly ${expectedCount} listening questions.`);
  const whole = normalizeQuote(script);
  if (whole.length < 35 || whole.length > 7500) throw new Error("A complete script is required.");
  return questions.map((q, index) => {
    const question = String(q?.question || "").trim();
    const evidence = String(q?.evidence || "").trim();
    if (question.length < 8 || question.length > 320) throw new Error(`Question ${index + 1} needs a complete question.`);
    if (evidence.length < 6 || evidence.length > 320 || !whole.includes(normalizeQuote(evidence))) {
      throw new Error(`Question ${index + 1} needs an exact quote from the transcript.`);
    }
    const itemKind = studioQuestionKindAt(kind, index);
    if (itemKind === "short-answer") {
      const answer = String(q.answer || "").trim();
      if (!answer || answer.length > 140) throw new Error(`Question ${index + 1} needs a short reference answer.`);
      return { question, evidence, answer };
    }
    if (itemKind === "multi-select") {
      const options = Array.isArray(q.options) ? q.options.map(x => String(x || "").trim()) : [];
      const correctIndices = Array.isArray(q.correctIndices) ? [...q.correctIndices] : [];
      const optionCount = expectedCount === 1 ? 8 : 5;
      if (options.length !== optionCount || options.some(x => !x || x.length > 140) ||
          new Set(options.map(normalizeQuote)).size !== options.length ||
          !correctIndices.length || correctIndices.length >= optionCount ||
          new Set(correctIndices).size !== correctIndices.length ||
          correctIndices.some(i => !Number.isInteger(i) || i < 0 || i >= optionCount) ||
          (expectedCount === 1 && correctIndices.length !== 4)) {
        throw new Error(`Question ${index + 1} needs valid options and correct selections.`);
      }
      if (expectedCount === 5 && index && JSON.stringify(options.map(normalizeQuote)) !== JSON.stringify(questions[0].options.map(normalizeQuote))) {
        throw new Error("Use the same ordered options for every speaker.");
      }
      return { question, evidence, options, correctIndices: correctIndices.sort((a, b) => a - b) };
    }
    if (itemKind === "richtig-falsch") {
      if (!["Richtig", "Falsch"].includes(q.answer)) throw new Error(`Question ${index + 1} needs a correct Richtig/Falsch answer.`);
      return { question, evidence, answer: q.answer };
    }
    const options = Array.isArray(q.options) ? q.options.map(x => String(x || "").trim()) : [];
    const correctIndex = q.correctIndex == null || q.correctIndex === "" ? NaN : Number(q.correctIndex);
    if (options.length !== 3 || options.some(x => !x || x.length > 140) ||
        new Set(options.map(x => x.toLowerCase())).size !== 3 ||
        !Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex > 2) {
      throw new Error(`Question ${index + 1} needs three distinct options and one correct answer.`);
    }
    return { question, evidence, options, correctIndex };
  });
}
