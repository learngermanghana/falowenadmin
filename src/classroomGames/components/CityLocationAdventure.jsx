import { classroomStorage as localStorage } from "../classroomStorage.js";
import { playAnswer, playAdvance } from "./gameAudio.js";
import React,{useEffect,useState} from "react";
import "./A1AdventurePolish.css";
import "./ResponsiveCityAdventure.css";
import CityAvatar from "./CityAvatar";
import GameMovement from "./GameMovement";
import GameNpcDialogue from "./GameNpcDialogue";
import GameSceneLocations from "./GameSceneLocations";
import {euros,getCharacter} from "../data/falowenSupermarket";
import {MENU,TRAINS,RESTAURANT_BUDGET,TRAIN_BUDGET,restaurantTotal,newAdventure,restoreAdventure,selectAdventure,confirmAdventure,dialogueFor,answerAdventure} from "../data/falowenCityAdventures";

export default function CityLocationAdventure({kind,storageKey,character,onBack,onBest}){
 const restaurant=kind==="restaurant";
 const [state,setState]=useState(()=>{try{return restoreAdventure(kind,localStorage.getItem(storageKey));}catch{return newAdventure(kind);}});
 const [choice,setChoice]=useState(null),[error,setError]=useState(""),[storageFailed,setStorageFailed]=useState(false);
 const [motion,setMotion]=useState(()=>({position:restaurant?({greeting:12,selection:40,order:40,bill:40,done:90}[state.stage]):({greeting:12,selection:28,ticket:28,platform:68,done:78}[state.stage]),action:"idle",revision:0}));
 function move(position,action,item=""){setMotion(old=>({position,action,item,revision:old.revision+1}));}
 const task=dialogueFor(kind,state),correct=task&&choice===task.correct;
 const train=restaurant?null:TRAINS.find(t=>t.id===state.selection);
 const total=restaurant?restaurantTotal(state.selection):train?.price||0;
 const budget=restaurant?RESTAURANT_BUDGET:TRAIN_BUDGET;
 useEffect(()=>{try{localStorage.setItem(storageKey,JSON.stringify(state));}catch{setStorageFailed(true);}},[state,storageKey]);
 useEffect(()=>{if(state.best)onBest(kind);},[state.best,kind,onBest]);
 function choose(id){move(restaurant?40:28,"idle");setState(s=>selectAdventure(kind,s,id));setError("");}
 function confirm(){const next=confirmAdventure(kind,state);if(next===state){playAnswer(false);setError(restaurant?"Bestelle ein Hauptgericht und ein Getränk für maximal 15 Euro.":"Wähle einen Zug nach Berlin: ab 10 Uhr, Ankunft bis 14 Uhr, maximal 35 Euro.");return;}playAnswer(true);move(restaurant?40:28,restaurant?"idle":"pickup",restaurant?"":"🎫");setState(next);setError("");}
 function advance(){const next=answerAdventure(kind,state,choice);playAdvance(next.stage==="done");move(restaurant?(next.stage==="done"?90:40):({selection:28,platform:68,done:78}[next.stage]??28),next.stage==="bill"&&restaurant?"idle":"walk",!restaurant&&next.stage==="platform"?"🎫":"");setState(next);setChoice(null);setError("");}
 function replay(){if(state.stage!=="done"&&!window.confirm("Restart this mission?"))return;move(restaurant?12:15,"idle");setState(newAdventure(kind,state.best));setChoice(null);setError("");}
 return <section className="city-shop city-adventure" data-game-layout="classroom" aria-label={restaurant?"Restaurant mission":"Train station mission"}>
  <header className="city-shop-header"><div><span className="city-eyebrow">A1–A2 · {restaurant?"IM RESTAURANT":"AM BAHNHOF"}</span><h2>{restaurant?"Restaurant-Abenteuer":"Bahnhof-Abenteuer"}</h2><p>Help {getCharacter(character).name} {restaurant?"order a meal and ask for the bill.":"choose a train, buy a ticket and find the right platform."}</p></div><CityAvatar character={character} size={68}/></header>
  <div className="city-shop-summary"><div><small>Budget</small><strong>{euros(budget)}</strong></div><div><small>Gesamt</small><strong>{euros(total)}</strong></div><div><small>Restbudget</small><strong>{euros(budget-total)}</strong></div></div>

  <div className="city-adventure-layout" data-wide-task={restaurant&&state.stage==="selection"}>
  <GameSceneLocations kind={restaurant?"restaurant":"station"} stage={state.stage}>
  {restaurant?<GameMovement character={character} {...motion} scene gesture={state.stage==="greeting"?"wave":state.stage==="selection"||state.stage==="order"||state.stage==="bill"?"sit":state.stage==="done"?"stand":undefined} expression={choice!==null?(correct?"happy":"retry"):state.stage==="done"?"happy":"neutral"}>
    <div className="a1-restaurant-world" data-stage={state.stage}>
      <div className="a1-restaurant-sign">RESTAURANT</div><div className="a1-restaurant-door">{state.stage==="done"?"Ausgang":"Eingang"}</div>
      <div className="a1-restaurant-table"><span className="a1-restaurant-plate">{state.stage==="bill"||state.stage==="done"?MENU.filter(m=>state.selection.includes(m.id)).map(m=><span key={m.id}>{m.icon}</span>):"🍽️"}</span><small>Tisch</small></div>
      <div className="a1-restaurant-kitchen">Küche <span>👨‍🍳</span></div>
      <div className="a1-restaurant-waiter" style={{left:state.stage==="bill"?"51%":state.stage==="order"?"50%":state.stage==="selection"?"50%":state.stage==="done"?"80%":"72%"}}><CityAvatar character="lukas" size={48} gesture={state.stage==="greeting"?"wave":state.stage==="bill"||state.stage==="done"?"deliver":"idle"}/><span>{state.stage==="bill"?"🍽️":state.stage==="done"?"🧾":state.stage==="selection"?"📋":""}</span></div>
    </div>
  </GameMovement>:<GameMovement character={character} {...motion} scene>
    <div className="a1-station-world" data-stage={state.stage}>
      <div className="a1-station-board">{train?`${train.name} · ${train.destination} · Gleis ${train.platform}`:"BAHNHOF · Abfahrt"}</div>
      <div className="a1-station-ticket-office"><CityAvatar character="amina" size={36}/><small>Fahrkarten</small></div>
      <div className="a1-station-platform"><small>{train?`Gleis ${train.platform}`:"Gleis"}</small></div>
      <div className="a1-station-rails"/>
      <div className="a1-station-vehicle" data-arrived={state.stage==="platform"||state.stage==="done"} data-departed={state.stage==="done"}>
        <div className="a1-station-vehicle-windows"><i/><i/><i/><i/></div><div className="a1-station-vehicle-door" data-open={state.stage==="platform"}/><span>{train?.name||"IC"}</span>
        {state.stage==="done"&&<div className="a1-station-onboard"><CityAvatar character={character} size={24}/></div>}
      </div>
    </div>
  </GameMovement>}
  </GameSceneLocations>
  <div className="city-adventure-task">
  {task&&<div className="city-dialogue"><GameNpcDialogue key={state.stage+":prompt"} speaker={task.speaker} line={task.line} character={restaurant?"lukas":"amina"} reaction={choice!==null?(correct?"happy":"retry"):"neutral"} greeting={state.stage==="greeting"&&choice===null}/><h3 lang="de">{task.prompt}</h3>
  {task.choices.map((option,i)=><button type="button" key={i} className={"city-option "+(choice===i?(correct?"correct":"incorrect"):"")} disabled={!!correct} onClick={()=>{playAnswer(i===task.correct);setChoice(i);}}>{option}</button>)}
  {choice!==null&&<p role="status">{correct?"Richtig! "+task.feedback:"Nicht ganz richtig. Versuch es noch einmal!"}</p>}
  {correct&&<GameNpcDialogue key={state.stage+":reply"} speaker={task.speaker} character={restaurant?"lukas":"amina"} reaction="happy" reply line={restaurant?({greeting:"Hier ist die Speisekarte, bitte.",order:"Sehr gern. Guten Appetit!",bill:"Hier ist Ihre Rechnung. Auf Wiedersehen!"}[state.stage]):({greeting:"Hier ist der Fahrplan.",ticket:"Hier ist Ihre Fahrkarte.",platform:"Gute Reise!"}[state.stage])}/> }
  {correct&&<button type="button" onClick={advance}>{state.stage==="greeting"?(restaurant?"Speisekarte öffnen":"Fahrplan öffnen"):state.stage==="order"?"Weiter zur Rechnung":state.stage==="ticket"?"Zum Gleis":"Finish mission"}</button>}</div>}
  {state.stage==="selection"&&<>
   <div className="city-list"><strong>{restaurant?"Deine Bestellung":"Deine Reise"}</strong><p lang="de">{restaurant?"Bestelle ein Hauptgericht und ein Getränk. Du hast 15 Euro.":"Fahre nach Berlin. Du möchtest ab 10 Uhr fahren und bis 14 Uhr ankommen. Du hast 35 Euro für eine einfache Fahrt."}</p></div>
   {restaurant?<div className="city-shelves city-menu" aria-label="Speisekarte">{MENU.map(m=><button type="button" key={m.id} className="city-product city-secondary" aria-pressed={state.selection.includes(m.id)} onClick={()=>choose(m.id)}><span aria-hidden="true" className="city-product-icon">{m.icon}</span><strong>{m.name}</strong><small>{m.kind==="food"?"Hauptgericht":"Getränk"} · {euros(m.price)}</small></button>)}</div>:<div className="city-timetable" aria-label="Fahrplan"><div className="city-train-heading">Zug · Ziel · Abfahrt · Ankunft · Gleis · Preis</div>{TRAINS.map(t=><button type="button" className="city-train city-secondary" key={t.id} aria-pressed={state.selection===t.id} onClick={()=>choose(t.id)}><strong>{t.name} · {t.destination}</strong><span>Ab {t.departure} · An {t.arrival}</span><span>Gleis {t.platform} · {euros(t.price)}</span></button>)}</div>}
   <button type="button" onClick={confirm}>{restaurant?"Bestellen":"Fahrkarte auswählen"}</button>{error&&<p role="alert">{error}</p>}
  </>}
  {state.stage==="done"&&<div className="city-receipt"><span className="city-eyebrow">MISSION ABGESCHLOSSEN</span><h3>Sehr gut gemacht!</h3><p>100 XP für diese Mission.</p>
   <h4>{restaurant?"Rechnung":"Fahrkarte"}</h4>{restaurant?MENU.filter(m=>state.selection.includes(m.id)).map(m=><div key={m.id}><span>{m.name}</span><strong>{euros(m.price)}</strong></div>):<><div><span>Reiseziel</span><strong>{train.destination}</strong></div><div><span>Zug</span><strong>{train.name}</strong></div><div><span>Abfahrt / Ankunft</span><strong>{train.departure} / {train.arrival}</strong></div><div><span>Gleis</span><strong>{train.platform}</strong></div></>}
   <div><span>Gesamt</span><strong>{euros(total)}</strong></div><button type="button" onClick={replay}>Play mission again</button></div>}
  </div>
  </div>
  {storageFailed&&<p role="status">Local storage is unavailable. Progress may not survive reload.</p>}
  <footer>{onBack&&<button type="button" className="city-secondary" onClick={onBack}>Back to city map</button>}{state.stage!=="done"&&<button type="button" className="city-secondary" onClick={replay}>Restart mission</button>}<small>Fictional menu and timetable · Optional practice, not graded.</small></footer>
 </section>;
}
