import React,{useEffect,useState} from "react";
import GameMovement from "./GameMovement.jsx";
import GameListen from "./GameListen.jsx";
import {getMuted,subscribeToMute,playGameSound} from "./gameAudio.js";
import {B1_STORY_TITLE,B1_STORIES} from "../data/b1StoryCatalog.js";
import "./A1StoryAdventure.css";
import "./B1StoryAdventure.css";

const empty=()=>({stage:0,seen:[],choice:null,plan:[]});
function load(storage,key,episode){
 if(!storage||!key)return empty();
 try{const v=JSON.parse(storage.getItem(key));if(!v||!Number.isInteger(v.stage)||v.stage<0||v.stage>4||!Array.isArray(v.seen)||!Array.isArray(v.plan))return empty();
 const seen=[...new Set(v.seen.filter(n=>Number.isInteger(n)&&n>=0&&n<episode.objects.length))];
 const plan=[...new Set(v.plan.filter(n=>Number.isInteger(n)&&n>=0&&n<episode.plan.length))].slice(0,3);
 const choice=Number.isInteger(v.choice)&&episode.choices[v.choice]?v.choice:null;
 const stage=Math.min(v.stage,seen.length<episode.objects.length?1:choice===null?2:plan.length<2?3:4);
 return {stage,seen,choice,plan};}catch{return empty();}
}
export default function B1StoryAdventure({episode,characters,storageKey,storage,completion}){
 const key=storageKey?storageKey+":b1-story:v1:"+episode.id:null;
 const [state,setState]=useState(()=>load(storage,key,episode));
 const [english,setEnglish]=useState(false),[muted,setMuted]=useState(getMuted);
 const [active,setActive]=useState(0),[revision,setRevision]=useState(0);
 const {stage,seen,choice,plan}=state;
 useEffect(()=>subscribeToMute(()=>setMuted(getMuted())),[]);
 useEffect(()=>{if(muted)try{window.speechSynthesis?.cancel();}catch{}},[muted]);
 useEffect(()=>{if(key&&storage)try{storage.setItem(key,JSON.stringify(state));}catch{}},[key,storage,state]);
 const move=(i)=>{setActive(i);setRevision(v=>v+1);};
 const inspect=()=>{setState(s=>({...s,seen:s.seen.includes(active)?s.seen:[...s.seen,active]}));playGameSound("next");};
 const advance=(n)=>{setState(s=>({...s,stage:n}));playGameSound(n===4?"complete":"next");};
 const togglePlan=i=>setState(s=>({...s,plan:s.plan.includes(i)?s.plan.filter(n=>n!==i):s.plan.length<3?[...s.plan,i]:s.plan}));
 const restart=()=>{setState(empty());setActive(0);setRevision(v=>v+1);};
 let dreams=[];
 if(episode.day>1&&storage&&storageKey){const first=load(storage,storageKey+":b1-story:v1:B1:1",B1_STORIES[0]);dreams=first.plan.map(i=>B1_STORIES[0].plan[i]);}
 const speaker=characters[episode.speaker]?.name||episode.speaker;
 const next=episode.next&&B1_STORIES[episode.day];
 return <section className="a1-story-adventure b1-story-adventure" lang="de" aria-label={B1_STORY_TITLE}>
  <header className="story-header"><small className="story-kicker">{B1_STORY_TITLE} · Folge {episode.day} / 28</small><h2>{episode.title}</h2><p className="story-location">{episode.location}</p>
   <div className="story-toolbar"><progress aria-label="Abenteuerfortschritt" value={stage} max={4}/><button type="button" className="story-secondary" aria-pressed={english} onClick={()=>setEnglish(v=>!v)}>{english?"Hide English":"English help"}</button></div></header>
  <div className="story-mission"><p><strong>Mission:</strong> {episode.mission}</p>{english&&<p className="story-translation" lang="en">{episode.help}</p>}</div>
  {stage===0&&<div className="story-card"><p>{episode.intro}</p>{dreams.length>0&&[18,28].includes(episode.day)&&<p><strong>Meine Ziele vom ersten Tag:</strong> {dreams.join(" · ")}</p>}{!muted&&<GameListen text={episode.intro}/>}<div className="story-actions"><button type="button" className="story-primary" onClick={()=>advance(1)}>Abenteuer starten</button></div></div>}
  {stage===1&&<div className="story-card"><h3>{episode.location} entdecken</h3><p>Bewege Lukas zu den Gegenständen und untersuche sie.</p>
    <div className="b1-story-world"><div className="b1-story-hotspots">{episode.objects.map((o,i)=><button key={o.label} type="button" aria-pressed={active===i} onClick={()=>move(i)}><span aria-hidden="true">{o.icon}</span>{o.label}{seen.includes(i)?" ✓":""}</button>)}</div><GameMovement character="lukas" scene position={20+60*active/Math.max(1,episode.objects.length-1)} action="walk" revision={revision} item={seen.includes(active)?episode.objects[active].icon:""}/></div>
    <div className="story-actions b1-story-controls"><button type="button" aria-label="Nach links" disabled={active===0} onClick={()=>move(active-1)}>←</button><button type="button" aria-label="Nach rechts" disabled={active===episode.objects.length-1} onClick={()=>move(active+1)}>→</button><button type="button" className="story-primary" onClick={inspect}>Untersuchen: {episode.objects[active].label}</button></div>
    {seen.includes(active)&&<p className="story-dialogue" role="status">{episode.objects[active].detail}</p>}
    <p>{seen.length} / {episode.objects.length} entdeckt</p><button type="button" disabled={seen.length!==episode.objects.length} onClick={()=>advance(2)}>Zum Gespräch</button></div>}
  {stage===2&&<div className="story-card"><h3>Gespräch mit {speaker}</h3><div className="story-dialogue"><strong>{speaker}:</strong><p>{episode.dialogue}</p></div>{!muted&&<GameListen text={episode.dialogue}/>}
    <p>Wie möchtest du reagieren? Mehrere Wege sind möglich.</p><div className="story-options">{episode.choices.map((o,i)=><button type="button" key={o.text} aria-pressed={choice===i} disabled={choice!==null} onClick={()=>{setState(s=>({...s,choice:i}));playGameSound("next");}}>{o.text}</button>)}</div>
    {choice!==null&&<><GameMovement character="lukas" position={75} action="talk" revision={choice} expression="happy"/><div role="status" className="story-dialogue"><strong>{speaker}:</strong><p>{episode.choices[choice].outcome}</p></div>{!muted&&<GameListen text={episode.choices[choice].outcome}/>}<button type="button" onClick={()=>advance(3)}>Weiter zur Mission</button></>}</div>}
  {stage===3&&<div className="story-card"><h3>{episode.planTitle}</h3><p>{episode.day===1?"Wähle drei Ziele für dein Tagebuch.":"Wähle zwei oder drei Punkte für deinen persönlichen Plan."}</p><div className="b1-story-plan">{episode.plan.map((p,i)=><button type="button" key={p} aria-pressed={plan.includes(i)} disabled={!plan.includes(i)&&plan.length===3} onClick={()=>togglePlan(i)}>{plan.includes(i)?"✓ ":""}{p}</button>)}</div>
    <div className="story-dialogue"><strong>Mein Tagebuch</strong><p>{plan.map(i=>episode.plan[i]).join(" · ")||"Noch keine Einträge"}</p></div><button type="button" className="story-primary" disabled={plan.length<(episode.day===1?3:2)} onClick={()=>advance(4)}>Mission abschließen</button></div>}
  {stage===4&&<div className="story-card"><h3>{next?"Mission abgeschlossen!":"B1-Abenteuer abgeschlossen!"}</h3><p>{episode.closing}</p><h4>Wichtige Wörter</h4><p>{episode.vocabulary.join(" · ")}</p><div className="story-dialogue"><strong>{episode.planTitle}</strong><p>{plan.map(i=>episode.plan[i]).join(" · ")}</p></div>{next&&<p>Fortsetzung folgt: Folge {next.day} – {next.title}</p>}<small>Freiwillige Übung · keine Prüfungsbewertung</small>{completion}<button type="button" onClick={restart}>Abenteuer erneut spielen</button></div>}
 </section>;
}
