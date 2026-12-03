import { playAnswer, playAdvance } from "./gameAudio.js";
import React,{useState,useRef} from "react";
import "./A1SceneGame.css";
import "./A1AdventurePolish.css";
import CityAvatar from "./CityAvatar";
import { MovementActor } from "./GameMovement";
import {getCharacter} from "../data/falowenSupermarket";
import {VISUAL_GAMES,FAMILY_PEOPLE,CLOTHES,COLORS,correctVisualAnswer} from "../data/a1VisualGames";

export default function A1VisualGame({id,progress,character,onAnswer,onReplay,onBack}){
 const game=VISUAL_GAMES[id];
 if(!game)return null;
 return <section className="a1-visual-game city-dialogue" aria-label={game.name}>
  <button type="button" className="city-secondary" onClick={onBack}>Back to chapter</button>
  <h3>{game.icon} {game.name}</h3>
  <p className="city-caption">Visual game · {progress.best?"Badge earned":progress.next+" / "+game.rounds.length+" rounds"}</p>
  {progress.next===game.rounds.length?<div className="city-receipt"><h3>Sehr gut gemacht!</h3><p>Alle drei Runden geschafft. Visual game badge earned!</p><button type="button" onClick={onReplay}>Play visual game again</button><button type="button" className="city-secondary" onClick={onBack}>Continue chapter practice</button></div>:
  <VisualRound key={id+":"+progress.next} id={id} game={game} round={progress.next} character={character} onAnswer={onAnswer}/>}
 </section>;
}

function VisualRound({id,game,round,character,onAnswer}){
 const task=game.rounds[round], [value,setValue]=useState({}),[selected,setSelected]=useState(null),[checked,setChecked]=useState(false);
 const advanced=useRef(false);
 const correct=checked&&correctVisualAnswer(id,round,value);
 function choose(next){setSelected(next);setChecked(false);}
 function assign(key,item){
  if(correct)return;
  setValue(old=>{
   const next={...old};
   if(game.kind==="family")for(const k of Object.keys(next))if(next[k]===item)delete next[k];
   next[key]=item;return next;
  });setSelected(null);setChecked(false);
 }
 return <>
  <span className="city-eyebrow">RUNDE {round+1} / {game.rounds.length}</span>
  <h4 lang="de">{task.prompt}</h4>
  {game.kind==="family"?<FamilyBoard character={character} round={round} value={value} selected={selected} choose={choose} assign={assign} locked={correct}/>:game.kind==="clothes"?<ClothesBoard character={character} value={value} assign={assign} locked={correct}/>:<RoomBoard character={character} round={round} value={value} choose={item=>{setValue({object:item});setChecked(false);}} place={place=>assign("place",place)} locked={correct}/>}
  {!correct&&<button type="button" onClick={()=>{playAnswer(correctVisualAnswer(id,round,value));setChecked(true);}}>Überprüfen</button>}
  {checked&&<p role="status">{correct?"Richtig! "+task.feedback:"Noch nicht richtig. Schau dir die Aufgabe noch einmal an."}</p>}
  {correct&&<button type="button" onClick={()=>{if(advanced.current)return;advanced.current=true;playAdvance(round+1===game.rounds.length);onAnswer(value);}}>{round+1===game.rounds.length?"Finish visual game":"Nächste Runde"}</button>}
 </>;
}

