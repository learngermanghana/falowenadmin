import { test } from "node:test";
import assert from "node:assert/strict";
import { canonicalSwahiliSubmission, swahiliLessonKey, swahiliReviewDocId, submissionDocId } from "../src/utils/swahiliReviewQueue.js";
test("B2 day 1 cannot collide with A1 day 1",()=>{
  const key=swahiliLessonKey("swahili-b2-day-1");
  assert.equal(key,"b2-day-1");
  assert.equal(submissionDocId(key),"b2-day-1");
  assert.equal(swahiliReviewDocId("uid",key),"uid_b2-day-1");
  assert.equal(swahiliReviewDocId("uid",1),"uid");
  const doc={ref:{path:"users/uid/swahiliLessons/b2-day-1"},data:()=>({level:"B2",program:"swahili",status:"submitted",lessonId:"swahili-b2-day-1"})};
  assert.equal(canonicalSwahiliSubmission(doc,key).studentId,"uid");
  assert.equal(canonicalSwahiliSubmission(doc,1),null);
});

test("all 20 B2 identities are distinct and invalid B2 IDs cannot fall through to A1",()=>{
  for(let day=1;day<=20;day++){
    const key=swahiliLessonKey("swahili-b2-day-"+day);
    assert.equal(key,"b2-day-"+day);
    const entry={ref:{path:"users/uid/swahiliLessons/"+key},data:()=>({level:"B2",program:"swahili",status:"submitted",lessonId:"swahili-"+key})};
    assert.equal(canonicalSwahiliSubmission(entry,key).studentId,"uid");
    assert.equal(canonicalSwahiliSubmission(entry,day),null);
    assert.equal(swahiliReviewDocId("uid",key),"uid_"+key);
  }
  assert.ok(Number.isNaN(swahiliLessonKey("swahili-b2-day-21")));
  assert.ok(Number.isNaN(swahiliLessonKey("swahili-b2-day-01")));
});
