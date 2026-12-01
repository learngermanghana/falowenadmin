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
