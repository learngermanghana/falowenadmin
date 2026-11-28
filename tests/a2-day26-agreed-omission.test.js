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
