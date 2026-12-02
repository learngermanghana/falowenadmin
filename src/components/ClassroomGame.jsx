import React, { useEffect, useRef, useState } from "react";
import PilotMission from "./PilotMission.jsx";
import { RIVER_ROUNDS } from "../data/classroomGames.js";
import "./ClassroomGame.css";

function playCue(kind, audioRef) {
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    const ctx = audioRef.current || (audioRef.current = new Audio());
    const notes = kind === "complete" ? [523,659,784,1047] : kind === "correct" ? [523,659,784] : kind === "retry" ? [330,262] : [440];
    const schedule = () => {
      if (audioRef.current !== ctx || ctx.state !== "running" || document.hidden) return;
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator(), gain = ctx.createGain();
        const t = ctx.currentTime + i * .1;
        osc.frequency.value = freq; gain.gain.setValueAtTime(.001,t);
        gain.gain.exponentialRampToValueAtTime(kind === "tap" ? .025 : .07,t+.012);
        gain.gain.exponentialRampToValueAtTime(.001,t+.14);
        osc.connect(gain);gain.connect(ctx.destination);
        osc.onended=()=>{osc.disconnect();gain.disconnect();};
        osc.start(t);osc.stop(t+.15);
      });
    };
    if (ctx.state === "running") schedule(); else ctx.resume().then(schedule).catch(()=>{});
  } catch { /* Audio is optional. */ }
}

function useSound() {
  const audio = useRef(null);
  const [muted,setMuted] = useState(()=>{try{return localStorage.getItem("falowen:classroom-game:muted")==="1";}catch{return false;}});
  const close = () => { const ctx=audio.current;audio.current=null;if(ctx)try{ctx.close().catch(()=>{});}catch{} };
  useEffect(()=>{const hide=()=>{if(document.hidden)close();};document.addEventListener("visibilitychange",hide);return()=>{document.removeEventListener("visibilitychange",hide);close();};},[]);
  const toggle=()=>{if(!muted)close();try{localStorage.setItem("falowen:classroom-game:muted",muted?"0":"1");}catch{}setMuted(!muted);};
  return { muted,toggle,cue:kind=>{if(!muted)playCue(kind,audio);} };
}

