import AdvancedGameScene from "./AdvancedGameScene";
import React,{useState,useRef,useEffect} from "react";
import {A1_IMMERSIVE_SW} from "../data/swahili/immersiveA1";
import {saveGameStars,starsForErrors} from "../data/gameRewards";
import {playAnswer,playAdvance} from "./gameAudio";
import GameProgress from "./GameProgress";
import GameListen from "./GameListen";
import SwahiliMarketGame from "./SwahiliMarketGame";
import {Clock,Room,Week,Town} from "./SwahiliMissionControls";
import GameConversation from "./GameConversation";
import A1EnvironmentArt from "./A1EnvironmentArt";
import {readCheckpoint,writeCheckpoint,validVisual} from "../data/swahili/gameCheckpoint";
const dragType="application/x-falowen-swahili-item";
const dragModes=["basket","tray","recipe"];
const specialModes=["calendar","clock","room","week","map"];
import {SceneOutcome} from "./StorySceneVisuals";
import "./SwahiliA1Immersive.css";

export default function SwahiliA1Immersive({day,uid}){
 const mission=A1_IMMERSIVE_SW[day];
 return mission.mode==="market"?<SwahiliMarketGame mission={mission} day={day} uid={uid}/>:<VisualMission mission={mission} day={day} uid={uid}/>;
}
function Calendar({items,step,correct,onChoose}){
 return <div className="sw-calendar" aria-label="Kalenda ya Machi 2027"><strong>Machi 2027</strong><div className="sw-calendar-grid">{["Jtt","Jnn","Jtn","Alh","Ijm","Jms","Jpl"].map(x=><small key={x}>{x}</small>)}{Array.from({length:31},(_,i)=>{const id=String(i+1),event=items.find(x=>x.id===id);return <button type="button" key={id} aria-label={"Tarehe "+id+(event?" · "+event.label:"")} disabled={!step||correct} data-event={Boolean(event)} onClick={()=>onChoose({id,label:step.result,icon:step.event})}>{id}{event&&<span aria-hidden="true">{event.icon}</span>}</button>})}</div></div>;
}
function Stage({mission,items,step,index,correct,onChoose,feedback}){
 const mode=mission.mode;
 return <div className="sw-immersive-stage" data-mode={mode}>
 <AdvancedGameScene kind={mission.scene} level="A1" language="sw" stationary step={index} total={mission.steps.length} phase={!step?"done":correct?"selected":feedback?"retry":"ready"} item={correct?items[items.length-1]?.icon||"":""}
 overlay={correct&&["dialogue","journey"].includes(mode) && <SceneOutcome kind="dialogue" icon={items.at(-1)?.icon||"💬"} label={items.at(-1)?.label}>{step.result}</SceneOutcome>}>{["tray","recipe"].includes(mode)?<div className="sw-art-wrap"><A1EnvironmentArt kind="cafe" solved={correct} language="sw"/></div>:null}</AdvancedGameScene>
 {mode==="family"?<div className="sw-family-tree" aria-label="Mti wa familia">
 <div className="sw-family-parents">{[0,1].map(i=><div key={i} data-filled={Boolean(items[i])}><span aria-hidden="true">{items[i]?.icon||"?"}</span><small>{items[i]?.label||"—"}</small></div>)}</div>
 <div className="sw-family-children">{[items[2],{label:"Asha",icon:"👧"},items[3]].map((it,i)=><div key={i} data-filled={Boolean(it)}><span aria-hidden="true">{it?.icon||"?"}</span><small>{it?.label||"—"}</small></div>)}</div>
 </div>:<div className="sw-stage-items" aria-label="Hatua zilizokamilika" data-drop-ready={dragModes.includes(mode)&&!!step&&!correct} onDragOver={event=>{if(dragModes.includes(mode)&&step&&!correct&&event.dataTransfer.types.includes(dragType))event.preventDefault();}} onDrop={event=>{if(!step||correct||!dragModes.includes(mode))return;event.preventDefault();const option=step.options.find(o=>o.id===event.dataTransfer.getData(dragType));if(option)onChoose(option);}}>
 {mode==="basket"&&<span className="sw-pot" aria-hidden="true">🧺</span>}
 {mode==="recipe"&&<span className="sw-pot" aria-hidden="true">{items.length>=4?"🍽️":"🍲"}</span>}
 {mode==="tray"&&<span aria-hidden="true" className="sw-pot">🍽️</span>}
 {items.map((it,i)=><div key={i} className="sw-stage-item"><span aria-hidden="true">{it.icon||"✓"}</span><strong>{it.label}</strong></div>)}
 {!items.length&&<small>Chagua jibu ili kuanza.</small>}</div>}
 </div>;
}
function VisualMission({mission,day,uid}){
 const [initial]=useState(()=>readCheckpoint(uid,day,v=>validVisual(v,mission)));
 const [index,setIndex]=useState(initial?.index||0),[items,setItems]=useState(initial?.items||[]),[feedback,setFeedback]=useState(initial?.items.length>initial?.index?mission.steps[initial.index].result:""),[errors,setErrors]=useState(initial?.errors||0),[saveFailed,setSaveFailed]=useState(false);
 const accepted=useRef(initial?.items.length>initial?.index?initial.index:null);
 const [attempt,setAttempt]=useState(0);
 const errorCount=useRef(initial?.errors||0);
 useEffect(()=>{if(!writeCheckpoint(uid,day,{index,items,errors}))setSaveFailed(true);},[uid,day,index,items,errors]);
 const step=mission.steps[index],done=!step,correct=items.length>index;
 function choose(option){
  if(done||accepted.current===index)return;
  if(option.id!==step.expected){errorCount.current+=1;setErrors(errorCount.current);setFeedback("Jaribu tena. Soma au sikiliza maelekezo.");playAnswer(false);return;}
  accepted.current=index;
  setItems(old=>[...old,{...option,label:specialModes.includes(mission.mode)&&mission.mode!=="room"?step.result:option.label}]);setFeedback(step.result);playAnswer(true);
 }
 function advance(){
  if(!correct||done||accepted.current!==index)return;
  accepted.current=null;
  const last=index===mission.steps.length-1;
  if(last&&uid&&!saveGameStars("falowen:swahili-games:v1:"+uid,"A1:swahili:"+day,starsForErrors(errorCount.current)))setSaveFailed(true);
  playAdvance(last);setIndex(i=>i+1);setFeedback("");
 }
 function restart(){setAttempt(a=>a+1);accepted.current=null;errorCount.current=0;setIndex(0);setItems([]);setFeedback("");setErrors(0);setSaveFailed(false);}
 return <section className="world-mission sw-immersive" lang="sw" aria-label={mission.title}>
 <header><small>A1 · Somo la {day} · Mchezo</small><h2>{mission.title}</h2><p>{mission.intro}</p><GameProgress label="Hatua za mchezo" value={items.length} max={mission.steps.length}/></header>
 {specialModes.includes(mission.mode)&&<AdvancedGameScene kind={mission.scene} level="A1" language="sw" stationary step={index} total={mission.steps.length} phase={done?"done":correct?"selected":feedback?"retry":"ready"}/>}
 <div className="sw-immersive-layout">{mission.mode==="calendar"?<Calendar items={items} step={step} correct={correct} onChoose={choose}/>:mission.mode==="clock"?<Clock key={attempt} step={step} correct={correct} onChoose={choose}/>:mission.mode==="room"?<Room mission={mission} items={items} step={step} correct={correct} onChoose={choose}/>:mission.mode==="week"?<Week items={items} step={step} correct={correct} onChoose={choose}/>:mission.mode==="map"?<Town items={items} step={step} correct={correct} onChoose={choose}/>:<Stage mission={mission} items={items} step={step} index={index} correct={correct} onChoose={choose} feedback={feedback}/>}
 <div className="sw-immersive-task">{done?<div role="status"><h3>Hongera! Umemaliza mchezo.</h3><p aria-label={"Nyota "+starsForErrors(errors)}>{"★".repeat(starsForErrors(errors))+"☆".repeat(3-starsForErrors(errors))}</p><p>{mission.reflection}</p><button type="button" onClick={restart}>Cheza tena</button></div>:<>
 <small>Hatua {index+1} / {mission.steps.length}</small>{["dialogue","tray","journey"].includes(mission.mode)?<GameConversation language="sw" speaker={day===20?"Daktari":day===6?"Mteja":day===19?"Mhudumu":"Rafiki"} text={step.prompt} variant="customer" reaction={correct?"positive":feedback?"retry":"neutral"}/>:<><h3>{step.prompt}</h3><GameListen text={step.listen||step.prompt} language="sw"/></>}
 {!specialModes.includes(mission.mode)&&<div className="visual-mission-grid sw-immersive-options">{step.options.map(option=><button type="button" className="visual-mission-object" key={option.id} disabled={correct} aria-pressed={correct&&option.id===step.expected} draggable={dragModes.includes(mission.mode)&&!correct} onDragStart={event=>event.dataTransfer.setData(dragType,option.id)} onClick={()=>choose(option)}><span className="visual-object-symbol" aria-hidden="true">{option.icon||option.label}</span>{option.icon&&<strong>{option.label}</strong>}{!option.icon&&<span className="sw-visually-hidden">{option.label}</span>}</button>)}</div>}
 {feedback&&<p role="status" className="sw-immersive-feedback" data-correct={correct}>{feedback}</p>}
 <button type="button" disabled={!correct} onClick={advance}>{index===mission.steps.length-1?"Maliza":"Endelea"}</button></>}
 {saveFailed&&<small role="status">Maendeleo hayakuweza kuhifadhiwa kwenye kifaa hiki.</small>}</div></div>
 <small>Zoezi la hiari · Halina alama za kozi{uid?" · Maendeleo huhifadhiwa kwenye kifaa hiki.":""}</small></section>;
}
