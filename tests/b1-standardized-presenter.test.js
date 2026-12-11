import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {getSlidesByCourse} from "../src/data/teachingSlides.js";
import {buildTeachingPresenterStages} from "../src/utils/teachingPresenter.js";
import {matchingPresentationSessions,presentationContext} from "../src/utils/classPresentation.js";
test("all 28 B1 lessons retain exactly one practice and one shared workbook presentation",()=>{
 for(const slide of getSlidesByCourse("B1")){
  const stages=buildTeachingPresenterStages(slide);
  assert.equal(stages.filter(s=>["practice","scenario-challenge","career-challenge"].includes(s.id)).length,1,slide.assignmentId);
  assert.equal(stages.filter(s=>s.type==="b1-workbook-presentation").length,1,slide.assignmentId);
 }
 const ui=readFileSync(new URL("../src/components/TeachingSlidePresenter.jsx",import.meta.url),"utf8");
 assert.match(ui,/presenter-b1-standard-scenario/);
 assert.match(ui,/presenter-career-hero/);
 assert.match(ui,/presenter-b1-scenario-grid/);
});
test("direct QR picker selects only the actual matching class lesson and rejects mismatched URL context",()=>{
 const sessions=[{id:"one",assignmentIds:["B1-1.2"]},{id:"two",assignmentIds:["B1-1.1"]},{id:"three",assignmentIds:["B1-1.2"],status:"cancelled"},{id:"four",assignmentIds:["B1-1.2"],superseded:true}];
 assert.deepEqual(matchingPresentationSessions(sessions,"B1-1.2").map(s=>s.id),["one"]);
 assert.equal(presentationContext("?classRecordId=abc&sessionId=one&sessionDate=2026-12-11&assignmentId=B1-1.1","B1-1.2"),null);
 assert.equal(presentationContext("?classRecordId=abc&sessionId=one&sessionDate=2026-12-11&assignmentId=B1-1.2","B1-1.2").sessionId,"one");
 const ui=readFileSync(new URL("../src/components/A2LivePresentation.jsx",import.meta.url),"utf8");
 assert.match(ui,/PresentationClassPicker assignmentId=\{assignmentId\}/);
 assert.match(ui,/QRCodeCanvas/);
});
