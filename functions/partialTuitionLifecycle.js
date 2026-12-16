"use strict";
const {isoDate}=require("./studentContractLifecycle");
const {activePaidRow}=require("./effectiveEnrollmentProfile");
const {hasOtherCourseProtection}=require("./enrollmentCleanupProtection");
const DAY=86400000;
const norm=v=>String(v||"").trim().toLowerCase();
const day=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&isoDate(v)===v?v:"";
const money=v=>v!==null&&v!==undefined&&String(v).trim()!==""&&Number.isFinite(Number(v))&&Number(v)>=0?Math.round(Number(v)*100):null;
const partial=r=>money(r.paid)>0&&money(r.balanceDue??r.balance)>0&&money(r.tuitionFee)===money(r.paid)+money(r.balanceDue??r.balance)&&r.accessType!=="complimentary";
const datePlus=(d,n)=>new Date(Date.parse(d)+n*DAY).toISOString().slice(0,10);
function recoveryDates(r){
 const start=day(r.contractStart),end=day(r.contractEnd),deadline=day(r.paymentDeadline);
 if(!partial(r)||!start||!end||!deadline||end<start||deadline<start)return null;
 const lastAccess=end<deadline?end:deadline;
 return {lastAccess,recoveryEnd:datePlus(deadline,30),terminateOn:datePlus(deadline,31)};
}
const fullyPaid=r=>money(r.tuitionFee)>0&&money(r.paid)===money(r.tuitionFee)&&money(r.balanceDue??r.balance)===0&&r.accessType!=="complimentary";
function paidContractDates(r){
 const start=day(r.contractStart),end=day(r.contractEnd);
 if(!fullyPaid(r)||!start||!end||end<start)return null;
 return {lastAccess:end,recoveryEnd:"",terminateOn:datePlus(end,1)};
}
function closureDates(r){return recoveryDates(r)||paidContractDates(r);}
function phase(r,today){
 const dates=closureDates(r);
 if(!dates||!["active","expired","completed","paid"].includes(norm(r.status)))return "";
 return today>=dates.terminateOn?"terminate":today>dates.lastAccess?"recovery":"active";
}
// Legacy one-course records can enter the same lifecycle only when their
// recorded money and dates reconcile; never infer a deadline for a full term.
function legacyRow(student){
 if(student.effectiveEnrollmentId||student.upgradeId||student.upgradeStatus||hasOtherCourseProtection(student)||student.secondaryProgram||money(student.tuitionDiscount??0)!==0)return null;
 const program=norm(student.program||student.language||"german").replace(/^kiswahili$/,"swahili"),level=String(student.level||student.levelId||"").toUpperCase();
 if(!["german","swahili"].includes(program)||!["A1","A2","B1","B2","C1","C2"].includes(level))return null;
 const end=isoDate(student.contractEnd),start=isoDate(student.contractStart);
 const deadline=isoDate(student.paymentDeadline||student.paymentDueDate||student.tuitionDueDate||student.balanceDueDate)||(String(student.contractTermMonths)==="1"?end:"");
 const row={id:program+"-"+level,program,level,status:"active",accessType:"paid",className:student.className||"",tuitionFee:money(student.tuitionFee)/100,paid:money(student.paid)/100,balanceDue:money(student.balanceDue??student.balance)/100,contractStart:start,contractEnd:end,paymentDeadline:deadline,paymentStatus:fullyPaid(student)?"Paid":"Partially Paid"};
 if((!partial(student)&&!fullyPaid(student))||!closureDates(row))return null;
 return row;
}
function rootCandidate(student,today){
 if(student.partialTuitionTermination?.state==="pending_purge")return true;
 if(["admin","staff","teacher","tutor"].includes(norm(student.role))||["archived","deleted","purged","withdrawn","suspended","blocked","inactive"].includes(norm(student.status))||student.accountType==="exam_only")return false;
 const root={...student,contractStart:isoDate(student.contractStart),contractEnd:isoDate(student.contractEnd),paymentDeadline:isoDate(student.paymentDeadline),status:"active"};
 const state=phase(root,today),dates=closureDates(root);
 if(!student.effectiveEnrollmentId){const legacy=legacyRow(student);return !!legacy&&["recovery","terminate"].includes(phase(legacy,today));}
 if(student.partialTuitionClosedEnrollmentId===student.effectiveEnrollmentId)return false;
 if(state==="terminate"&&dates?.recoveryEnd&&student.partialTuitionReview?.enrollmentId===student.effectiveEnrollmentId&&student.partialTuitionReview?.recoveryEnd===dates.recoveryEnd)return false;
 if(state==="terminate"&&student.paidContractClosure?.enrollmentId===student.effectiveEnrollmentId&&student.paidContractClosure?.contractEnd===root.contractEnd)return false;
 // Do not repeatedly occupy the daily batch for already-suspended students.
 return state==="terminate"||(state==="recovery"&&student.partialTuitionRecoveryEnd!==dates.recoveryEnd);
}
function matchesRoot(student,row){
 return student.effectiveEnrollmentId===row.id&&norm(student.program||student.language||"german").replace(/^kiswahili$/,"swahili")===row.program&&String(student.level||"").toUpperCase()===row.level&&
 ["paid","tuitionFee"].every(k=>money(student[k])===money(row[k]))&&money(student.balanceDue??student.balance)===money(row.balanceDue)&&
 ["contractStart","contractEnd","paymentDeadline"].every(k=>isoDate(student[k])===row[k]);
}
function otherCourseRisk(student,rows,target,today){
 if(hasOtherCourseProtection(student)||student.institutionId||student.institutionVerification||student.upgradeId||student.upgradeStatus)return true;
 return rows.some(r=>r.id!==target.id&&(
   activePaidRow([r],r.program,today)||!["active","completed","expired","cancelled"].includes(norm(r.status))||
   !day(r.contractEnd)||r.contractEnd>=today||(!fullyPaid(r)&&!(r.status==="cancelled"&&r.terminationReason==="partial_tuition_recovery_expired"))
 ));
}
const unresolved=p=>["pending","initializing","processing","paid_unallocated","paid_needs_review"].includes(norm(p.status));
async function paymentRisk(db,studentId,student,tx){
 const read=q=>tx?tx.get(q):q.get();
 const checks=[read(db.collection("payments").where("studentId","==",studentId))];
 if(student.organisationSubmissionId)checks.push(read(db.collection("payments").where("organisationSubmissionId","==",student.organisationSubmissionId)));
 const snaps=await Promise.all(checks);
 return snaps.some((s,i)=>s.docs.some(d=>{const p=d.data();return unresolved(p)&&(i===0||p.lines?.some(l=>l.studentId===studentId));}));
}
function overdueEnrollmentQuery(db, today) {
 return db.collectionGroup("levelEnrollments")
  .where("status", "in", ["active", "expired", "completed"])
  .where("paymentDeadline", ">", "")
  .where("paymentDeadline", "<=", datePlus(today, -31));
}

