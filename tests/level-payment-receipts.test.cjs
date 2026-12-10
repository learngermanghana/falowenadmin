const test=require("node:test");
const assert=require("node:assert/strict");
const crypto=require("crypto");
const {receiptData,sendLevelPaymentReceipt}=require("../functions/levelPaymentReceipts");
const reference="FAL-LEVEL-test-receipt";
const studentId="student-test",enrollmentId="german-B1";
const student={name:"Test Learner",email:"learner@example.com",studentCode:studentId,program:"german",level:"B2"};
const enrollment={program:"german",level:"B1",className:"B1 Berlin Klasse",tuitionFee:3000,paid:3000,balanceDue:0,lastPaystackReference:reference};
const payment={reference,studentId,enrollmentId,levelEnrollmentAllocation:enrollmentId,status:"paid",purpose:"level_enrollment",currency:"GHS",tuitionCredit:1000,checkoutAmount:1009.85};
const allocation={reference,studentId,enrollmentId,source:"enrollment_checkout",method:"paystack",currency:"GHS",amount:1000,checkoutAmount:1009.85,processingSurcharge:9.85,receivedDate:"2026-12-10"};
const args={student,studentId,enrollment,enrollmentId,payment,allocation,reference};
test("receipt uses verified transaction amount, fee, course and balance",()=>{
 const row=receiptData(args),p=JSON.parse(row.receipt_payload_json);
 assert.equal(p.amountReceived,1000);assert.equal(p.processingSurcharge,9.85);assert.equal(p.grossAmountPaid,1009.85);
 assert.equal(p.totalPaid,3000);assert.equal(p.balanceRemaining,0);assert.equal(p.course,"B1 German Language Course");
 assert.equal(p.receivedDate,"2026-12-10");assert.match(row.announcement,/Processing surcharge: GHS 9.85/);
});
test("immutable historical totals are used even if the account later changes",()=>{
 const row=receiptData({...args,enrollment:{...enrollment,lastPaystackReference:"FAL-new"},allocation:{...allocation,receiptTotals:{totalPaid:1000,balanceRemaining:2000,tuitionFee:3000,className:"B1 Berlin Klasse"}}});
 assert.equal(JSON.parse(row.receipt_payload_json).balanceRemaining,2000);
 assert.throws(()=>receiptData({...args,enrollment:{...enrollment,lastPaystackReference:"FAL-new"}}),/Historical/);
});
test("unallocated, mismatched and company payments cannot produce individual receipts",()=>{
 for(const patch of [{status:"pending"},{status:"paid_unallocated"},{currency:"USD"},{studentId:"different"},{tuitionCredit:1009.85},{levelEnrollmentAllocation:"german-B2"}])assert.throws(()=>receiptData({...args,payment:{...payment,...patch}}));
 assert.throws(()=>receiptData({...args,student:{...student,billingResponsibility:"organisation"}}));
 assert.throws(()=>receiptData({...args,allocation:{...allocation,processingSurcharge:0}}));
});
function fakeDb(){
 const hash=crypto.createHash("sha256").update(reference.toLowerCase()).digest("hex");
 const root="students/"+studentId,level=root+"/levelEnrollments/"+enrollmentId;
 const values=new Map([[root,student],[level,enrollment],["payments/"+reference,payment],["levelPaymentReferences/"+hash,allocation],[level+"/payments/"+hash,allocation]]);
 const snapshot=path=>({exists:values.has(path),data:()=>values.get(path)});
 const save=(path,data)=>values.set(path,{...values.get(path),...data});
 const ref=path=>({path,collection:n=>ref(path+"/"+n),doc:n=>ref(path+"/"+n),set:async d=>save(path,d)});
 // Serialize reservations in the same way the real Firestore transaction does.
 let chain=Promise.resolve();
 const db={collection:n=>ref(n),runTransaction:fn=>{const result=chain.then(()=>fn({get:async r=>snapshot(r.path),set:(r,d)=>save(r.path,d)}));chain=result.catch(()=>{});return result;}};
 return {db,values,hash};
}
test("same reference submits once and leaves all tuition data untouched",async()=>{
 const {db,values,hash}=fakeDb();let calls=0;
 const options={db,admin:{firestore:{FieldValue:{serverTimestamp:()=>"stamp"}}},studentId,enrollmentId,reference,config:{url:"https://example.com"},fetchImpl:async()=>{calls++;return {ok:true,json:async()=>({ok:true,count:1})}}};
 const a=await sendLevelPaymentReceipt(options);const b=await sendLevelPaymentReceipt(options);
 assert.equal(a.status,"submitted");assert.equal(b.status,"already_submitted");assert.equal(calls,1);
 assert.equal(values.get("levelPaymentReceiptStates/"+hash).status,"submitted");
 assert.deepEqual(values.get("payments/"+reference),payment);
 assert.deepEqual(values.get("students/"+studentId+"/levelEnrollments/"+enrollmentId),enrollment);
});
test("ambiguous submission cannot be blindly resent",async()=>{
 const {db}=fakeDb();let calls=0;
 const options={db,admin:{firestore:{FieldValue:{serverTimestamp:()=>"stamp"}}},studentId,enrollmentId,reference,config:{url:"https://example.com"},fetchImpl:async()=>{calls++;throw Error("timeout")}};
 assert.equal((await sendLevelPaymentReceipt(options)).status,"review");
 assert.equal((await sendLevelPaymentReceipt(options)).status,"review");assert.equal(calls,1);
});
