import { playAnswer, playAdvance } from "./gameAudio.js";
import React,{useEffect,useState,useRef} from "react";
import {A1_STARTER} from "../data/a1StarterWorlds";
import {saveGameStars,starsForErrors} from "../data/gameRewards";
import GameProgress from "./GameProgress";
import GameListen from "./GameListen";
import "./CurriculumGames.css";
import "./A1AdventurePolish.css";

const icons={study:"📖",sleep:"🛏️",play:"⚽",home:"🏠",badge:"🪪",book:"📕",table:"🪑",bag:"🎒",coins:"🪙",work:"💼",pen:"🖊️",sun:"☀️",rain:"🌧️",snow:"❄️",swim:"🩳",umbrella:"☂️",suncream:"🧴",arm:"💪",head:"🙂",leg:"🦵",calendar:"📅","flag-de":"🇩🇪","flag-gh":"🇬🇭","flag-fr":"🇫🇷"};
function School({time,person,say,solved}){
 const evening=time==="19:00";
 return <div className="starter-scene"><svg viewBox="0 0 360 160" role="img" aria-label={time+" · Sprachschule · "+person}>
 <rect width="360" height="160" rx="12" fill={evening?"#536780":"#dceefa"}/><circle cx="315" cy="25" r="17" fill={evening?"#f7e9cb":"#f6cb62"}/><rect y="115" width="360" height="45" fill={evening?"#819887":"#b8d5ad"}/><rect x="22" y="48" width="175" height="83" rx="4" fill="#eadbc3"/><path d="M12 49L110 10 207 49Z" fill="#a56459"/><rect x="41" y="65" width="35" height="34" fill="#92bbd3" stroke="#fff" strokeWidth="3"/><rect x="143" y="65" width="35" height="34" fill="#92bbd3" stroke="#fff" strokeWidth="3"/><rect x="94" y="83" width="32" height="48" fill="#537d92"/><text x="110" y="60" fontSize="10" textAnchor="middle" fill="#514133">SPRACHSCHULE</text><path d="M96 131L81 160H152L125 131Z" fill="#bdb8ad"/>
 <g className={solved?"starter-wave":""}><rect x="243" y="93" width="48" height="61" rx="14" fill="#408783"/><circle cx="267" cy="75" r="24" fill={person==="Ama"?"#9f6a45":"#d5a07a"}/><path d="M243 72Q237 40 267 45Q295 44 291 73L271 59Z" fill="#3c302a"/><circle cx="259" cy="75" r="2" fill="#243746"/><circle cx="276" cy="75" r="2" fill="#243746"/><path d={solved?"M258 83Q267 94 276 83":"M262 84H272"} stroke="#744532" strokeWidth="2" fill="none"/><path d="M289 108L306 86" stroke="#b98259" strokeWidth="8" strokeLinecap="round"/></g>
 <circle cx="30" cy="23" r="17" fill="white" stroke="#50677b" strokeWidth="2"/><path d={evening?"M30 10V23L22 26":"M30 10V23L20 28"} stroke="#34495e" strokeWidth="2" fill="none"/></svg><div className="starter-scene-caption"><strong>{time} · {person}</strong><span>{say}</span></div></div>;
}
function ObjectArt({kind}){
 if(["study","sleep","play","home","work"].includes(kind))return <svg viewBox="0 0 120 90" aria-hidden="true"><rect width="120" height="90" rx="12" fill={kind==="play"?"#dcebcf":"#f0e3cb"}/>{kind==="home"?<><path d="M18 42L60 10 102 42" fill="#a95b50"/><rect x="27" y="40" width="66" height="42" fill="#e3b77b"/><rect x="52" y="55" width="18" height="27" fill="#70533d"/><rect x="34" y="48" width="12" height="12" fill="#a9d8e5"/></>:kind==="sleep"?<><rect x="12" y="40" width="96" height="36" rx="6" fill="#7395b1"/><rect x="15" y="30" width="30" height="21" rx="8" fill="#fffaf0"/><circle cx="33" cy="41" r="10" fill="#b97e55"/><rect x="44" y="43" width="61" height="25" rx="6" fill="#9cbed4"/></>:kind==="play"?<><path d="M0 75H120" stroke="#78a16e" strokeWidth="5"/><circle cx="82" cy="69" r="13" fill="white" stroke="#40505b" strokeWidth="2"/><path d="M76 65L83 60 89 66 86 73 78 73Z" fill="#40505b"/><circle cx="42" cy="21" r="10" fill="#b97e55"/><path d="M42 32V55L28 74M42 55L64 67" stroke="#326c78" strokeWidth="9" strokeLinecap="round"/></>:<><rect x="12" y="55" width="96" height="9" rx="3" fill="#986d49"/><path d="M20 64V82M100 64V82" stroke="#986d49" strokeWidth="6"/><circle cx="35" cy="24" r="12" fill="#b97e55"/><rect x="24" y="36" width="23" height="20" rx="6" fill="#43887c"/>{kind==="study"?<path d="M58 43L80 47 100 43V57L80 61 58 57Z" fill="#fffdf3" stroke="#657d92"/>:<><rect x="62" y="31" width="36" height="23" rx="3" fill="#49677e"/><path d="M80 54V59H67 93" stroke="#49677e" strokeWidth="3"/></>}</>}</svg>;
 if(["sun","rain","snow"].includes(kind))return <svg viewBox="0 0 120 90" aria-hidden="true"><rect width="120" height="90" rx="12" fill={kind==="sun"?"#d9f1ff":"#cddce8"}/>{kind==="sun"?<g><circle cx="60" cy="43" r="20" fill="#f4c452"/>{Array.from({length:8},(_,i)=><path key={i} d="M60 8V18" stroke="#d69c30" strokeWidth="4" strokeLinecap="round" transform={`rotate(${i*45} 60 43)`}/>)}</g>:<><path d="M22 43Q9 22 36 23Q49 0 69 20Q99 13 101 43Z" fill="#8297ac"/>{[35,60,85].map(x=>kind==="rain"?<path key={x} d={`M${x} 50l-6 20`} stroke="#367faf" strokeWidth="5" strokeLinecap="round"/>:<text key={x} x={x} y="70" fontSize="20" textAnchor="middle" fill="#fff">✻</text>)}</>}</svg>;
 if(["head","arm","leg"].includes(kind))return <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="20" r="13" fill={kind==="head"?"#d18b5e":"#c5d1dc"} stroke={kind==="head"?"#96532e":"#8596a7"} strokeWidth="2"/><rect x="35" y="36" width="30" height="30" rx="8" fill="#c5d1dc"/><path d="M35 42L19 66M65 42L81 66" stroke={kind==="arm"?"#d18b5e":"#a5b5c3"} strokeWidth="12" strokeLinecap="round"/><path d="M42 64L36 91M58 64L64 91" stroke={kind==="leg"?"#d18b5e":"#a5b5c3"} strokeWidth="12" strokeLinecap="round"/></svg>;

 if(kind==="table")return <svg viewBox="0 0 100 80" aria-hidden="true"><rect x="8" y="24" width="84" height="12" rx="4" fill="#9c714d"/><path d="M19 36V71M81 36V71" stroke="#795638" strokeWidth="9"/></svg>;
 if(kind==="badge")return <svg viewBox="0 0 100 80" aria-hidden="true"><rect x="12" y="15" width="76" height="55" rx="8" fill="#dceafa" stroke="#557a97"/><circle cx="32" cy="37" r="10" fill="#b98259"/><path d="M21 57Q32 42 43 57" fill="#507c9b"/><path d="M50 32H77M50 43H77M50 54H68" stroke="#557a97" strokeWidth="3"/></svg>;
 return <span className="visual-object-symbol" aria-hidden="true">{icons[kind]||"•"}</span>;
}
function ClockWorkshop({target,solved,onCheck}){
 const [hour,setHour]=useState(12),[minute,setMinute]=useState(0);
 const [hourTurn,setHourTurn]=useState(0),[minuteTurn,setMinuteTurn]=useState(0);
 function shiftHour(delta){setHour(n=>(n-1+delta+12)%12+1);setHourTurn(n=>n+delta*30);}
 function shiftMinute(delta){setMinute(n=>(n+delta*15+60)%60);setMinuteTurn(n=>n+delta*90);}

 const point=(degrees,length)=>[60+Math.sin(degrees*Math.PI/180)*length,60-Math.cos(degrees*Math.PI/180)*length];

 return <div className="starter-clock-workshop" data-solved={solved}>
 <svg viewBox="0 0 120 120" role="img" aria-label={`Clock showing ${hour}:${String(minute).padStart(2,"0")}`}><circle cx="60" cy="60" r="56" fill="#fffdf3" stroke="#365875" strokeWidth="3"/>{Array.from({length:12},(_,i)=>i+1).map(n=>{const p=point(n*30,46);return <text key={n} x={p[0]} y={p[1]} textAnchor="middle" dominantBaseline="central" fontSize="9" fill="#23394d">{n}</text>;})}<path className="a1-clock-hand" d="M60 60V33" style={{transform:`rotate(${hourTurn+minute*.5}deg)`}} stroke="#23394d" strokeWidth="5" strokeLinecap="round"/><path className="a1-clock-hand" d="M60 60V20" style={{transform:`rotate(${minuteTurn}deg)`}} stroke="#b55743" strokeWidth="3" strokeLinecap="round"/><circle cx="60" cy="60" r="3" fill="#23394d"/></svg>
 <div className="starter-clock-controls"><div><label>Stunde / hour <output>{hour}</output></label><button type="button" disabled={solved} aria-label="Previous hour" onClick={()=>shiftHour(-1)}>−</button><button type="button" disabled={solved} aria-label="Next hour" onClick={()=>shiftHour(1)}>+</button></div><div><label>Minute <output>{String(minute).padStart(2,"0")}</output></label><button type="button" disabled={solved} aria-label="Previous quarter hour" onClick={()=>shiftMinute(-1)}>−</button><button type="button" disabled={solved} aria-label="Next quarter hour" onClick={()=>shiftMinute(1)}>+</button></div></div>
 {!solved&&<button type="button" onClick={()=>onCheck(hour===target[0]&&minute===target[1])}>Check clock</button>}</div>;
}
export default function A1StarterWorld({id,storageKey}){
 const world=A1_STARTER[id];
 const [round,setRound]=useState(0),[chosen,setChosen]=useState(null),[tiles,setTiles]=useState([]),[errors,setErrors]=useState(0),[wrong,setWrong]=useState(false),[solved,setSolved]=useState(false),[replay,setReplay]=useState(0),[saveFailed,setSaveFailed]=useState(false);
 const advanced=useRef(null);
 const current=world.rounds[round],done=!current;
 useEffect(()=>{if(done&&storageKey&&!saveGameStars(storageKey,id,starsForErrors(errors)))setSaveFailed(true);},[done,storageKey,id,errors]);
 function pick(i){if(solved)return;setChosen(i);const ok=i===current.answer;playAnswer(ok);setSolved(ok);setWrong(!ok);if(!ok)setErrors(n=>n+1);}
 function checkClock(ok){playAnswer(ok);setSolved(ok);setWrong(!ok);if(!ok)setErrors(n=>n+1);}
 function check(){const ok=tiles.length===current.target.length&&tiles.every((i,j)=>current.tiles[i]===current.target[j]);playAnswer(ok);setSolved(ok);setWrong(!ok);if(!ok)setErrors(n=>n+1);}
 function clear(){setChosen(null);setTiles([]);setWrong(false);setSolved(false);}
 function next(){if(!solved||advanced.current===round)return;advanced.current=round;playAdvance(round===world.rounds.length-1);clear();setRound(n=>n+1);}
 function restart(){advanced.current=null;clear();setRound(0);setErrors(0);setReplay(n=>n+1);setSaveFailed(false);}
 const ordered=items=>items.map((_,i)=>(i+replay)%items.length);
 return <section className="world-mission a1-starter-world" data-world-kind={world.kind} data-solved={solved} lang="de" aria-label={world.name}>
 <header><small>A1 · {world.icon} · Visual mission</small><h2>{world.name}</h2><GameProgress value={round} max={world.rounds.length} label="Mission progress"/></header>
 {done?<div role="status" className="interview-result a1-mission-finale" data-finale={world.kind}><span className="a1-finale-icon" aria-hidden="true">{world.icon}</span><h3>Sehr gut gemacht!</h3><p>{"★".repeat(starsForErrors(errors))+"☆".repeat(3-starsForErrors(errors))} · Mission complete</p><button type="button" onClick={restart}>Play again</button></div>:<>
 {world.kind==="letter"&&<div className="starter-letter"><small>AN: Frau Müller</small>{world.rounds.slice(0,round+(solved?1:0)).map((r,i)=><p key={i}>{r.reply}</p>)}<span aria-hidden="true">✉</span></div>}
 {world.kind==="negation"&&round===0&&<div className="starter-shelf" aria-label="Shelf with a book, an empty space and a bag"><span>📕</span><span className="starter-empty">?</span><span>🎒</span></div>}
 {world.kind==="greetings"&&<School time={current.time} person={current.person} say={solved?current.reply:current.say} solved={solved}/>}
 <div key={round} className="interview-dialogue game-step-enter"><small>Round {round+1} / {world.rounds.length}</small><p>{current.prompt}</p><small lang="en">{current.hint}</small><GameListen text={current.prompt}/></div>
 {current.clock?<ClockWorkshop key={round+":"+replay} target={current.clock} solved={solved} onCheck={checkClock}/>:current.tiles?<><div className="starter-tile-tray" aria-label="Your answer">{tiles.length?tiles.map(i=><button type="button" key={i} disabled={solved} aria-label={"Remove "+current.tiles[i]} onClick={()=>{setTiles(old=>old.filter(j=>j!==i));setWrong(false);}}>{current.tiles[i]}</button>):<span>Tap the tiles below.</span>}</div><div className="starter-tile-bank">{ordered(current.tiles).map(i=><button key={i} type="button" disabled={solved||tiles.includes(i)||tiles.length>=current.target.length} onClick={()=>{setTiles(old=>[...old,i]);setWrong(false);}}>{current.tiles[i]}</button>)}</div>{!solved&&<button type="button" disabled={tiles.length!==current.target.length} onClick={check}>Check</button>}</>:current.objects?<div className="visual-mission-grid">{ordered(current.objects).map(i=><button type="button" className="visual-mission-object" data-object-kind={current.objects[i][0]} data-correct={solved&&chosen===i} key={i} aria-pressed={chosen===i} disabled={solved} onClick={()=>pick(i)}><ObjectArt kind={current.objects[i][0]}/><strong>{current.objects[i][1]}</strong></button>)}</div>:<div className="decision-options">{ordered(current.options).map(i=><button type="button" key={i} aria-pressed={chosen===i} disabled={solved} onClick={()=>pick(i)}>{current.options[i]}</button>)}</div>}
 {wrong&&<p role="status">Try again. {current.hint}</p>}
 {solved&&<div className="interview-result"><p role="status">Richtig! {current.reply}</p><button type="button" onClick={next}>{round===world.rounds.length-1?"Finish mission":"Next round"}</button></div>}
 </>}{saveFailed&&<p>Progress could not be saved on this device.</p>}<small lang="en">Optional classroom practice · no grades · temporary progress</small></section>;
}
