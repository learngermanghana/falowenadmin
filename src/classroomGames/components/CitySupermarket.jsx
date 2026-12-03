import { classroomStorage as localStorage } from "../classroomStorage.js";
import { playAnswer, playAdvance } from "./gameAudio.js";
import React,{useEffect,useState} from "react";
import {BUDGET,PRODUCTS,SHOPPING_LIST,DIALOGUES,basketTotal,basketMatches,euros,newShop,restoreShop,changeBasket,goCheckout,answerDialogue,getCharacter} from "../data/falowenSupermarket";
import "./A1AdventurePolish.css";
import CityAvatar from "./CityAvatar";

export default function CitySupermarket({storageKey,character,onBack,onBest}){
 const [state,setState]=useState(()=>{try{return restoreShop(localStorage.getItem(storageKey));}catch{return newShop();}});
 const [choice,setChoice]=useState(null);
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
  setState(s=>answerDialogue(s,choice));setChoice(null);setNotice("");
 }
 function checkout(){
  if(!basketMatches(state.items)){playAnswer(false);setNotice("Überprüfe deine Einkaufsliste. Check the items and quantities.");return;}
  playAnswer(true);setState(goCheckout(state));setNotice("");
 }
 function reset(){
  if(state.stage!=="done"&&!window.confirm("Restart the shopping mission?"))return;
  setStorageFailed(false);setState(newShop(state.best));setChoice(null);setNotice("");
 }
 return <section className="city-shop" aria-label="Supermarket mission">
  <header className="city-shop-header">
   <div><span className="city-eyebrow">A1–A2 · EINKAUFEN</span><h2>Supermarkt-Abenteuer</h2><p>Help {avatar.name} shop for groceries, talk to the shopkeeper and pay at the checkout.</p></div>
   <CityAvatar character={character} size={68}/>
  </header>
  <div className="city-shop-summary"><div><small>Restbudget</small><strong>{euros(BUDGET-total)}</strong></div><div><small>Warenkorb</small><strong>{euros(total)}</strong></div><div><small>Shopping best</small><strong>{state.best?100:0} XP</strong></div></div>
  {task&&<div className="city-dialogue">
   <div className="city-npc"><span aria-hidden="true">👤</span><div><strong>{task.speaker}</strong><p lang="de">{task.line}</p></div></div>
   <h3 lang="de">{task.prompt}</h3>
   {task.choices.map((opt,i)=><button type="button" key={i} className={"city-option "+(choice===i?(correct?"correct":"incorrect"):"")} disabled={!!correct} onClick={()=>{playAnswer(i===task.correct);setChoice(i);}}>{opt}</button>)}
   {choice!==null&&<div role="status">{correct?<><p>Richtig! {task.feedback}</p><div className="city-npc"><span aria-hidden="true">👤</span><div><strong>{task.speaker}</strong><p lang="de">{task.reply}</p></div></div></>:<p>Nicht ganz richtig. Versuch es noch einmal!</p>}</div>}
   {correct&&<button type="button" onClick={next}>{state.stage==="payment"?"Finish shopping":state.stage==="checkout"?"Bezahlen":"Zum Regal gehen"}</button>}
  </div>}
  {state.stage==="basket"&&<>
   <div className="city-list"><strong>Einkaufsliste</strong><p lang="de">{SHOPPING_LIST}</p><small>Du hast 20,00 Euro.</small></div>
   <div className="a1-shop-aisle"><div className="a1-shop-sign" aria-hidden="true">SUPERMARKT</div><div className="city-shelves a1-shop-shelves" aria-label="Supermarket shelves">
    {PRODUCTS.map((p,i)=><article key={p.id} className="city-product" data-in-basket={state.items[i]>0}>
     <span aria-hidden="true" className="city-product-icon">{p.icon}</span><strong>{p.name}</strong><small>{p.unit} · {euros(p.price)}</small>
     <div className="city-quantity"><button type="button" className="city-secondary" aria-label={p.name+" entfernen"} disabled={state.items[i]===0} onClick={()=>{setState(s=>changeBasket(s,i,-1));setNotice("");}}>−</button><span aria-label={p.name+" Menge"}>{state.items[i]}</span><button type="button" className="city-secondary" aria-label={p.name+" hinzufügen"} disabled={total+p.price>BUDGET} onClick={()=>{setState(s=>changeBasket(s,i,1));setNotice("");}}>+</button></div>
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
  {storageFailed&&<p role="status">Local storage is unavailable. Shopping progress may not survive a reload.</p>}
  <footer>{onBack&&<button type="button" className="city-secondary" aria-label="Back to city map" onClick={onBack}>← Back to city map</button>}{state.stage!=="done"&&<button type="button" className="city-secondary" onClick={reset}>Restart shopping</button>}<small>Optional practice · Fictional prices · No course grades</small></footer>
 </section>;
}
