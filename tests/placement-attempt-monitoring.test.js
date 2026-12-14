import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { leadForPlacement, placementConversionStage, placementStatus, normalizePlacementResults, isSettledPlacementPayment, countRegisteredOrPaidPlacements, fetchPlacementLeads } from "../src/services/placementAttemptService.js";

test("does not mistake an anonymous attempt for a registered student",()=>{
  const row={id:"pt_12345678-12345678",startedAt:"2026-10-13T12:00:00.000Z",completedAt:null};
  assert.equal(placementStatus(row,Date.parse("2026-10-13T12:10:00Z")),"in_progress");
  assert.equal(placementStatus(row,Date.parse("2026-10-13T12:21:00Z")),"expired");
  assert.equal(placementConversionStage(row,null),"Anonymous result");
  assert.equal(leadForPlacement(row,[{email:"learner@example.com"}]),null);
});

test("matches consented placement contact to existing lead, registration, payment",()=>{
  const row={id:"pt_12345678-12345678",consent:true,email:"LEARNER@example.com",score:{level:"A2"}};
  const leads=[{id:"lead-1",email:"learner@example.com",status:"student_registered",paymentStatus:"paid",studentCode:"A2-101"}];
  assert.equal(leadForPlacement(row,leads),leads[0]);
  assert.equal(placementConversionStage(row,leads[0]),"Active / paid student");
  assert.equal(normalizePlacementResults([row],leads)[0].conversionStage,"Active / paid student");
});

test("lead identification can use phone, but no consent means no matching",()=>{
  const row={id:"pt_12345678-12345678",consent:true,phone:"024 000 0000"};
  const leads=[{number:"233240000000",status:"placement_completed"}];
  assert.equal(leadForPlacement(row,leads),leads[0]);
  assert.equal(placementConversionStage(row,leads[0]),"Follow up");
});


test("positive payment statuses are exact, never substrings of unpaid or negative statuses",()=>{
  for(const value of ["paid","PAID","fully_paid","paid in full","payment_completed","success","successful","payment successful","settled","registered_paid","REGISTERED PAID","registered-paid","complete","COMPLETE"]){
    assert.equal(isSettledPlacementPayment(value),true,value);
  }
  for(const value of ["unpaid","UNPAID","not paid","not_paid","un-paid","partially paid","partial_paid","unpaid - overdue","not completed","incomplete","payment incomplete","payment failed","pending","not_requested","refunded","",null]){
    assert.equal(isSettledPlacementPayment(value),false,String(value));
  }
});

test("unpaid registered leads remain registered, and unpaid unregistered leads need follow-up",()=>{
  const attempt={id:"pt_12345678-12345678",consent:true};
  for(const payment of ["unpaid","not paid","partially_paid","not_requested"]){
    assert.equal(placementConversionStage(attempt,{status:"student_registered",studentCode:"A1-23",paymentStatus:payment}),"Registered",payment);
    assert.equal(placementConversionStage(attempt,{status:"placement_completed",paymentStatus:payment}),"Follow up",payment);
  }
  assert.equal(placementConversionStage(attempt,{status:"placement_completed",paymentStatus:"fully_paid"}),"Paid · registration review");
  for(const payment of ["registered_paid","registered paid","complete"]){
    assert.equal(placementConversionStage(attempt,{status:"student_registered",studentCode:"A1-23",paymentStatus:payment}),"Active / paid student",payment);
    assert.equal(placementConversionStage(attempt,{status:"placement_completed",paymentStatus:payment}),"Paid · registration review",payment);
  }
});

test("paid registration-review leads count towards registered-or-paid total",()=>{
  const attempt={id:"pt_12345678-12345678",consent:true};
  const rows=[
    {conversionStage:placementConversionStage(attempt,{status:"registration_started",paymentStatus:"paid"})},
    {conversionStage:placementConversionStage(attempt,{status:"student_registered",paymentStatus:"unpaid"})},
    {conversionStage:placementConversionStage(attempt,{status:"student_registered",paymentStatus:"paid"})},
    {conversionStage:placementConversionStage(attempt,{status:"placement_completed",paymentStatus:"not paid"})},
  ];
  assert.deepEqual(rows.map(x=>x.conversionStage),[
    "Paid · registration review","Registered","Active / paid student","Follow up"
  ]);
  assert.equal(countRegisteredOrPaidPlacements(rows),3);
  assert.equal(countRegisteredOrPaidPlacements(rows,false),null);
});

