import { test } from "node:test";
import assert from "node:assert/strict";
import { B2_READING_IDS, B2_WRITING_CRITERIA, B2_SCORE_DESCRIPTORS, scoreB2PilotRubric } from "../src/utils/swahiliB2Rubric.js";

test("B2 pilot combines five reading and five writing marks with equal weighting", () => {
  const rubric = { reading: Object.fromEntries(B2_READING_IDS.map(id => [id, 5])), writing: Object.fromEntries(B2_WRITING_CRITERIA.map(([id]) => [id, 3])) };
  assert.equal(scoreB2PilotRubric(rubric), 55);
  assert.equal(B2_SCORE_DESCRIPTORS.length, 6);
  rubric.reading.main = 6;
  assert.equal(scoreB2PilotRubric(rubric), null);
  rubric.reading.main = 10;
  delete rubric.writing.grammar;
  assert.equal(scoreB2PilotRubric(rubric), null);
});
