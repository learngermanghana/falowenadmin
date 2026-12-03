import { classroomStorage as localStorage } from "../classroomStorage.js";
import { playAnswer, playAdvance } from "./gameAudio.js";
import React,{useState,useEffect,useRef} from "react";
import "./CurriculumGames.css";
import "./A2MissionScene.css";
import A2Consequence from "./A2Consequence";
import AdvancedGameScene from "./AdvancedGameScene";
import GameProgress from "./GameProgress";
import GameConversation from "./GameConversation";
import {saveGameStars,starsForErrors} from "../data/gameRewards";

const menu=[
 {id:"soup",name:"Tomatensuppe",price:650,icon:"🍲"},
 {id:"pasta",name:"Nudeln",price:950,icon:"🍝"},
 {id:"salad",name:"Salat",price:750,icon:"🥗"},
 {id:"water",name:"Wasser",price:250,icon:"💧"},
 {id:"juice",name:"Apfelsaft",price:350,icon:"🧃"}
];
const orders=[
 {name:"Frau Weber",speech:"Ich hätte gern eine Tomatensuppe und zwei Gläser Wasser, bitte.",items:{soup:1,water:2}},
 {name:"Herr Klein",speech:"Für mich bitte einmal Nudeln und einen Apfelsaft. Meine Freundin nimmt einen Salat.",items:{pasta:1,juice:1,salad:1}},
 {name:"Frau König",speech:"Wir nehmen zwei Salate und ein Glas Wasser, bitte.",items:{salad:2,water:1}}
];
const euro=n=>(n/100).toLocaleString("de-DE",{style:"currency",currency:"EUR"});
const keyFor=k=>k+":A2:8:restaurant:v2";
export function readRestaurantBest(k){if(!k)return false;try{return localStorage.getItem(keyFor(k))==="true";}catch{return false;}}
export default function RestaurantServiceGame({storageKey}){
 const [table,setTable]=useState(0),[variant,setVariant]=useState(0),[stage,setStage]=useState("order"),[tray,setTray]=useState({}),[bill,setBill]=useState(""),[feedback,setFeedback]=useState(""),[errors,setErrors]=useState(0),[earned,setEarned]=useState(0),[saveError,setSaveError]=useState(false);
 const [lastDish,setLastDish]=useState(-1);
 const accepted=useRef(null);
 const done=table===orders.length;
 useEffect(()=>{if(done&&storageKey)saveGameStars(storageKey,"A2:8",starsForErrors(errors,4));},[done,storageKey,errors]);
 const order=orders[(table+variant)%orders.length];
 const total=menu.reduce((s,m)=>s+m.price*(order.items[m.id]||0),0);
 const match=menu.every(m=>(tray[m.id]||0)===(order.items[m.id]||0));
 useEffect(()=>{if(done&&storageKey)try{localStorage.setItem(keyFor(storageKey),"true");}catch{setSaveError(true);}},[done,storageKey]);
 function wrong(message){playAnswer(false);setErrors(n=>n+1);setFeedback(message);}
 function adjust(id,delta){setLastDish(menu.findIndex(dish=>dish.id===id));setTray(old=>({...old,[id]:Math.min(5,Math.max(0,(old[id]||0)+delta))}));setFeedback("");}
 function serve(){if(done||stage!=="order"||accepted.current===table+":order")return;if(!match){wrong("Prüfe die Gerichte, Getränke und Mengen auf dem Bestellzettel.");return;}accepted.current=table+":order";playAnswer(true);setStage("bill");setFeedback("Vielen Dank! Genau das haben wir bestellt.");}
 function pay(){if(done||stage!=="bill"||accepted.current===table+":bill")return;const value=bill.trim().replace(",",".");if(!/^\d{1,3}(\.\d{1,2})?$/.test(value)||Math.round(Number(value)*100)!==total){wrong("Addiere die Preise für alle bestellten Speisen und Getränke.");return;}accepted.current=table+":bill";playAnswer(true);setStage("paid");setEarned(n=>n+total);setFeedback("Vielen Dank. Das stimmt!");}
 function next(){if(done||stage!=="paid"||accepted.current===table+":paid")return;accepted.current=table+":paid";playAdvance(table===orders.length-1);setTable(n=>n+1);setStage("order");setTray({});setLastDish(-1);setBill("");setFeedback("");}
 function replay(){accepted.current=null;setSaveError(false);setVariant(n=>(n+1)%orders.length);setTable(0);setStage("order");setTray({});setLastDish(-1);setBill("");setFeedback("");setErrors(0);setEarned(0);}
 return <section className="world-mission restaurant-service" aria-label="Im Restaurant" lang="de">
 <header><small>A2 · Tag 8 · Restaurant-Service</small><h2>Im Restaurant</h2><p>Bediene drei Tische: Nimm Bestellungen auf, stelle das Tablett zusammen und kassiere.</p><GameProgress value={table} max={orders.length} label="Bediente Tische"/></header>
 <AdvancedGameScene kind="restaurant" stop={done?90:stage==="order"?(lastDish<0?10:13+lastDish*6):stage==="bill"?28+table*26:88} step={table+(stage==="order"?0:stage==="bill"?.4:.8)} total={orders.length} phase={done?"done":feedback&&!feedback.startsWith("Vielen Dank")?"retry":stage==="order"&&lastDish>=0?"selected":"ready"} item={stage==="bill"?"🍽️":stage==="paid"?"🧾":menu[lastDish]?.icon} location={done?"Feierabend":stage==="order"?"Tisch "+(table+1)+" · Bestellung":stage==="bill"?"Rechnung":"Kasse"}/>
 <div className="restaurant-tables" aria-label="Restauranttische">{orders.map((o,i)=><div key={o.name} className={i<table?"served":i===table?"active":""}><span aria-hidden="true"> {i<table?"✓":i===table?"🍽️":"🪑"}</span><strong>Tisch {i+1}</strong><small>{i<table?"Bezahlt":i===table?"In Bedienung":"Wartet"}</small></div>)}</div>
 {!done&&<A2Consequence kind={stage==="order"?"basket":"table"} title={stage==="order"?"Tablett · Vorschau":"Serviert · Tisch "+(table+1)} items={menu.filter(m=>tray[m.id]>0).map(m=>({id:m.id+":"+tray[m.id],label:tray[m.id]+" × "+m.name,icon:m.icon}))}/>}
 {done?<div className="interview-result a2-finale" role="status"><span className="a2-finale-icon" aria-hidden="true">🍽️</span><h3>Mission abgeschlossen!</h3><p>Drei Tische bedient · Umsatz: {euro(earned)} · {errors===0?"★★★":errors<4?"★★☆":"★☆☆"}</p><p>Sag laut: Was darf es sein? Guten Appetit! Möchten Sie zusammen oder getrennt bezahlen?</p><button type="button" onClick={replay}>Erneut spielen</button></div>:<>
 <div key={table+":"+stage} className="interview-dialogue game-step-enter"><GameConversation speaker={order.name+" · Tisch "+(table+1)} text={stage==="order"?order.speech:stage==="bill"?"Die Rechnung, bitte.":"Auf Wiedersehen!"} variant="customer" reaction={feedback?(feedback.startsWith("Vielen Dank")?"positive":"retry"):stage==="paid"?"positive":"neutral"}/></div>
 {stage==="order"?<><h3>Speisekarte & Tablett</h3><div className="restaurant-menu">{menu.map(m=><div key={m.id}><span aria-hidden="true">{m.icon}</span><strong>{m.name}</strong><small>{euro(m.price)}</small><div className="restaurant-quantity"><button type="button" disabled={!tray[m.id]} aria-label={m.name+" entfernen"} onClick={()=>adjust(m.id,-1)}>−</button><output aria-label={m.name+" Menge"}>{tray[m.id]||0}</output><button type="button" disabled={(tray[m.id]||0)>=5} aria-label={m.name+" hinzufügen"} onClick={()=>adjust(m.id,1)}>+</button></div></div>)}</div>
 <div className="restaurant-tray"><strong>Dein Tablett</strong><p>{menu.filter(m=>tray[m.id]>0).map(m=>tray[m.id]+" × "+m.name).join(" · ")||"Noch leer"}</p></div><button type="button" onClick={serve}>Bestellung servieren</button></>:<>
 <div className="restaurant-tray"><h3>Rechnung</h3>{menu.filter(m=>order.items[m.id]).map(m=><p key={m.id}>{order.items[m.id]} × {m.name} · je {euro(m.price)}</p>)}
 {stage==="bill"?<><label htmlFor="restaurant-bill">Gesamtbetrag in Euro</label><input id="restaurant-bill" inputMode="decimal" value={bill} onChange={e=>setBill(e.target.value)} placeholder="0,00"/><button type="button" onClick={pay}>Kassieren</button></>:<><strong>{euro(total)} · Bezahlt</strong><button type="button" onClick={next}>{table===orders.length-1?"Schicht beenden":"Nächster Tisch"}</button></>}</div></>}
 {feedback&&<p role="status">{feedback}</p>}</>}
 {saveError&&<p role="status">Progress could not be saved on this device.</p>}
 <small>Fiktive Preise · freiwillig · ohne Bewertung · keine echten Zahlungen</small></section>;
}
