export const B2_WRITING_CRITERIA = [
  ["task", "Utimilifu wa kazi"],
  ["organization", "Mpangilio na muunganiko"],
  ["vocabulary", "Wigo wa msamiati na rejesta"],
  ["grammar", "Udhibiti wa sarufi"],
  ["mechanics", "Tahajia na uakifishaji"],
];
export const B2_SCORE_DESCRIPTORS = [
  "Hakuna ushahidi wa kutathmini.",
  "Ushahidi ni mdogo sana na unahitaji msaada mkubwa.",
  "Uwezo unaonekana kwa sehemu; kuna mapungufu makubwa.",
  "Inatosheleza kwa ujumla, ingawa kuna mapungufu yanayoonekana.",
  "Nzuri na thabiti; mapungufu machache hayaathiri ujumbe kwa kiasi kikubwa.",
  "Bora na thabiti; mahitaji yametimizwa kwa usahihi na ufanisi.",
];
export const B2_READING_IDS = ["main", "detail", "stance", "inference", "evidence"];
export function scoreB2PilotRubric(rubric) {
  const reading = rubric?.reading || {};
  const writing = rubric?.writing || {};
  const allReading = B2_READING_IDS.map(id => reading[id]);
  const allWriting = B2_WRITING_CRITERIA.map(([id]) => writing[id]);
  if (allReading.some(value => ![0, 5, 10].includes(value)) || allWriting.some(value => !Number.isInteger(value) || value < 0 || value > 5)) return null;
  return allReading.reduce((a, b) => a + b, 0) + 2 * allWriting.reduce((a, b) => a + b, 0);
}

export const B2_SUMMARY_IDS=["accuracy","coverage","organization","grammar","clarity"];
export const B2_SPEAKING_IDS=["task","fluency","vocabulary","grammar","interaction"];
const sumMarks=(marks,ids,allowed)=>{const values=ids.map(id=>marks?.[id]);return values.every(v=>allowed.includes(v))?values.reduce((a,b)=>a+b,0):null;};
const writingMark=marks=>sumMarks(marks,B2_WRITING_CRITERIA.map(([id])=>id),[0,1,2,3,4,5]);
export function scoreB2Chapter(day,rubric={},evidence={}){
  if(!Number.isInteger(day)||day<1||day>20)return null;
  let a,b;
  if([1,5,9,13,17].includes(day)){a=sumMarks(rubric.reading,day===1?B2_READING_IDS:["R1","R2","R3","R4","R5"],[0,5,10]);b=writingMark(rubric.writing);}
  else if([2,6,10,14,18].includes(day)){if([2,6,10].includes(day)&&evidence.oralSummaryVerified!==true)return null;a=sumMarks(rubric.listening,["L1","L2","L3","L4","L5"],[0,5,10]);b=sumMarks(rubric.summary,B2_SUMMARY_IDS,[0,1,2,3,4,5]);}
  else if([4,8,12,16,20].includes(day)){if(evidence.exchangeVerified!==true||(day===20&&evidence.minutesReviewed!==true))return null;a=sumMarks(rubric.speaking,B2_SPEAKING_IDS,[0,1,2,3,4,5]);return a===null?null:a*4;}
  else if(day===19){a=writingMark(rubric.argument);b=writingMark(rubric.message);return a===null||b===null?null:(3*a+2*b)*4/5;}
  else {a=writingMark(rubric.writing);return a===null?null:a*4;}
  return a===null||b===null?null:a+2*b;
}
// Internal proposed readiness only. Eligibility is supplied by a trusted reviewer.
export function meetsB2MockReadiness(forms=[]){
  const eligible=forms.filter(f=>f?.eligible===true&&typeof f.formId==="string"&&f.formId.trim()&&["reading","listening","writing","speaking"].every(k=>Number.isFinite(f[k])&&f[k]>=15&&f[k]<=25)&&f.reading+f.listening+f.writing+f.speaking>=70);
  return new Set(eligible.map(f=>f.formId)).size>=2;
}
