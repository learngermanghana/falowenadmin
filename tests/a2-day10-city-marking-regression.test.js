import test from "node:test";
import assert from "node:assert/strict";
import { getA2WritingTaskSpec } from "../src/data/a2WritingTaskSpecs.js";
import { evaluateWritingTaskEvidence } from "../src/utils/writingTaskEvidence.js";
import { applyQuestionAwareWritingGuard } from "../src/utils/questionAwareWritingMarking.js";
import { compareExaminerResults } from "../src/utils/markingIntelligence.js";
const task=getA2WritingTaskSpec("A2-4.10");
const writing="Liebe Ama,\n\nich hoffe, es geht dir gut. Wie geht es dir?\nIch möchte gern Berlin entdecken, weil Berlin sehr interessant und schön ist.\nWir können ein Café und einen Park besuchen.\nWir können uns am Samstag um 10 Uhr am Bahnhof treffen.\nWas möchtest du lieber machen?\nIch freue mich auf deine Antwort.\nLiebe Grüße\nDein Freund";
const options={referenceEntry:{assignmentKey:"A2-4.10",level:"A2",writingParts:["teil2"],aiGradedParts:["teil2"]},submission:{assignmentKey:"A2-4.10",level:"A2"}};
const initial={assignmentKey:"A2-4.10",level:"A2",objectiveScore:90,objectiveCorrect:9,objectiveTotal:10,score:93,finalScore:93,writingScore:96,writingScorePercent:96,taskCompletion:{completed:3,total:3,missing:[]},missingTaskPoints:[],confidence:.99,status:"marked",shouldSendAutomatically:true,feedback:"The informal tone stays consistent. You suggest two places."};
test("two coordinated places fulfil all three points without zuerst and danach",()=>{
 const e=evaluateWritingTaskEvidence(task,writing);
 assert.deepEqual(e.map(x=>x.status),["met","met","met"]);
 assert.match(e[1].evidence,/ein Café und einen Park/);
});
test("sequencing alone, repeated place, or meeting point do not count as two suggestions",()=>{
 for(const s of ["Zuerst und danach machen wir etwas.","Wir können einen Park besuchen. Danach besuchen wir den Park.","Wir können ein Café besuchen. Wir können uns am Bahnhof treffen.","Wir können nicht ins Kino und in den Park gehen."]){
  assert.equal(evaluateWritingTaskEvidence(task,s)[1].status,"missing",s);
 }
 for(const s of ["Wir können zuerst den Markt besuchen und danach im Café etwas trinken.","Wir können ins Kino gehen. Danach können wir spazieren gehen."]){
  assert.equal(evaluateWritingTaskEvidence(task,s)[1].status,"met",s);
 }
});
test("informal praise does not create a false register or second examiner hold",()=>{
 const result=applyQuestionAwareWritingGuard(initial,options,"TEIL 2\n"+writing+"\nTEIL 3\n1. A\nTEIL 4\n1. A");
 assert.deepEqual(result.taskPointEvidence.map(x=>x.status),["met","met","met"]);
 assert.equal(result.writingScorePercent,96);
 assert.equal(result.finalScore,93);
 assert.equal(result.status,"marked");
 assert.equal(result.reviewReasons.some(x=>x.code==="register_feedback_conflict"||x.code==="missing_task_points"),false);
 assert.equal(compareExaminerResults(result,result,{assignmentKey:"A2-4.10"}).requiresTutorReview,false);
});
test("genuine formal tone advice is still flagged",()=>{
 const result=applyQuestionAwareWritingGuard({...initial,feedback:"Use a formal tone in this email."},options,"TEIL 2\n"+writing);
 assert.ok(result.reviewReasons.some(x=>x.code==="register_feedback_conflict"));
});
