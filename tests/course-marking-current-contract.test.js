import test from 'node:test';
import assert from 'node:assert/strict';
import snapshot from '../src/data/courseMarkingSnapshot.json' with { type: 'json' };
import { canonicalCourseReference } from '../src/utils/canonicalCourseReference.js';
import { computeObjectiveScore } from '../src/utils/objectiveMarking.js';
import { mergeObjectiveScore } from '../src/utils/markingReview.js';

const james = 'TEIL 1 1. Falsch 2. Wahr 3. Falsch 4. Wahr 5. Wahr 6. Falsch 7. Wahr 8. Falsch 9. Wahr 10. Falsch  TEIL 2 1. B 2. C 3. B 4. B 5. B';
for (const text of [james, james.replace(/ (\d+\.)/g, '\n$1').replace('  TEIL', '\nTEIL')]) {
  test('James: 13/15 and 87%, including flattened report formatting', () => {
    const objective = computeObjectiveScore(canonicalCourseReference('A1-10'), text);
    assert.equal(objective.correctCount, 13);
    assert.equal(objective.totalCount, 15);
    assert.deepEqual(Object.entries(objective.details).filter(([, d]) => !d.correct).map(([q]) => q), ['9', '13']);
    const result = mergeObjectiveScore({ writingScore: null, writingScorePercent: null }, objective);
    assert.equal(result.finalScore ?? result.score, 87);
  });
}
test('Every A1–B1 key counts each part/question once in normalized and raw form', () => {
  for (const [title, source] of Object.entries(snapshot.answerKeys)) {
    const canonical = canonicalCourseReference(source.assignment_id);
    const normalized = computeObjectiveScore(canonical, '');
    const raw = computeObjectiveScore({ ...source, assignmentKey: source.assignment_id }, '');
    assert.equal(normalized.totalCount, Object.keys(normalized.details).length, title);
    assert.equal(normalized.totalCount, raw.totalCount, title);
  }
});
test('A2 Day 15 asks for a training cancellation SMS to Jan with a new day', () => {
  const task = canonicalCourseReference('A2-6.15').questionAwareWritingTask;
  assert.match(task.taskSituationDe, /Jan/);
  assert.match(task.taskSituationDe, /SMS/);
  assert.deepEqual(task.taskPointsDe, [
    'Sagen Sie das Training für heute ab.',
    'Nennen Sie einen Grund.',
    'Schlagen Sie einen neuen Trainingstag vor.',
  ]);
  assert.doesNotMatch(task.taskSituationDe, /Sportverein|Fitnessstudio/);
});

test('Every B1 writing contract retains current instructions and source opinion', async () => {
  const { resolveQuestionAwareWritingTask } = await import('../src/utils/questionAwareWritingMarking.js');
  assert.equal(Object.keys(snapshot.b1WritingTasks).length, 28);
  const task = resolveQuestionAwareWritingTask({ referenceEntry: canonicalCourseReference('B1-5.16') });
  assert.equal(task.source, 'learner-coursebook');
  assert.match(task.taskText, /Julias Meinung|Julia:/);
  assert.equal(task.taskPoints.length, 5);
  assert.match(task.taskPoints[2], /zwei Strategien/);
});

test('Current A1 Day 20 invitation and course enquiry meet the six current points', async () => {
  const { resolveQuestionAwareWritingTask } = await import('../src/utils/questionAwareWritingMarking.js');
  const { evaluateA1WritingTaskEvidence } = await import('../src/utils/a1WritingTaskEvidence.js');
  const task = resolveQuestionAwareWritingTask({ referenceEntry: canonicalCourseReference('A1-12.3') });
  assert.equal(task.taskVersion, 'A1-12.3-INVITATION-COURSE-V2');
  assert.match(task.taskText, /Julia/);
  assert.doesNotMatch(task.taskPoints.join(' '), /congratulate|family can come|pay online/i);
  const text = `Teil 1
Liebe Julia,
ich lade dich zu meiner Party ein. Sie ist am Samstag um 18 Uhr bei mir. Bitte bring Getränke mit.
Liebe Grüße
Felix
Teil 2
Sehr geehrte Damen und Herren,
ich möchte mich für einen Deutschkurs anmelden. Wann findet der Kurs statt und wie viel kostet er? Ich möchte im Juli beginnen.
Mit freundlichen Grüßen
Felix`;
  assert.deepEqual(evaluateA1WritingTaskEvidence(task, text).map(row => row.status), Array(6).fill('met'));
});

