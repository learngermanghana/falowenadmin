import React,{useEffect,useState} from "react";
import GameMovement from "./GameMovement.jsx";
import GameListen from "./GameListen.jsx";
import {getMuted,subscribeToMute,playGameSound} from "./gameAudio.js";
import {B1_STORY_TITLE,B1_STORIES} from "../data/b1StoryCatalog.js";
import "./A1StoryAdventure.css";
import "./B1StoryAdventure.css";

// Extra mission mechanics are deliberately ungraded and use fictional data.
const writingTasks={
 13:{title:"Filmkritik verfassen",prompt:"Schreibe 2–3 Sätze: Worum geht es im Film? Was hat dir gefallen oder nicht gefallen? Würdest du ihn empfehlen?"},
 17:{title:"Fiktives Formular",prompt:"Trage Lukas Webers Namen, eine erfundene Anschrift und ein Datum ein. Verwende keine eigenen persönlichen Daten."},
 19:{title:"Meine Stärken",prompt:"Formuliere zwei Sätze für das Vorstellungsgespräch und nenne ein konkretes Beispiel."},
 22:{title:"Nachricht an Anna",prompt:"Schreibe eine kurze Entschuldigung und einen Vorschlag für ein neues Treffen."},
 25:{title:"Reklamation verfassen",prompt:"Schreibe eine kurze Nachricht mit einer erfundenen Bestellnummer, dem Schaden und deinem Lösungsvorschlag."},
 28:{title:"Meine Abschlussrede",prompt:"Schreibe drei Sätze über das Projekt, die Zusammenarbeit und deine Ziele für die Zukunft."}
};
const shoppingTasks={
 4:{title:"Wohnbudget",limit:700,count:1,options:[["Kleine Wohnung",650],["WG-Zimmer",430],["Große Wohnung",850]]},
 7:{title:"Einkaufskorb",limit:20,count:2,options:[["Gemüse",4],["Reis und Gewürze",5],["Fertiggericht",12],["Obst",4],["Brot",3]]},
 24:{title:"Projektbudget",limit:50,count:2,options:[["Gebrauchter Tisch",20],["Leihwerkzeug",10],["Reparaturmaterial",15],["Neue Möbel",55]]}
};
const speakingTask={title:"Sprechprobe",prompt:"Plane einen Lerntag laut (Ort, Zeit, Materialien). Präsentiere danach das Thema gesunde Freizeit. Beantworte die Rückfrage: Warum sind regelmäßige Pausen wichtig?"};
function extraReady(day,state){
 const budget=shoppingTasks[day];
 if(budget)return state.basket.length>=budget.count&&state.basket.reduce((sum,i)=>sum+budget.options[i][1],0)<=budget.limit;
 if(writingTasks[day])return state.note.trim().length>=15;
 if(day===23)return state.spoken;
 return true;
}

const empty=()=>({stage:0,seen:[],choice:null,plan:[],note:"",basket:[],spoken:false});
function load(storage,key,episode){
 if(!storage||!key)return empty();
 try{const v=JSON.parse(storage.getItem(key));if(!v||!Number.isInteger(v.stage)||v.stage<0||v.stage>4||!Array.isArray(v.seen)||!Array.isArray(v.plan))return empty();
 const seen=[...new Set(v.seen.filter(n=>Number.isInteger(n)&&n>=0&&n<episode.objects.length))];
 const plan=[...new Set(v.plan.filter(n=>Number.isInteger(n)&&n>=0&&n<episode.plan.length))].slice(0,3);
 const choice=Number.isInteger(v.choice)&&episode.choices[v.choice]?v.choice:null;
 const budget=shoppingTasks[episode.day];const basket=budget&&Array.isArray(v.basket)?[...new Set(v.basket.filter(i=>Number.isInteger(i)&&budget.options[i]))]:[];
 const extra={note:typeof v.note==="string"?v.note.slice(0,1500):"",basket,spoken:v.spoken===true};
 const stage=Math.min(v.stage,seen.length<episode.objects.length?1:choice===null?2:plan.length<(episode.day===1?3:2)||!extraReady(episode.day,extra)?3:4);
 return {stage,seen,choice,plan,...extra};}catch{return empty();}
}
export default function B1StoryAdventure({episode,characters,storageKey,storage,completion}){
 const key=storageKey?storageKey+":b1-story:v1:"+episode.id:null;
 const [state,setState]=useState(()=>load(storage,key,episode));
 const [english,setEnglish]=useState(false),[muted,setMuted]=useState(getMuted);
 const [active,setActive]=useState(0),[revision,setRevision]=useState(0);
 const {stage,seen,choice,plan,note,basket,spoken}=state;
 const budget=shoppingTasks[episode.day],writing=writingTasks[episode.day];
 const total=budget?basket.reduce((sum,i)=>sum+budget.options[i][1],0):0;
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
    {budget&&<section className="b1-story-extra"><h4>{budget.title}</h4><p>Budget: {budget.limit} € · Ausgewählt: {total} €</p><div className="b1-story-plan">{budget.options.map(([name,price],i)=><button key={name} type="button" aria-pressed={basket.includes(i)} onClick={()=>setState(s=>({...s,basket:s.basket.includes(i)?s.basket.filter(n=>n!==i):budget.count===1?[i]:[...s.basket,i]}))}>{basket.includes(i)?"✓ ":""}{name} · {price} €</button>)}</div>{total>budget.limit&&<p role="status">Das überschreitet dein Budget. Passe deine Auswahl an.</p>}</section>}
    {writing&&<section className="b1-story-extra"><h4>{writing.title}</h4><label htmlFor={"b1-note-"+episode.day}>{writing.prompt}</label><textarea id={"b1-note-"+episode.day} value={note} maxLength={1500} rows={4} onChange={e=>setState(s=>({...s,note:e.target.value}))}/><small>Dein eigener Entwurf · keine automatische Bewertung.</small></section>}
    {episode.day===23&&<section className="b1-story-extra"><h4>{speakingTask.title}</h4><p>{speakingTask.prompt}</p><button type="button" aria-pressed={spoken} onClick={()=>setState(s=>({...s,spoken:!s.spoken}))}>{spoken?"✓ Laut geübt":"Ich habe laut geübt"}</button></section>}
    <div className="story-dialogue"><strong>Mein Tagebuch</strong><p>{plan.map(i=>episode.plan[i]).join(" · ")||"Noch keine Einträge"}</p></div><button type="button" className="story-primary" disabled={plan.length<(episode.day===1?3:2)||!extraReady(episode.day,state)} onClick={()=>advance(4)}>Mission abschließen</button></div>}
  {stage===4&&<div className="story-card"><h3>{next?"Mission abgeschlossen!":"B1-Abenteuer abgeschlossen!"}</h3><p>{episode.closing}</p><h4>Wichtige Wörter</h4><p>{episode.vocabulary.join(" · ")}</p><div className="story-dialogue"><strong>{episode.planTitle}</strong><p>{plan.map(i=>episode.plan[i]).join(" · ")}</p></div>{next&&<p>Fortsetzung folgt: Folge {next.day} – {next.title}</p>}{note&&<div className="story-dialogue"><strong>Mein Entwurf</strong><p>{note}</p></div>}<small>Freiwillige Übung · keine Prüfungsbewertung</small>{completion}<button type="button" onClick={restart}>Abenteuer erneut spielen</button></div>}
 </section>;
}
