import React from "react";
import "./B1DecisionExperience.css";

export function B1Story({world,history,selected}){
 return <section className="b1-story" aria-label="Dein Spielverlauf">
 <ol>{world.rounds.map((round,i)=><li key={i} data-state={i<history.length?"confirmed":i===history.length?"current":"waiting"}>
 <span aria-hidden="true">{i<history.length?"✓":i+1}</span><div><strong>{round.title}</strong>{i<history.length&&<p>{history[i][2]}</p>}{i===history.length&&selected&&<small>Vorschau · noch nicht bestätigt</small>}</div></li>)}</ol>
 </section>;
}
export function B1Impact({labels,choice}){
 return <div className="b1-impact" aria-label="Auswirkungen dieser Wahl">
 {labels.map((label,i)=><span key={label} data-direction={Math.sign(choice[1][i])}>{label}: <strong>{choice[1][i]>0?"+":""}{choice[1][i]}</strong></span>)}
 </div>;
}
export function B1SpeakingCoach(){
 return <details className="b1-speaking-coach"><summary>Redemittel zum Begründen und Verhandeln</summary>
 <p>Ich würde …, weil …</p><p>Ich verstehe deinen Vorschlag, aber …</p><p>Wir könnten uns darauf einigen, dass …</p><p>Wenn wir …, dann …</p>
 <small>Sprich frei. Deine Antwort wird nicht aufgenommen oder bewertet.</small></details>;
}