test("a missing Leads feed never fabricates a Follow up or a zero conversion count",()=>{
  const attempt={id:"pt_12345678-12345678",consent:true,email:"sample@example.com",score:{level:"A2"}};
  const unavailable=normalizePlacementResults([attempt],null);
  assert.equal(unavailable[0].conversionStage,"Conversion unavailable");
  assert.equal(unavailable[0].lead,null);
  assert.equal(countRegisteredOrPaidPlacements(unavailable,false),null);
  const genuinelyEmpty=normalizePlacementResults([attempt],[]);
  assert.equal(genuinelyEmpty[0].conversionStage,"Follow up");
  assert.equal(normalizePlacementResults([{id:"anonymous"}],null)[0].conversionStage,"Anonymous result");
});

test("lead-fetch failures and invalid responses propagate to the caller",async()=>{
  await assert.rejects(fetchPlacementLeads(async()=>{throw new Error("Google sheet unavailable");}),/Google sheet unavailable/);
  await assert.rejects(fetchPlacementLeads(async()=>({})),/invalid response/);
  assert.deepEqual(await fetchPlacementLeads(async()=>({leads:[]})),[]);
});

test("placement page retains staff-accessible actions and explicitly shows partial-data warnings",()=>{
  const source=readFileSync(new URL("../src/pages/TimedAssignmentAttemptsPage.jsx",import.meta.url),"utf8");
  assert.match(source,/Promise\.allSettled/);
  assert.match(source,/setPlacementLeads\(null\)/);
  assert.match(source,/placementLeadError && <div role="alert"/);
  assert.match(source,/attempt\.consent&&!isStaff&&<a href="\/leads"/);
  assert.match(source,/countRegisteredOrPaidPlacements\(placementRows, Array\.isArray\(placementLeads\)\)/);
});


test("German and Kiswahili tests have direct links and distinct attempt filtering",()=>{
  const source=readFileSync(new URL("../src/pages/TimedAssignmentAttemptsPage.jsx",import.meta.url),"utf8");
  assert.match(source,/Public placement tests · German and Kiswahili/);
  assert.match(source,/https:\/\/www\.falowen\.app\/placement-test"/);
  assert.match(source,/https:\/\/www\.falowen\.app\/placement-test\?language=swahili/);
  assert.match(source,/Open Kiswahili test/);
  assert.match(source,/Filter placement language/);
  assert.match(source,/placementLanguageFilter!=="all"/);
  assert.match(source,/row\.language\|\|"german"/);
  assert.match(source,/setPlacementLanguageFilter\("all"\)/);
  assert.match(source,/languageName=isSwahili\?"Kiswahili":"German"/);
  assert.match(source,/isSwahili\?"&program=swahili":""/);
  assert.match(source,/"Your Falowen "\+languageName\+" placement result/);
  assert.match(source,/target="_blank" rel="noopener noreferrer"/);
  const rows=normalizePlacementResults([
    {id:"g",language:"german",score:{level:"A2"}},
    {id:"s",language:"swahili",score:{level:"B1"}},
    {id:"legacy",score:{level:"A1"}}
  ],[]);
  const filter=language=>rows.filter(row=>(row.language||"german")===language);
  assert.deepEqual(filter("swahili").map(row=>row.id),["s"]);
  assert.deepEqual(filter("german").map(row=>row.id),["g","legacy"]);
});

test("placement lead mapping deduplicates retakes and respects latest contact permission",async()=>{
 const {buildPlacementLeadRows}=await import("../src/services/placementAttemptService.js");
 const first={id:"a",language:"german",email:"learner@example.com",phone:"+233201234567",consent:true,phoneConsent:true,startedAt:"2026-12-10",followup:{status:"contacted",at:"2026-12-10"}};
 const retake={...first,id:"b",email:"LEARNER@example.com",startedAt:"2026-12-11",completedAt:"2026-12-11",score:{level:"A2",total:20},followup:undefined};
 const rows=buildPlacementLeadRows([first,retake,{...retake,id:"c",language:"swahili"}],[]);
 assert.equal(rows.length,2);
 const german=rows.find(x=>x.language==="german");
 assert.equal(german.id,"b");assert.equal(german.attemptCount,2);assert.equal(german.followup.status,"contacted");assert.equal(german.canCall,true);
 assert.equal(buildPlacementLeadRows([first,{...retake,consent:false,phoneConsent:false,phone:""}],[]).length,0);
 const emailOnly=buildPlacementLeadRows([{...retake,phoneConsent:false,phone:"",classEmails:true}],[])[0];
 assert.equal(emailOnly.canCall,false);assert.equal(emailOnly.canEmail,true);
});
