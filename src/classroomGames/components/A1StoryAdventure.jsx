import React,{useEffect,useRef,useState} from "react";
import GameMovement from "./GameMovement.jsx";
import GameListen from "./GameListen.jsx";
import {getMuted,subscribeToMute,subscribeToGameReaction} from "./gameAudio.js";

// The existing game owns all challenges, feedback, movement and practice rewards.
export default function A1StoryAdventure({episode,characters,children}){
 const [stage,setStage]=useState("intro"),[english,setEnglish]=useState(false),[run,setRun]=useState(0),[muted,setMuted]=useState(getMuted);
 const [reaction,setReaction]=useState(null),[steps,setSteps]=useState(0);
 const gameRef=useRef(null),interacting=useRef(false);
 const capture=()=>{interacting.current=true;queueMicrotask(()=>{interacting.current=false;});};
 useEffect(()=>subscribeToMute(()=>setMuted(getMuted())),[]);
 useEffect(()=>{if(muted)try{window.speechSynthesis?.cancel();}catch{}},[muted]);
 useEffect(()=>subscribeToGameReaction(kind=>{
   if(!(interacting.current||gameRef.current?.contains(document.activeElement)))return;
   if(kind==="success"||kind==="retry"){setReaction(kind);if(kind==="success")setSteps(n=>n+1);}
   if(kind==="complete"){setReaction("success");setStage("closing");}
 }),[]);
 const stop=()=>{try{window.speechSynthesis?.cancel();}catch{}};
 const begin=()=>{stop();setStage("mission");};
 const restart=()=>{stop();setRun(n=>n+1);setReaction(null);setSteps(0);setStage("intro");};
 const speaker=characters[episode.dialogue.speaker]?.name;
 return <section className="a1-story-adventure" aria-label="Lukas lernt Deutsch" lang="de">
  <header><small>Lukas lernt Deutsch · Folge {episode.day} / 22</small><h2>{episode.title}</h2><p>{episode.location} · {episode.characters.map(id=>characters[id]?.name).join(" · ")}</p>
   <progress aria-label="Story progress" value={stage==="intro"?0:stage==="mission"?1:2} max={2}/>
   <button type="button" aria-pressed={english} onClick={()=>setEnglish(v=>!v)}>English help</button>
  </header>
  {stage==="intro"&&<div className="city-dialogue"><p>{episode.intro}</p><p><strong>{speaker}:</strong> {episode.dialogue.text}</p>{!muted&&<GameListen text={episode.intro+" "+episode.dialogue.text}/>}<button type="button" onClick={stop}>Audio stoppen</button><button type="button" onClick={begin}>Geschichte starten</button><button type="button" onClick={begin}>Intro überspringen</button></div>}
  <p><strong>Mission:</strong> {episode.mission}</p>{english&&<p lang="en">{episode.missionEn}</p>}
  {stage==="mission"&&reaction&&<div className="city-dialogue" aria-live="polite"><strong>{speaker}:</strong> {episode.reactions[reaction]}<GameMovement character="lukas" position={reaction==="retry"?20:Math.min(85,25+steps*15)} action={reaction==="retry"?"retry":"walk"} expression={reaction==="retry"?"retry":"happy"} revision={steps}/></div>}
  {stage!=="intro"&&<div ref={gameRef} key={run} onClickCapture={capture} onKeyDownCapture={capture} onDropCapture={capture}>{children}</div>}
  {stage==="closing"&&<section className="city-receipt" role="status"><h3>{episode.day===22?"🎉 A1-Abenteuer abgeschlossen!":"Mission abgeschlossen!"}</h3><p>{episode.closing}</p><h4>Wichtige Wörter</h4><ul>{episode.vocabulary.map(word=><li key={word}>{word}</li>)}</ul><button type="button" onClick={restart}>Abenteuer erneut spielen</button><p>{episode.next?"Weiterlernen: Folge "+(episode.day+1):"Bis bald in A2!"}</p><small>Freiwillige Übung · keine Prüfungsbewertung</small></section>}
 </section>;
}
