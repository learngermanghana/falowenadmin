import React,{useCallback,useEffect,useRef,useState} from "react";
import CityAvatar from "./CityAvatar";
import {getCharacter} from "../data/falowenSupermarket";
import useLocalSpeakingRecorder from "../hooks/useLocalSpeakingRecorder";

// Only use voices explicitly reported as local. No network-backed speech fallback.
export function localGermanVoice(voices=[]){
 return voices.find(v=>v.localService===true&&/^de(?:[-_]|$)/i.test(v.lang||""))||null;
}
export default function A1SpeakingStudio({step,onNext}){
 const config=step.speaking;
 const [mode,setMode]=useState("questions"),[reveal,setReveal]=useState(false);
 const [remaining,setRemaining]=useState(config.seconds),[running,setRunning]=useState(false);
 const [voice,setVoice]=useState(null),[speaking,setSpeaking]=useState(false),[voiceNotice,setVoiceNotice]=useState("");
 const deadline=useRef(null),utterance=useRef(null);
 const recorder=useLocalSpeakingRecorder();
 const {status,supported,url,error,start:record,stop:stopRecord,clear:clearRecord}=recorder;
 const busy=status==="requesting"||status==="recording"||status==="finishing";
 const stopVoice=useCallback(()=>{
  if(utterance.current){utterance.current.onend=null;utterance.current.onerror=null;window.speechSynthesis?.cancel();utterance.current=null;}
  setSpeaking(false);
 },[]);
 useEffect(()=>{
  if(!window.speechSynthesis||typeof window.SpeechSynthesisUtterance!=="function")return;
  const engine=window.speechSynthesis;
  const refresh=()=>setVoice(localGermanVoice(engine.getVoices()));
  refresh();engine.addEventListener?.("voiceschanged",refresh);
  return ()=>{engine.removeEventListener?.("voiceschanged",refresh);if(utterance.current){utterance.current.onend=null;utterance.current.onerror=null;engine.cancel();utterance.current=null;}};
 },[]);
 function play(text){
  if(!voice||busy||running)return;
  stopVoice();setVoiceNotice("");
  try{
   const u=new window.SpeechSynthesisUtterance(text);u.lang=voice.lang;u.voice=voice;u.rate=.82;
   utterance.current=u;setSpeaking(true);
   u.onend=()=>{if(utterance.current===u){utterance.current=null;setSpeaking(false);}};
   u.onerror=()=>{if(utterance.current===u){utterance.current=null;setSpeaking(false);setVoiceNotice("Voice playback is unavailable. Read the question instead.");}};
   document.dispatchEvent(new Event("falowen:game-listen"));
   window.speechSynthesis.speak(u);
  }catch{setSpeaking(false);setVoiceNotice("Voice playback is unavailable. Read the question instead.");}
 }
 const stopTimer=useCallback(()=>{deadline.current=null;setRunning(false);},[]);
 useEffect(()=>{
  const hide=()=>{if(document.visibilityState==="hidden"){clearRecord();stopTimer();stopVoice();}};
  const leave=()=>{clearRecord();stopTimer();stopVoice();};
  document.addEventListener("visibilitychange",hide);window.addEventListener("pagehide",leave);
  return ()=>{document.removeEventListener("visibilitychange",hide);window.removeEventListener("pagehide",leave);};
 },[clearRecord,stopTimer,stopVoice]);
 const beginTimer=useCallback(()=>{
  deadline.current=Date.now()+config.seconds*1000;setRemaining(config.seconds);setRunning(true);
 },[config.seconds]);
 useEffect(()=>{
  if(!running)return;
  const tick=()=>{
   if(deadline.current===null)return;
   const left=Math.max(0,Math.ceil((deadline.current-Date.now())/1000));setRemaining(left);
   if(left===0){stopTimer();if(status==="recording")stopRecord();}
  };
  const timer=setInterval(tick,200);
  return ()=>clearInterval(timer);
 },[running,status,stopRecord,stopTimer]);
 // The countdown starts only after permission is granted and capture actually begins.
 useEffect(()=>{if(status==="recording")beginTimer();else if(status==="ready"||status==="finishing")stopTimer();},[status,beginTimer,stopTimer]);
 function practise(){stopVoice();clearRecord();setReveal(false);beginTimer();}
 function startRecording(){stopVoice();stopTimer();setReveal(false);setRemaining(config.seconds);record(config.seconds);}
 function finishAttempt(){if(running){setRemaining(Math.max(0,Math.ceil((deadline.current-Date.now())/1000)));stopTimer();}if(status==="recording"||status==="requesting")stopRecord();}
 function reset(){stopVoice();stopTimer();clearRecord();setRemaining(config.seconds);setReveal(false);}
 function complete(){reset();onNext(true);}
 const promptText=config.intro+(mode==="questions"?" "+config.questions.join(" "):"");
 return <section className="city-dialogue a1-speaking-studio" aria-label="A1 speaking studio">
  <span className="city-eyebrow">SPRECHSTUDIO · OPTIONAL SELF-PRACTICE</span>
  <div className={"a1-speaking-partner "+(speaking?"is-speaking":"")}><CityAvatar character={config.partner} size={84} gesture={speaking?"talk":"idle"}/><div><strong>{getCharacter(config.partner).name} · {config.role}</strong><p lang="de">{config.intro}</p><small>{speaking?"Partner spricht …":"Gesprächspartner · scripted dialogue"}</small></div></div>
  <h3>{step.prompt}</h3>
  <div className="city-mode-picker" role="group" aria-label="Speaking practice mode"><button type="button" className="city-secondary" aria-pressed={mode==="questions"} onClick={()=>{stopVoice();setMode("questions");}} disabled={busy||running}>Guiding questions</button><button type="button" className="city-secondary" aria-pressed={mode==="keywords"} onClick={()=>{stopVoice();setMode("keywords");}} disabled={busy||running}>Keyword mode</button></div>
  {mode==="questions"?<ol className="a1-speaking-questions" lang="de">{config.questions.map((q,i)=><li key={q}><span>{q}</span>{voice&&<button type="button" className="city-secondary" aria-label={"Listen to question "+(i+1)} disabled={busy||running} data-game-silent="" onClick={()=>play(q)}>▶</button>}</li>)}</ol>:<div className="a1-speaking-keywords" lang="de">{config.keywords.map(k=><span key={k}>{k}</span>)}</div>}
  {voice?<button type="button" className="city-secondary" disabled={busy||running} data-game-silent="" onClick={()=>speaking?stopVoice():play(promptText)}>{speaking?"Stop voice":"Listen in German"}</button>:<p className="city-caption">German device voice unavailable. You can read the prompts and practise normally.</p>}
  {voiceNotice&&<p role="status">{voiceNotice}</p>}
  <div className="a1-speaking-clock"><span className="city-eyebrow">SPRECHZEIT</span><strong role="timer" aria-label="Speaking time remaining">{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,"0")}</strong><progress aria-label="Remaining speaking time" max={config.seconds} value={remaining}/><small>{remaining===0?"Zeit ist um. Review or try again.":"Speak naturally; the timer is optional."}</small></div>
  <div className="a1-speaking-actions">
   {!running&&!busy&&<button type="button" onClick={practise}>Start speaking timer</button>}
   {supported&&!running&&!busy&&<button type="button" className="city-secondary" data-game-silent="" onClick={startRecording}>Record locally</button>}
   {(running||status==="recording"||status==="requesting")&&<button type="button" data-game-silent="" onClick={finishAttempt}>{status==="requesting"?"Cancel microphone request":status==="recording"?"Stop recording":"Finish speaking"}</button>}
   {status==="finishing"&&<p role="status">Preparing local playback…</p>}
  </div>
  {status==="requesting"&&<p role="status">Allow microphone access to record, or cancel and practise without it.</p>}
  {status==="recording"&&<p className="a1-recording-indicator" role="status">● Recording locally · microphone active</p>}
  {error&&<p role="status">{error}</p>}
  {!supported&&<p className="city-caption">Classroom mode: speak together without recording. The speaking timer and model answer still work.</p>}
  {url&&<div className="a1-local-playback"><strong>Your recording</strong><audio controls src={url} preload="metadata"/><button type="button" className="city-secondary" onClick={()=>clearRecord()}>Delete recording</button></div>}
  <p className="city-caption">Classroom practice only. No recording, transcription or pronunciation score.</p>
  <button type="button" className="city-secondary" aria-expanded={reveal} disabled={busy||running} onClick={()=>setReveal(v=>!v)}>{reveal?"Hide example":"Show example answer"}</button>
  {reveal&&<><div className="city-npc" lang="de">{step.model}</div>{voice&&<button type="button" className="city-secondary" data-game-silent="" onClick={()=>speaking?stopVoice():play(step.model)}>{speaking?"Stop example audio":"Listen to example"}</button>}<p>{step.feedback}</p><button type="button" onClick={complete}>I practised · Continue</button></>}
  <button type="button" className="city-secondary" onClick={reset}>Try again</button>
 </section>;
}
