import test from "node:test";
import assert from "node:assert/strict";
import { parseSubmissionSections } from "../src/utils/submissionSections.js";
import { computeObjectiveScore } from "../src/utils/objectiveMarking.js";
import { canonicalCourseReference } from "../src/utils/canonicalCourseReference.js";
import { normalizeAnswerKeyEntry } from "../src/utils/answerKeyNormalizer.js";
import { validateAnswerEntry } from "../src/utils/answerKeyIntegrity.js";
import { checkDeterministicObjectiveAnswers } from "../src/utils/autoMarking.js";

const reference = {
  assignment_id: "A1-0.2_1.1",
  format: "mixed",
  answerLayout: "multipart",
  answers: {
    "Teil 1": { Answer1: "B) 26" },
    "Teil 2": { Answer1: "Wasser" },
    "Teil 3": { Answer1: "A) Ich" },
    "Teil 4": { Answer1: "lerne" },
  },
  expectedParts: ["teil1", "teil2", "teil3", "teil4", "teil5"],
  referenceAnswerParts: ["teil1", "teil2", "teil3", "teil4"],
  writingParts: ["teil5"],
  aiGradedParts: ["teil5"],
  partGrading: {
    teil5: { label: "Erste Sätze", hasReferenceAnswers: false, gradingMode: "ai_written_response" },
  },
};

test("Day 2 five-section reference preserves Teil 5 as writing, not objective", () => {
  const normalized = normalizeAnswerKeyEntry("A1 Day 2 combined", reference);
  assert.deepEqual(normalized.expectedParts, ["teil1", "teil2", "teil3", "teil4", "teil5"]);
  assert.deepEqual(normalized.writingParts, ["teil5"]);
  assert.deepEqual(normalized.referenceAnswerParts, ["teil1", "teil2", "teil3", "teil4"]);
  assert.equal(normalized.parts.teil4.answerCount, 1);
  assert.equal(normalized.partGrading.teil5.gradingMode, "ai_written_response");
  assert.equal(validateAnswerEntry("A1 Day 2 combined", reference).errors.length, 0);
});

test("five numbered answer sections do not swallow the Teil 5 writing text", () => {
  const text = ["Teil 1", "1. B", "Teil 2", "1. Wasser", "Teil 3", "1. A", "Teil 4", "1. lerne",
    "Teil 5 · Erste Sätze", "Hallo! Ich heiße Ama. A - M - A. Ich wohne in Accra. Ich lerne Deutsch."].join("\n");
  const marked = checkDeterministicObjectiveAnswers({
    referenceEntry: normalizeAnswerKeyEntry("A1 Day 2 combined", reference),
    submissionText: text,
  });
  assert.equal(marked.objectiveTotal, 4);
  assert.equal(marked.objectiveCorrect, 4);
  assert.ok(marked.detectedParts.every(item => item.partId !== "teil5"));
});

test("numbered Teil 5 answers cannot replace the twenty Day 2 objective answers", () => {
  const canonical = canonicalCourseReference("A1-0.2_1.1");
  const text = `TEIL 1
1. B
2. D
3. A
4. D
5. A -umlaut

TEIL 2
1. C
2. A
3. B
4. B
5. C

TEIL 3
1. A
2. C
3. B
4. A
5. C

TEIL 4
1. Lerne
2. Wohnst
3. Heisst
4. Kommen
5. ist

TEIL 5
1. Guten Abend Herr Weber

2. Ich heisse Anna

3. Ich wohne in Accra

4. Ich lerne Deutsch

Mein Name ist A- N- N- A`;
  const sections = parseSubmissionSections(text);
  assert.deepEqual(sections.map(section => section.partId), ["teil1", "teil2", "teil3", "teil4", "teil5"]);
  assert.equal(sections[3].text, "1. Lerne\n2. Wohnst\n3. Heisst\n4. Kommen\n5. ist");
  assert.match(sections[4].text, /Ich heisse Anna/);
  assert.match(sections[4].text, /A- N- N- A/);
  const score = computeObjectiveScore(canonical, text);
  assert.equal(score.totalCount, 20);
  assert.equal(score.correctCount, 20);
  assert.equal(score.details["teil4.3"].correct, true);
  assert.equal(score.details["teil4.1"].student.toLowerCase(), "lerne");
  assert.equal(score.details["teil5.1"], undefined);
  const marked = checkDeterministicObjectiveAnswers({ referenceEntry: canonical, submissionText: text });
  assert.equal(marked.objectiveTotal, 20);
  assert.equal(marked.objectiveCorrect, 20);
  // A wrong answer in Teil 4 remains wrong even if Teil 5 repeats the expected word.
  const wrong = text.replace("1. Lerne", "1. Wohne").replace("1. Guten Abend Herr Weber", "1. Lerne");
  assert.equal(computeObjectiveScore(canonical, wrong).correctCount, 19);
});

test("Roman numeral section V is distinct from section IV", () => {
  const parts = parseSubmissionSections("Teil IV\n1. lerne\nTeil V\n1. Ich heisse Anna");
  assert.deepEqual(parts.map(section => section.partId), ["teil4", "teil5"]);
});