function Person({id}){
 const person=FAMILY_PEOPLE.find(p=>p.id===id);
 return person?<><CityAvatar character={person.character} size={48}/><strong>{person.name}</strong></>:null;
}
function FamilyBoard({character,round,value,selected,choose,assign,locked}){
 const hobbies=[{id:"football",label:"Fußball",icon:"⚽"},{id:"book",label:"Lesen",icon:"📚"},{id:"music",label:"Musik",icon:"🎵"}];
 const activeSlots=round===0?["mother","father"]:round===1?["sister","brother"]:["lina","ben"];
 const labels={mother:"Mutter",father:"Vater",sister:"Schwester",brother:"Bruder",lina:"Lina",ben:"Ben"};
 function slot(id,known){
  const active=activeSlots.includes(id);
  const item=value[id]||known;
  return <div className="a1-family-slot" key={id}><small>{labels[id]}</small>{active?
   <button type="button" aria-label={"Place at "+labels[id]} className="city-secondary a1-family-target" data-filled={Boolean(item)} disabled={locked||!selected} onClick={()=>assign(id,selected)}>{item?(round===2?<span className="a1-family-hobby">{hobbies.find(h=>h.id===item)?.icon}</span>:<Person id={item}/>):<span>＋</span>}</button>:item?<div className="a1-family-known"><Person id={item}/></div>:<span className="a1-family-empty">—</span>}</div>;
 }
 return <>
  <p className="city-caption">Wähle eine Karte aus und tippe auf den passenden Platz.</p>
  <div className="a1-family-board a1-family-album" data-connected={activeSlots.every(id=>Boolean(value[id]))} data-complete={locked}>
   <div className="a1-family-motion-lane"><MovementActor character={character} position={locked?85:Object.keys(value).length?Object.keys(value).slice(-1)[0]===activeSlots[0]?25:75:50} action={locked?"deliver":Object.keys(value).length?"walk":"idle"} revision={Object.entries(value).flat().join(":")}/></div>
   <div className="a1-family-row">{slot("mother",round>0?"anna":null)}<span className="a1-family-join"/>{slot("father",round>0?"paul":null)}</div>
   <div className="a1-family-branch"/>
   <div className="a1-family-row children">{round===2?slot("lina"):slot("sister",null)}<div className="a1-family-self"><CityAvatar character="ama" size={54}/><strong>Ama</strong><small>Ich</small></div>{round===2?slot("ben"):slot("brother",null)}</div>
  </div>
  <div className="a1-visual-palette" aria-label="Available cards">
   {round===2?hobbies.map(h=><button type="button" key={h.id} className="city-secondary a1-visual-choice" aria-pressed={selected===h.id} disabled={locked} onClick={()=>choose(h.id)}><span className="a1-family-hobby">{h.icon}</span>{h.label}</button>):FAMILY_PEOPLE.map(p=><button type="button" key={p.id} className="city-secondary a1-visual-choice" aria-label={"Select "+p.name} aria-pressed={selected===p.id} disabled={locked} onClick={()=>choose(p.id)}><Person id={p.id}/></button>)}
  </div>
 </>;
}
function ClothesBoard({character,value,assign,locked}){
 const c=getCharacter(character);
 const color=part=>COLORS[value[part]]?.hex||"#b8c5d0";
 return <>
  <div className="a1-clothes-preview a1-fitting-room" data-dressed={Object.keys(value).length>0} data-solved={locked}>
   <svg viewBox="0 0 200 230" role="img" aria-label="Character wearing selected clothes">
    <rect width="200" height="230" rx="14" fill="#e7d7bd"/><rect x="31" y="5" width="138" height="219" rx="65" fill="#e7f0f4" stroke="#9b7857" strokeWidth="5"/><path d="M6 0H27V230H6Q19 110 6 0M173 0H194Q181 110 194 230H173Z" fill="#a76565"/>
    <ellipse cx="100" cy="210" rx="59" ry="9" fill="#d0dce5"/>
    <path d="M78 122H122L124 191H103L100 150L97 191H76Z" fill={color("pants")} stroke="#596575" strokeWidth="2"/>
    <path d="M76 189H97V201Q96 207 63 207Q58 203 66 198Z M103 189H124L134 198Q142 203 137 207Q104 207 103 201Z" fill={color("shoes")} stroke="#596575" strokeWidth="2"/>
    <path d="M76 67L58 73L43 111L60 119L75 94V129H125V94L140 119L157 111L142 73L124 67Z" fill={color("shirt")} stroke="#596575" strokeWidth="2"/>
    <path d="M45 112L40 124Q39 134 48 135Q55 134 61 119 M155 112L160 124Q161 134 152 135Q145 134 139 119" fill={c.skin}/>
    <rect x="91" y="51" width="18" height="20" rx="5" fill={c.skin}/>
    <circle cx="100" cy="36" r="26" fill={c.skin}/>
    <path d="M74 36Q69 4 100 7Q132 4 126 36Q119 19 100 22Q83 19 74 36" fill={c.hair}/>
    {c.style==="bun"&&<circle cx="119" cy="8" r="10" fill={c.hair}/>}
    {c.style==="scarf"&&<path d="M71 50Q58 4 100 5Q142 4 129 50L119 66L119 29Q100 13 81 29L81 66Z" fill={c.hair}/>}
    <circle cx="91" cy="36" r="2.5" fill="#252525"/><circle cx="109" cy="36" r="2.5" fill="#252525"/><path d="M94 47Q100 52 106 47" stroke="#633b30" strokeWidth="2" fill="none"/>
   </svg>
   <strong>{c.name}</strong>
   <div className="a1-fitting-motion-lane"><span aria-hidden="true">👕　👖　👟</span><MovementActor character={character} position={locked?85:({shirt:20,pants:50,shoes:80}[Object.keys(value).slice(-1)[0]]??12)} action={locked?"deliver":Object.keys(value).length?"pickup":"idle"} item={locked?"✓":({shirt:"👕",pants:"👖",shoes:"👟"}[Object.keys(value).slice(-1)[0]]||"")} revision={Object.entries(value).flat().join(":")}/></div>
  </div>
  {Object.entries(CLOTHES).map(([part,item])=><fieldset className="a1-clothes-rack a1-wardrobe-rack" data-selected={Boolean(value[part])} key={part}><legend>{item.article} {item.label}</legend><div className="a1-visual-palette">{item.colors.map(id=><button type="button" key={id} className="city-secondary a1-color-choice" aria-label={item.label+" "+COLORS[id].name} aria-pressed={value[part]===id} disabled={locked} onClick={()=>assign(part,id)}><svg viewBox="0 0 56 48" aria-hidden="true"><g fill={COLORS[id].hex} stroke="#596575" strokeWidth="1.5">{part==="shirt"?<path d="M19 7L8 12L2 25L12 29L18 20V42H38V20L44 29L54 25L48 12L37 7Q28 15 19 7Z"/>:part==="pants"?<path d="M13 5H43L45 44H31L28 24L25 44H11Z"/>:<path d="M7 17H20L29 29L45 32Q55 35 51 42H5Q1 39 3 31Z"/>}</g></svg><span>{COLORS[id].name}</span></button>)}</div></fieldset>)}
 </>;
}
const objects=[
 {id:"key",label:"Schlüssel",icon:"🔑",x:48,y:39},
 {id:"book",label:"Buch",icon:"📕",x:18,y:56},
 {id:"bag",label:"Tasche",icon:"🎒",x:39,y:92},
 {id:"lamp",label:"Lampe",icon:"💡",x:62,y:26}
];
const places=[{id:"table",label:"Tisch",x:48,y:66,dropY:40},{id:"sofa",label:"Sofa",x:18,y:77,dropY:56},{id:"wardrobe",label:"Schrank",x:83,y:58,dropY:83}];
function RoomBoard({character,round,value,choose,place,locked}){
 // All objects are native HTML buttons over a lightweight SVG scene: keyboard and touch accessible.
 return <>
  <p className="city-caption">{round===0?"Tippe auf den richtigen Gegenstand.":"Wähle den Gegenstand und tippe dann auf den Zielort im Zimmer."}</p>
  <div className="a1-room-scene">
   <svg viewBox="0 0 360 250" aria-hidden="true">
    <rect width="360" height="250" rx="12" fill="#f5e7d0"/><rect y="174" width="360" height="76" fill="#bf9973"/>
    <rect x="20" y="20" width="99" height="100" rx="4" fill="#9bd1e9" stroke="#fff" strokeWidth="7"/><path d="M69 20V120 M20 70H119" stroke="white" strokeWidth="5"/><circle cx="46" cy="45" r="13" fill="#ffe69a"/>
    <rect x="245" y="18" width="101" height="155" rx="4" fill="#906747"/><rect x="252" y="26" width="42" height="140" fill="#b88c63" stroke="#795438"/><rect x="298" y="26" width="41" height="140" fill="#b88c63" stroke="#795438"/><circle cx="288" cy="96" r="3" fill="#67442a"/><circle cx="304" cy="96" r="3" fill="#67442a"/>
    <rect x="9" y="143" width="120" height="52" rx="6" fill="#6886a8"/><rect x="9" y="119" width="120" height="37" rx="7" fill="#86a9c9"/><rect x="9" y="143" width="15" height="48" rx="5" fill="#567694"/><rect x="114" y="143" width="15" height="48" rx="5" fill="#567694"/>
    <ellipse cx="175" cy="223" rx="80" ry="18" fill="#cde0b6"/><rect x="139" y="112" width="70" height="11" rx="2" fill="#b17b4b"/><path d="M145 123V185 M203 123V185" stroke="#8b5e38" strokeWidth="8"/><path d="M215 66V112M200 112H230" stroke="#9d6b32" strokeWidth="4"/>
   </svg>
   <MovementActor character={character} position={places.find(p=>p.id===value.place)?.x??objects.find(o=>o.id===value.object)?.x??12} action={value.place?"deliver":value.object?"pickup":"idle"} item={objects.find(o=>o.id===value.object)?.icon} revision={Object.entries(value).flat().join(":")}/>
   {objects.filter(o=>round===0||o.id!=="key").map(o=>{
    const moved=round!==0&&value.object===o.id&&value.place;
    const target=moved?places.find(p=>p.id===value.place):null;
    return <button type="button" key={o.id} className="a1-room-object" data-moved={Boolean(moved)} style={{left:(target?target.x:o.x)+"%",top:(target?target.dropY:o.y)+"%"}} aria-label={"Select "+o.label} aria-pressed={value.object===o.id} disabled={locked} onClick={()=>choose(o.id)}>{o.icon}</button>;
   })}
   {round!==0&&places.map(p=><button type="button" key={p.id} className="a1-room-target" style={{left:p.x+"%",top:p.y+"%"}} aria-label={"Place at "+p.label} aria-pressed={value.place===p.id} disabled={!value.object||locked} onClick={()=>place(p.id)}>{p.label}</button>)}
  </div>
  {round!==0&&value.object&&<p className="city-caption">Ausgewählt: {objects.find(o=>o.id===value.object)?.label}{value.place?" · Ziel: "+places.find(p=>p.id===value.place)?.label:""}</p>}
 </>;
}
