import test from "node:test";
import assert from "node:assert/strict";
import { getA2WritingTaskSpec } from "../src/data/a2WritingTaskSpecs.js";
import { evaluateWritingTaskEvidence } from "../src/utils/writingTaskEvidence.js";
import { applyQuestionAwareWritingGuard, resolveQuestionAwareWritingTask } from "../src/utils/questionAwareWritingMarking.js";
import { comparePublishedAnswerKeys } from "../src/utils/publishedMarkingContract.js";
import { dedupeRepeatedFeedback, limitFeedbackWords } from "../src/utils/feedbackPolicy.js";
import { compareExaminerResults } from "../src/utils/markingIntelligence.js";
import { reconcileMarkingQuality } from "../src/utils/markingQuality.js";

const victoriaSubmission = [
  "TEIL 2",
  "Sehr geehrte Frau Müller",
  "ich schreibe Ihnen ,weil ich über eine offene Stelle in Ihrem Beruf frage.",
  "Erstens, ich bin Ärztin mit fünf Jahren Berufserfahrung.",
  "Ich bin organisiert, klug und gute Teamplayerin.",
  "Außerdem habe ich alle notwendigen Fähigkeiten, die ein Darmarzt braucht.",
  "Zum Schluss, Ich möchte wissen, wie die Arbeitszeiten sind und an welchen Tagen ich arbeiten muss.",
  "Ich möchte wissen, wie hoch das Gehalt ist.",
  "Ich freue mich auf Ihre Antwort.",
  "Mit freundlichen Grüßen",
  "Victoria Odoom",
  "TEIL 3",
  "1. A",
].join("\n");

test("A2-5.12 does not count merely mentioning an open vacancy as asking whether it exists", () => {
  const task = getA2WritingTaskSpec("A2-5.12");
  const evidence = evaluateWritingTaskEvidence(task, victoriaSubmission.split("TEIL 3")[0]);
  assert.equal(evidence.length, 3);
  assert.deepEqual(evidence.map((point) => point.status), ["missing", "met", "met"]);
  assert.match(evidence[0].label, /open positions/i);
});

test("A2-5.12 accepts direct and indirect vacancy inquiries with both hours and salary", () => {
  const task = getA2WritingTaskSpec("A2-5.12");
  const opening = "Sehr geehrte Frau Müller,\nich habe fünf Jahre Berufserfahrung und gute Fähigkeiten. Wie sind die Arbeitszeiten und wie hoch ist das Gehalt?";
  for (const inquiry of ["Gibt es noch offene Stellen?", "Ich möchte wissen, ob es noch offene Stellen gibt."]) {
    const evidence = evaluateWritingTaskEvidence(task, opening + "\n" + inquiry);
    assert.deepEqual(evidence.map((point) => point.status), ["met", "met", "met"]);
    assert.match(evidence[0].evidence, /offene Stellen/i);
  }
  const noSalary = evaluateWritingTaskEvidence(task, opening.replace(" und wie hoch ist das Gehalt", "") + "\nGibt es noch offene Stellen?");
  assert.equal(noSalary[2].status, "missing");
});

test("A2-5.12 does not confuse a vacancy availability inquiry with a working-hours question", () => {
  const task = getA2WritingTaskSpec("A2-5.12");
  const example = "Sehr geehrte Damen und Herren,\\nIch habe fünf Jahre Berufserfahrung und gute Fähigkeiten. Wie sind die Arbeitszeiten für diese Stelle? Wie hoch ist das Gehalt?";
  const points = evaluateWritingTaskEvidence(task, example);
  assert.deepEqual(points.map(point => point.status), ["missing", "met", "met"]);
});

test("answer key comparison treats E and F as formatted letter choices", () => {
  assert.equal(comparePublishedAnswerKeys({ teil3: { Answer1: "F", Answer2: "E" } }, { teil3: { Answer1: "F) Anzeige F", Answer2: "E) Anzeige E" } }).safe, true);
});

