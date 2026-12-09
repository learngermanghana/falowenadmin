import { classroomStorage as localStorage } from "../classroomStorage.js";
import { playAnswer, playAdvance } from "./gameAudio.js";
import React,{useEffect,useState} from "react";
import {BUDGET,PRODUCTS,SHOPPING_LIST,DIALOGUES,basketTotal,basketMatches,euros,newShop,restoreShop,changeBasket,goCheckout,answerDialogue,getCharacter} from "../data/falowenSupermarket";
import "./A1AdventurePolish.css";
import "./ResponsiveCityAdventure.css";
import CityAvatar from "./CityAvatar";
import GameMovement from "./GameMovement";
import GameNpcDialogue from "./GameNpcDialogue";
import GameSceneLocations from "./GameSceneLocations";

const SHOP_STOPS = {greeting:12,basket:18,checkout:77,payment:84,done:90};
const shelfPosition = index => 24 + index * 8.4;

export default function CitySupermarket({storageKey,character,onBack,onBest}){
 const [state,setState]=useState(()=>{try{return restoreShop(localStorage.getItem(storageKey));}catch{return newShop();}});
 const [choice,setChoice]=useState(null);
 const [motion,setMotion]=useState(()=>({position:SHOP_STOPS[state.stage],action:"idle",revision:0}));
 function move(position,action,item=""){setMotion(old=>({position,action,item,revision:old.revision+1}));}
 const [notice,setNotice]=useState("");
 const [storageFailed,setStorageFailed]=useState(false);
 const total=basketTotal(state.items);
 const task=DIALOGUES[state.stage];
 const avatar=getCharacter(character);
 const correct=task&&choice===task.correct;
 useEffect(()=>{try{localStorage.setItem(storageKey,JSON.stringify(state));}catch{setStorageFailed(true);}},[state,storageKey]);
 useEffect(()=>{if(state.best)onBest?.("shop");},[state.best,onBest]);
 function next(){
  if(!correct)return;
  playAdvance(state.stage==="payment");
  const nextState=answerDialogue(state,choice);
  move(SHOP_STOPS[nextState.stage],"walk");
  setState(nextState);setChoice(null);setNotice("");
 }
 function checkout(){
  if(!basketMatches(state.items)){playAnswer(false);setNotice("Überprüfe deine Einkaufsliste. Check the items and quantities.");return;}
  playAnswer(true);move(SHOP_STOPS.checkout,"walk");setState(goCheckout(state));setNotice("");
 }
 function reset(){
  if(state.stage!=="done"&&!window.confirm("Restart the shopping mission?"))return;
  move(SHOP_STOPS.greeting,"idle");setStorageFailed(false);setState(newShop(state.best));setChoice(null);setNotice("");
 }
 return <section className="city-shop city-adventure" data-game-layout="classroom" aria-label="Supermarket mission">
  <header className="city-shop-header">
   <div><span className="city-eyebrow">A1–A2 · EINKAUFEN</span><h2>Supermarkt-Abenteuer</h2><p>Help {avatar.name} shop for groceries, talk to the shopkeeper and pay at the checkout.</p></div>
   <CityAvatar character={character} size={68}/>
  </header>
  <div className="city-shop-summary"><div><small>Restbudget</small><strong>{euros(BUDGET-total)}</strong></div><div><small>Warenkorb</small><strong>{euros(total)}</strong></div><div><small>Shopping best</small><strong>{state.best?100:0} XP</strong></div></div>
  <div className="city-adventure-layout" data-wide-task={state.stage==="basket"}>
  <GameSceneLocations kind="shop" stage={state.stage}>
  <GameMovement character={character} {...motion} scene gesture={state.stage==="greeting"?"wave":undefined} expression={choice!==null?(correct?"happy":"retry"):state.stage==="done"?"happy":undefined} trolley={state.stage!=="greeting"&&state.stage!=="done"}>
   <div className="a1-market-world" data-stage={state.stage}>
    <div className="a1-market-wall"><span>SUPERMARKT</span><span>🕒</span></div>
    <div className="a1-market-shelf">{PRODUCTS.map((p,i)=><div key={p.id} className="a1-market-stock" data-picked={state.items[i]>0} style={{left:shelfPosition(i)+"%"}}><span>{p.icon}</span><small>{p.name}</small></div>)}</div>
    <div className="a1-market-entrance">{state.stage==="done"?"Ausgang":"Eingang"}</div>
    <div className="a1-market-register"><span>🧑‍💼</span><span className="a1-market-counter">▣</span><small>Kasse</small></div>
    <div className="a1-market-floor"/>
   </div>
  </GameMovement>
  </GameSceneLocations>
  <div className="city-adventure-task">
  {task&&<div className="city-dialogue">
   <GameNpcDialogue key={state.stage+":prompt"} speaker={task.speaker} line={task.line} character={state.stage==="greeting"?"amina":"lukas"} reaction={choice!==null?(correct?"happy":"retry"):"neutral"} greeting={state.stage==="greeting"&&choice===null}/>
   <h3 lang="de">{task.prompt}</h3>
   {task.choices.map((opt,i)=><button type="button" key={i} className={"city-option "+(choice===i?(correct?"correct":"incorrect"):"")} disabled={!!correct} onClick={()=>{playAnswer(i===task.correct);setChoice(i);}}>{opt}</button>)}
   {choice!==null&&<div role="status">{correct?<><p>Richtig! {task.feedback}</p><GameNpcDialogue key={state.stage+":reply"} speaker={task.speaker} line={task.reply} character={state.stage==="greeting"?"amina":"lukas"} reaction="happy" reply/></>:<p>Nicht ganz richtig. Versuch es noch einmal!</p>}</div>}
   {correct&&<button type="button" onClick={next}>{state.stage==="payment"?"Finish shopping":state.stage==="checkout"?"Bezahlen":"Zum Regal gehen"}</button>}
  </div>}
  {state.stage==="basket"&&<>
   <div className="city-list"><strong>Einkaufsliste</strong><p lang="de">{SHOPPING_LIST}</p><small>Du hast 20,00 Euro.</small></div>
   <div className="a1-shop-aisle"><div className="a1-shop-sign" aria-hidden="true">SUPERMARKT</div><div className="city-shelves a1-shop-shelves" aria-label="Supermarket shelves">
    {PRODUCTS.map((p,i)=><article key={p.id} className="city-product" data-in-basket={state.items[i]>0}>
     <span aria-hidden="true" className="city-product-icon">{p.icon}</span><strong>{p.name}</strong><small>{p.unit} · {euros(p.price)}</small>
     <div className="city-quantity"><button type="button" className="city-secondary" aria-label={p.name+" entfernen"} disabled={state.items[i]===0} onClick={()=>{move(shelfPosition(i),"walk");setState(s=>changeBasket(s,i,-1));setNotice("");}}>−</button><span aria-label={p.name+" Menge"}>{state.items[i]}</span><button type="button" className="city-secondary" aria-label={p.name+" hinzufügen"} disabled={total+p.price>BUDGET} onClick={()=>{move(shelfPosition(i),"pickup",p.icon);setState(s=>changeBasket(s,i,1));setNotice("");}}>+</button></div>
    </article>)}
   </div></div>
   <div className="a1-shopping-basket" aria-label="Shopping basket"><span aria-hidden="true">🛒</span><div><strong>Warenkorb</strong><div className="a1-basket-items">{PRODUCTS.map((p,i)=>state.items[i]>0?<span key={p.id+":"+state.items[i]} className="a1-basket-item" aria-label={state.items[i]+" × "+p.name}><span aria-hidden="true">{p.icon} × {state.items[i]}</span></span>:null)}{!state.items.some(n=>n>0)&&<small>Leer</small>}</div></div></div>
   <button type="button" onClick={checkout}>Zur Kasse gehen</button>
   {notice&&<p role="alert">{notice}</p>}
  </>}
  {state.stage==="done"&&<div className="city-receipt">
   <span className="city-eyebrow">MISSION ABGESCHLOSSEN</span><h3>Sehr gut gemacht!</h3><p>Du hast alles richtig gekauft. 100 XP für diese Mission.</p>
   <h4>Kassenbon</h4>
   {PRODUCTS.map((p,i)=>state.items[i]>0?<div key={p.id}><span>{state.items[i]} × {p.name}</span><strong>{euros(p.price*state.items[i])}</strong></div>:null)}
   <div><span>Gesamt</span><strong>{euros(total)}</strong></div><div><span>Bar bezahlt</span><strong>{euros(BUDGET)}</strong></div><div><span>Wechselgeld</span><strong>{euros(BUDGET-total)}</strong></div>
   <button type="button" onClick={reset}>Play shopping again</button>
  </div>}
  </div>
  </div>
  {storageFailed&&<p role="status">Local storage is unavailable. Shopping progress may not survive a reload.</p>}
  <footer>{onBack&&<button type="button" className="city-secondary" aria-label="Back to city map" onClick={onBack}>← Back to city map</button>}{state.stage!=="done"&&<button type="button" className="city-secondary" onClick={reset}>Restart shopping</button>}<small>Optional practice · Fictional prices · No course grades</small></footer>
 </section>;
}
