import test from "node:test";
import assert from "node:assert/strict";
import { buildReassessmentAnnouncement, validateReassessment, voidedSubmissionPatch, isVoidedReassessment } from "../src/utils/penaltyFreeReassessment.js";
import { markingInboxCategory, filterMarkingInbox } from "../src/utils/markingInbox.js";

const path = "submissions/original";
const fixture = () => ({
  submission:{studentId:"student",assignmentKey:"A1-0.2_1.1",attempt:1,markingStatus:"needs_review",submissionText:"Original work"},
  lock:{studentId:"student",assignmentKey:"A1-0.2_1.1",submissionPath:path},
  path,reason:"curriculum",note:"Complete the corrected assignment.",hasScore:false,hasOtherAttempt:false,jobs:[{status:"needs_review"}],
});
test("unpublished first attempt is eligible and carries no failure or attempt after voiding",()=>{
  const f=fixture(); assert.equal(validateReassessment(f),true);
  const next={...f.submission,...voidedSubmissionPatch({reason:f.reason,note:f.note,tutorUid:"tutor",timestamp:"2026-12-11"})};
  assert.equal(next.submissionText,"Original work");
  assert.equal(next.finalScore,null);
  assert.equal(next.attempt,0);
  assert.equal(next.attemptNumber,0);
  assert.equal(next.progressionEligible,false);
  assert.equal(next.feedbackSentToStudent,false);
  assert.equal(isVoidedReassessment(next),true);
  assert.equal(markingInboxCategory(next),"reassessment");
  assert.equal(filterMarkingInbox([next],{view:"review"}).length,0);
});
test("published, active, repeated, timed, and mismatched attempts fail closed",()=>{
  for(const overrides of [
    {hasScore:true}, {hasOtherAttempt:true}, {jobs:[{status:"marking"}]},
    {lock:null}, {lock:{...fixture().lock,studentId:"other"}},
    {lock:{...fixture().lock,submissionPath:"submissions/other"}},
    {submission:{...fixture().submission,feedbackSentToStudent:true}},
    {submission:{...fixture().submission,attempt:2}},
    {submission:{...fixture().submission,mockAttemptId:"mock"}},
    {submission:{...fixture().submission,reassessmentVoided:true}},
    {reason:"unknown"}, {note:" "},
  ]) assert.throws(()=>validateReassessment({...fixture(),...overrides}));
});

test("reassessment email uses only the registered address, individual mode and a stable event",()=>{
  const payload=buildReassessmentAnnouncement({student:{email:"student@example.com",uid:"student",studentCode:"ST1"},assignmentKey:"A1-0.2",note:"Complete the corrected assignment.",eventId:"reassessment_123"});
  assert.equal(payload.email,"student@example.com");
  assert.equal(payload.deliveryMode,"individual");
  assert.equal(payload.className,"");
  assert.equal(payload.attachCertificate,false);
  assert.equal(payload.integrationEventId,"reassessment_123");
  assert.match(payload.announcement,/previous attempt will not count/);
  assert.match(payload.announcement,/A1-0.2/);
  for(const email of ["","one@example.com,two@example.com","one@example.com;two@example.com","not-an-address"]) assert.throws(()=>buildReassessmentAnnouncement({student:{email},assignmentKey:"A1-0.2",note:"Complete the assignment.",eventId:"reassessment_123"}));
});
