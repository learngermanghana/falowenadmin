import React,{useState} from "react";
import CurriculumGame from "../classroomGames/components/CurriculumGame.jsx";
import "./ClassroomGame.css";
import { playGameSound } from "../classroomGames/components/gameAudio.js";

// Game state is confined to the mounted class activity. The copied engines use
// a no-op storage adapter and a disabled recorder, never student identity.
export default function ClassroomGame({game,beforeGame=null,legacyForTest=false}){
 const [replay,setReplay]=useState(0);
 return <section className="classroom-current-game" aria-label="Classroom game" lang="de" onKeyDown={e=>e.stopPropagation()}>
  <header className="classroom-current-game-heading"><div><small>{game.level} · SPIEL · OHNE BEWERTUNG</small><h2>{game.title}</h2><p>Spielt gemeinsam. Begründet eure Entscheidungen. Kein Schülerkonto und keine Aufnahme erforderlich.</p></div><button type="button" onClick={()=>{playGameSound("click");setReplay(n=>n+1);}}>Neu starten</button></header>
  {beforeGame}
  <CurriculumGame key={game.identity+":"+replay} chapter={game.chapter} topic={game.topic} storageKey="classroom-session" legacyForTest={legacyForTest}/>
 </section>;
}
