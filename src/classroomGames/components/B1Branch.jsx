import React from "react";
import GameListen from "./GameListen";
import "./B1Branch.css";

// Branches are additional oral practice, not changes to authored scenario scores.
export function branchFor(labels,choice){
 if(!choice)return null;
 const values=choice[1],min=Math.min(...values),max=Math.max(...values);
 const focus=labels.filter((_,i)=>values[i]===min).join(", ");
 const strengths=labels.filter((_,i)=>values[i]===max).join(", ");
 if(min<0)return {kind:"repair",title:"Ein Problem lösen",prompt:"Bei "+focus+" ist ein Nachteil entstanden. Wie möchtest du darauf reagieren?",options:["Ich spreche das Problem an und schlage eine Änderung vor.","Ich frage nach den Bedürfnissen der anderen und suche eine Alternative."],replies:["Du eröffnest ein Gespräch über eine konkrete Änderung.","Du sammelst weitere Informationen für eine gemeinsame Lösung."]};
 if(max-min>=2)return {kind:"negotiate",title:"Einen Kompromiss aushandeln",prompt:"Deine Wahl stärkt "+strengths+". Wie kannst du auch "+focus+" berücksichtigen?",options:["Ich schlage einen Kompromiss vor, der beide Seiten berücksichtigt.","Ich erkläre meine Priorität und frage nach einem Gegenvorschlag."],replies:["Ihr prüft eine gemeinsame Lösung.","Die andere Seite erhält Raum für einen eigenen Vorschlag."]};
 return {kind:"develop",title:"Den Plan weiterentwickeln",prompt:"Deine Entscheidung hat ähnliche Auswirkungen auf die Spielbereiche. Was möchtest du als Nächstes klären?",options:["Ich vereinbare einen konkreten nächsten Schritt.","Ich frage, ob noch etwas unklar ist."],replies:["Ihr besprecht die Umsetzung des Plans.","Ihr klärt offene Fragen, bevor ihr weitermacht."]};
}
export function B1Branch({branch,answer,onChoose}){
 return <section className="b1-branch" data-path={branch.kind} aria-label="Dein neuer Gesprächsweg">
 <small>Zusätzliche Gesprächsübung · ohne Spielpunkte</small><h4>{branch.title}</h4><p>{branch.prompt}</p><GameListen text={branch.prompt}/>
 <div className="decision-options">{branch.options.map((option,i)=><button type="button" key={i} aria-pressed={answer===i} onClick={()=>onChoose(i)}>{option}</button>)}</div>
 {answer!==null&&<div className="b1-branch-response"><p>{branch.replies[answer]}</p><GameListen text={branch.replies[answer]}/><small>Sag deinen Vorschlag jetzt mit eigenen Worten.</small></div>}
 </section>;
}
export function B1AdventureReflection({history,branches}){
 return <section className="b1-adventure-reflection"><h4>Deine persönliche Sprechaufgabe</h4><p>Erzähle den Verlauf deines Spiels in drei bis fünf Sätzen.</p><ol>{history.map((choice,i)=><li key={i}><strong>{i===0?"Zuerst":i===history.length-1?"Zum Schluss":"Danach"}:</strong> {choice[0]}{branches[i]&&<p>{branches[i]}</p>}</li>)}</ol><p>Begründe eine Entscheidung mit „weil“ und erkläre, was du beim nächsten Mal anders machen würdest.</p><small>Frei sprechen · keine Aufnahme · keine Bewertung</small></section>;
}
