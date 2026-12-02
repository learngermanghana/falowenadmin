import test from "node:test";
import assert from "node:assert/strict";
import { compareExaminerResults } from "../src/utils/markingIntelligence.js";
const point = "Offer to return the favour or give something back";
const result = {
  finalScore: 70, writingScore: 55, confidence: 0.91, passed: true,
  writingMinimumMet: true, status: "needs_review",
  taskPointEvidence: [
    { label: "Thank the neighbour", status: "met", evidence: "Vielen Dank für deine Hilfe." },
    { label: "Explain how the help benefited you", status: "met", evidence: "Ich fühle mich sehr glücklich." },
    { label: point, status: "missing", evidence: "" },
  ],
  missingTaskPoints: [point],
  reviewReasons: [{ code: "missing_task_points", source: "question_aware_writing" }],
  ai: { questionAwareWritingGuard: { applied: true, missingTaskPoints: [point] } },
};
const options = { assignmentKey: "A2-10.26" };
test("confirmed omission with close scores retains deduction without review", () => {
  const c = compareExaminerResults(result, { ...result, finalScore: 71, writingScore: 57 }, options);
  assert.equal(c.confirmedOmission, true);
  assert.equal(c.requiresTutorReview, false);
  assert.equal(c.primaryScore, 70);
});
test("unrelated review reasons, uncertainty and disagreement stay held", () => {
  for (const second of [
    { ...result, confidence: 0.7 },
    { ...result, writingScore: 77, finalScore: 79 },
    { ...result, reviewReasons: [...result.reviewReasons, { code: "writing_score_missing" }] },
    { ...result, taskPointEvidence: result.taskPointEvidence.map(p => ({ ...p, status: "met" })) },
  ]) assert.equal(compareExaminerResults(result, second, options).requiresTutorReview, true);
});
test("large Day 28 writing disagreement remains held", () => {
  assert.equal(compareExaminerResults({ finalScore: 84, writingScore: 75 }, { finalScore: 75, writingScore: 53, confidence: 0.98 }, { assignmentKey: "A2-10.28" }).requiresTutorReview, true);
});

test("Day 12 confirmed missing questions are deductions only when examiners agree on scores", () => {
  const evidence = [
    { label: "Ask whether there are open positions", status: "missing", evidence: "" },
    { label: "Describe skills and abilities", status: "met", evidence: "Ich bin geduldig." },
    { label: "Ask about working hours and salary", status: "missing", evidence: "" },
  ];
  const missing = evidence.filter(p => p.status === "missing").map(p => p.label);
  const first = { ...result, finalScore: 85, writingScore: 62, taskPointEvidence: evidence, missingTaskPoints: missing, ai: { questionAwareWritingGuard: { applied: true, missingTaskPoints: missing } } };
  for (const assignmentKey of ["A2-5.12", "B1-5.12"]) {
    assert.equal(compareExaminerResults(first, { ...first, finalScore: 82, writingScore: 57 }, { assignmentKey }).requiresTutorReview, false);
    assert.equal(compareExaminerResults(first, { ...first, finalScore: 75, writingScore: 37 }, { assignmentKey }).requiresTutorReview, true);
    assert.equal(compareExaminerResults(first, { ...first, taskPointEvidence: evidence.map((p,i) => i === 0 ? { ...p, status: "review" } : p) }, { assignmentKey }).requiresTutorReview, true);
  }
});
