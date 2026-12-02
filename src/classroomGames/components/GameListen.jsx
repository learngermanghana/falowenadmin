import React,{useEffect,useState} from "react";

export function getLocalGermanVoice(voices=[]){
 return voices.find(v=>v.localService===true&&/^de(?:[-_]|$)/i.test(v.lang))||null;
}
export default function GameListen({text}){
 const [available,setAvailable]=useState(false),[message,setMessage]=useState("");
 useEffect(()=>{
  const synth=window.speechSynthesis;
  if(!synth||typeof window.SpeechSynthesisUtterance!=="function")return undefined;
  const refresh=()=>{try{setAvailable(Boolean(getLocalGermanVoice(synth.getVoices())));}catch{setAvailable(false);}};
  refresh();synth.addEventListener?.("voiceschanged",refresh);
  return ()=>{synth.removeEventListener?.("voiceschanged",refresh);};
 },[]);
 useEffect(()=>{
  setMessage("");
  const stop=()=>{try{window.speechSynthesis?.cancel();}catch{}};
  const hidden=()=>{if(document.hidden)stop();};
  document.addEventListener("visibilitychange",hidden);
  return ()=>{document.removeEventListener("visibilitychange",hidden);stop();};
 },[text]);
 function play(){
  try{
   const synth=window.speechSynthesis,voice=getLocalGermanVoice(synth.getVoices());
   if(!voice){setAvailable(false);return;}
   const utterance=new window.SpeechSynthesisUtterance(text);
   utterance.voice=voice;utterance.lang=voice.lang;utterance.rate=0.9;
   synth.cancel();synth.speak(utterance);setMessage("");
  }catch{setMessage("Audio nicht verfügbar. Lies den Text.");}
 }
 return <div className="game-listen" lang="de">{available&&text&&<button type="button" data-game-silent="" onClick={play}>🔊 Anhören (lokale Stimme)</button>}{!available&&<small>Lokales Audio nicht verfügbar.</small>}{message&&<small>{message}</small>}</div>;
}
