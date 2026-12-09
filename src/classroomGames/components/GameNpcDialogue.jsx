import React,{useCallback,useEffect,useRef,useState} from "react";
import CityAvatar from "./CityAvatar";
import {getLocalVoice} from "./GameListen";
import "./GameNpcDialogue.css";

export default function GameNpcDialogue({speaker,line,character="amina",reaction="neutral",reply=false,greeting=false,language="de"}){
 const sw=language==="sw";
 const [voice,setVoice]=useState(null),[speaking,setSpeaking]=useState(false),[failed,setFailed]=useState(false);
 const active=useRef(null);
 const stop=useCallback(()=>{
  if(active.current){const u=active.current;active.current=null;u.onend=null;u.onerror=null;try{window.speechSynthesis?.cancel();}catch{}}
 },[]);
 useEffect(()=>{
  const synth=window.speechSynthesis;
  if(!synth||typeof window.SpeechSynthesisUtterance!=="function")return;
  const refresh=()=>{try{setVoice(getLocalVoice(synth.getVoices(),language));}catch{setVoice(null);}};
  refresh();synth.addEventListener?.("voiceschanged",refresh);
  return()=>synth.removeEventListener?.("voiceschanged",refresh);
 },[language]);
 useEffect(()=>{
  setSpeaking(false);setFailed(false);
  const hide=()=>{if(document.hidden){stop();setSpeaking(false);}};
  const pagehide=()=>{stop();setSpeaking(false);};
  const otherSpeech=e=>{if(e.detail!==active){stop();setSpeaking(false);}};
  document.addEventListener("visibilitychange",hide);window.addEventListener("pagehide",pagehide);document.addEventListener("falowen:npc-speech",otherSpeech);
  return()=>{stop();document.removeEventListener("visibilitychange",hide);window.removeEventListener("pagehide",pagehide);document.removeEventListener("falowen:npc-speech",otherSpeech);};
 },[line,language,stop]);
 function play(){
  if(speaking){stop();setSpeaking(false);return;}
  try{
   const synth=window.speechSynthesis,local=getLocalVoice(synth.getVoices(),language);
   if(!local){setVoice(null);return;}
   document.dispatchEvent(new CustomEvent("falowen:npc-speech",{detail:active}));
   stop();synth.cancel();
   const u=new window.SpeechSynthesisUtterance(line);u.voice=local;u.lang=local.lang;u.rate=.9;
   active.current=u;
   u.onend=()=>{if(active.current===u){active.current=null;setSpeaking(false);}};
   u.onerror=()=>{if(active.current===u){active.current=null;setSpeaking(false);setFailed(true);}};
   document.dispatchEvent(new Event("falowen:game-listen"));
   u.onstart=()=>{if(active.current===u)setSpeaking(true);};
   setFailed(false);setSpeaking(true);synth.speak(u);
  }catch{stop();setSpeaking(false);setFailed(true);}
 }
 return <div className="city-npc game-npc-dialogue" data-reaction={reaction} data-speaking={speaking} data-reply={reply}>
  <CityAvatar character={character} size={60} gesture={speaking?"talk":greeting?"wave":"idle"} expression={reaction}/>
  <div className="game-npc-bubble"><strong>{speaker}</strong><p lang={language}>{line}</p>
   {voice&&<button type="button" className="city-secondary" data-game-silent="" onClick={play}>{speaking?(sw?"Simamisha sauti":"Audio stoppen"):(sw?"Sikiliza":"Anhören")}</button>}
   {!voice&&<small>{sw?"Hakuna sauti ya kifaa – someni maandishi.":"Keine lokale Stimme – bitte vorlesen."}</small>}
   {failed&&<small>{sw?"Sauti haipatikani. Soma maandishi.":"Audio nicht verfügbar. Lies den Text."}</small>}
  </div>
 </div>;
}
