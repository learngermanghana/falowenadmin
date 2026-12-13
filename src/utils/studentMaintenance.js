// Read-only review candidates, not authorization to delete an account.
const DAY = 86400000;
export const MAINTENANCE_LABELS = Object.freeze({reminder:"Trial reminder candidates",pending:"Expired pending students",trial:"Expired trials (retention ended)",unpaid:"Stale unpaid registrations",contract:"Expired contracts — review/renew/archive"});
const norm = value => String(value ?? "").trim().toLowerCase().replace(/[_-]+/g," ");
const millis = value => {
  if (!value) return 0;
  if (typeof value.toMillis === "function") return value.toMillis();
  if (typeof value.seconds === "number") return value.seconds * 1000;
  const result = typeof value === "number" ? value : new Date(value).getTime();
  return Number.isFinite(result) && result > 0 ? result : 0;
};
const firstDate = (student, keys) => keys.map(key=>millis(student[key])).find(Boolean)||0;
export function studentMaintenanceReasons(student={}, now=Date.now()) {
  if ((student.role && norm(student.role)!=="student") || student.registrationSource==="university-invite" ||
      student.accountType==="exam_only" || student.courseEnrollmentPreserved===true ||
      ["archived","deleted","purged","blocked","suspended","withdrawn"].includes(norm(student.status))) return [];
  const reasons=[];
  const statuses=[student.status,student.paymentStatus,student.trialStatus].map(norm);
  const paid=statuses.some(x=>["paid","partial","partially paid","registered paid","success","successful","converted","completed"].includes(x)) ||
    ["paid","paidAmount","amountPaid","initialPaymentAmount","tuitionPaid","totalPaid","lastPaidRecorded"].some(k=>Number(String(student[k]??"0").replace(/[^0-9.-]/g,""))>0) || Boolean(student.trialConvertedAt);
  const contractEnd=millis(student.contractEnd);
  if(contractEnd && contractEnd<now) reasons.push("contract");
  // Managed enrollments can have another active term. Review contract only.
  if(paid || student.effectiveEnrollmentId || student.secondaryProgram || student.upgradeStatus==="pending") return reasons;
  const start=firstDate(student,["trialStartedAt","trialUsedAt"]);
  const explicitEnd=firstDate(student,["trialEndsAt","trialExpiredAt","trialEnd","trial_end"]);
  const trialHistory=Boolean(start||explicitEnd||student.trialPurgeAt||student.trialStatus||statuses.some(x=>x.startsWith("trial ")));
  const joined=firstDate(student,["joined_at","joinedAt","registeredAt","createdAt","created_at","enrollDate"]);
  const pending= ["pending","trial active","trial expired"].includes(norm(student.status));
  const end=explicitEnd||(start?start+7*DAY:pending&&joined?joined+7*DAY:0);
  const purge=firstDate(student,["trialPurgeAt","trial_purge_at","purgeAt"])||(end?end+30*DAY:0);
  if(end && purge && now>=purge && (trialHistory||pending)) reasons.push(trialHistory?"trial":"pending");
  else if(end && purge && now<purge && (trialHistory||pending) && student.email && ((start||joined)&&now-(start||joined)>=3*DAY)) reasons.push("reminder");
  if(!trialHistory && norm(student.paymentStatus)==="pending" && joined && now-joined>=7*DAY) reasons.push("unpaid");
  return reasons;
}
