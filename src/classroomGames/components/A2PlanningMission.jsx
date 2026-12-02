import { playAnswer, playGameSound } from "./gameAudio.js";
import React,{useEffect,useState} from "react";
import {A2_PLANNING} from "../data/a2PlanningMissions";
import {saveGameStars,starsForErrors} from "../data/gameRewards";
import GameListen from "./GameListen";
import "./CurriculumGames.css";

export function canAdd(step,item,money,time){
 return step.valid.includes(item[0])&&(money==null||item[3]<=money)&&(time==null||item[4]<=time);
}
export default function A2PlanningMission({id,storageKey}){
 const mission=A2_PLANNING[id];
 const [plan,setPlan]=useState([]),[selected,setSelected]=useState(null),[feedback,setFeedback]=useState(""),[errors,setErrors]=useState(0),[variant,setVariant]=useState(0),[saveFailed,setSaveFailed]=useState(false);
 const step=mission.steps[plan.length],done=!step;
 const money=mission.budget==null?null:mission.budget-plan.reduce((n,i)=>n+i[3],0);
 const time=mission.minutes==null?null:mission.minutes-plan.reduce((n,i)=>n+i[4],0);
 useEffect(()=>{if(done&&storageKey&&!saveGameStars(storageKey,id,starsForErrors(errors)))setSaveFailed(true);},[done,storageKey,id,errors]);
 function add(){
  if(!selected)return;
  if(!canAdd(step,selected,money,time)){playAnswer(false);setErrors(n=>n+1);setFeedback((money!=null&&selected[3]>money?"Das ist zu teuer. ":time!=null&&selected[4]>time?"Dafür fehlt die Zeit. ":"")+step.hint);return;}
  playGameSound(plan.length===mission.steps.length-1?"complete":"success");
  setPlan(old=>[...old,selected]);setSelected(null);setFeedback("");
 }
 function restart(){setPlan([]);setSelected(null);setFeedback("");setErrors(0);setVariant(v=>v+1);setSaveFailed(false);}
 function undo(){setPlan(old=>old.slice(0,-1));setSelected(null);setFeedback("");}
 return <section className="world-mission planning-mission" lang="de" aria-label={mission.title}>
 <header><small>A2 · Tag {id.split(":")[1]} · Planungsmission</small><h2>{mission.title}</h2><p>{mission.goal}</p><progress value={plan.length} max={mission.steps.length} aria-label="Missionsfortschritt"/></header>
 <div className="planning-layout"><aside className="planning-ledger" aria-label="Dein Plan"><h3>Dein Plan</h3>{money!==null&&<p>Restbudget: <strong>{money} €</strong></p>}{time!==null&&<p>Restzeit: <strong>{time} Min.</strong></p>}{plan.length===0?<p>Noch keine Auswahl.</p>:<ol>{plan.map((item,i)=><li key={i}><span aria-hidden="true">{item[5]} </span><strong>{item[1]}</strong><small>{item[2]}</small></li>)}</ol>}{plan.length>0&&!done&&<button type="button" onClick={undo}>Letzten Schritt ändern</button>}</aside>
 <div className="planning-main">{done?<div className="interview-result" role="status"><h3>Mission geschafft!</h3><p>{"★".repeat(starsForErrors(errors))+"☆".repeat(3-starsForErrors(errors))}</p><h4>Sprich über deinen Plan</h4>{mission.steps.map((s,i)=><p key={i}>{s.model}</p>)}<button type="button" onClick={restart}>Erneut spielen</button></div>:<>
 <div className="interview-dialogue"><small>Auftrag {plan.length+1} von {mission.steps.length}</small><p>{step.prompt}</p><GameListen text={step.prompt}/></div>
 <div className="visual-mission-grid">{step.items.map((_,i)=>step.items[(i+variant)%step.items.length]).map(item=><button type="button" key={item[0]} className="visual-mission-object" aria-pressed={selected===item} onClick={()=>{setSelected(item);setFeedback("");}}><span className="visual-object-symbol" aria-hidden="true">{item[5]}</span><strong>{item[1]}</strong><small>{item[2]}</small></button>)}</div>
 {selected&&<p>Ausgewählt: {selected[1]}{money!==null?" · "+(money-selected[3])+" € danach":""}{time!==null?" · "+(time-selected[4])+" Min. danach":""}</p>}
 <button type="button" disabled={!selected} onClick={add}>{plan.length===mission.steps.length-1?"Plan abschließen":"Zum Plan hinzufügen"}</button>
 {feedback&&<p role="status" className="interview-result">{feedback}</p>}
 </>}</div></div>
 {saveFailed&&<p>Der Spielstand konnte nicht gespeichert werden.</p>}<small>Fiktive Angebote · freiwillig · keine echte Buchung · ohne Bewertung</small></section>;
}
