import fixture from "./fixtures/a2-day13-day16-submissions.json" with {type:"json"};
const {leonard,selasi}=fixture;
import test from 'node:test';
import assert from 'node:assert/strict';
import {getA2WritingTaskSpec} from '../src/data/a2WritingTaskSpecs.js';
import {evaluateWritingTaskEvidence} from '../src/utils/writingTaskEvidence.js';
import {applyQuestionAwareWritingGuard} from '../src/utils/questionAwareWritingMarking.js';
import {computeObjectiveScore} from '../src/utils/objectiveMarking.js';
import {checkDeterministicObjectiveAnswers} from '../src/utils/autoMarking.js';
import {normalizeAnswerKeyEntry} from '../src/utils/answerKeyNormalizer.js';
import dictionary from '../src/data/answers_dictionary.json' with {type:'json'};



const cases = [
 ['A2-5.13',leonard,'1. A 2. B 3. B 4. B 5. C','1. B 2. C 3. B 4. B 5. C'],
 ['A2-6.16',selasi,'1. B 2. C 3. D 4. A 5. C','1. B 2. A 3. B 4. B 5. A'],
];
for(const [assignmentKey,writing,reading,listening] of cases){
 const [title,raw]=Object.entries(dictionary).find(([,entry])=>entry.assignment_id===assignmentKey);
 const referenceEntry=normalizeAnswerKeyEntry(title,raw);
 test(`${assignmentKey}: concrete writing evidence meets all three points`,()=>{
  const evidence=evaluateWritingTaskEvidence(getA2WritingTaskSpec(assignmentKey),writing);
  assert.deepEqual(evidence.map(e=>e.status),['met','met','met']);
  assert.ok(evidence.every(e=>e.evidence));
 });
 for(const separator of [' ','\n'])test(`${assignmentKey}: same-line headings preserve writing and every objective answer (${JSON.stringify(separator)})`,()=>{
  const text=`TEIL 2 ${writing}${separator}TEIL 3 ${reading}${separator}TEIL 4 ${listening}`;
  const objective=computeObjectiveScore(referenceEntry,text);
  assert.equal(objective.correctCount,9);assert.equal(objective.totalCount,10);
  assert.equal(objective.details['teil3.1'].student,assignmentKey==='A2-5.13'?'A':'B');
  assert.equal(objective.details['teil4.1'].student,'B');
  const firstPass=checkDeterministicObjectiveAnswers({referenceEntry,submissionText:text});
  assert.equal(firstPass.objectiveCorrect,9);assert.equal(firstPass.objectiveTotal,10);
  const guarded=applyQuestionAwareWritingGuard({status:'marked',confidence:.95,writingScore:80,writingScorePercent:80,taskCompletion:{completed:3,total:3},feedback:'Clear task response.'},{referenceEntry,submission:{assignmentKey,level:'A2'},submissionText:text},text);
  assert.deepEqual(guarded.missingTaskPoints,[]);
  assert.equal(guarded.taskCompletion.completed,3);
  assert.equal(guarded.status,'marked');
 });
}
test('A2-5.13 still requires both experience and a positive skill',()=>{
 const task=getA2WritingTaskSpec('A2-5.13');
 assert.equal(evaluateWritingTaskEvidence(task,'Ich habe in einem Supermarkt gearbeitet.')[1].status,'partial');
 assert.equal(evaluateWritingTaskEvidence(task,'Ich habe keine Erfahrung. Ich kann nicht im Team arbeiten.')[1].status,'missing');
 const response='Ich möchte gern bei Ihnen arbeiten, weil ich gern mit Menschen arbeite und neue Erfahrungen sammeln möchte. Ich bin freundlich und pünktlich. Außerdem kann ich gut mit Menschen arbeiten.';
 const evidence=evaluateWritingTaskEvidence(task,response)[1];
 assert.equal(evidence.status,'partial');assert.deepEqual(evidence.missingDetails,['relevant previous experience']);assert.match(evidence.evidence,/freundlich|pünktlich|kann ich gut/);
 assert.equal(evaluateWritingTaskEvidence(task,'Ich habe in einem Supermarkt gearbeitet. Ich konnte Kunden beraten.')[1].status,'met');
 assert.equal(evaluateWritingTaskEvidence(task,'Ich habe ein Praktikum gemacht und im Team gearbeitet.')[1].status,'met');
});
test('A2-6.16 still requires a benefit, not only a topic, price or negated statement',()=>{
 const task=getA2WritingTaskSpec('A2-6.16');
 for(const text of ['Ich mache Yoga im Park.','Yoga ist kostenlos.','Yoga ist nicht entspannend.','Die Übungen sind nicht besonders erholsam.','Ich fühle mich danach nicht besser.','Ich mache Yoga, weil ich Zeit habe.']) assert.equal(evaluateWritingTaskEvidence(task,text)[1].status,'missing');
 for(const text of ['Die Übungen sind einfach und entspannend.','Yoga hilft mir, Stress abzubauen.','Ich fühle mich danach besser.','Ich mache Yoga, weil es entspannend ist und nicht viel kostet.','Ich mache Yoga, weil es mir hilft, Stress zu reduzieren.']) assert.equal(evaluateWritingTaskEvidence(task,text)[1].status,'met');
});

test('A2 application: both examiners can agree on a partial point without treating it as uncertainty',async()=>{
 const {compareExaminerResults}=await import('../src/utils/markingIntelligence.js');
 const evidence=[{label:'apply',status:'met',evidence:'Ich interessiere mich für die Stelle.'},{label:'experience and skills',status:'partial',evidence:'Ich bin freundlich.',missingDetails:['relevant previous experience']},{label:'questions',status:'met',evidence:'Wie sind die Arbeitszeiten?'}];
 const result={finalScore:86,writingScore:80,confidence:.99,passed:true,writingMinimumMet:true,status:'needs_review',taskPointEvidence:evidence,reviewReasons:[{code:'partial_task_points',source:'question_aware_writing'}],ai:{questionAwareWritingGuard:{applied:true}}};
 const agree=compareExaminerResults(result,result,{assignmentKey:'A2-5.13'});
 assert.equal(agree.confirmedOmission,true);assert.equal(agree.requiresTutorReview,false);
 const conflicting={...result,taskPointEvidence:evidence.map(p=>p.status==='partial'?{...p,missingDetails:['strengths or skills']}:p)};
 assert.equal(compareExaminerResults(result,conflicting,{assignmentKey:'A2-5.13'}).requiresTutorReview,true);
 assert.equal(compareExaminerResults(result,{...result,confidence:.5},{assignmentKey:'A2-5.13'}).requiresTutorReview,true);
});
