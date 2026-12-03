import { classroomStorage as localStorage } from "../classroomStorage.js";
import { playAnswer, playAdvance } from "./gameAudio.js";
import React,{useEffect,useState} from "react";
import "./A1AdventurePolish.css";
import CityAvatar from "./CityAvatar";
import {euros,getCharacter} from "../data/falowenSupermarket";
import {MENU,TRAINS,RESTAURANT_BUDGET,TRAIN_BUDGET,restaurantTotal,newAdventure,restoreAdventure,selectAdventure,confirmAdventure,dialogueFor,answerAdventure} from "../data/falowenCityAdventures";

export default function CityLocationAdventure({kind,storageKey,character,onBack,onBest}){
 const restaurant=kind==="restaurant";
 const [state,setState]=useState(()=>{try{return restoreAdventure(kind,localStorage.getItem(storageKey));}catch{return newAdventure(kind);}});
 const [choice,setChoice]=useState(null),[error,setError]=useState(""),[storageFailed,setStorageFailed]=useState(false);
 const task=dialogueFor(kind,state),correct=task&&choice===task.correct;
 const train=restaurant?null:TRAINS.find(t=>t.id===state.selection);
 const total=restaurant?restaurantTotal(state.selection):train?.price||0;
 const budget=restaurant?RESTAURANT_BUDGET:TRAIN_BUDGET;
 useEffect(()=>{try{localStorage.setItem(storageKey,JSON.stringify(state));}catch{setStorageFailed(true);}},[state,storageKey]);
 useEffect(()=>{if(state.best)onBest(kind);},[state.best,kind,onBest]);
 function choose(id){setState(s=>selectAdventure(kind,s,id));setError("");}
 function confirm(){const next=confirmAdventure(kind,state);if(next===state){playAnswer(false);setError(restaurant?"Bestelle ein Hauptgericht und ein Getränk für maximal 15 Euro.":"Wähle einen Zug nach Berlin: ab 10 Uhr, Ankunft bis 14 Uhr, maximal 35 Euro.");return;}playAnswer(true);setState(next);setError("");}
 function advance(){const next=answerAdventure(kind,state,choice);playAdvance(next.stage==="done");setState(next);setChoice(null);setError("");}
 function replay(){if(state.stage!=="done"&&!window.confirm("Restart this mission?"))return;setState(newAdventure(kind,state.best));setChoice(null);setError("");}
 return <section className="city-shop" aria-label={restaurant?"Restaurant mission":"Train station mission"}>
  <header className="city-shop-header"><div><span className="city-eyebrow">A1–A2 · {restaurant?"IM RESTAURANT":"AM BAHNHOF"}</span><h2>{restaurant?"Restaurant-Abenteuer":"Bahnhof-Abenteuer"}</h2><p>Help {getCharacter(character).name} {restaurant?"order a meal and ask for the bill.":"choose a train, buy a ticket and find the right platform."}</p></div><CityAvatar character={character} size={68}/></header>
  <div className="city-shop-summary"><div><small>Budget</small><strong>{euros(budget)}</strong></div><div><small>Gesamt</small><strong>{euros(total)}</strong></div><div><small>Restbudget</small><strong>{euros(budget-total)}</strong></div></div>
  {!restaurant&&<div className="a1-station-scene" data-departed={state.stage==="done"} aria-hidden="true"><svg viewBox="0 0 500 150"><rect width="500" height="150" fill="#dceaf0"/><path d="M0 48H500L465 19H35Z" fill="#456575"/><path d="M30 48V115M470 48V115" stroke="#76919a" strokeWidth="9"/><rect y="116" width="500" height="34" fill="#a1abb1"/><path d="M0 130H500M0 144H500" stroke="#53616b" strokeWidth="4"/><g className="a1-station-train"><rect x="24" y="57" width="410" height="63" rx="17" fill="#fcfaf2" stroke="#68818d" strokeWidth="2"/><path d="M27 103H431" stroke="#b84b47" strokeWidth="8"/>{[50,111,172,233,294,355].map(x=><rect key={x} x={x} y="67" width="46" height="24" rx="4" fill="#779fb3"/>)}<circle cx="85" cy="122" r="9" fill="#36444f"/><circle cx="385" cy="122" r="9" fill="#36444f"/></g></svg><span>{train?`Gleis ${train.platform} · ${train.destination}`:"BAHNHOF"}</span></div>}
  {task&&<div className="city-dialogue"><div className="city-npc"><span aria-hidden="true">{restaurant?"👨‍🍳":"🚉"}</span><div><strong>{task.speaker}</strong><p lang="de">{task.line}</p></div></div><h3 lang="de">{task.prompt}</h3>
  {task.choices.map((option,i)=><button type="button" key={i} className={"city-option "+(choice===i?(correct?"correct":"incorrect"):"")} disabled={!!correct} onClick={()=>{playAnswer(i===task.correct);setChoice(i);}}>{option}</button>)}
  {choice!==null&&<p role="status">{correct?"Richtig! "+task.feedback:"Nicht ganz richtig. Versuch es noch einmal!"}</p>}
  {correct&&<button type="button" onClick={advance}>{state.stage==="greeting"?(restaurant?"Speisekarte öffnen":"Fahrplan öffnen"):state.stage==="order"?"Weiter zur Rechnung":state.stage==="ticket"?"Zum Gleis":"Finish mission"}</button>}</div>}
  {state.stage==="selection"&&<>
   <div className="city-list"><strong>{restaurant?"Deine Bestellung":"Deine Reise"}</strong><p lang="de">{restaurant?"Bestelle ein Hauptgericht und ein Getränk. Du hast 15 Euro.":"Fahre nach Berlin. Du möchtest ab 10 Uhr fahren und bis 14 Uhr ankommen. Du hast 35 Euro für eine einfache Fahrt."}</p></div>
   {restaurant?<div className="city-shelves city-menu" aria-label="Speisekarte">{MENU.map(m=><button type="button" key={m.id} className="city-product city-secondary" aria-pressed={state.selection.includes(m.id)} onClick={()=>choose(m.id)}><span aria-hidden="true" className="city-product-icon">{m.icon}</span><strong>{m.name}</strong><small>{m.kind==="food"?"Hauptgericht":"Getränk"} · {euros(m.price)}</small></button>)}</div>:<div className="city-timetable" aria-label="Fahrplan"><div className="city-train-heading">Zug · Ziel · Abfahrt · Ankunft · Gleis · Preis</div>{TRAINS.map(t=><button type="button" className="city-train city-secondary" key={t.id} aria-pressed={state.selection===t.id} onClick={()=>choose(t.id)}><strong>{t.name} · {t.destination}</strong><span>Ab {t.departure} · An {t.arrival}</span><span>Gleis {t.platform} · {euros(t.price)}</span></button>)}</div>}
   <button type="button" onClick={confirm}>{restaurant?"Bestellen":"Fahrkarte auswählen"}</button>{error&&<p role="alert">{error}</p>}
  </>}
  {state.stage==="done"&&<div className="city-receipt"><span className="city-eyebrow">MISSION ABGESCHLOSSEN</span><h3>Sehr gut gemacht!</h3><p>100 XP für diese Mission.</p>
   <h4>{restaurant?"Rechnung":"Fahrkarte"}</h4>{restaurant?MENU.filter(m=>state.selection.includes(m.id)).map(m=><div key={m.id}><span>{m.name}</span><strong>{euros(m.price)}</strong></div>):<><div><span>Reiseziel</span><strong>{train.destination}</strong></div><div><span>Zug</span><strong>{train.name}</strong></div><div><span>Abfahrt / Ankunft</span><strong>{train.departure} / {train.arrival}</strong></div><div><span>Gleis</span><strong>{train.platform}</strong></div></>}
   <div><span>Gesamt</span><strong>{euros(total)}</strong></div><button type="button" onClick={replay}>Play mission again</button></div>}
  {storageFailed&&<p role="status">Local storage is unavailable. Progress may not survive reload.</p>}
  <footer>{onBack&&<button type="button" className="city-secondary" onClick={onBack}>Back to city map</button>}{state.stage!=="done"&&<button type="button" className="city-secondary" onClick={replay}>Restart mission</button>}<small>Fictional menu and timetable · Optional practice, not graded.</small></footer>
 </section>;
}
