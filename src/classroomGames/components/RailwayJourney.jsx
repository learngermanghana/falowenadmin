import { classroomStorage as localStorage } from "../classroomStorage.js";
import AdvancedGameScene from "./AdvancedGameScene";
import { playGameSound } from "./gameAudio.js";
import React,{useEffect,useState,useRef} from "react";
import "./CurriculumGames.css";
import "./A2MissionScene.css";
import A2Consequence from "./A2Consequence";
import GameProgress from "./GameProgress";
import GameListen from "./GameListen";
import {saveGameStars,starsForErrors} from "../data/gameRewards";

const journeys=[
 {destination:"Köln",via:"Frankfurt",deadline:"12:00",budget:3500,first:[["RE 21","Frankfurt","09:00","10:00",2,1800],["IC 40","Köln","09:15","11:00",4,4900],["RE 32","Frankfurt","10:00","11:00",1,1800]],second:[["RE 7","Köln","10:25","11:40",5,1400],["RE 8","Köln","09:50","11:05",3,1200],["RE 9","Bonn","10:30","11:45",2,1200]],firstId:"RE 21",secondId:"RE 7",changed:6},
 {destination:"Dresden",via:"Leipzig",deadline:"13:00",budget:4000,first:[["IC 50","Dresden","09:00","11:00",4,5500],["RE 15","Leipzig","10:00","11:00",3,2000],["RE 16","Leipzig","11:00","12:00",1,2000]],second:[["RE 52","Halle","11:20","12:30",2,1400],["RE 53","Dresden","10:50","12:00",4,1500],["RE 54","Dresden","11:25","12:40",5,1600]],firstId:"RE 15",secondId:"RE 54",changed:7}
];
const phases=["Fahrkarte","Abfahrt","Umsteigen","Gleiswechsel","Ankunft"];
const euro=n=>(n/100).toLocaleString("de-DE",{style:"currency",currency:"EUR"});
const key=k=>k+":A2:11:rail:v2";
export function readRailBest(k){if(!k)return false;try{return localStorage.getItem(key(k))==="true";}catch{return false;}}
export default function RailwayJourney({storageKey}){
 const [variant,setVariant]=useState(0),[step,setStep]=useState(0),[errors,setErrors]=useState(0),[notice,setNotice]=useState(""),[saveError,setSaveError]=useState(false);
 const accepted=useRef(null);
 const j=journeys[variant],first=j.first.find(r=>r[0]===j.firstId),second=j.second.find(r=>r[0]===j.secondId),done=step===4;
 useEffect(()=>{if(done&&storageKey)saveGameStars(storageKey,"A2:11",starsForErrors(errors,3));},[done,storageKey,errors]);
 useEffect(()=>{if(done&&storageKey)try{localStorage.setItem(key(storageKey),"true");}catch{setSaveError(true);}},[done,storageKey]);
 function choose(ok,good,bad){if(done||accepted.current===step)return;if(ok)accepted.current=step;playGameSound(ok ? (step===3?"complete":"success") : "retry");if(ok){setStep(n=>n+1);setNotice(good);}else{setErrors(n=>n+1);setNotice(bad);}}
 function restart(){accepted.current=null;setSaveError(false);setVariant(v=>(v+1)%journeys.length);setStep(0);setErrors(0);setNotice("");}
 const board=step===0?j.first:j.second;
 const prompt=step===0?"Wähle eine Fahrkarte nach "+j.via+". Achte auf dein Budget und die Ankunftszeit.":step===1?"Dein Zug "+first[0]+" fährt ab. Gehe zum richtigen Gleis.":step===2?"Du bist um "+first[3]+" Uhr in "+j.via+". Wähle den Anschluss nach "+j.destination+".":"Achtung! "+second[0]+" fährt heute nicht von Gleis "+second[4]+", sondern von Gleis "+j.changed+".";
 return <section className="world-mission rail-journey" lang="de" aria-label="Bahnreise">
 <header><small>A2 · Tag 11 · Verkehr</small><h2>Bahnreise</h2><p>Fahre über {j.via} nach {j.destination}. Ankunft vor {j.deadline} Uhr. Budget: {euro(j.budget)}.</p><GameProgress label="Reisefortschritt" value={step} max={4}/></header>
 <div className="rail-track">{phases.map((p,i)=><span key={p} className={i===step?"active":i<step?"done":""}>{i<step?"✓ ":""}{p}</span>)}</div>
 <AdvancedGameScene kind="rail" step={step} total={4} phase={done?"done":"ready"} item={step>0&&!done?"🎫":""} location={phases[step]}><div className="a2-rail-journey-scene" data-step={step}><svg key={variant+":"+step} className="rail-scene" viewBox="0 0 360 120" role="img" aria-label={done?"Am Ziel angekommen":"Zug am Bahnsteig"}><rect width="360" height="120" rx="12" fill="#dbe9f4"/><path d="M0 95H360M0 108H360" stroke="#59697a" strokeWidth="5"/><rect x="10" y="12" width="340" height="18" rx="4" fill="#334b69"/><g className={done?"rail-train rail-arrived":"rail-train"}><rect x="25" y="40" width="305" height="48" rx="18" fill="#edf3f9" stroke="#51647c"/><path d="M30 75H325" stroke="#b64545" strokeWidth="7"/>{[55,100,145,190,235,280].map(x=><rect key={x} x={x} y="49" width="30" height="17" rx="3" fill="#668aa4"/>)}<circle cx="70" cy="90" r="7" fill="#344256"/><circle cx="290" cy="90" r="7" fill="#344256"/></g></svg></div></AdvancedGameScene>
 <A2Consequence kind="rail" title={done?"Ankunft":step>=2?"Umstieg":"Abfahrt"} items={[...(step>=1?[{id:"first",label:first[0]+" · "+j.via,icon:"🎫"}]:[]),...(step>=2?[{id:"transfer",label:j.via,icon:"🚉"}]:[]),...(step>=3?[{id:"second",label:second[0]+" · "+j.destination,icon:"🎫"}]:[]),...(done?[{id:"arrival",label:j.destination+" · "+second[3],icon:"🏁"}]:[])]}/>
 {done?<div className="interview-result a2-finale" role="status"><span className="a2-finale-icon" aria-hidden="true">🚆</span><h3>Gute Reise! Du bist angekommen.</h3><p>{j.destination} · {second[3]} Uhr · Ausgaben: {euro(first[5]+second[5])} · Rest: {euro(j.budget-first[5]-second[5])}</p><p>{errors===0?"★★★":errors<3?"★★☆":"★☆☆"} · Fehlversuche: {errors}</p><button type="button" onClick={restart}>Neue Reise</button></div>:<>
 <div key={step} className="interview-dialogue game-step-enter"><strong>{step===0?"Fahrkartenautomat":step===1?"Abfahrt":step===2?"Anschlusszug":"Durchsage"}</strong><p>{prompt}</p><GameListen text={prompt}/></div>
 {(step===0||step===2)?<div className="rail-board" aria-label="Fahrplan">{board.map(r=><button type="button" key={r[0]} aria-label={"Zug "+r[0]} onClick={()=>choose(r[0]===(step===0?j.firstId:j.secondId),step===0?"Fahrkarte gekauft.":"Anschlussfahrt gewählt.","Prüfe Ziel, Abfahrt, Ankunft und Budget.")}><strong>{r[0]} · {r[1]}</strong><span>{r[2]} → {r[3]} Uhr</span><span>Gleis {r[4]} · {euro(r[5])}</span></button>)}</div>:<div className="rail-platforms">{[1,2,3,4,5,6,7].map(n=><button type="button" key={n} onClick={()=>choose(n===(step===1?first[4]:j.changed),step===1?"Du bist eingestiegen.":"Du hast den Anschluss erreicht.","Lies die Gleisangabe noch einmal.")}>Gleis {n}</button>)}</div>}
 {step===1&&<p>Fahrkarte: {first[0]} · {first[2]} Uhr · Gleis {first[4]} · {euro(first[5])}</p>}
 {step===2&&<p>Restbudget: {euro(j.budget-first[5])}</p>}
 {notice&&<p role="status">{notice}</p>}</>}
 {saveError&&<p role="status">Der Spielstand konnte nicht gespeichert werden.</p>}
 <small>Fiktiver Fahrplan und Preise · freiwillig · keine Bewertung · keine echte Buchung</small></section>;
}
