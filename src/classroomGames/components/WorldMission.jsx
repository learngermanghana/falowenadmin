import { classroomStorage as localStorage } from "../classroomStorage.js";
import { playAnswer, playAdvance } from "./gameAudio.js";
import React,{useState,useEffect,useRef} from "react";
import "./CurriculumGames.css";
import GameProgress from "./GameProgress";
import GameConversation from "./GameConversation";
import {sceneKind} from "./GameScene";
import AdvancedGameScene from "./AdvancedGameScene";
import {saveGameStars,starsForErrors} from "../data/gameRewards";

import {WORLDS} from "../data/curriculumGameMetadata";
export {WORLDS,readWorldBest} from "../data/curriculumGameMetadata";
export default function WorldMission({id,storageKey}){
 const world=WORLDS[id];
 const [step,setStep]=useState(0),[choice,setChoice]=useState(null),[mistakes,setMistakes]=useState(0),[hint,setHint]=useState(false),[saveError,setSaveError]=useState(false);
 const advanced=useRef(null);
 const done=step===world.rounds.length,r=world.rounds[step],correct=choice!==null&&choice===r?.answer;
 useEffect(()=>{if(done&&storageKey)saveGameStars(storageKey,id,starsForErrors(mistakes,3));},[done,storageKey,mistakes,id]);
 useEffect(()=>{if(done&&storageKey)try{localStorage.setItem(storageKey+":world:"+id+":best","true");}catch{setSaveError(true);}},[done,storageKey,id]);
 return <section className="world-mission" aria-label={world.title}>
 <header><small>A2 · {world.setting}</small><h2>{world.title}</h2><GameProgress label="Mission progress" value={step} max={world.rounds.length}/></header>
 <AdvancedGameScene kind={sceneKind(id)} step={step} total={world.rounds.length} phase={done?"done":correct?"selected":choice!==null?"retry":"ready"} location={world.setting}/>
 {done?<div role="status"><h3>Mission geschafft!</h3><p>{mistakes===0?"★★★":mistakes<3?"★★☆":"★☆☆"} · 100 XP (best completion)</p><button onClick={()=>{advanced.current=null;setSaveError(false);setStep(0);setChoice(null);setMistakes(0);setHint(false);}}>Erneut spielen</button></div>:<>
 <div key={step} className="interview-dialogue game-step-enter"><GameConversation speaker={world.setting} text={r.ask} reaction={correct?"positive":choice!==null?"retry":"neutral"}/></div>
 <div className="world-options">{r.items.map((item,i)=><button type="button" key={item} aria-pressed={choice===i} disabled={correct} onClick={()=>{playAnswer(i===r.answer);setChoice(i);if(i!==r.answer)setMistakes(n=>n+1);}}>{item}</button>)}</div>
 {choice!==null&&<p role="status">{correct?r.feedback:"Versuch es noch einmal."}</p>}
 {!correct&&<button type="button" onClick={()=>setHint(v=>!v)}>{hint?"Hinweis ausblenden":"Hinweis"}</button>}
 {hint&&!correct&&<p>Suche: {r.items[r.answer]}</p>}
 {correct&&<button type="button" onClick={()=>{if(advanced.current===step)return;advanced.current=step;playAdvance(step===world.rounds.length-1);setStep(n=>n+1);setChoice(null);setHint(false);}}>Weiter</button>}</>}
 {saveError&&<p role="status">Progress could not be saved on this device.</p>}
 <small>Fiktive Übung · freiwillig · keine Bewertung</small></section>;
}
