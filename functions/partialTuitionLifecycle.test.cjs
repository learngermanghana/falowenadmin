const test=require("node:test");
const assert=require("node:assert/strict");
const {recoveryDates,paidContractDates,phase,rootCandidate,matchesRoot,otherCourseRisk}=require("./partialTuitionLifecycle");
const {paymentPatch}=require("./studentLevelEnrollments");
const row={id:"german-A1",program:"german",level:"A1",accessType:"paid",status:"active",tuitionFee:3000,paid:2000,balanceDue:1000,contractStart:"2026-11-05",contractEnd:"2026-12-05",paymentDeadline:"2026-12-05"};
const root={...row,effectiveEnrollmentId:row.id};
test("one month access then 30 full days of recovery",()=>{
 assert.deepEqual(recoveryDates(row),{lastAccess:"2026-12-05",recoveryEnd:"2027-01-04",terminateOn:"2027-01-05"});
 assert.equal(phase(row,"2026-12-05"),"active");
 assert.equal(phase(row,"2026-12-06"),"recovery");
 assert.equal(phase({...row,status:"expired"},"2027-01-04"),"recovery");
 assert.equal(phase({...row,status:"expired"},"2027-01-05"),"terminate");
});
test("only consistent partial tuition is eligible, no reset by partial instalment",()=>{
 assert.equal(recoveryDates({...row,paid:3000,balanceDue:0}),null);
 assert.equal(recoveryDates({...row,paid:1000}),null);
 assert.equal(recoveryDates({...row,paid:0,balanceDue:3000}),null);
 assert.equal(recoveryDates({...row,paymentDeadline:""}),null);
 assert.equal(rootCandidate(root,"2026-12-06"),true);
 assert.equal(rootCandidate({...root,partialTuitionRecoveryEnd:"2027-01-04"},"2026-12-07"),false);
 assert.equal(rootCandidate({...root,partialTuitionRecoveryEnd:"2027-01-04"},"2027-01-05"),true);
 assert.equal(matchesRoot(root,row),true);
 assert.equal(matchesRoot({...root,paid:3000,balanceDue:0},row),false);
 assert.equal(rootCandidate({...root,effectiveEnrollmentId:"",status:"active"},"2027-01-05"),true);
 assert.equal(rootCandidate({...root,effectiveEnrollmentId:"",paymentDeadline:"",contractTermMonths:"6"},"2027-01-05"),false);
});
test("active, future, institutional or additional uncertain contracts protect the account",()=>{
 assert.equal(otherCourseRisk(root,[row],row,"2027-01-05"),false);
 assert.equal(otherCourseRisk(root,[row,{...row,id:"german-A2",level:"A2",paid:3000,balanceDue:0,contractEnd:"2027-06-05"}],row,"2027-01-05"),true);
 assert.equal(otherCourseRisk({...root,institutionId:"university"},[row],row,"2027-01-05"),true);
});
test("payment in recovery settles the original term; after recovery and after cancellation payments rejected",()=>{
 const expired={...row,status:"expired"};
 const settled=paymentPatch(expired,1000,"2027-01-04");
 assert.equal(settled.status,"active");assert.equal(settled.contractEnd,"2027-05-05");assert.equal(settled.balanceDue,0);
 assert.throws(()=>paymentPatch(expired,1000,"2027-01-05"),/recovery period ended/);
 assert.throws(()=>paymentPatch({...expired,status:"cancelled"},1000,"2027-01-04"),/new registration/);
});

test("fully paid contracts have no additional recovery period",()=>{
 const paid={...row,paid:3000,balanceDue:0,contractEnd:"2027-05-05",paymentDeadline:"",status:"completed"};
 assert.deepEqual(paidContractDates(paid),{lastAccess:"2027-05-05",recoveryEnd:"",terminateOn:"2027-05-06"});
 assert.equal(phase(paid,"2027-05-05"),"active");
 assert.equal(phase(paid,"2027-05-06"),"terminate");
 assert.equal(rootCandidate({...paid,effectiveEnrollmentId:paid.id},"2027-06-01"),true);
 assert.equal(rootCandidate({...paid,effectiveEnrollmentId:""},"2027-06-01"),true);
 assert.equal(rootCandidate({...paid,effectiveEnrollmentId:paid.id},"2027-05-01"),false);
 assert.equal(paidContractDates({...paid,accessType:"complimentary"}),null);
 assert.equal(paidContractDates({...paid,balanceDue:500}),null);
 const previous={...paid,id:"german-A2",level:"A2",status:"active",contractEnd:"2027-04-05"};
 assert.equal(otherCourseRisk(paid,[paid,previous],paid,"2027-06-01"),false);
 assert.equal(otherCourseRisk(paid,[paid,{...previous,contractEnd:"2027-07-05"}],paid,"2027-06-01"),true);
});

