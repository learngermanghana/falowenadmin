import test from "node:test";
import assert from "node:assert/strict";
import { validateReassessment, voidedSubmissionPatch, isVoidedReassessment, resolveHistoricalFailure } from "../src/utils/penaltyFreeReassessment.js";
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

test("penalty-free reopening preserves a single explicitly linked older failing grade", () => {
  const f = fixture();
  const newest = "submissions/retry";
  const args = {
    submission: { ...f.submission, attempt: 2, isResubmission: true },
    path: newest, older: [{path: f.path, data: f.submission}], lock: f.lock,
    scores: [{submissionPath: f.path, score: 30}],
    markingRows: [{publicationStatus: "awaiting_approval", finalScore: 40}],
  };
  const historicalFailurePath = resolveHistoricalFailure(args);
  assert.equal(historicalFailurePath, f.path);
  assert.equal(validateReassessment({...f, path: newest, submission: args.submission, hasOtherAttempt: true, historicalFailurePath}), true);
  for (const overrides of [
    {scores: [{submissionPath: f.path, score: 60}]},
    {scores: [{score: 30}]},
    {scores: [{submissionPath: newest, score: 30}]},
    {scores: [...args.scores, {submissionPath: f.path, score: 80}]},
    {markingRows: [{sentToStudent: true, finalScore: 40}]},
    {markingRows: [{publicationStatus: "awaiting_approval", finalScore: null}]},
    {markingRows: [{publicationStatus: "awaiting_approval", finalScore: 80}]},
    {older: [...args.older, {path: "submissions/another", data: f.submission}]},
    {lock: {...f.lock, submissionPath: "submissions/another"}},
  ]) assert.equal(resolveHistoricalFailure({...args, ...overrides}), null);
});
