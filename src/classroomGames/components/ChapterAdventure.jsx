import { playAdvance } from "./gameAudio.js";
import { classroomStorage as localStorage } from "../classroomStorage.js";
import React,{useState} from "react";
import CityAvatar from "./CityAvatar";
import {CHARACTERS,getCharacter} from "../data/falowenSupermarket";
import CitySupermarket from "./CitySupermarket";
import CityLocationAdventure from "./CityLocationAdventure";
import ChapterDirectionsGame from "./ChapterDirectionsGame";
import "./CampusGamesPage.css";

const noOp=()=>{};
export {CHAPTER_ADVENTURES} from "../data/curriculumGameMetadata";
export default function ChapterAdventure({kind,storageKey,identity}){
  const [character,setCharacter]=useState(()=>{
    try{return getCharacter(localStorage.getItem(storageKey+":character")).id;}catch{return "kwame";}
  });
  const [started,setStarted]=useState(false);
  function choose(id){setCharacter(id);try{localStorage.setItem(storageKey+":character",id);}catch{}}
  const legacy=identity.startsWith("A1-");
  const saveKey=legacy?(kind==="directions"?storageKey:storageKey+":"+kind+":v1"):storageKey+":"+identity+":"+kind+":v1";
  return <section className="chapter-adventure" aria-label="Chapter adventure">
    {!started?<div className="city-character-picker"><h3>Wähle deine Spielfigur</h3><div>{CHARACTERS.map(c=><button type="button" key={c.id} className="city-character city-secondary" aria-pressed={c.id===character} onClick={()=>choose(c.id)}><CityAvatar character={c.id}/><span>{c.name}</span></button>)}</div><button type="button" onClick={()=>{playAdvance(false);setStarted(true);}}>Abenteuer starten</button></div>:
    kind==="directions"?<ChapterDirectionsGame storageKey={saveKey} character={character}/>:
    kind==="shop"?<CitySupermarket storageKey={saveKey} character={character} onBest={noOp}/>:
    <CityLocationAdventure kind={kind} storageKey={saveKey} character={character} onBest={noOp}/>}
  </section>;
}
