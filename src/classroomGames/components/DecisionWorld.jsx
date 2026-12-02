import { playAdvance } from "./gameAudio.js";
import React,{useEffect,useState} from "react";
import {getDecisionWorld} from "../data/curriculumGameMetadata";
export {getDecisionWorld} from "../data/curriculumGameMetadata";
import {saveGameStars} from "../data/gameRewards";
import "./CurriculumGames.css";
import GameScene,{sceneKind} from "./GameScene";
import GameListen from "./GameListen";

export function decisionTotals(choices,count){
 return choices.reduce((total,c)=>total.map((n,i)=>n+c[1][i]),Array(count).fill(0));
}
export default function DecisionWorld({id,storageKey}){
 const world=getDecisionWorld(id);
 const [history,setHistory]=useState([]),[selected,setSelected]=useState(null),[saveFailed,setSaveFailed]=useState(false);
 const done=history.length===world.rounds.length;
 const round=world.rounds[history.length];
 const totals=decisionTotals(selected?[...history,selected]:history,world.labels.length);
 // A completion star is awarded for exploring the entire scenario, never for an opinion or self-reported speaking quality.
 useEffect(()=>{if(done&&storageKey&&!saveGameStars(storageKey,id,1))setSaveFailed(true);},[done,storageKey,id]);
 return <section className="world-mission decision-world" aria-label={world.title} lang="de">
 <header><small>{id.split(":")[0]} · Entscheidungssimulation</small><h2>{world.title}</h2><p>{world.intro}</p><progress aria-label="Spielrunde" value={history.length} max={world.rounds.length}/></header>
 <GameScene kind={sceneKind(id+" "+world.title)} active={Boolean(selected)||done}/>
 {world.evidence?.length>0&&<details className="decision-history" open><summary>Belegakte · fiktive Informationen</summary><ul>{world.evidence.map(item=><li key={item}>{item}</li>)}</ul></details>}
 <div className="decision-meters" aria-label="Simulierte Folgen">{world.labels.map((label,i)=><div key={label}><strong>{label}</strong><output>{totals[i]>0?"+":""}{totals[i]}</output><meter min={-3} max={world.rounds.length*3} value={totals[i]} aria-label={label}/></div>)}</div>
 {done?<><h3>Deine Bilanz</h3><p>Vergleiche die Folgen. Welche Priorität war dir besonders wichtig? Was würdest du beim nächsten Versuch anders machen?</p><ol>{history.map((c,i)=><li key={i}><strong>{world.rounds[i].title}</strong><p>{c[0]}</p><p>{c[2]}</p></li>)}</ol><div className="interview-dialogue"><strong>Begründe deine Entscheidung laut</strong><p>{world.reflection}</p><small>Deine gesprochene Antwort wird nicht aufgenommen oder bewertet.</small></div><p role="status">Mission abgeschlossen · 1 Teilnahmestern</p><button type="button" onClick={()=>{setHistory([]);setSelected(null);setSaveFailed(false);}}>Erneut spielen</button></>:<>
 <div className="interview-dialogue"><h3>{round.title}</h3><p>{round.prompt}</p>{history.length>0&&<details className="decision-history"><summary>Bisherige Entscheidungen</summary><ol>{history.map((c,i)=><li key={i}>{c[0]}</li>)}</ol></details>}<GameListen text={round.prompt}/></div><div className="decision-options">{round.choices.map(c=><button type="button" key={c[0]} aria-pressed={selected===c} disabled={Boolean(selected)} onClick={()=>setSelected(c)}>{c[0]}</button>)}</div>
 {selected&&<><div role="status" className="interview-dialogue"><strong>Folge deiner Entscheidung</strong><p>{selected[2]}</p></div><button type="button" className="city-secondary" onClick={()=>setSelected(null)}>Andere Entscheidung ausprobieren</button><button type="button" onClick={()=>{playAdvance(history.length===world.rounds.length-1);setHistory(old=>[...old,selected]);setSelected(null);}}>{history.length===world.rounds.length-1?"Bilanz ansehen":"Weiter"}</button></>}</>}
 {saveFailed&&<p>Der Spielstand konnte nicht gespeichert werden.</p>}<small>Fiktive Situation · freiwillig · ohne akademische Bewertung</small></section>;
}