async function advancePartialTuition({db,admin,ref,today,enrollmentId}){
 const stamp=()=>admin.firestore.FieldValue.serverTimestamp();
 return db.runTransaction(async tx=>{
  const [parent,ledger]=await Promise.all([tx.get(ref),tx.get(ref.collection("levelEnrollments"))]);
  if(!parent.exists)return {skipped:"missing"};
  const student=parent.data(),rows=ledger.docs.map(d=>({id:d.id,...d.data()}));
  const pending=student.partialTuitionTermination;
  if(pending?.state==="pending_purge"){
   // Old paid and partial-expiry deletion markers are never retried. Do
   // not restore old blocked accounts or alter their financial history.
   tx.update(ref,{partialTuitionTermination:{...pending,state:"retained_for_review"},updatedAt:stamp()});
   return {retained:true,enrollmentId:pending.enrollmentId};
  }
  const separateEnrollment = enrollmentId && enrollmentId !== student.effectiveEnrollmentId;
  if(separateEnrollment){
   if(["admin","staff","teacher","tutor"].includes(norm(student.role))||
      ["archived","deleted","purged","withdrawn","suspended","blocked","inactive"].includes(norm(student.status))||
      student.accountType==="exam_only")return {skipped:"protected_profile"};
  }else if(!rootCandidate(student,today))return {skipped:"not_due"};
  if(!separateEnrollment&&!student.effectiveEnrollmentId){
   const legacy=legacyRow(student);
   if(!legacy||rows.length)return {skipped:"legacy_ledger_mismatch"};
   const {id,...record}=legacy;
   tx.create(ref.collection("levelEnrollments").doc(id),{...record,studentId:ref.id,studentCode:student.studentCode||student.studentcode||ref.id,openingBalanceImported:true,legacyCourseImported:true,accountingMode:"independent_pending_integration",sheetVersion:1,sheetSyncStatus:"pending",createdAt:stamp()});
   tx.update(ref,{effectiveEnrollmentId:id,paymentDeadline:record.paymentDeadline,contractStart:record.contractStart,contractEnd:record.contractEnd,accessType:"paid",updatedAt:stamp()});
   return {migrated:true};
  }
  const target=rows.find(r=>r.id===(enrollmentId||student.effectiveEnrollmentId));
  if(!target||(!separateEnrollment&&!matchesRoot(student,target)))return {skipped:"ledger_mismatch"};
  if(separateEnrollment&&(!recoveryDates(target)||phase(target,today)!=="terminate"))return {skipped:"not_due"};
  const state=phase(target,today),dates=closureDates(target);
  if(state==="recovery"){
   if(target.status==="expired"){tx.update(ref,{partialTuitionRecoveryEnd:dates.recoveryEnd});return {skipped:"already_in_recovery"};}
   tx.update(ref.collection("levelEnrollments").doc(target.id),{status:"expired",partialTuitionRecoveryEnd:dates.recoveryEnd,sheetVersion:Number(target.sheetVersion||1)+1,sheetSyncStatus:"pending",updatedAt:stamp()});
   tx.update(ref,{partialTuitionRecoveryEnd:dates.recoveryEnd});
   return {recovery:true};
  }
  if(state!=="terminate")return {skipped:"not_due"};
  if(await paymentRisk(db,ref.id,student,tx))return {skipped:"unresolved_payment"};
  // Preserve the original financial record; cancellation is not a refund or a zero-paid reset.
  const rowRef=ref.collection("levelEnrollments").doc(target.id);
  if(dates.recoveryEnd){
   if(target.partialTuitionRecoveryReviewRequired===true&&target.partialTuitionRecoveryEnd===dates.recoveryEnd)return {skipped:"already_in_review"};
   // Keep the ledger payable for a delayed confirmation carrying an in-window
   // payment date. Checkout already refuses newly initiated late payments.
   tx.update(rowRef,{status:"expired",partialTuitionRecoveryEnd:dates.recoveryEnd,partialTuitionRecoveryReviewRequired:true,
     sheetVersion:Number(target.sheetVersion||1)+1,sheetSyncStatus:"pending",updatedAt:stamp()});
   if(!separateEnrollment)tx.update(ref,{partialTuitionReview:{enrollmentId:target.id,recoveryEnd:dates.recoveryEnd},updatedAt:stamp()});
   return {terminated:true,purge:false,retained:true,enrollmentId:target.id};
  }
  // The remaining case is an ended fully paid term. Keep its existing archive flow.
  const reason="paid_contract_expired";
  const a=db.collection("terminatedLevelEnrollments").doc(ref.id+"_"+target.id);
  const [snapshot,financial]=await Promise.all([tx.get(a),tx.get(rowRef.collection("payments"))]);
  if(!snapshot.exists){
   tx.create(a,{studentId:ref.id,studentCode:student.studentCode||student.studentcode||ref.id,studentName:student.name||student.fullName||"",email:student.email||"",organisationSubmissionId:student.organisationSubmissionId||"",enrollment:target,forfeitedAmount:0,uncollectableBalance:0,transferableCredit:0,...dates,terminatedAt:stamp()});
   financial.docs.forEach(d=>tx.create(a.collection("payments").doc(d.id),d.data()));
  }
  tx.update(rowRef,{status:"completed",paymentStatus:"Paid",terminationReason:reason,terminatedAt:stamp(),forfeitedAmount:0,transferableCredit:0,partialTuitionRecoveryEnd:dates.recoveryEnd,sheetVersion:Number(target.sheetVersion||1)+1,sheetSyncStatus:"pending",updatedAt:stamp()});
  if(!separateEnrollment)tx.update(ref,{paidContractClosure:{enrollmentId:target.id,contractEnd:target.contractEnd},updatedAt:stamp()});
  return {terminated:true,purge:false,protectedAccount:true,enrollmentId:target.id};
 });
}
module.exports={legacyRow,recoveryDates,paidContractDates,phase,rootCandidate,matchesRoot,otherCourseRisk,overdueEnrollmentQuery,advancePartialTuition};
