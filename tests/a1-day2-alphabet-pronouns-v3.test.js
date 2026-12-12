import test from "node:test";
import assert from "node:assert/strict";
import { canonicalCourseReference } from "../src/utils/canonicalCourseReference.js";
import { computeObjectiveScore } from "../src/utils/objectiveMarking.js";
import { checkDeterministicObjectiveAnswers } from "../src/utils/autoMarking.js";
import { selectA1Day2Reference } from "../src/utils/a1Day2VersionedReference.js";
import { calculateWeightedMarkingOutcome } from "../src/utils/markingScorePolicy.js";

import { assessDay2Introduction, markDay2V3Introduction } from "../src/utils/a1Day2IntroductionMarking.js";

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

const submitted = [part(1, ["B", "D", "A", "D", "ẞ"]), part(2, ["B", "A", "B", "A", "B"]),
  part(3, ["A", "B", "C", "D", "B"]), part(4, ["B", "B", "C", "D", "A"]),
  "TEIL 5\nHallo! Ich heiße Emil\nIch wohne in Accra\nIch lerne deutsch\nE-M-I-L (eh, em, ih, el)"]
  .join("\n\n").replace("TEIL 1\n", "TEIL 1\nA1-DAY2-ALPHABET-PRONOUNS-V3\n");

test("V3 complete introduction receives 20 writing marks and 80 overall", () => {
  const result = markDay2V3Introduction(reference, submitted);
  assert.equal(result.status, "marked");
  assert.equal(result.objectiveCorrect, 15);
  assert.equal(result.objectiveTotal, 20);
  assert.equal(result.writingScore, 20);
  assert.equal(result.maxWritingScore, 20);
  assert.equal(result.writingScorePercent, 100);
  assert.equal(result.finalScore, 80);
  assert.equal(result.taskCompletion.completed, 5);
  assert.equal(result.objectiveDetails["teil1.5"].expectedDisplay, "Ä (A-Umlaut)");
  assert.match(result.feedback, /Capitalize/);
  assert.equal(result.confidence, 1);
});

test("V3 short answer accepts Ä or A-Umlaut, not plain A or ß", () => {
  for (const [answer, correct] of [["Ä", true], ["A-Umlaut", true], ["A", false], ["ß", false]]) {
    const result = computeObjectiveScore(reference, submitted.replace("5. ẞ", "5. " + answer));
    assert.equal(result.details["teil1.5"].correct, correct, answer);
  }
});

test("V3 recognizes simple variants and ignores case and letter separators", () => {
  for (const text of [
    "TEIL 5\nGuten Tag! Ich bin Anna. Ich lebe in Berlin. Ich lerne Deutsch. a n n a.",
    "TEIL 5\nHallo, mein Name ist Anna. Ich wohne in Berlin. Ich lerne Deutsch. A–N–N–A",
  ]) assert.equal(assessDay2Introduction(text).complete, true, text);
});

test("V3 holds missing, mismatched and ambiguous introductions for tutor review", () => {
  for (const text of [
    submitted.replace("Ich lerne deutsch", "Ich lerne nicht Deutsch"),
    submitted.replace("E-M-I-L", "E-M-L"),
    submitted.replace("Ich wohne in Accra", ""),
    submitted.replace(/TEIL 5[\s\S]*$/, ""),
    submitted.replace("Ich heiße Emil", "Ich heiße Emil. Ich heiße Anna."),
    submitted.replace("Ich lerne deutsch", "Ich lerne deutsch. Ich lerne nicht Deutsch."),
  ]) {
    const result = markDay2V3Introduction(reference, text);
    assert.equal(result.status, "needs_review");
    assert.equal(result.finalScore, null);
    assert.equal(result.shouldSendAutomatically, false);
  }
});

test("no deterministic introduction override for historical work or other assignments", () => {
  assert.equal(markDay2V3Introduction(reference, legacy), null);
  assert.equal(markDay2V3Introduction({assignmentKey:"A1-99"}, submitted), null);
});


test("V3 grades understandable beginner spelling and phonetic letter names with partial credit", () => {
  const text = submitted.replace("5. ẞ", "5. A Umlaut")
    .replace("TEIL 4\n1. B", "TEIL 4\n1. A")
    .replace(/TEIL 5[\s\S]*$/, "TEIL 5\nGuten Morgen Lehrer\nIch heiBe Mary\nIch wohne in Accra\nIch lerne Deutsch\nem-ah-ehr-upsilon.");
  const result = markDay2V3Introduction(reference, text);
  assert.equal(result.objectiveCorrect, 17);
  assert.equal(result.writingScore, 18);
  assert.equal(result.writingScorePercent, 90);
  assert.equal(result.finalScore, 86);
  assert.equal(result.status, "marked");
  assert.equal(result.shouldSendAutomatically, true);
  assert.equal(result.taskCompletion.completed, 5);
  assert.deepEqual(result.taskPointEvidence.map(point => point.marks), [4,3,4,4,3]);
  assert.match(result.feedback, /Ich heiße/);
  assert.match(result.feedback, /German letter sounds/);
  assert.doesNotMatch(result.feedback, /Tutor review required/);
  assert.equal(assessDay2Introduction(text.replace("em-ah-ehr-upsilon", "em-ah-ehr")).complete, false);
  assert.equal(assessDay2Introduction(text.replace("Guten Morgen Lehrer", "Guten Morgen, Lehrer")).complete, true);
  const accurate = text.replace("heiBe", "heiße").replace("upsilon", "ypsilon");
  assert.equal(markDay2V3Introduction(reference, accurate).writingScore, 20);
});