test("feedback cap retains a useful correction following short praise", () => {
  const long = "Strong work on the content. Correct the position of the conjugated verb in each dependent clause, especially after weil and wenn, and review the agreement in these several long examples before making the final version.";
  const clipped = limitFeedbackWords(long, 20);
  assert.match(clipped, /Correct the position/i);
  assert.ok(clipped.split(/\\s+/).length <= 20);
});

test("A2-5.12 question-aware guard caps unjustified full-content scores without changing objective credit", () => {
  const result = applyQuestionAwareWritingGuard({
    level: "A2",
    assignmentKey: "A2-5.12",
    objectiveScore: 100,
    objectiveCorrect: 10,
    objectiveTotal: 10,
    writingScore: 86,
    writingScorePercent: 86,
    finalScore: 94,
    score: 94,
    taskCompletion: { completed: 3, total: 3, missing: [] },
    feedback: "You covered all 3 required points.",
    status: "marked",
  }, {
    referenceEntry: { assignmentKey: "A2-5.12", level: "A2", writingParts: ["teil2"] },
    submission: { assignmentKey: "A2-5.12", level: "A2" },
  }, victoriaSubmission);
  assert.deepEqual(result.taskPointEvidence.map((point) => point.status), ["missing", "met", "met"]);
  assert.equal(result.taskCompletion.completed, 2);
  assert.equal(result.writingScorePercent, 80);
  assert.equal(result.finalScore, 92);
  assert.equal(result.objectiveScore, 100);
  assert.equal(result.status, "needs_review");
  assert.doesNotMatch(result.feedback, /You covered all 3 required points/i);
});

test("student feedback strips interrupted instructions and repeated task claims", () => {
  const feedback = "Your formal email has a clear purpose. Remove the You covered all 3 required points. You covered all 3 required points. Teil 3: 5/5 correct.";
  const result = dedupeRepeatedFeedback(feedback);
  assert.doesNotMatch(result, /Remove the You|Remove the$/i);
  assert.equal((result.match(/You covered all 3 required points/g) || []).length, 1);

  const long = "Your formal email clearly explains your professional experience. Remove the comma after Zum Schluss, and fix the verb position. Teil 3: 5/5 correct.";
  const clipped = limitFeedbackWords(long, 13);
  assert.equal(clipped, "Your formal email clearly explains your professional experience.");
  assert.doesNotMatch(clipped, /Remove the/);
});

test("staff key comparison ignores choice-label formatting but names real mismatches", () => {
  const plain = { teil3: { Answer1: "A" }, teil4: { Answer1: "B" } };
  const labelled = { teil3: { Answer1: "A) Anzeige A" }, teil4: { Answer1: "B) Tierärztin" } };
  assert.equal(comparePublishedAnswerKeys(plain, labelled).safe, true);
  const different = structuredClone(labelled);
  different.teil4.Answer1 = "C) Tierarzt";
  const checked = comparePublishedAnswerKeys(plain, different);
  assert.equal(checked.safe, false);
  assert.match(checked.reason, /teil4\.answer1/);
  assert.match(checked.reason, /Admin: B; coursebook: C\) Tierarzt/);
  const conflictingDescription = comparePublishedAnswerKeys(labelled, {
    ...labelled, teil4: { Answer1: "B) Lehrer" },
  });
  assert.equal(conflictingDescription.safe, false);
});

