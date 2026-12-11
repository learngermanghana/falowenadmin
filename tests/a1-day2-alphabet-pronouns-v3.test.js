import test from "node:test";
import assert from "node:assert/strict";
import { canonicalCourseReference } from "../src/utils/canonicalCourseReference.js";
import { computeObjectiveScore } from "../src/utils/objectiveMarking.js";
import { checkDeterministicObjectiveAnswers } from "../src/utils/autoMarking.js";
import { selectA1Day2Reference } from "../src/utils/a1Day2VersionedReference.js";
import { calculateWeightedMarkingOutcome } from "../src/utils/markingScorePolicy.js";

const key = "A1-0.2_1.1";
const reference = canonicalCourseReference(key);
const part = (n, answers) => [`TEIL ${n}`, ...answers.map((a,i)=>`${i+1}. ${a}`)].join("\n");
const first = [part(1, ["B", "D", "A", "D", "A-Umlaut"]), part(2, ["C", "A", "B", "B", "C"])];
const writing = "TEIL 5\nHallo! Ich heisse Anna. Ich wohne in Accra. Ich lerne Deutsch. A-N-N-A.";
const legacy = [...first, part(3, ["A","C","B","A","C"]), part(4, ["lerne","wohnst","heisst","kommen","ist"]), writing].join("\n\n");
const current = [...first, part(3, ["A","B","C","D","B"]), part(4, ["A","B","C","D","A"]), writing].join("\n\n").replace("TEIL 1\n","TEIL 1\nA1-DAY2-ALPHABET-PRONOUNS-V3\n");

test("Day 2 V2 and V3 each use their own twenty objective answers", () => {
  assert.equal(computeObjectiveScore(reference, legacy).correctCount,20);
  const selected = selectA1Day2Reference(reference,current);
  assert.equal(selected.workbookVersion,"A1-DAY2-ALPHABET-PRONOUNS-V3");
  const scored = computeObjectiveScore(reference,current);
  assert.equal(scored.totalCount,20);
  assert.equal(scored.correctCount,20);
  assert.equal(checkDeterministicObjectiveAnswers({referenceEntry:reference,submissionText:current}).objectiveCorrect,20);
  assert.ok(computeObjectiveScore(reference,current.replace("A1-DAY2-ALPHABET-PRONOUNS-V3\n","")).correctCount < 20);
});

test("legacy verb-conjugation tasks do not credit a different ending", () => {
  const scored = computeObjectiveScore(reference,legacy.replace("2. wohnst","2. Ich wohne in Accra"));
  assert.equal(scored.details["teil4.2"].correct,false);
  assert.equal(scored.correctCount,19);
});

test("Day 2 weights four objective parts at 80 marks and writing at 20", () => {
  const result = calculateWeightedMarkingOutcome({assignmentKey:key,objectiveScore:45,writingPercent:20});
  assert.equal(result.finalScore,40);
  assert.equal(result.policy,"a1-day2-80-20");
  const missing = calculateWeightedMarkingOutcome({assignmentKey:key,objectiveScore:100,writingPercent:null});
  assert.equal(missing.passed,false);
  assert.equal(missing.writingRequiredButMissing,true);
});
