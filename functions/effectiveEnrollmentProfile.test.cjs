const {test}=require("node:test");const assert=require("node:assert/strict");const {effectiveEnrollmentPatch}=require("./effectiveEnrollmentProfile");const row={id:"german-A1",program:"german",level:"A1",status:"active",className:"A1 Freiburg Klasse",tuitionFee:3000,paid:3000,balanceDue:0,contractStart:"2026-11-25",contractEnd:"2027-05-25"};const today="2026-11-25";test("manual paid enrollment converts pending self signup",()=>{const p=effectiveEnrollmentPatch({status:"pending",trialStatus:"active"},[row],today);assert.equal(p.status,"Paid");assert.equal(p.accessType,"paid");assert.equal(p.contractEnd,row.contractEnd);assert.equal(p.trialStatus,"converted");});test("expired, planned, or unreconciled ledger cannot activate",()=>{for(const r of [{...row,contractEnd:"2026-11-24"},{...row,status:"planned"},{...row,paid:1}])assert.deepEqual(effectiveEnrollmentPatch({},[r],today),{});});test("blocked and exam-only accounts remain protected",()=>{for(const s of [{status:"blocked"},{accountType:"exam_only"}])assert.deepEqual(effectiveEnrollmentPatch(s,[row],today),{});});test("higher valid contract wins without adding prior payments",()=>{const p=effectiveEnrollmentPatch({},[row,{...row,id:"german-A2",level:"A2"}],today);assert.equal(p.level,"A2");assert.equal(p.paid,3000);});
test("secondary paid and complimentary placements do not overwrite primary billing",()=>{const sw={...row,id:"swahili-A1",program:"swahili",accessType:"complimentary",tuitionFee:0,paid:0,balanceDue:0};const p=effectiveEnrollmentPatch({program:"german"},[row,sw],today);assert.equal(p.paid,3000);assert.equal(p.secondaryProgram,"swahili");assert.equal(p.coursePlacements.swahili.accessType,"complimentary");assert.equal(p.coursePlacements.swahili.paid,0);});
test("unmigrated existing complimentary placement remains unchanged",()=>{const student={program:"german",secondaryProgram:"swahili",coursePlacements:{swahili:{accessType:"complimentary",contractEnd:"2027-02-01"}}};assert.equal(effectiveEnrollmentPatch(student,[row],today).coursePlacements,undefined);});
test("cancelled secondary managed enrollment cannot retain stale access",()=>{const student={program:"german",secondaryProgram:"swahili",coursePlacements:{swahili:{accessType:"paid",effectiveEnrollmentId:"swahili-A1"}}};const p=effectiveEnrollmentPatch(student,[{...row,program:"swahili",status:"cancelled"}],today);assert.equal(p.coursePlacements.swahili.accessType,"pending");});

const lower={...row,accessType:"complimentary",tuitionFee:0,paid:0,balanceDue:0,className:""};
const legacy={level:"B1",levelId:"B1",program:"german",status:"Paid",paymentStatus:"paid",className:"B1 test cohort",classId:"test-class",assignedClassId:"test-class",contractStart:"2026-11-01T12:00:00Z",contractEnd:"2027-05-25T12:00:00Z",paid:3000,balanceDue:0};
test("earlier A1/A2 ledger rows preserve an unmigrated B1 class, contract and billing",()=>{
 assert.deepEqual(effectiveEnrollmentPatch(legacy,[lower,{...lower,id:"german-A2",level:"A2"}],today),{});
});
test("managed current courses, expired legacy courses and newer courses still reconcile",()=>{
 const higher={...row,id:"german-B1",level:"B1",className:legacy.className};
 assert.equal(effectiveEnrollmentPatch(legacy,[lower,higher],today).effectiveEnrollmentId,"german-B1");
 assert.equal(effectiveEnrollmentPatch({...legacy,effectiveEnrollmentId:"german-B1"},[lower,{...higher,status:"cancelled"}],today).level,"A1");
 assert.equal(effectiveEnrollmentPatch({...legacy,contractEnd:"2026-11-24"},[lower],today).level,"A1");
 assert.equal(effectiveEnrollmentPatch(legacy,[{...row,id:"german-B2",level:"B2"}],today).level,"B2");
});
test("an earlier row cannot replace an unmigrated secondary course",()=>{
 const student={program:"swahili",secondaryProgram:"german",coursePlacements:{german:{...legacy,status:undefined}}};
 assert.deepEqual(effectiveEnrollmentPatch(student,[lower],today),{});
});
test("reconciliation does not write any profile fields for a lower-level grant",async()=>{
 const {reconcileEnrollmentProfile}=require("./effectiveEnrollmentProfile");
 const ledger={};
 const doc={collection:name=>{assert.equal(name,"levelEnrollments");return ledger;}};
 let writes=0;
 const db={collection:()=>({doc:()=>doc}),runTransaction:fn=>fn({
  get:async ref=>ref===doc?{exists:true,data:()=>({...legacy,contractEnd:"2099-05-25"})}:{docs:[{id:lower.id,data:()=>({...lower,contractEnd:"2099-05-25"})}]},
  update:()=>{writes++;}
 })};
 const patch=await reconcileEnrollmentProfile({db,admin:{},studentId:"synthetic-student"});
 assert.deepEqual(patch,{});
 assert.equal(writes,0);
});
