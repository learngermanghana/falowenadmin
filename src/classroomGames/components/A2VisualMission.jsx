import GameEnglishHelp from "./GameEnglishHelp.jsx";
import { playAnswer, playAdvance } from "./gameAudio.js";
import React,{useState,useEffect,useRef} from "react";
import {A2_VISUAL} from "../data/a2VisualMissions";
import {saveGameStars,starsForErrors} from "../data/gameRewards";
import A2MissionScene from "./A2MissionScene";
import AdvancedGameScene from "./AdvancedGameScene";
import GameProgress from "./GameProgress";
import GameConversation from "./GameConversation";
import "./CurriculumGames.css";
import "./A2MissionScene.css";

const colors=["#658d78","#507ca9","#bb8650"];
function Bag({index}){return <svg viewBox="0 0 100 100" aria-hidden="true"><path d="M39 23V13Q50 4 61 13V23" stroke="#31445b" strokeWidth="5" fill="none"/><path d="M28 27Q10 30 17 81M72 27Q90 30 83 81" stroke="#536377" strokeWidth="6" fill="none"/><rect x="21" y="20" width="58" height="73" rx="18" fill={colors[index]}/><path d="M22 40Q50 27 78 40" stroke="#fff" opacity=".6" fill="none"/><rect x="30" y="60" width="40" height="25" rx="7" fill="#000" opacity=".18"/><path d="M36 67H64" stroke="#fff" strokeWidth="2"/></svg>;}
function Person({index,label}){const curly=label==="Nora",glasses=curly,beard=label==="Tom"||label==="Ali",blue=label==="Ali"||label==="Ben";return <svg viewBox="0 0 100 100" aria-hidden="true"><rect x="23" y="57" width="54" height="42" rx="16" fill={blue?"#507ca9":colors[index]}/><circle cx="50" cy="38" r="23" fill={index===0?"#b87951":"#d7a37d"}/>{curly?[26,36,46,56,66,74].map(x=><circle key={x} cx={x} cy="20" r="9" fill="#49362b"/>):<path d="M27 38Q22 5 50 10Q79 10 73 36L58 23Z" fill="#49362b"/>}{label==="Mia"&&<path d="M17 23H83L69 9H35Z" fill="#d69a46"/>}<circle cx="42" cy="36" r="2" fill="#263849"/><circle cx="59" cy="36" r="2" fill="#263849"/>{glasses&&<g stroke="#23354a" fill="none" strokeWidth="2"><rect x="34" y="29" width="15" height="13" rx="3"/><rect x="51" y="29" width="15" height="13" rx="3"/><path d="M49 35H51"/></g>}{beard&&<path d="M31 47Q50 71 69 47Q50 57 31 47Z" fill="#49362b"/>}</svg>;}
function Room({round,chosen}){return <svg className="visual-room" viewBox="0 0 320 130" role="img" aria-label={round===0?"Zimmer mit Fenster, Sofa und Tür":"Zimmer mit Stuhl, Tür und Tisch"}><rect width="320" height="130" rx="10" fill="#dceaf2"/><path d="M0 88H320V130H0Z" fill="#d5bda0"/><rect x="16" y="12" width="64" height="48" fill="#90bfd6" stroke="white" strokeWidth="4"/><rect x="112" y="56" width="85" height="44" rx="10" fill="#638a76"/><rect x="105" y="74" width="100" height="27" rx="6" fill="#7fa48c"/><rect x="265" y="15" width="43" height="90" fill="#8f7257"/><rect x="210" y="81" width="45" height="9" fill="#a37b52"/><path d="M215 90V112M250 90V112" stroke="#79563b" strokeWidth="5"/>{chosen&& (round===0?<g><rect x="83" y="37" width="25" height="64" fill="#9b6e45"/><path d="M87 54H104M87 74H104" stroke="#fff" strokeWidth="3"/></g>:<g><path d="M232 78V60" stroke="#43536b" strokeWidth="3"/><path d="M218 60L225 43H239L246 60Z" fill="#e2b65c"/></g>)}</svg>;}
export default function A2VisualMission({id,storageKey}){
 const mission=A2_VISUAL[id];
 const [round,setRound]=useState(0),[replay,setReplay]=useState(0),[selected,setSelected]=useState(null),[errors,setErrors]=useState(0);
 const advanced=useRef(null);
 const done=round===mission.rounds.length;
 const current=mission.rounds[round],correct=selected===current?.[2];
 useEffect(()=>{if(done&&storageKey)saveGameStars(storageKey,id,starsForErrors(errors));},[done,storageKey,id,errors]);
 function choose(i){playAnswer(i===current[2]);setSelected(i);if(i!==current[2])setErrors(n=>n+1);}
 function restart(){advanced.current=null;setRound(0);setSelected(null);setErrors(0);setReplay(n=>n+1);}
 return <section className="world-mission a2-visual-mission" lang="de" aria-label={mission.title}>
 <header><small>A2 · Tag {id.split(":")[1]} · Interaktive Mission</small><h2>{mission.title}</h2><GameProgress label="Missionsfortschritt" value={round} max={mission.rounds.length}/></header>
 {mission.kind!=="room"&&<A2MissionScene id={id} kind={({people:"friends",bags:"shop",calendar:"general",housing:"housing"})[mission.kind]} title={mission.title} items={correct&&current?[[current[1][selected][0],current[1][selected][2]]]:[]} complete={done||correct} step={round} total={mission.rounds.length} phase={done?"done":correct?"selected":selected!==null?"retry":"ready"}/>}
 {mission.kind==="room"&&<AdvancedGameScene kind="housing" step={round} total={mission.rounds.length} phase={done?"done":correct?"selected":selected!==null?"retry":"ready"}><Room round={Math.min(round,mission.rounds.length-1)} chosen={correct||done}/></AdvancedGameScene>}
 {done?<div className="interview-result a2-finale" role="status"><span className="a2-finale-icon" aria-hidden="true">✓</span><h3>Mission geschafft!</h3><p>{"★".repeat(starsForErrors(errors))+"☆".repeat(3-starsForErrors(errors))} · Freiwillige Übung</p><button type="button" onClick={restart}>Erneut spielen</button></div>:<>
 <div key={round} className="interview-dialogue game-step-enter"><GameConversation speaker="Dein Auftrag" text={current[0]} reaction={correct?"positive":selected!==null?"retry":"neutral"}/><GameEnglishHelp key={round} id={id} index={round}/></div>
 <div className="visual-mission-grid">{current[1].map((_,i)=>(i+replay)%current[1].length).map(i=>{const item=current[1][i];return <button key={i} type="button" className="visual-mission-object a2-mission-choice" data-result={selected===i?(correct?"correct":"retry"):undefined} aria-pressed={selected===i} disabled={correct} onClick={()=>choose(i)}>{mission.kind==="bags"?<Bag index={i}/>:mission.kind==="people"&&(round===0||id==="A2:2")?<Person index={i} label={item[0]}/>:<span className="visual-object-symbol" aria-hidden="true">{item[2]}</span>}<strong>{item[0]}</strong><small>{item[1]}</small></button>;})}</div>
 {selected!==null&&<div role="status" className="interview-result"><strong>{correct?"Auftrag erfüllt!":"Noch nicht ganz."}</strong><p>{correct?current[3]:"Vergleiche die sichtbaren Merkmale mit deinem Auftrag."}</p>{correct&&<button type="button" onClick={()=>{if(advanced.current===round)return;advanced.current=round;playAdvance(round===mission.rounds.length-1);setSelected(null);setRound(n=>n+1);}}>{round===mission.rounds.length-1?"Mission beenden":"Weiter"}</button>}</div>}</>}
 <small>Fiktive Mission · freiwillig · ohne Bewertung</small></section>;
}
