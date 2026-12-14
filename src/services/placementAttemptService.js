import { fetchStudentLeads } from "./studentLeadService.js";

// Staff-only request to the existing Falowen Vercel API. No Firestore listener,
// no server polling, and no new paid backend.
const ENDPOINT = "https://www.falowen.app/api/placement-attempts";
export async function fetchPlacementAttempts(auth) {
  const user=auth?.currentUser;
  if(!user)throw Error("Staff sign-in is required for placement monitoring.");
  const token=await user.getIdToken();
  const response=await fetch(ENDPOINT,{headers:{Authorization:"Bearer "+token,Accept:"application/json"},cache:"no-store"});
  const body=await response.json().catch(()=>({}));
  if(!response.ok||body.ok!==true||!Array.isArray(body.attempts))throw Error(body.error||"Placement monitoring is unavailable.");
  return body;
}
const normalEmail=v=>String(v||"").trim().toLowerCase();
const normalPhone=v=>String(v||"").replace(/\D/g,"").replace(/^0(?=\d{9}$)/,"233");
export function leadForPlacement(attempt,leads=[]) {
  if(!attempt?.consent)return null;
  const id=String(attempt.leadId||attempt.id||"");
  const email=normalEmail(attempt.email),phone=normalPhone(attempt.phone);
  return leads.find(lead=>{
    const source=String(lead.source||"").toLowerCase();
    return (id && (lead.leadId===id||lead.id===id))
      || (email && email===normalEmail(lead.email))
      || (phone && phone===normalPhone(lead.number));
  })||null;
}
// Payment status must be a complete successful value, never a substring.
 // "unpaid", "not paid", "partially paid", "incomplete", etc. must not become paid.
const SETTLED_PAYMENT_STATUSES = new Set([
  "paid", "fully paid", "paid in full", "payment paid", "payment received",
  "payment complete", "payment completed", "completed", "success",
  "successful", "succeeded", "payment success", "payment successful",
  "settled", "confirmed paid",
  // Keep exact matches while recognising canonical success values already used
  // by StudentLeadsPanel and leadNotificationService. "unpaid" and negatives stay false.
  "registered paid", "complete",
]);

export function isSettledPlacementPayment(value) {
  const normalized = String(value || "").trim().toLowerCase()
    .replace(/[_-]+/g, " ").replace(/\s+/g, " ");
  return SETTLED_PAYMENT_STATUSES.has(normalized);
}

export function placementConversionStage(attempt,lead) {
  if(!attempt?.consent)return attempt?.classEmails === false && attempt.email ? "Result email only" : "Anonymous result";
  const status=String(lead?.status||"").toLowerCase();
  const isPaid=isSettledPlacementPayment(lead?.paymentStatus);
  if(lead?.studentCode||/student_registered|registered|converted|enrolled/.test(status)){
    return isPaid ? "Active / paid student" : "Registered";
  }
  if(isPaid)return "Paid · registration review";
  if(/application|registration_started/.test(status))return "Application started";
  return "Follow up";
}
export const placementStatus=(attempt,now=Date.now())=>
  attempt.completedAt?"completed":(attempt.startedAt&&Date.parse(attempt.startedAt)+20*60000<=now?"expired":"in_progress");
export const normalizePlacementResults=(attempts=[],leads=null)=>attempts.map(attempt=>{
  // Null means the Leads feed could not be verified (or has not loaded yet).
  // An actual, successfully loaded empty array is different: no matching leads.
  const available=Array.isArray(leads);
  const lead=available ? leadForPlacement(attempt,leads) : null;
  return {
    ...attempt,
    lead,
    conversionStage: !available && attempt.consent
      ? "Conversion unavailable"
      : placementConversionStage(attempt,lead),
  };
});

export const countRegisteredOrPaidPlacements=(rows=[],leadsAvailable=true)=>{
  if(!leadsAvailable)return null;
  return rows.filter(row=>[
    "Registered", "Active / paid student", "Paid · registration review",
  ].includes(row.conversionStage)).length;
};

export async function fetchPlacementLeads(fetchLeads=fetchStudentLeads){
  // Do not turn a failed Leads request into []: staff would see paid students as unconverted.
  const result=await fetchLeads();
  if(!Array.isArray(result?.leads)){
    throw new Error("The Leads feed returned an invalid response.");
  }
  return result.leads;
}

const placementTime = row => String(row.startedAt || row.contactedAt || "");
// Keep a separate prospect per language; the newest attempt controls contact permission.
// Never revive an old opt-in after a newer result-only registration.
export function buildPlacementLeadRows(attempts=[], onlineLeads=null) {
  const groups=[];
  for(const attempt of [...attempts].sort((a,b)=>placementTime(a).localeCompare(placementTime(b)))) {
    const email=normalEmail(attempt.email),phone=normalPhone(attempt.phone),language=attempt.language||"german";
    if(!email&&!phone)continue;
    const matches=groups.filter(group=>group.language===language&&
      ((email&&group.emails.has(email))||(phone&&group.phones.has(phone))));
    const group=matches[0]||{language,emails:new Set(),phones:new Set(),attempts:[]};
    if(!matches.length)groups.push(group);
    for(const other of matches.slice(1)){
      other.emails.forEach(x=>group.emails.add(x));other.phones.forEach(x=>group.phones.add(x));
      group.attempts.push(...other.attempts);groups.splice(groups.indexOf(other),1);
    }
    if(email)group.emails.add(email);if(phone)group.phones.add(phone);
    group.attempts.push(attempt);
  }
  return groups.map(group=>{
    const ordered=group.attempts.sort((a,b)=>placementTime(b).localeCompare(placementTime(a)));
    const latest=ordered[0];
    const followup=ordered.map(x=>x.followup).filter(Boolean).sort((a,b)=>String(b.at||"").localeCompare(String(a.at||"")))[0];
    const lead=Array.isArray(onlineLeads)?leadForPlacement(latest,onlineLeads):null;
    return {...latest,language:group.language,followup,lead,attemptCount:ordered.length,
      conversionStage:Array.isArray(onlineLeads)?placementConversionStage(latest,lead):"Conversion unavailable",
      canCall:latest.consent===true&&latest.phoneConsent===true&&/^\+[1-9]\d{7,14}$/.test(latest.phone||""),
      canEmail:latest.consent===true&&(latest.classEmails===true||latest.classEmails===undefined)&&Boolean(latest.email)};
  }).filter(row=>row.consent===true).sort((a,b)=>placementTime(b).localeCompare(placementTime(a)));
}
export async function savePlacementFollowup(auth,id,form){
  const user=auth?.currentUser;
  if(!user)throw Error("Administrator sign-in required.");
  const response=await fetch(ENDPOINT,{method:"POST",headers:{Authorization:"Bearer "+await user.getIdToken(),"Content-Type":"application/json"},body:JSON.stringify({action:"followup",id,status:form.status,note:form.note,nextFollowUpAt:form.nextFollowUpAt}),cache:"no-store"});
  const result=await response.json().catch(()=>({}));
  if(!response.ok||result.ok!==true)throw Error(result.error||"Could not save follow-up.");
  return result;
}
