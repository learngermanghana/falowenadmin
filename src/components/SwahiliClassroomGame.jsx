import React,{lazy,Suspense,useState} from "react";
import GameSoundFrame from "../classroomGames/components/GameSoundFrame.jsx";
import {playGameSound} from "../classroomGames/components/gameAudio.js";
import {A1_IMMERSIVE_SW} from "../classroomGames/data/swahili/immersiveA1.js";
import "../classroomGames/components/CampusGamesPage.css";
import "../classroomGames/components/CurriculumGames.css";
import "./ClassroomGame.css";
const Game=lazy(()=>import("../classroomGames/components/SwahiliA1Immersive.jsx"));
class GameBoundary extends React.Component{
 constructor(props){super(props);this.state={failed:false};}
 static getDerivedStateFromError(){return {failed:true};}
 render(){return this.state.failed?<p role="alert">Mchezo haukupakia. Anza tena.</p>:this.props.children;}
}
export default function SwahiliClassroomGame({day}){
 const [replay,setReplay]=useState(0),[expanded,setExpanded]=useState(false);
 if(!A1_IMMERSIVE_SW[day])return null;
 return <section className={"classroom-current-game sw-classroom-game"+(expanded?" sw-classroom-game-expanded":"")} lang="sw" aria-label="Mchezo wa darasani" onKeyDown={e=>{if(e.key==="Escape"&&expanded){e.preventDefault();setExpanded(false);}e.stopPropagation();}}>
 <header className="classroom-current-game-heading"><div><small>A1 · Mchezo · Bila alama</small><p>Chezeni pamoja. Elezeni majibu yenu. Hakuna alama za mwanafunzi.</p></div><div><button type="button" onClick={()=>{playGameSound("click");setReplay(n=>n+1);}}>Anza tena</button><button type="button" aria-pressed={expanded} onClick={()=>setExpanded(v=>!v)}>{expanded?"Funga mwonekano":"Panua mchezo"}</button></div></header>
 <GameSoundFrame language="sw" level="A1" day={day} className="curriculum-game-player city-games"><GameBoundary key={day+":"+replay}><Suspense fallback={<p role="status">Inapakia mchezo…</p>}><Game day={day}/></Suspense></GameBoundary></GameSoundFrame>
 </section>;
}
