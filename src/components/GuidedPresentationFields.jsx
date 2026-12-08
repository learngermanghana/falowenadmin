import React, {useState} from "react";

export const SPEAKING_NOTE_LIMITS={A2:8,B1:10,B2:12,C1:15};
export function speakingNoteWords(value){
 return (String(value||"").match(/[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*/gu)||[]).length;
}
export function speakingNoteIssue(value,level){
 const max=SPEAKING_NOTE_LIMITS[level];
 if(!max||typeof value!=="string")return "Invalid speaking notes.";
 if(value.length>max*15||speakingNoteWords(value)>max)return "Maximum "+max+" words per point.";
 if(/[\r\n!?]|\.(?:\s|$)/u.test(value)||/^(?:ich|du|wir|er|sie|es|man|ihr)\s+(?:bin|bist|ist|sind|seid|war|waren|habe|hast|hat|haben|heiße|heißt|wohne|wohnt|leben|lebe|lebt|arbeite|arbeitet|studiere|studiert|möchte|möchten|will|wollen|kann|können|gehe|geht|finde|denke|mache|muss|müssen|werde|werden)\b/iu.test(value.trim()))return "Use keywords and short phrases, not full sentences.";
 if(value.trim()&&!speakingNoteWords(value))return "Enter meaningful keywords.";
 return "";
}
export default function GuidedPresentationFields({questions=[],points,answers,onChange,disabled=false,starters=[],level="A2",legacy=""}) {
 const [keywordMode,setKeywordMode]=useState(false);
 const limit=SPEAKING_NOTE_LIMITS[level];
 return <div style={{display:"grid",gap:12,minWidth:0}}>
  <div role="group" aria-label="Presentation mode" style={{display:"flex",flexWrap:"wrap",gap:8}}>
   <button type="button" aria-pressed={!keywordMode} onClick={()=>setKeywordMode(false)}>Learning mode</button>
   <button type="button" aria-pressed={keywordMode} onClick={()=>setKeywordMode(true)}>Keyword mode · exam practice</button>
  </div>
  <p><strong>Nur Stichpunkte! Keine vollständigen Sätze.</strong> Max. {limit} Wörter pro Punkt. Speak freely using your notes.</p>
  {!keywordMode&&legacy&&<details><summary>Earlier saved script (reference only)</summary><p>Convert this into short notes. The original is preserved and is not shown during classroom speaking.</p><p style={{whiteSpace:"pre-wrap"}}>{legacy}</p></details>}
  {points.map((point,i)=>{
   const value=answers[i]||"",issue=speakingNoteIssue(value,level);
   return <div key={i}>
    <label style={{display:"block",fontWeight:600}}>{i+1}. {keywordMode?point:questions[i]||point}
     <input type="text" style={{display:"block",width:"100%",boxSizing:"border-box",fontSize:16,minHeight:44}} value={value} disabled={disabled} aria-invalid={!!issue} maxLength={limit*15} onChange={e=>onChange(answers.map((v,j)=>j===i?e.target.value:v))} placeholder="Stichpunkte · kurze Ausdrücke"/>
    </label>
    <small>{speakingNoteWords(value)} / {limit} Wörter</small>
    {issue&&<p role="alert" style={{color:"#b91c1c"}}>{issue}</p>}
    {!keywordMode&&starters[i]&&<details><summary>Satzanfang zum Üben</summary><p>{starters[i]}</p></details>}
   </div>;
  })}
 </div>;
}