test("a longer A2 contract does not extend the payment window, including managed upgrades",()=>{
 const a2={...row,id:"german-A2",level:"A2",contractStart:"2026-11-02",paymentDeadline:"2026-12-02",contractEnd:"2027-05-24"};
 const managed={...a2,accountingMode:require("./levelUpgradeLifecycle").MODE,upgradeBaseContractEnd:"2027-03-01"};
 assert.deepEqual(recoveryDates(a2),{lastAccess:"2026-12-02",recoveryEnd:"2027-01-01",terminateOn:"2027-01-02"});
 for(const enrollment of [a2,managed]){
  assert.equal(paymentPatch(enrollment,1000,"2027-01-01").status,"active");
  assert.throws(()=>paymentPatch(enrollment,1000,"2027-01-02"),/recovery period ended/);
 }
});

test("overdue A2 is retained for review without changing the profile after it falls back to A1",async()=>{
 const {advancePartialTuition}=require("./partialTuitionLifecycle");
 const a1={...row,paid:3000,balanceDue:0,contractEnd:"2027-04-01",paymentDeadline:""};
 const a2={...row,id:"german-A2",level:"A2",status:"expired",paymentDeadline:"2026-12-02",contractStart:"2026-11-02",contractEnd:"2027-05-24"};
 const docs=[a1,a2].map(record=>({id:record.id,data:()=>record}));
 const operations=[];
 const nested=key=>({doc:id=>({path:key+"/"+id,collection:nested}),where(){return this;}});
 const ref={path:"student",collection:nested};
 const tx={
  get:async key=>key===ref?{exists:true,data:()=>({...a1,effectiveEnrollmentId:a1.id})}:key.doc&&key.doc("x").path==="levelEnrollments/x"?{docs}:{docs:[],exists:false},
  create:(ref,value)=>operations.push(["create",ref.path,value]),
  update:(ref,value)=>operations.push(["update",ref.path,value]),
 };
 const db={collection:nested,runTransaction:work=>work(tx)};
 const admin={firestore:{FieldValue:{serverTimestamp:()=>0}}};
 const result=await advancePartialTuition({db,admin,ref,today:"2027-02-01",enrollmentId:a2.id});
 assert.equal(result.purge,false);
 assert.equal(result.terminated,true);
 assert.deepEqual(operations,[["update","levelEnrollments/german-A2",{
  status:"expired",partialTuitionRecoveryEnd:"2027-01-01",partialTuitionRecoveryReviewRequired:true,
  sheetVersion:2,sheetSyncStatus:"pending",updatedAt:0,
 }]]);
});

test("Contract Reminder copy shows the same payment window without the cleanup date",()=>{
 const fs=require("node:fs"),vm=require("node:vm");
 const context=vm.createContext({Utilities:{formatDate:date=>date.toISOString().slice(0,10)}});
 vm.runInContext(fs.readFileSync(require("node:path").join(__dirname,"../apps-script/contract-reminder-copy.gs"),"utf8"),context);
 const {body}=context.buildContractPaymentReminder({name:"Student",course:"German A2",paymentDeadline:"2026-12-02",contractEnd:"2027-05-24",paidText:"GH₵2,000",balanceText:"GH₵1,000"});
 assert.match(body,/access will pause/);
 assert.match(body,/Pay the full balance by 2027-01-01/);
 assert.doesNotMatch(body,/2027-05-24|cleanup|2027-02-01/);
});

