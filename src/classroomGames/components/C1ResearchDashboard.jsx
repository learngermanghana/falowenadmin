import React,{useState,useEffect,useRef} from "react";
import GameProgress from "./GameProgress";
import "./C1ResearchDashboard.css";
const icons={classroom:"📚",cinema:"🎭",media:"📰",team:"🤝",office:"💼",clinic:"💬",travel:"🧳",housing:"🏙️",forms:"📋",workshop:"🛠️",offline:"📱",river:"🌿"};
const relations=[["supports","Stützend"],["limits","Einschränkend"],["unclear","Offen"]];
export function C1ResearchDashboard({world,history,annotations,links,claim,response,kind,done}){
 const sources=world.evidence?.length?world.evidence:[world.intro];
 const annotated=sources.filter((_,i)=>Boolean(annotations[i])).length;
 const linked=sources.filter((_,i)=>relations.some(([key])=>key===links[i])).length;
 return <section className="c1-dashboard" aria-label="Forschungsübersicht" data-done={done}>
 <div className="c1-dashboard-head"><span aria-hidden="true">{icons[kind]||"🔎"}</span><strong>{done?"Fallstudie abgeschlossen":"Forschungsübersicht"}</strong></div>
 <div className="c1-dashboard-metrics">{[["Fallrunden",history.length,world.rounds.length],["Auszüge eingeordnet",annotated,sources.length],["Thesenbezüge",linked,sources.length]].map(([label,value,max])=><div key={label}><span>{label}</span><b>{value}/{max}</b><GameProgress label={label} value={value} max={max}/></div>)}</div>
 <div className="c1-argument-network" aria-label="Verbindungen zur vorläufigen These">
 <div className="c1-network-thesis"><strong>Vorläufige These</strong><p>{claim.trim()||"Noch keine eigene These notiert"}</p></div>
 <div className="c1-network-branches">{relations.map(([key,label])=><div key={key} data-relation={key}><strong>{label}</strong>{sources.map((_,i)=>links[i]===key&&<span key={i}>Auszug {i+1}</span>)}{!sources.some((_,i)=>links[i]===key)&&<small>Keine Zuordnung</small>}</div>)}</div>
 </div><small>{response?"Reaktion auf neuen Befund gewählt":"Reaktion auf neuen Befund noch offen"} · Aktivitätsübersicht, keine Note.</small>
 </section>;
}
const steps=[["Einordnung","Vor dem Hintergrund der vorliegenden Angaben …"],["These","Die Auffassung, dass …, lässt sich insofern vertreten, als …"],["Belege","Aus den Angaben geht hervor, dass …"],["Einschränkung","Daraus lässt sich jedoch nicht zwangsläufig ableiten, dass …"],["Gegenposition","Dem Einwand, dass …, ist entgegenzuhalten, dass …"],["Fazit","Unter Berücksichtigung dieser Einschränkungen erscheint es sinnvoll, …"]];
export function C1FocusedPresentation({world,history,claim,links,response}){
 const [index,setIndex]=useState(0),[open,setOpen]=useState(false);
 const trigger=useRef(null),heading=useRef(null);
 useEffect(()=>{if(open)heading.current?.focus();},[open,index]);
 function close(){setOpen(false);trigger.current?.focus();}
 const sources=world.evidence?.length?world.evidence:[world.intro];
 const context=[world.intro,claim||history[0]?.[0],sources.find((_,i)=>links[i]==="supports")||sources[0],sources.find((_,i)=>links[i]==="limits")||"Welche Unsicherheit bleibt bestehen?",response||"Welche andere Interpretation ist möglich?",history[history.length-1]?.[2]||world.reflection];
 return <section className="c1-focused-presentation" aria-label="Präsentationsmodus">
 <button ref={trigger} type="button" aria-expanded={open} onClick={()=>{if(open)close();else{setIndex(0);setOpen(true);}}}>{open?"Präsentationsmodus schließen":"Präsentationsmodus starten"}</button>
 {open&&<div className="c1-presentation-slide" onKeyDown={e=>{if(e.key==="Escape"){e.stopPropagation();close();}}}>
 <small>{index+1} / {steps.length} · Freies Sprechen</small><h4 ref={heading} tabIndex={-1}>{steps[index][0]}</h4>
 <p className="c1-presentation-frame">{steps[index][1]}</p><p>{context[index]}</p>
 <div className="c1-presentation-nav"><button type="button" disabled={index===0} onClick={()=>setIndex(i=>Math.max(0,i-1))}>Zurück</button><button type="button" onClick={()=>index===steps.length-1?close():setIndex(i=>Math.min(steps.length-1,i+1))}>{index===steps.length-1?"Beenden":"Nächster Punkt"}</button></div>
 <small>Keine Aufnahme oder Bewertung.</small>
 </div>}
 </section>;
}
