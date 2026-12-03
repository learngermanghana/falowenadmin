import React from "react";
import GameConversation from "./GameConversation";
import "./B2DebateExperience.css";
export function counterargument(labels,choice){
 if(!choice)return "Welche Voraussetzung muss erfüllt sein, damit dein Vorschlag funktioniert?";
 const min=Math.min(...choice[1]),max=Math.max(...choice[1]);
 const weakest=labels.filter((_,i)=>choice[1][i]===min).join(", ");
 if(min<0)return choice[2]+" Wie könntest du den Nachteil bei "+weakest+" begrenzen?";
 if(max-min>=2)return choice[2]+" Welche Zugeständnisse wären bei "+weakest+" vertretbar?";
 return choice[2]+" Welche Annahme müsste noch geprüft werden, bevor wir uns darauf einigen?";
}
export function B2DebateTable({world,round,selected}){
 return <section className="b2-debate-table" aria-label="Diskussionsrunde">
 <GameConversation speaker="Moderation" text={round.prompt}/>
 <GameConversation speaker="Kritische Perspektive" variant="customer" text={counterargument(world.labels,selected)} reaction={selected?"retry":"neutral"}/>
 <small>Fiktive Diskussionsimpulse · keine Sprachbewertung</small>
 </section>;
}
export function B2Argument({world,history,evidence=[]}){
 return <section className="b2-argument" aria-label="Dein Schlussplädoyer"><h4>Dein Schlussplädoyer</h4>
 <p>Verteidige deine Position in einer kurzen zusammenhängenden Stellungnahme.</p>
 <ol><li><strong>These:</strong> Meines Erachtens …</li><li><strong>Begründung:</strong> Dafür spricht, dass …</li><li><strong>Einwand:</strong> Zwar …, jedoch …</li><li><strong>Bedingung:</strong> Unter der Voraussetzung, dass …</li><li><strong>Fazit:</strong> Zusammenfassend lässt sich sagen, dass …</li></ol>
 <details><summary>Meine bestätigten Entscheidungen als Stichpunkte</summary><ol>{history.map((choice,i)=><li key={i}>{choice[0]}</li>)}</ol></details>
 {evidence.length>0&&<div><strong>Meine ausgewählten Prüfpunkte</strong><ul>{evidence.map(item=><li key={item}>{item}</li>)}</ul></div>}
 <p>{world.reflection}</p><small>Frei sprechen · keine Aufnahme · keine Note</small></section>;
}

export function evidenceCards(world){
 const source=world.evidence?.length?world.evidence:[world.intro];
 return source.map((text,i)=>({id:i,text,kind:text.startsWith("Offene Prüffrage:")?"question":"context"}));
}
export function B2Evidence({world,chosen,onToggle}){
 return <section className="b2-evidence" aria-label="Prüfakte"><h4>Prüfakte · Argumente vorbereiten</h4><small>{chosen.length} / {evidenceCards(world).length} ausgewählt</small>
 <p>Wähle die Angaben oder offenen Fragen, die du in deiner Stellungnahme verwenden möchtest.</p>
 <div className="b2-evidence-grid">{evidenceCards(world).map(card=><button type="button" key={card.id} data-evidence-kind={card.kind} aria-pressed={chosen.includes(card.text)} onClick={()=>onToggle(card.text)}><small>{card.kind==="question"?"Offene Frage":"Fiktive Ausgangslage"}</small><span>{card.text}</span><small>{chosen.includes(card.text)?"✓ Ausgewählt":"Auswählen"}</small></button>)}</div>
 <small>Eine Auswahl ist noch kein Beweis. Erkläre, was daraus folgt und was offenbleibt.</small></section>;
}
export function B2Comparison({world,round,selected}){
 const [index,setIndex]=React.useState(null);
 const other=index===null?null:round.choices[index];
 return <section className="b2-comparison" aria-label="Strategien vergleichen"><h4>Strategien vergleichen</h4><p>Vergleiche deine vorläufige Wahl mit einer Alternative, ohne deine Entscheidung zu ändern.</p>
 <div className="decision-options">{round.choices.map((choice,i)=>choice!==selected&&<button type="button" key={i} aria-pressed={index===i} onClick={()=>setIndex(i)}>{choice[0]}</button>)}</div>
 {other&&other!==selected&&<div className="b2-compare-values"><strong>Simulierte Auswirkungen · Wahl / Alternative</strong>{world.labels.map((label,i)=><div key={label}><span>{label}</span><b>{selected[1][i]}</b><b>{other[1][i]}</b></div>)}<p>{other[2]}</p><small>Vergleich verändert weder deine Wahl noch deine Spielwerte.</small></div>}
 </section>;
}
