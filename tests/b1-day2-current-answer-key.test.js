import test from "node:test";
import assert from "node:assert/strict";
import dictionary from "../src/data/answers_dictionary.json" with {type:"json"};
import {canonicalCourseReference} from "../src/utils/canonicalCourseReference.js";
import {computeObjectiveScore} from "../src/utils/objectiveMarking.js";
const lesen="TEIL 3\n1. B\n2. B\n3. A\n4. A\n5. B\n6. B\n7. B";
const current="B1-1.2-HOEREN-V2\n"+lesen+"\nTEIL 4\n1. B\n2. A\n3. B\n4. A\n5. B";
const legacy=lesen+"\nTEIL 4\n1. A\n2. A\n3. A\n4. B\n5. B";
test("B1 Day 2 new listening marks against the supplied five answers; legacy work stays legacy",()=>{
 const row=Object.values(dictionary).find(x=>x.assignment_id==="B1-1.2");
 assert.deepEqual(Object.values(row.answers.teil4),["B) Falsch","A) Richtig","B) Falsch","A) Richtig","B) Falsch"]);
 for (const reference of [null,canonicalCourseReference("B1-1.2")]){
  for(const submitted of [current,legacy]){
   const result=computeObjectiveScore("B1-1.2",submitted,reference);
   assert.equal(result.totalCount,12);assert.equal(result.correctCount,12);
   assert.equal(Object.values(result.details).filter(r=>r.partId==="teil4").length,5);
  }
  assert.equal(computeObjectiveScore("B1-1.2",current.replace("TEIL 4\n1. B","TEIL 4\n1. A"),reference).correctCount,11);
  assert.equal(computeObjectiveScore("B1-1.2",current.slice(0,current.lastIndexOf("5. B")),reference).correctCount,11);
 }
});
