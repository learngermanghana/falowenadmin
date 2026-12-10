"use strict";
const crypto=require("crypto");
const {resolveWebhookConfig,postPaymentRow,_test}=require("./studentPaymentUpdateEmails");
const hash=s=>crypto.createHash("sha256").update(s).digest("hex");
const money=n=>typeof n==="number"&&Number.isFinite(n)&&n>=0&&Math.abs(n*100-Math.round(n*100))<.000001?Math.round(n*100):null;
function runtimeConfig(){
 try{return JSON.parse(process.env.CLOUD_RUNTIME_CONFIG_B64?Buffer.from(process.env.CLOUD_RUNTIME_CONFIG_B64,"base64").toString("utf8"):process.env.CLOUD_RUNTIME_CONFIG||"{}");}catch{return {};}
}
function receiptData({student,studentId,enrollment,enrollmentId,payment,allocation,reference}){
 if(!student||!enrollment||!payment||!allocation)throw Error("Verified payment allocation not found.");
 if(student.billingResponsibility==="organisation"||student.organisationSubmissionId)throw Error("Organisation tuition requires the company receipt workflow.");
 if(!/^[A-Za-z0-9._-]{3,150}$/.test(reference)||! /^(german|swahili)-(A1|A2|B1|B2|C1|C2)$/.test(enrollmentId))throw Error("Invalid payment reference or enrollment.");
 if(payment.reference!==reference||payment.studentId!==studentId||payment.enrollmentId!==enrollmentId||payment.levelEnrollmentAllocation!==enrollmentId||payment.status!=="paid"||payment.purpose!=="level_enrollment"||payment.currency!=="GHS"||allocation.reference!==reference||allocation.studentId!==studentId||allocation.enrollmentId!==enrollmentId||allocation.source!=="enrollment_checkout"||allocation.method!=="paystack"||allocation.currency!=="GHS"||enrollmentId!==enrollment.program+"-"+enrollment.level)throw Error("Payment ownership or allocation does not match.");
 const credit=money(payment.tuitionCredit),gross=money(payment.checkoutAmount),allocated=money(allocation.amount);
 if(credit===null||credit<=0||gross===null||gross<credit||allocated!==credit||money(allocation.checkoutAmount)!==gross||money(allocation.processingSurcharge)!==gross-credit)throw Error("Verified payment amounts do not reconcile.");
 // New allocations contain immutable totals. For older records, only the
 // latest reference can safely use the current verified enrollment totals.
 const snapshot=allocation.receiptTotals;
 if(!snapshot&&enrollment.lastPaystackReference!==reference)throw Error("Historical receipt totals unavailable; review before issuing a receipt.");
 const total=money(snapshot?snapshot.totalPaid:enrollment.paid),balance=money(snapshot?snapshot.balanceRemaining:enrollment.balanceDue),fee=money(snapshot?snapshot.tuitionFee:enrollment.tuitionFee);
 if(total===null||balance===null||fee===null||total<credit||total+balance!==fee)throw Error("Enrollment totals do not reconcile.");
 const date=allocation.receivedDate;
 if(typeof date!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)throw Error("Verified payment date missing.");
 const email=String(student.email||"").trim().toLowerCase();
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw Error("Student email is missing.");
 const profile={...student,email,studentCode:enrollment.studentCode||student.studentCode||studentId,program:enrollment.program,level:enrollment.level,className:snapshot?.className||enrollment.className||"",lastPaymentProvider:"Paystack",lastPaymentAt:date+"T00:00:00Z"};
 const change={reference,amount:credit/100,totalPaid:total/100,balance:balance/100};
 const row=_test.rowForPaymentUpdate({student:profile,change});
 const payload=JSON.parse(row.receipt_payload_json);
 Object.assign(payload,{currency:"GHS",processingSurcharge:(gross-credit)/100,grossAmountPaid:gross/100});
 row.receipt_payload_json=JSON.stringify(payload);
 row.announcement=row.announcement.replace("Total paid:", "Processing surcharge: GHS "+_test.formatMoney((gross-credit)/100)+".\nTotal charged: GHS "+_test.formatMoney(gross/100)+".\nTotal paid:");
 return row;
}
async function sendLevelPaymentReceipt({db,admin,studentId,enrollmentId,reference,config=resolveWebhookConfig(runtimeConfig()),fetchImpl=fetch}){
 if(!reference)return {status:"not_applicable"};
 if(!/^[A-Za-z0-9._-]{3,150}$/.test(reference)||! /^(german|swahili)-(A1|A2|B1|B2|C1|C2)$/.test(enrollmentId)||!studentId||studentId.includes("/"))throw Error("Invalid receipt identifiers.");
 const parent=db.collection("students").doc(studentId),ref=parent.collection("levelEnrollments").doc(enrollmentId);
 const state=db.collection("levelPaymentReceiptStates").doc(hash(reference.toLowerCase()));
 const legacy=db.collection("studentPaymentUpdateEmailStates").doc(_test.stateId(studentId));
 const intent=db.collection("payments").doc(reference),ledger=db.collection("levelPaymentReferences").doc(hash(reference.toLowerCase())),entry=ref.collection("payments").doc(hash(reference.toLowerCase()));
 const stamp=()=>admin.firestore.FieldValue.serverTimestamp();
 const reserved=await db.runTransaction(async tx=>{
  const [s,e,p,l,a,previous,old]=await Promise.all([parent,ref,intent,ledger,entry,state,legacy].map(r=>tx.get(r)));
  if(!s.exists||!e.exists||!p.exists||!l.exists||!a.exists)throw Error("Verified payment allocation not found.");
  if(s.data().billingResponsibility==="organisation"||s.data().organisationSubmissionId)return {status:"organisation"};
  const allocation=a.data(),unique=l.data();
  for(const k of ["studentId","enrollmentId","reference","amount","receivedDate","method","source","currency"])if(allocation[k]!==unique[k])throw Error("Payment reference ledger mismatch.");
  if(JSON.stringify(allocation.receiptTotals||null)!==JSON.stringify(unique.receiptTotals||null))throw Error("Receipt snapshot does not match reference ledger.");
  const row=receiptData({student:s.data(),studentId,enrollment:e.data(),enrollmentId,payment:p.data(),allocation,reference});
  const prior=previous.data()||{},oldState=old.data()||{};
  if(prior.status==="submitted"||prior.status==="sent"||(oldState.status==="sent"&&oldState.lastReference===reference))return {status:"already_submitted"};
  if(oldState.status==="processing"&&oldState.pendingReference===reference)return {status:"review",error:"Legacy receipt delivery is in progress or uncertain."};
  // Do not blindly resend after an ambiguous timeout or crash. Staff must
  // inspect the existing Outbox/Sent records before authorizing another send.
  if(["processing","uncertain"].includes(prior.status))return {status:"review",error:"Receipt submission is in progress or uncertain; check Outbox and Sent before retrying."};
  if(!config.url)return {status:"not_configured",error:"Payment-update email webhook is not configured"};
  tx.set(state,{studentId,enrollmentId,reference,status:"processing",updatedAt:stamp()},{merge:true});
  return {status:"reserved",row};
 });
 if(reserved.status!=="reserved")return reserved;
 try{
  const result=await postPaymentRow(config,reserved.row,fetchImpl);
  // Apps Script acknowledgement means accepted for processing, not proof
  // the email reached the recipient. Preserve the existing Outbox workflow.
  if(result?.ok!==true&&!(Number(result?.count)>0)&&!(Number(result?.sent)>0))throw Error("Receipt webhook did not explicitly acknowledge submission.");
  await state.set({status:"submitted",submittedAt:stamp(),updatedAt:stamp(),lastError:""},{merge:true});
  return {status:"submitted"};
 }catch(e){
  const error=String(e.message||"Receipt submission failed").slice(0,200);
  await state.set({status:"uncertain",lastError:error,updatedAt:stamp()},{merge:true});
  return {status:"review",error};
 }
}
async function safeLevelPaymentReceipt(args){try{return await sendLevelPaymentReceipt(args);}catch(e){return {status:"review",error:String(e.message||"Receipt requires review").slice(0,200)};}}
module.exports={receiptData,sendLevelPaymentReceipt,safeLevelPaymentReceipt};
