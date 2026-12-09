import React,{useEffect,useState} from "react";

export function getLocalGermanVoice(voices=[]){
 return getLocalVoice(voices, "de");
}
export function getLocalVoice(voices, language){
 return voices.find(v=>v.localService===true&&v.lang?.toLowerCase().split(/[-_]/)[0]===language)||null;
}
export default function GameListen({text, language="de"}){
 const swahili=language==="sw";
 const [available,setAvailable]=useState(false),[message,setMessage]=useState("");
 useEffect(()=>{
  const synth=window.speechSynthesis;
  if(!synth||typeof window.SpeechSynthesisUtterance!=="function")return undefined;
  const refresh=()=>{try{setAvailable(Boolean(getLocalVoice(synth.getVoices(),language)));}catch{setAvailable(false);}};
  refresh();synth.addEventListener?.("voiceschanged",refresh);
  return ()=>{synth.removeEventListener?.("voiceschanged",refresh);};
 },[language]);
 useEffect(()=>{
  setMessage("");
  const stop=()=>{try{window.speechSynthesis?.cancel();}catch{}};
  const hidden=()=>{if(document.hidden)stop();};
  document.addEventListener("visibilitychange",hidden);
  return ()=>{document.removeEventListener("visibilitychange",hidden);stop();};
 },[text,language]);
 function play(){
  try{
   const synth=window.speechSynthesis,voice=getLocalVoice(synth.getVoices(),language);
   if(!voice){setAvailable(false);return;}
   const utterance=new window.SpeechSynthesisUtterance(text);
   utterance.voice=voice;utterance.lang=voice.lang;utterance.rate=0.9;
   document.dispatchEvent(new Event("falowen:game-listen"));synth.cancel();synth.speak(utterance);setMessage("");
  }catch{setMessage(swahili?"Sauti haipatikani. Soma maandishi.":"Audio nicht verfügbar. Lies den Text.");}
 }
 return <div className="game-listen" lang={language}>{available&&text&&<button type="button" data-game-silent="" onClick={play}>{swahili?"🔊 Sikiliza":"🔊 Anhören (lokale Stimme)"}</button>}{!available&&<small>{swahili?"Hakuna sauti ya kifaa – someni maandishi.":"Keine lokale Stimme – bitte vorlesen."}</small>}{message&&<small>{message}</small>}</div>;
}