test("formal salutation feedback replaces false ich capitalization with the missing comma", () => {
  const objective = {
    correctCount: 2, totalCount: 2,
    details: {
      "teil3.1": { partId: "teil3", correct: true, student: "A", expected: "A" },
      "teil4.1": { partId: "teil4", correct: true, student: "B", expected: "B" },
    },
  };
  const source = "Review exact wording: Write \"Ich schreibe Ihnen ,weil ich über eine offene Stelle in Ihrem Beruf frage.\" instead of \"ich schreibe Ihnen ,weil ich über eine offene Stelle in Ihrem Beruf frage.\"";
  const reviewed = reconcileMarkingQuality(
    { feedback: source, writingScore: 86, writingScorePercent: 86, finalScore: 94 },
    objective,
    { text: victoriaSubmission, assignmentId: "A2-5.12" },
    { writingExpected: true },
  );
  assert.match(reviewed.feedback, /Add a comma after the formal salutation/);
  assert.doesNotMatch(reviewed.feedback, /Write "Ich schreibe Ihnen|Write “Ich schreibe Ihnen/);
  assert.match(reviewed.feedback, /All objective answers are correct/);
});

test("A2-5.12 replaces greeting-only feedback with grounded evidence without touching a 97/100 score", () => {
  const submission = [
    "TEIL 2",
    "Sehr geehrte Damen und Herren,",
    "Ich hoffe, es geht Ihnen gut. Ich schreibe Ihnen, weil ich mich um eine Stelle als Sekretärin bewerben möchte.",
    "Gibt es bei Ihnen noch offene Stellen? Welche Aufgaben hat die Sekretärin bei Ihnen?",
    "Während meines letzten Praktikums habe ich in einem Büro gearbeitet. Ich war dort als Sekretärin tätig.",
    "Außerdem bin ich zuverlässig und arbeite gern im Team.",
    "Im Umgang mit Kunden habe ich noch wenig Erfahrung, möchte mich darin aber gern verbessern.",
    "Außerdem möchte ich gern wissen: Wie sind die Arbeitszeiten und wie hoch ist das Gehalt?",
    "Wird das Gehalt monatlich oder wöchentlich gezahlt?",
    "Ich freue mich auf Ihre Antwort.",
    "Mit freundlichen Grüßen",
    "Lernende",
    "TEIL 3",
    "1. A", "2. B", "3. C", "4. D", "5. B",
    "TEIL 4",
    "1. B", "2. C", "3. A", "4. C", "5. B",
  ].join("\n");
  const objective = {
    correctCount: 10,
    totalCount: 10,
    details: Object.fromEntries([
      ...["A", "B", "C", "D", "B"].map((letter, index) => [
        `teil3.${index + 1}`, { partId: "teil3", student: letter, expected: letter, correct: true },
      ]),
      ...["B", "C", "A", "C", "B"].map((letter, index) => [
        `teil4.${index + 1}`, { partId: "teil4", student: letter, expected: letter, correct: true },
      ]),
    ]),
  };
  const result = reconcileMarkingQuality({
    level: "A2",
    assignmentKey: "A2-5.12",
    finalScore: 97,
    writingScore: 92,
    writingScorePercent: 92,
    taskCompletion: { completed: 3, total: 3, missing: [] },
    taskPointEvidence: [
      { label: "Ask about open positions", status: "met", evidence: "Gibt es bei Ihnen noch offene Stellen?" },
      { label: "Describe relevant skills", status: "met", evidence: "Außerdem bin ich zuverlässig und arbeite gern im Team." },
      { label: "Ask about hours and salary", status: "met", evidence: "Wie sind die Arbeitszeiten und wie hoch ist das Gehalt?" },
    ],
    writingStrengths: ['You used clear greeting "Sehr geehrte Damen und Herren" and connector "und"'],
    feedback: 'You used clear greeting "Sehr geehrte Damen und Herren" and connector "und".',
  }, objective, { assignmentId: "A2-5.12", text: submission }, { writingExpected: true });

  assert.equal(result.finalScore, 97);
  assert.equal(result.writingScorePercent, 92);
  assert.equal(result.objectiveScore, 100);
  assert.match(result.feedback, /position is available|vacancy is available/i);
  assert.match(result.feedback, /work or internship experience|practical experience/i);
  assert.match(result.feedback, /working hours and salary/i);
  assert.match(result.feedback, /specific office task|office task/i);
  assert.match(result.feedback, /Teil 3: 5\/5 correct/);
  assert.match(result.feedback, /Teil 4: 5\/5 correct/);
  assert.match(result.feedback, /All objective answers are correct/);
  assert.ok(result.feedback.split(/\s+/).length >= 50, result.feedback);
  assert.doesNotMatch(result.feedback, /connector "und"/);
  assert.deepEqual(result.consistencyWarnings, []);
});

test("A2 rich examiner comments and objective-only grading remain unchanged", () => {
  const rich = "You ask whether vacancies are available and describe your practical experience in the office. Your questions about working hours and salary are specific. For an even stronger application, mention one secretarial duty you performed.";
  const source = "TEIL 2\nSehr geehrte Damen und Herren,\nGibt es offene Stellen? Ich war in einem Büro tätig und arbeite gern im Team. Wie sind die Arbeitszeiten und wie hoch ist das Gehalt?\nMit freundlichen Grüßen\nTEIL 3\n1. A";
  const objective = { correctCount: 1, totalCount: 1, details: { "teil3.1": { partId: "teil3", student: "A", expected: "A", correct: true } } };
  const preserved = reconcileMarkingQuality({ level: "A2", assignmentKey: "A2-5.12", feedback: rich, writingScore: 92, finalScore: 97 }, objective, { text: source, assignmentId: "A2-5.12" }, { writingExpected: true });
  assert.ok(preserved.feedback.startsWith(rich));
  const objectiveOnly = reconcileMarkingQuality({ feedback: rich, finalScore: 100 }, objective, { text: source }, { writingExpected: false });
  assert.doesNotMatch(objectiveOnly.feedback, /secretarial|vacanc|office/i);
});


test("A2-6.15 saved Schreiben task matches the current Jan sport invitation workbook, not old sports-club application", () => {
  const task = getA2WritingTaskSpec("A2-6.15");
  assert.equal(task.register, "informal");
  assert.equal(task.textType, "informal_email");
  assert.equal(task.recipient, "friend_or_personal_contact");
  assert.match(task.taskText, /Freund Jan/);
  assert.match(task.taskText, /nächsten Samstag zusammen Sport/i);
  assert.equal(task.taskPoints.length, 3);
  assert.doesNotMatch(JSON.stringify(task), /Sportverein|Fitnessstudio|freie Plätze|course place is available|trainingszeiten und den kosten/i);

  // Even when an earlier result carried a saved old question, the canonical
  // current workbook specification must win for a new marking attempt.
  const resolved = resolveQuestionAwareWritingTask({
    referenceEntry: {
      assignmentKey: "A2-6.15", level: "A2",
      writingParts: ["teil2"], aiGradedParts: ["teil2"],
      questionAwareWritingTask: {
        assignmentKey: "A2-6.15", level: "A2",
        source: "legacy-admin",
        taskText: "Fragen Sie, ob es noch freie Plätze gibt.",
        textType: "formal_email", register: "formal",
        taskPoints: ["Ask whether a course place is available"],
      },
    },
    submission: { assignmentKey: "A2-6.15", level: "A2" },
  });
  assert.equal(resolved.register, "informal");
  assert.deepEqual(resolved.taskPoints, task.taskPoints);
  assert.match(resolved.taskText, /Freund Jan/);
});

test("A2-6.15 evidence checks favourite sport, enjoyment, frequency and invitation rather than course availability", () => {
  const task = getA2WritingTaskSpec("A2-6.15");
  const letter = [
    "Hallo Jan,",
    "mein Lieblingssport ist Fußball. Ich spiele dreimal pro Woche,",
    "weil es sehr entspannend ist. Hast du nächsten Samtag Zeit?",
    "Wir können zusammen Fußball spielen!",
    "Liebe Grüße, Selasi",
  ].join("\n");
  // A misspelling Samtag → Samstag should be corrected as language, not used
  // to invent an unrelated sports-club availability requirement.
  const evidence = evaluateWritingTaskEvidence(task, letter);
  assert.deepEqual(evidence.map(point => point.status), ["met", "met", "met"]);
  const withoutInvitation = evaluateWritingTaskEvidence(task, letter.replace(/Hast du nächsten Samtag Zeit\?/, ""))
    .map(point => point.status);
  assert.deepEqual(withoutInvitation, ["met", "met", "missing"]);
  assert.doesNotMatch(evidence.map(e => e.label).join(" "), /course place|training times and costs/i);
});

test("A2-9.24 credits an invitation expressed as a shared plan and a meeting proposal", () => {
  const task = getA2WritingTaskSpec("A2-9.24");
  const writing = "Liebe Sandra,\nIch möchte gern unseren Urlaub planen Hast du am Freitag Zeit? "
    + "Wir können uns in der Bibliothek treffen. Was hältst du von Österreich?\nViele Grüße";
  const evidence = evaluateWritingTaskEvidence(task, writing);
  assert.deepEqual(evidence.map((point) => point.status), ["met", "met", "met"]);
  assert.match(evidence[0].evidence, /Urlaub planen Hast du am Freitag Zeit/);

  const result = applyQuestionAwareWritingGuard({
    level: "A2",
    assignmentKey: task.assignmentKey,
    objectiveScore: 90,
    objectiveCorrect: 9,
    objectiveTotal: 10,
    writingScorePercent: 91,
    finalScore: 90,
    taskCompletion: { completed: 2, total: 3, missing: [task.taskPoints[0]] },
    corrections: [
      { partId: "teil2", from: "Ich möchte gern", to: "Ich möchte  gern" },
      { partId: "teil2", from: "planen Hast du", to: "planen. Hast du" },
    ],
    status: "marked",
  }, {
    referenceEntry: { assignmentKey: task.assignmentKey, level: "A2", writingParts: ["teil2"] },
    submission: { assignmentKey: task.assignmentKey, level: "A2" },
  }, writing);
  assert.equal(result.taskCompletion.completed, 3);
  assert.equal(result.objectiveScore, 90);
  assert.equal(result.writingScorePercent, 91);
  const examiner = { ...result, confidence: 0.98 };
  assert.equal(compareExaminerResults(examiner, examiner).requiresTutorReview, false);
  assert.ok(!result.reviewReasons.some((reason) => reason.code === "missing_task_points"));
  assert.ok(!result.corrections.some((item) => item.from === "Ich möchte gern"));
  assert.ok(result.corrections.some((item) => item.to === "planen. Hast du"));
});

test("A2-9.24 quotes linked evidence and rejects a solo plan or unrelated invitation", () => {
  const task = getA2WritingTaskSpec("A2-9.24");
  const opening = "Liebe Sandra, wie geht es dir? ";
  const evidence = evaluateWritingTaskEvidence(task,
    opening + "Ich möchte unseren Urlaub planen. Hast du am Freitag Zeit?")[0];
  assert.equal(evidence.evidence, "Ich möchte unseren Urlaub planen. | Hast du am Freitag Zeit?");
  for (const text of [
    "Ich möchte meinen Urlaub planen. Hast du am Freitag Zeit?",
    "Ich möchte unseren Urlaub planen. Das Hotel ist günstig.",
    "Hast du Lust auf Kaffee? Mein Urlaub ist im Juli.",
    "Ich möchte unseren Urlaub nicht planen. Hast du am Freitag Zeit?",
  ]) assert.equal(evaluateWritingTaskEvidence(task, opening + text)[0].status, "missing", text);
});

test("A2 Day 12 accepts natural wage questions rather than requiring Gehalt", () => {
  const task = getA2WritingTaskSpec("A2-5.12");
  const opening = "Sehr geehrte Damen und Herren, ich bin zuverlässig und kann gut im Team arbeiten. Gibt es eine freie Stelle?";
  for (const query of [
    "Wie sind die Arbeitszeiten und wie viel Geld verdient man bei dieser Arbeit?",
    "Wie viele Stunden muss ich arbeiten? Wie viel verdient man?",
    "Ich möchte wissen, wie die Arbeitszeiten sind und wie viel Geld man verdient.",
    "Wie sind die Arbeitszeiten? Wie viel werde ich bezahlt?",
  ]) {
    const evidence = evaluateWritingTaskEvidence(task, opening + "\n" + query);
    assert.equal(evidence[2].status, "met", query);
  }
  for (const query of [
    "Wie sind die Arbeitszeiten? Ich verdiene jetzt viel Geld.",
    "Wie hoch ist das Gehalt?",
    "Arbeitszeiten und Gehalt sind wichtig.",
  ]) assert.equal(evaluateWritingTaskEvidence(task, opening + "\n" + query)[2].status, "missing", query);
});
