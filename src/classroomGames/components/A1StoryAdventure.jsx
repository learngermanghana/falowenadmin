import React,{useEffect,useRef,useState} from "react";
import "./A1StoryAdventure.css";
import GameMovement from "./GameMovement.jsx";
import GameListen from "./GameListen.jsx";
import {getMuted,subscribeToMute,subscribeToGameReaction} from "./gameAudio.js";

// The existing game owns all challenges, feedback, movement and practice rewards.
export default function A1StoryAdventure({episode,characters,children}){
 const [stage,setStage]=useState("intro"),[english,setEnglish]=useState(false),[run,setRun]=useState(0),[muted,setMuted]=useState(getMuted);
 const [reaction,setReaction]=useState(null),[steps,setSteps]=useState(0);
 const [choice,setChoice]=useState(null);
 const scene=episode.scenes.find(s=>s.id==="story-decision");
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
 const begin=()=>{stop();setStage(scene?"decision":"mission");};
 const restart=()=>{stop();setRun(n=>n+1);setReaction(null);setSteps(0);setChoice(null);setStage("intro");};
 const speaker=characters[episode.dialogue.speaker]?.name;
 return <section className="a1-story-adventure" aria-label="Lukas lernt Deutsch" lang="de">
  <header className="story-header"><small className="story-kicker">Lukas lernt Deutsch · Folge {episode.day} / 22</small><h2>{episode.title}</h2><p className="story-location">{episode.location}</p>
   <div className="story-toolbar"><progress aria-label="Story progress" value={stage==="intro"?0:stage==="decision"?1:stage==="mission"?2:3} max={3}/><button type="button" className="story-secondary" aria-pressed={english} onClick={()=>setEnglish(v=>!v)}>{english?"Hide English":"English help"}</button></div>
  </header>
  <div className="story-mission"><p><strong>Mission:</strong> {episode.mission}</p>{english&&<p className="story-translation" lang="en">{episode.missionEn}</p>}</div>
  {stage==="intro"&&<div className="story-card"><p>{episode.intro}</p>{english&&<p className="story-translation" lang="en">{episode.introEn}</p>}<div className="story-dialogue"><p><strong>{speaker}:</strong> {episode.dialogue.text}</p>{english&&<p className="story-translation" lang="en">{episode.dialogue.textEn}</p>}</div>{!muted&&<div className="story-audio"><GameListen text={episode.intro+" "+episode.dialogue.text}/></div>}<div className="story-actions"><button type="button" className="story-primary" onClick={begin}>Geschichte starten</button><button type="button" className="story-secondary" onClick={begin}>Intro überspringen</button></div></div>}
  {stage==="decision"&&scene&&<section className="story-card" aria-label="Story decision">
    <p>{scene.location} · {characters[scene.dialogue.speaker]?.name}</p>
    <div className="story-dialogue"><p>{scene.dialogue.text}</p>{english&&<p className="story-translation" lang="en">{scene.dialogue.textEn}</p>}</div>{!muted&&<GameListen text={scene.dialogue.text}/>}
    <h3>{scene.prompt}</h3>{english&&<p className="story-translation" lang="en">{scene.promptEn}</p>}
    <GameMovement character="lukas" position={choice===scene.correct?80:20} action={choice===scene.correct?scene.action:choice===null?"idle":"retry"} item={choice===scene.correct?scene.item:""} expression={choice===scene.correct?"happy":choice===null?"neutral":"retry"} revision={choice??-1}/>
    <div className="story-options">{scene.options.map((option,i)=><button type="button" key={option} disabled={choice===scene.correct} onClick={()=>setChoice(i)}>{option}</button>)}</div>
    {choice!==null&&<p role="status">{choice===scene.correct?scene.outcome:episode.reactions.retry}</p>}
    {choice===scene.correct&&<button type="button" onClick={()=>{stop();setStage("mission");}}>Weiter zur Mission</button>}
  </section>}
  {stage==="mission"&&reaction&&<div className="city-dialogue" aria-live="polite"><strong>{speaker}:</strong> {episode.reactions[reaction]}<GameMovement character="lukas" position={reaction==="retry"?20:Math.min(85,25+steps*15)} action={reaction==="retry"?"retry":"walk"} expression={reaction==="retry"?"retry":"happy"} revision={steps}/></div>}
  {(stage==="mission"||stage==="closing")&&<div ref={gameRef} key={run} onClickCapture={capture} onKeyDownCapture={capture} onDropCapture={capture}>{children}</div>}
  {stage==="closing"&&<section className="city-receipt" role="status"><h3>{episode.day===22?"🎉 A1-Abenteuer abgeschlossen!":"Mission abgeschlossen!"}</h3><p>{episode.closing}</p><h4>Wichtige Wörter</h4><ul>{episode.vocabulary.map(word=><li key={word}>{word}</li>)}</ul><button type="button" onClick={restart}>Abenteuer erneut spielen</button><p>{episode.next?"Weiterlernen: Folge "+(episode.day+1):"Bis bald in A2!"}</p><small>Freiwillige Übung · keine Prüfungsbewertung</small></section>}
 </section>;
}