function paidExpiryFixture(student, records) {
 const operations=[];
 const nested=key=>({doc:id=>({path:key+"/"+id,collection:nested}),where(){return this;},get:async()=>({docs:key==="levelEnrollments"?docs:[]})});
 const docs=records.map(record=>({id:record.id,data:()=>record}));
 const profile={exists:true,data:()=>student};
 const ref={id:"test-student",path:"students/test-student",collection:nested,get:async()=>profile};
 const tx={
  get:async key=>key===ref?profile:key.doc&&key.doc("x").path==="levelEnrollments/x"?{docs}:{docs:[],exists:false},
  create:(target,value)=>operations.push(["create",target.path,value]),
  update:(target,value)=>operations.push(["update",target.path,value]),
 };
 const db={collection:nested,runTransaction:work=>work(tx)};
 const admin={firestore:{FieldValue:{serverTimestamp:()=>0}}};
 return {ref,db,admin,operations,today:"2027-02-01"};
}

test("paid expiry closes only the matching enrollment without starting any account purge",async()=>{
 const {advancePartialTuition}=require("./partialTuitionLifecycle");
 const paid={...row,paid:3000,balanceDue:0};
 const other={...paid,id:"swahili-A1",program:"swahili",contractEnd:"2027-05-05"};
 for(const records of [[paid],[paid,other]]){
  const student={...paid,effectiveEnrollmentId:paid.id};
  const args=paidExpiryFixture(student,records);
  const result=await advancePartialTuition(args);
  assert.equal(result.purge,false);
  assert.equal(result.terminated,true);
  const updates=args.operations.filter(([op])=>op==="update");
  assert.deepEqual(updates.map(([,path])=>path),["levelEnrollments/german-A1",args.ref.path]);
  assert.equal(updates[0][2].status,"completed");
  assert.equal(updates[0][2].paymentStatus,"Paid");
  assert.deepEqual(updates[1][2],{paidContractClosure:{enrollmentId:paid.id,contractEnd:paid.contractEnd},updatedAt:0});
  assert.equal(rootCandidate({...student,...updates[1][2]},args.today),false);
  assert.equal(rootCandidate({...student,...updates[1][2],contractEnd:"2027-01-05"},args.today),true);
 }
});

test("old paid or partial purge markers are disarmed without changing eligibility or money",async()=>{
 const {advancePartialTuition}=require("./partialTuitionLifecycle");
 for(const old of [
  {...row,status:"completed",paid:3000,balanceDue:0,terminationReason:"paid_contract_expired"},
  {...row,status:"cancelled",terminationReason:"partial_tuition_recovery_expired",paymentStatus:"Forfeited"},
 ]){
  const pending={state:"pending_purge",enrollmentId:old.id,terminateOn:"2026-12-06"};
  const args=paidExpiryFixture({...old,status:"archived",accessType:"pending",effectiveEnrollmentId:old.id,partialTuitionTermination:pending},[old]);
  assert.deepEqual(await advancePartialTuition(args),{retained:true,enrollmentId:old.id});
  assert.deepEqual(args.operations,[["update",args.ref.path,{partialTuitionTermination:{...pending,state:"retained_for_review"},updatedAt:0}]]);
 }
});

test("closing installment recovery retains the balance and an on-time confirmation may still settle it",async()=>{
 const {advancePartialTuition}=require("./partialTuitionLifecycle");
 const args=paidExpiryFixture(root,[row]);
 const result=await advancePartialTuition(args);
 assert.equal(result.purge,false);
 assert.equal(result.retained,true);
 const [,path,patch]=args.operations[0];
 assert.equal(path,"levelEnrollments/german-A1");
 assert.equal(patch.status,"expired");
 assert.equal(patch.partialTuitionRecoveryEnd,"2027-01-04");
 for(const key of ["paid","paymentStatus","balanceDue","forfeitedAmount","terminationReason"])assert.ok(!(key in patch));
 assert.equal(rootCandidate({...root,...args.operations[1][2]},args.today),false);
 assert.equal(paymentPatch({...row,...patch},1000,"2027-01-04").balanceDue,0);
 assert.throws(()=>paymentPatch({...row,...patch},1000,"2027-01-05"),/recovery period ended/);
});