test('B1 Day 24 marks all 12 updated objectives and uses Laura four-point writing task', () => {
  const reference = canonicalCourseReference('B1-8.24');
  const writing = reference.questionAwareWritingTask;
  assert.match(writing.taskSituationDe, /Laura|neue Kleidung und Plastikprodukte/);
  assert.equal(writing.taskPointsDe.length, 4);
  assert.doesNotMatch(writing.taskSituationDe, /Pauls Meinung/);
  const text = 'TEIL 3\n1. A\n2. B\n3. B\n4. A\n5. B\n6. C\n7. B\nTEIL 4\n1. A\n2. B\n3. A\n4. C\n5. A';
  const result = computeObjectiveScore(reference, text);
  assert.equal(result.totalCount, 12);
  assert.equal(result.correctCount, 12);
  const wrong = computeObjectiveScore(reference, text.replace('6. C', '6. A').replace('1. A', '1. B'));
  assert.equal(wrong.correctCount, 10);
});

test('B1 Day 25 grades seven consumer-rights choices and five delivery statements with the ElectroWorld writing task', () => {
 const reference = canonicalCourseReference('B1-8.25');
 assert.match(reference.questionAwareWritingTask.taskSituationDe, /ElectroWorld/);
 assert.match(reference.questionAwareWritingTask.taskSituationDe, /40–50 Wörter/);
 assert.equal(reference.questionAwareWritingTask.taskPointsDe.length, 3);
 assert.doesNotMatch(reference.questionAwareWritingTask.taskSituationDe, /Tims Meinung|Diskussionssendung/);
 const text = 'TEIL 3\n1. B\n2. C\n3. B\n4. B\n5. B\n6. C\n7. B\nTEIL 4\n1. Richtig\n2. Falsch\n3. Richtig\n4. Falsch\n5. Richtig';
 const score = computeObjectiveScore(reference, text);
 assert.equal(score.totalCount, 12);
 assert.equal(score.correctCount, 12);
 assert.equal(computeObjectiveScore(reference, text.replace('2. C', '2. A')).correctCount, 11);
});

const joshA1123 = `TEIL 1
Liebe Julia,

ich mache am Samstag eine Party. Sie beginnt um 18 Uhr bei mir zu Hause. Kannst du bitte etwas zu essen und Getränke mitbringen?

Ich freue mich auf dich!

Liebe Grüße
Josh

TEIL 2
Sehr geehrte Damen und Herren,

ich möchte im Sommer einen Deutschkurs besuchen. Wie lange dauert der Kurs und wie viel kostet er? Ich möchte im Juni anfangen.

Mit freundlichen Grüßen
Josh`;

