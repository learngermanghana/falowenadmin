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

test("overdue A2 closes without changing the profile after it falls back to A1",async()=>{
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
 assert.deepEqual(operations.filter(([operation])=>operation==="update").map(([,path,data])=>[path,data.status]),[["levelEnrollments/german-A2","cancelled"]]);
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
