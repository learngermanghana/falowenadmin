import { useState } from "react";
import { A1_DAY1_QUIZ } from "../data/a1Day1Classroom.js";
import "./A1Day7TeachingStage.css";

function Cards({items}) {
  return <div className="a1-day7-three">{items.map(([title,detail],i)=><article key={title} className={"a1-day7-"+["blue","teal","violet"][i%3]}><strong>{title}</strong><small>{detail}</small></article>)}</div>;
}
function Page({title,section,lead,children}) {
  return <section className="a1-day7-page"><span className="a1-day7-kicker">A1 · Day 1 · {section}</span><h1>{title}</h1><p className="a1-day7-lead">{lead}</p>{children}</section>;
}
function Quiz(){
  const [index,setIndex]=useState(0),[selected,setSelected]=useState(-1),[revealed,setRevealed]=useState(false);
  const [prompt,options,answer,reason]=A1_DAY1_QUIZ[index];
  const move=delta=>{setIndex(i=>i+delta);setSelected(-1);setRevealed(false);};
  return <Page title="Welche Antwort passt?" section={"Wissenstest · "+(index+1)+"/"+A1_DAY1_QUIZ.length} lead="Choose a greeting or response before revealing the answer.">
    <div className="a1-day7-drill"><strong className="a1-day7-big">{prompt}</strong><div className="a1-day7-choice-row" role="group" aria-label="Antwort auswählen">{options.map((v,i)=><button type="button" key={v} aria-pressed={selected===i} className={selected===i?"is-selected":""} onClick={()=>{setSelected(i);setRevealed(false);}}>{v}</button>)}</div><div className="a1-day7-actions"><button type="button" className="a1-day7-outline" disabled={index===0} onClick={()=>move(-1)}>Zurück</button><button type="button" className="a1-day7-action" aria-expanded={revealed} onClick={()=>setRevealed(v=>!v)}>{revealed?"Antwort verbergen":"Antwort zeigen"}</button><button type="button" className="a1-day7-outline" disabled={index===A1_DAY1_QUIZ.length-1} onClick={()=>move(1)}>Weiter</button></div>{revealed&&<div className="a1-day7-answer" role="status"><strong>{options[answer]}</strong><small>{selected<0?"":selected===answer?"Richtig! ":"Noch einmal prüfen. "}{reason}</small></div>}</div>
  </Page>;
}
export default function A1Day1TeachingStage({step}){
  switch(step){
    case "intro":return <Page title="Hallo! Wie geht es dir?" section="Einführung" lead="Today you will greet someone, ask how they are and say goodbye."><Cards items={[["Hallo!","Hello!"],["Wie geht es dir?","How are you?"],["Tschüss!","Bye!"]]}/></Page>;
    case "greetings":return <Page title="Welche Begrüßung passt?" section="Begrüßung" lead="Choose a greeting for the time of day. The times are examples, not fixed rules."><Cards items={[["☀ Guten Morgen!","07:00 · Good morning"],["Guten Tag!","14:00 · Good day"],["Guten Abend!","19:00 · Good evening"],["Hallo!","Hello · informal"]]}/><div className="a1-day7-rule">Gute Nacht is a farewell, not a normal evening greeting.</div></Page>;
    case "farewells":return <Page title="Auf Wiedersehen!" section="Verabschiedung" lead="Choose the farewell that fits the situation."><Cards items={[["Tschüss!","Bye · informal"],["Auf Wiedersehen!","Goodbye · neutral or formal"],["Gute Nacht!","Good night · before sleeping"]]}/></Page>;
    case "register":return <Page title="Du oder Sie?" section="Anrede" lead="Use du with friends and Sie in formal situations."><div className="a1-day7-compare"><article><span>Informell · ein Freund</span><strong>Hallo!<br/>Wie geht es dir?</strong></article><article><span>Formell · eine unbekannte Person</span><strong>Guten Tag!<br/>Wie geht es Ihnen?</strong></article></div><div className="a1-day7-rule">du → dir · Sie → Ihnen</div></Page>;
    case "feelings":return <Page title="Wie geht es dir?" section="Wohlbefinden" lead="Listen, repeat and choose how you feel today."><Cards items={[["Sehr gut!","Very well"],["Mir geht es gut, danke.","I am well, thank you."],["Es geht.","So-so"],["Mir geht es nicht so gut.","I am not doing so well."],["Ich bin müde.","I am tired."]]}/></Page>;
    case "dialogue":return <Page title="Jetzt sprechen wir!" section="Partnerübung" lead="Read together, switch roles and then try without looking."><div className="a1-day7-compare"><article><span>Informell</span><strong>A: Hallo! Wie geht es dir?<br/>B: Gut, danke. Und dir?<br/>A: Sehr gut. Tschüss!</strong></article><article><span>Formell</span><strong>A: Guten Tag! Wie geht es Ihnen?<br/>B: Gut, danke. Und Ihnen?<br/>A: Sehr gut. Auf Wiedersehen!</strong></article></div></Page>;
    case "practice":return <Quiz/>;
    default:return null;
  }
}