test('A1 Day 12.3 credits Josh’s five met points and one partially met course-times point', async () => {
  const { resolveQuestionAwareWritingTask, applyQuestionAwareWritingGuard } = await import('../src/utils/questionAwareWritingMarking.js');
  const { evaluateA1WritingTaskEvidence } = await import('../src/utils/a1WritingTaskEvidence.js');
  const { markingConsistencyWarnings } = await import('../src/utils/markingQuality.js');
  const { createRequire } = await import('node:module');
  const require = createRequire(import.meta.url);
  const { releasable } = require('../functions/automaticCourseMarking.js');
  const reference = canonicalCourseReference('A1-12.3');
  const task = resolveQuestionAwareWritingTask({ referenceEntry: reference });
  const evidence = evaluateA1WritingTaskEvidence(task, joshA1123);
  assert.deepEqual(evidence.map(item => item.status), ['met', 'met', 'met', 'met', 'partial', 'met']);
  assert.match(evidence[0].evidence, /ich mache.*Party/i);
  assert.match(evidence[4].evidence, /wie viel kostet er/i);
  assert.deepEqual(evidence[4].missingDetails, ['course times']);
  assert.doesNotMatch(evidence[4].evidence, /Wann findet der Unterricht statt/);

  const result = applyQuestionAwareWritingGuard({
    assignmentKey: 'A1-12.3', level: 'A1', score: 75, finalScore: 75,
    writingScore: 75, writingScorePercent: 75, objectiveScore: null,
    confidence: 0.98, status: 'marked', passed: true, shouldSendAutomatically: false,
    feedback: 'Clear invitation and course request. Ask when the classes take place.',
    parts: [], corrections: [],
  }, {
    referenceEntry: reference, submission: { assignmentKey: 'A1-12.3', level: 'A1' },
  }, joshA1123);
  assert.equal(result.markingRubricVersion, 'A1-12.3-INVITATION-COURSE-V2');
  assert.equal(result.taskPointEvidence.length, 6);
  assert.equal(result.finalScore, 75);
  assert.equal(result.writingScore, 75);
  assert.equal(result.status, 'marked');
  // The server may default this advisory field to false; verified evidence still controls release.
  assert.equal(result.shouldSendAutomatically, true);
  assert.deepEqual(result.taskCompletion.partial, [task.taskPoints[4]]);
  assert.deepEqual(result.partialTaskPoints[0].missingDetails, ['course times']);
  assert.equal(result.reviewReasons.length, 0);
  assert.match(result.feedback, /course times|when the classes take place/i);
  assert.deepEqual(markingConsistencyWarnings(result, { text: joshA1123, assignmentKey: 'A1-12.3' }), []);
  assert.equal(releasable(result), true);
});

test('A1 12.3 full schedule question is met; a duration question alone is not', async () => {
  const { resolveQuestionAwareWritingTask } = await import('../src/utils/questionAwareWritingMarking.js');
  const { evaluateA1WritingTaskEvidence } = await import('../src/utils/a1WritingTaskEvidence.js');
  const task = resolveQuestionAwareWritingTask({ referenceEntry: canonicalCourseReference('A1-12.3') });
  const complete = joshA1123.replace('Wie lange dauert der Kurs und wie viel kostet er?', 'Wann findet der Unterricht statt und wie viel kostet der Kurs?');
  assert.equal(evaluateA1WritingTaskEvidence(task, complete)[4].status, 'met');
  assert.equal(evaluateA1WritingTaskEvidence(task, joshA1123.replace(' und wie viel kostet er', ''))[4].status, 'missing');
});

test('A1 12.3 one omitted point can be scored, but material omissions and uncertainty still need tutor review', async () => {
  const { applyQuestionAwareWritingGuard } = await import('../src/utils/questionAwareWritingMarking.js');
  const { createRequire } = await import('node:module');
  const require = createRequire(import.meta.url);
  const { releasable } = require('../functions/automaticCourseMarking.js');
  const reference = canonicalCourseReference('A1-12.3');
  const opts = { referenceEntry: reference, submission: { assignmentKey: 'A1-12.3', level: 'A1' } };
  const original = { assignmentKey: 'A1-12.3', level: 'A1', status: 'marked', confidence: 0.98,
    score: 92, finalScore: 92, writingScore: 92, writingScorePercent: 92,
    objectiveScore: null, shouldSendAutomatically: true, passed: true, parts: [], corrections: [] };
  const withoutStart = joshA1123.replace('Ich möchte im Juni anfangen.', '');
  const once = applyQuestionAwareWritingGuard(original, opts, withoutStart);
  assert.equal(once.taskPointEvidence.length, 6);
  assert.equal(once.taskPointEvidence[5].status, 'missing');
  assert.equal(once.status, 'marked');
  assert.ok(once.finalScore <= 85);
  assert.ok(releasable(once));
  const twoMissing = applyQuestionAwareWritingGuard(original, opts,
    withoutStart.replace('Wie lange dauert der Kurs und wie viel kostet er?', ''));
  assert.equal(twoMissing.status, 'needs_review');
  assert.equal(twoMissing.shouldSendAutomatically, false);
  assert.equal(releasable(twoMissing), false);
  const lowConfidence = applyQuestionAwareWritingGuard({ ...original, confidence: 0.4 }, opts, joshA1123);
  assert.equal(lowConfidence.status, 'needs_review');
  assert.equal(releasable(lowConfidence), false);
  const examinerDisagreed = applyQuestionAwareWritingGuard({ ...original,
    secondExaminer: { requiresTutorReview: true } }, opts, joshA1123);
  assert.equal(examinerDisagreed.status, 'needs_review');
  assert.equal(releasable(examinerDisagreed), false);
});