function choicesFor(step, round) {
  if(step.type==="pick"||step.type==="collect") {
    const choices=step.options || [];
    return round%2 ? [...choices].reverse() : [...choices.slice(1),choices[0]];
  }
  return step.type==="order" ? step.answer.map((text,index)=>({text,index})).reverse() : [];
}
function ChapterRound({step,round,cue,onNext}) {
  const [answer,setAnswer]=useState(null),[selected,setSelected]=useState([]),[typed,setTyped]=useState(""),[checked,setChecked]=useState(false);
  const choices=choicesFor(step,round);
  const correct=step.type==="pick"?answer===step.answer:step.type==="order"?selected.map(i=>step.answer[i]).join(" ")===step.answer.join(" "):step.type==="collect"?selected.length===step.answer.length&&step.answer.every(w=>selected.includes(w)):step.type==="number"?typed.trim()===step.answer:checked;
  const change=fn=>{fn();setChecked(false);cue("tap");};
  const check=()=>{setChecked(true);cue(correct?"correct":"retry");};
  const locked=checked&&correct;
  return <div className="classroom-game-round">
    <h2>{step.prompt}</h2>
    {step.type==="pick"&&<div className="classroom-game-options">{choices.map(option=><button key={option} type="button" aria-pressed={answer===option} disabled={locked} onClick={()=>change(()=>setAnswer(option))}>{option}</button>)}</div>}
    {step.type==="collect"&&<div className="classroom-game-options">{choices.map(option=><button key={option} type="button" aria-pressed={selected.includes(option)} disabled={locked} onClick={()=>change(()=>setSelected(old=>old.includes(option)?old.filter(x=>x!==option):[...old,option]))}>{option}</button>)}</div>}
    {step.type==="order"&&<><div className="classroom-game-sentence" aria-label="Dein Satz">{selected.length?selected.map(i=>step.answer[i]).join(" "):"Wählt die Wörter in der richtigen Reihenfolge."}</div><div className="classroom-game-options">{choices.map(({text,index})=><button type="button" key={index} disabled={locked||selected.includes(index)} onClick={()=>change(()=>setSelected(old=>[...old,index]))}>{text}</button>)}</div>{!locked&&<button type="button" onClick={()=>change(()=>setSelected([]))}>Satz zurücksetzen</button>}</>}
    {step.type==="number"&&<label>Deine Zahl <input inputMode="numeric" value={typed} disabled={locked} onChange={e=>{setTyped(e.target.value);setChecked(false);}}/></label>}
    {step.type==="oral"?<><p>Die Klasse antwortet zuerst mündlich.</p>{!checked&&<button type="button" onClick={()=>{setChecked(true);cue("tap");}}>Musterantwort zeigen</button>}{checked&&<div className="classroom-game-feedback" role="status">{step.model}</div>}</>:<>{!locked&&<button type="button" onClick={check}>Überprüfen</button>}{checked&&<div className={"classroom-game-feedback "+(correct?"correct":"retry")} role="status">{correct?"Richtig! "+step.feedback:"Noch nicht richtig. Versucht es noch einmal."}</div>}</>}
    {locked&&<button type="button" onClick={onNext}>Weiter →</button>}
  </div>;
}
function TopicRound({game,cue,onDone}) {
  const [selected,setSelected]=useState(null);
  const [sentence,setSentence]=useState([]);
  const correct=selected===game.suggested;
  const words=game.suggested.split(" "),size=Math.ceil(words.length/3);
  const chunks=Array.from({length:Math.ceil(words.length/size)},(_,i)=>words.slice(i*size,(i+1)*size).join(" "));
  const built=sentence.length===chunks.length;
  const builtCorrect=built&&sentence.every((v,i)=>v===i);
  const options=game.day%2?[game.alternative,game.suggested]:[game.suggested,game.alternative];
  return <div className="classroom-game-round">
    <h2>{game.situation}</h2><div className="classroom-game-options">{options.map(option=><button type="button" key={option} aria-pressed={selected===option} disabled={correct} onClick={()=>{setSelected(option);cue(option===game.suggested?"correct":"retry");}}>{option}</button>)}</div>
    {selected&&<div className={"classroom-game-feedback "+(correct?"correct":"retry")} role="status">{correct?"Gut entschieden! "+game.feedback:"Lest die Situation noch einmal. Welche Antwort passt?"}</div>}
    {correct&&game.level==="A2"&&<><h3>Satzwerkstatt</h3><p className="classroom-game-sentence">{sentence.map(i=>chunks[i]).join(" ")||"Wählt die Satzteile in der richtigen Reihenfolge."}</p><div className="classroom-game-options">{chunks.map((_,i)=>chunks.length-i-1).map(i=><button key={i} type="button" disabled={sentence.includes(i)} onClick={()=>{const next=[...sentence,i];setSentence(next);cue(next.length===chunks.length?(next.every((v,j)=>v===j)?"correct":"retry"):"tap");}}>{chunks[i]}</button>)}</div>{built&&!builtCorrect&&<button type="button" onClick={()=>setSentence([])}>Satz zurücksetzen</button>}</>}
    {correct&&(game.level!=="A2"||builtCorrect)&&<><p>{game.level==="B1"?"Begründet eure Entscheidung mit weil und nennt eine Alternative.":"Sagt den Satz laut und ändert ein Detail."}</p><button type="button" onClick={onDone}>Spiel abschließen</button></>}
  </div>;
}
function RiverGame({cue,onDone}) {
  const [round,setRound]=useState(0),[choice,setChoice]=useState(null),[totals,setTotals]=useState({river:0,trust:0});
  const task=RIVER_ROUNDS[round];
  return <div className="classroom-game-round"><p>Fluss: {totals.river} · Vertrauen: {totals.trust} · Runde {round+1}/{RIVER_ROUNDS.length}</p><h2>{task.title}</h2><p>{task.situation}</p><div className="classroom-game-options">{task.choices.map(item=><button key={item.label} type="button" disabled={!!choice} aria-pressed={choice===item} onClick={()=>{setChoice(item);cue(item.trust>0?"correct":"retry");setTotals(old=>({river:old.river+item.river,trust:old.trust+item.trust}));}}>{item.label}</button>)}</div>{choice&&<><div role="status" className="classroom-game-feedback">{choice.result}</div><button type="button" onClick={()=>{if(round+1===RIVER_ROUNDS.length)onDone();else{setRound(n=>n+1);setChoice(null);}}}>{round+1===RIVER_ROUNDS.length?"Spiel abschließen":"Weiter →"}</button></>}</div>;
}
export default function ClassroomGame({game}) {
  const [round,setRound]=useState(0),[done,setDone]=useState(false),[replay,setReplay]=useState(0);
  const {muted,toggle,cue}=useSound();
  const finish=()=>{cue("complete");setDone(true);};
  const reset=()=>{setDone(false);setRound(0);setReplay(n=>n+1);cue("tap");};
  return <section className="classroom-game" aria-label="Classroom game" lang="de" onKeyDown={e=>e.stopPropagation()}>
    <header><div><small>{game.level} · SPIEL · OHNE BEWERTUNG</small><h1>🎮 {game.title}</h1><p>Gemeinsam spielen: Erst antworten, dann die Lösung prüfen.</p></div><button type="button" aria-pressed={!muted} onClick={toggle}>{muted?"🔇 Sound off":"🔊 Sound on"}</button></header>
    {game.pilot?<div onClick={event=>{if(event.target.closest?.("button"))cue("tap");}}><PilotMission key={game.id+":"+replay} id={game.id} teacher/></div>:done?<div className="classroom-game-feedback correct" role="status"><h2>Sehr gut! Spiel abgeschlossen.</h2><p>Das war die letzte Folie der heutigen Lektion.</p><button type="button" onClick={reset}>Noch einmal spielen</button></div>:game.level==="A1"?<><progress value={round} max={game.steps.length} aria-label="Spielrunde"/><p>Runde {round+1} von {game.steps.length}</p><ChapterRound key={replay+":"+round} step={game.steps[round]} round={round} cue={cue} onNext={()=>{if(round+1===game.steps.length)finish();else{cue("tap");setRound(n=>n+1);}}}/></>:game.river?<RiverGame key={replay} cue={cue} onDone={finish}/>:<TopicRound key={replay} game={game} cue={cue} onDone={finish}/>}
  </section>;
}
