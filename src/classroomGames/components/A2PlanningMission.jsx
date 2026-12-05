import GameEnglishHelp from "./GameEnglishHelp.jsx";
import { playAnswer, playGameSound } from "./gameAudio.js";
import React,{useEffect,useState,useRef} from "react";
import {A2_PLANNING} from "../data/a2PlanningMissions";
import {saveGameStars,starsForErrors} from "../data/gameRewards";
import A2Consequence from "./A2Consequence";
import A2MissionScene from "./A2MissionScene";
import GameProgress from "./GameProgress";
import GameConversation from "./GameConversation";
import "./CurriculumGames.css";

function Resource({label,value,max,unit}){return <div className="a2-resource"><p>{label}: <strong>{value} {unit}</strong></p><GameProgress label={label} value={value} max={max}/></div>;}

export function canAdd(step,item,money,time){
 return step.valid.includes(item[0])&&(money==null||item[3]<=money)&&(time==null||item[4]<=time);
}
export default function A2PlanningMission({id,storageKey}){
 const mission=A2_PLANNING[id];
 const [plan,setPlan]=useState([]),[selected,setSelected]=useState(null),[feedback,setFeedback]=useState(""),[errors,setErrors]=useState(0),[variant,setVariant]=useState(0),[saveFailed,setSaveFailed]=useState(false);
 const accepted=useRef(null);
 const step=mission.steps[plan.length],done=!step;
 const money=mission.budget==null?null:mission.budget-plan.reduce((n,i)=>n+i[3],0);
 const time=mission.minutes==null?null:mission.minutes-plan.reduce((n,i)=>n+i[4],0);
 useEffect(()=>{if(done&&storageKey&&!saveGameStars(storageKey,id,starsForErrors(errors)))setSaveFailed(true);},[done,storageKey,id,errors]);
 function add(){
  if(!selected||done||accepted.current===plan.length)return;
  if(!canAdd(step,selected,money,time)){playAnswer(false);setErrors(n=>n+1);setFeedback((money!=null&&selected[3]>money?"Das ist zu teuer. ":time!=null&&selected[4]>time?"Dafür fehlt die Zeit. ":"")+step.hint);return;}
  accepted.current=plan.length;
  playGameSound(plan.length===mission.steps.length-1?"complete":"success");
  setPlan(old=>[...old,selected]);setSelected(null);setFeedback("");
 }
 function restart(){accepted.current=null;setPlan([]);setSelected(null);setFeedback("");setErrors(0);setVariant(v=>v+1);setSaveFailed(false);}
 function undo(){accepted.current=null;setPlan(old=>old.slice(0,-1));setSelected(null);setFeedback("");}
 return <section className="world-mission planning-mission" lang="de" aria-label={mission.title}>
 <header><small>A2 · Tag {id.split(":")[1]} · Planungsmission</small><h2>{mission.title}</h2><p>{mission.goal}</p><GameProgress value={plan.length} max={mission.steps.length} label="Missionsfortschritt"/></header>
 <A2MissionScene id={id} title={mission.title} items={plan.map(item=>[item[1],item[5]])} preview={selected?[selected[1],selected[5]]:null} complete={done} step={plan.length} total={mission.steps.length} phase={done?"done":feedback?"retry":selected?"selected":"ready"}/>
 {id==="A2:9"&&done&&<A2Consequence kind="hotel" title="Buchung abgeschlossen (Spiel)" items={[{id:"key",label:"Zimmerschlüssel",icon:"🔑"}]}/>}
 {id==="A2:19"&&plan.length>0&&<A2Consequence kind="basket" title="Deine Auswahl" items={plan.filter(item=>item[0]==="a"||item[0]==="socks").map(item=>({id:item[0],label:item[1],icon:item[5]}))}/>}
 {id==="A2:27"&&plan.length>0&&<div className="a2-chat-history" aria-label="Bisheriger Chat">{plan.map((item,i)=><React.Fragment key={i}><p>{mission.steps[i].prompt}</p><p data-outgoing="true">{mission.steps[i].model}</p></React.Fragment>)}</div>}
 <div className="planning-layout"><aside className="planning-ledger" aria-label="Dein Plan"><h3>Dein Plan</h3>{money!==null&&<Resource label="Restbudget" value={money} max={mission.budget} unit="€"/>}{time!==null&&<Resource label="Restzeit" value={time} max={mission.minutes} unit="Min."/>}{plan.length===0?<p>Noch keine Auswahl.</p>:<ol>{plan.map((item,i)=><li key={i} className="a2-planning-entry"><span aria-hidden="true">{item[5]} </span><strong>{item[1]}</strong><small>{item[2]}</small></li>)}</ol>}{plan.length>0&&!done&&<button type="button" onClick={undo}>Letzten Schritt ändern</button>}</aside>
 <div className="planning-main">{done?<div className="interview-result a2-finale" role="status"><span className="a2-finale-icon" aria-hidden="true">{mission.icon}</span><h3>Mission geschafft!</h3><p>{"★".repeat(starsForErrors(errors))+"☆".repeat(3-starsForErrors(errors))}</p><h4>Sprich über deinen Plan</h4>{mission.steps.map((s,i)=><p key={i}>{s.model}</p>)}<button type="button" onClick={restart}>Erneut spielen</button></div>:<>
 <div key={plan.length} className="interview-dialogue game-step-enter"><small>Auftrag {plan.length+1} von {mission.steps.length}</small><GameConversation speaker="Dein Auftrag" text={step.prompt} reaction={feedback?"retry":"neutral"}/><GameEnglishHelp key={plan.length} id={id} index={plan.length}/></div>
 <div className="visual-mission-grid">{step.items.map((_,i)=>step.items[(i+variant)%step.items.length]).map(item=><button type="button" key={item[0]} className="visual-mission-object a2-mission-choice" data-result={feedback&&selected===item?"retry":undefined} aria-pressed={selected===item} onClick={()=>{setSelected(item);setFeedback("");}}><span className="visual-object-symbol" aria-hidden="true">{item[5]}</span><strong>{item[1]}</strong><small>{item[2]}</small></button>)}</div>
 {selected&&<p>Ausgewählt: {selected[1]}{money!==null?" · "+(money-selected[3])+" € danach":""}{time!==null?" · "+(time-selected[4])+" Min. danach":""}</p>}
 <button type="button" disabled={!selected} onClick={add}>{plan.length===mission.steps.length-1?"Plan abschließen":"Zum Plan hinzufügen"}</button>
 {feedback&&<p role="status" className="interview-result">{feedback}</p>}
 </>}</div></div>
 {saveFailed&&<p>Der Spielstand konnte nicht gespeichert werden.</p>}<small>Fiktive Angebote · freiwillig · keine echte Buchung · ohne Bewertung</small></section>;
}
