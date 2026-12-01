import React, {useState} from "react";

export default function GuidedPresentationFields({questions,points,answers,onChange,disabled=false,starters=[]}) {
 const [keywordMode,setKeywordMode]=useState(false);
 const [showPreview,setShowPreview]=useState(false);
 const combined=answers.map(x=>x.trim()).filter(Boolean).join("\n\n");
 return <div style={{display:"grid",gap:12,minWidth:0}}>
  <div role="group" aria-label="Presentation mode" style={{display:"flex",flexWrap:"wrap",gap:8}}>
   <button type="button" aria-pressed={!keywordMode} onClick={()=>setKeywordMode(false)}>Question mode</button>
   <button type="button" aria-pressed={keywordMode} onClick={()=>setKeywordMode(true)}>Keyword mode · exam practice</button>
  </div>
  <p>{keywordMode?"Sprich zu den vier Stichpunkten ohne weitere Hilfe.":"Beantworte jede Frage in ein bis zwei ganzen Sätzen."}</p>
  {questions.map((q,i)=><div key={i}>
   <label style={{display:"block",fontWeight:600}}>{i+1}. {keywordMode?points[i]:q}
    <textarea rows={3} style={{display:"block",width:"100%",boxSizing:"border-box",fontSize:16}} value={answers[i]} disabled={disabled} maxLength={3000} onChange={e=>onChange(answers.map((v,j)=>j===i?e.target.value:v))} placeholder="Meine Antwort …"/>
   </label>
   {!keywordMode&&starters[i]&&<details><summary>Satzanfang zeigen</summary><p>{starters[i]}</p></details>}
  </div>)}
  <button type="button" aria-expanded={showPreview} onClick={()=>setShowPreview(x=>!x)}>{showPreview?"Hide combined presentation":"Preview combined presentation"}</button>
  {showPreview&&<section aria-label="Combined presentation" style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}><strong>Meine Präsentation</strong><p>{combined||"Schreibe zuerst deine Antworten."}</p></section>}
 </div>;
}