test('A1 12.3 still holds results with unrelated AI review reasons', async () => {
  const { applyQuestionAwareWritingGuard } = await import('../src/utils/questionAwareWritingMarking.js');
  const reference = canonicalCourseReference('A1-12.3');
  const opts = { referenceEntry: reference, submission: { assignmentKey: 'A1-12.3', level: 'A1' } };
  const result = applyQuestionAwareWritingGuard({
    assignmentKey: 'A1-12.3', level: 'A1', writingScore: 75, writingScorePercent: 75,
    score: 75, finalScore: 75, confidence: 0.98, status: 'marked',
    shouldSendAutomatically: false, reviewReasons: [{
      code: 'second_examiner_disagreement', message: 'The examiner disagreed.',
    }],
  }, opts, joshA1123);
  assert.equal(result.status, 'needs_review');
  assert.equal(result.shouldSendAutomatically, false);
  assert.ok(result.reviewReasons.some(reason => reason.code === 'second_examiner_disagreement'));
});

test('inline A1 letters preserve understandable party details and distinguish an ambiguous request', async () => {
  const { resolveQuestionAwareWritingTask } = await import('../src/utils/questionAwareWritingMarking.js');
  const { evaluateA1WritingTaskEvidence } = await import('../src/utils/a1WritingTaskEvidence.js');
  const task = resolveQuestionAwareWritingTask({ referenceEntry: canonicalCourseReference('A1-12.3') });
  const text = 'TEIL 1 Hallo Julia, die Feier ist am Samstag um 6:30 pm vor meine Wohnung. Sie kann Saft bringen. TEIL 2 Sehr geehrte Damen und Herren, wann beginnt der Kurs?';
  const points = evaluateA1WritingTaskEvidence(task, text);
  assert.deepEqual([points[1].status, points[2].status, points[5].status], ['met', 'partial', 'missing']);
  assert.equal(evaluateA1WritingTaskEvidence(task, text.replace('Sie kann', 'Kannst du bitte'))[2].status, 'met');
  assert.equal(evaluateA1WritingTaskEvidence(task, text.replace('vor meine Wohnung', ''))[1].status, 'partial');
});

test('A1 Day 20: partial time, clear rice request, greeting-only second letter and no objective key', async()=>{
 const {resolveQuestionAwareWritingTask}=await import('../src/utils/questionAwareWritingMarking.js');
 const {evaluateA1WritingTaskEvidence,missingA1123Letters}=await import('../src/utils/a1WritingTaskEvidence.js');
 const reference=canonicalCourseReference('A1-12.3');
 const task=resolveQuestionAwareWritingTask({referenceEntry:reference});
 const text='TEIL 1\nLiebe Julia,\nIch mochte dich einladen. Ich habe am Samstag zeit. Die Party beginnt um viel Uhr mir zu Hause. Konnst du bitte Reis nitbringen?\nViele GruBe,\nStudent\nTEIL 2\nSehr';
 assert.deepEqual(reference.referenceAnswerParts,[]);
 assert.equal(reference.totalAnswers,0);
 assert.equal(computeObjectiveScore(reference,text).totalCount,0);
 const evidence=evaluateA1WritingTaskEvidence(task,text);
 assert.deepEqual(evidence.map(x=>x.status),['met','partial','met','missing','missing','missing']);
 assert.deepEqual(evidence[1].missingDetails,['clock time']);
 assert.match(evidence[2].evidence,/Reis nitbringen/);
 assert.deepEqual(missingA1123Letters(text),['teil2']);
 assert.equal(evaluateA1WritingTaskEvidence(task,text.replace('viel Uhr','vier Uhr'))[1].status,'met');
});
