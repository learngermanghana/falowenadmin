import React from "react";
import GameConversation from "./GameConversation";
import "./B2Strategy.css";

export function strategyChallenge(labels,history,totals){
 if(!history.length)return null;
 const low=Math.min(...totals),high=Math.max(...totals);
 const focus=labels.filter((_,i)=>totals[i]===low).join(", ");
 if(low<0)return {kind:"repair",title:"Neue Schwierigkeit",prompt:"Eine beteiligte Person möchte den Plan nicht mittragen, solange die Nachteile bei "+focus+" ungeklärt sind.",options:["Ich schlage eine konkrete Schutzmaßnahme vor.","Ich bitte um eine Unterbrechung, um Alternativen zu prüfen."],responses:["Die Fortsetzung hängt jetzt von einer Schutzmaßnahme ab.","Die Gruppe vereinbart, die Entscheidung erneut zu prüfen."]};
 if(high-low>=2)return {kind:"tradeoff",title:"Neue Verhandlungsbedingung",prompt:"Die andere Seite verlangt, dass auch "+focus+" berücksichtigt wird, bevor sie zustimmt.",options:["Ich biete ein Zugeständnis unter klaren Bedingungen an.","Ich begründe meine Priorität und bitte um ein Gegenangebot."],responses:["Ein bedingter Kompromiss steht zur Diskussion.","Die Verhandlung bleibt offen, bis ein Gegenangebot vorliegt."]};
 return {kind:"test",title:"Unerwarteter Einwand",prompt:"Die Gruppe ist grundsätzlich offen für den Plan, verlangt aber vor einer dauerhaften Umsetzung einen überprüfbaren Nachweis.",options:["Ich schlage einen zeitlich begrenzten Versuch mit klaren Kriterien vor.","Ich frage, welche Informationen für eine Entscheidung noch fehlen."],responses:["Die Gruppe diskutiert einen überprüfbaren Pilotversuch.","Vor einer endgültigen Entscheidung werden offene Fragen gesammelt."]};
}
export function B2StrategyChallenge({challenge,value,onChange}){
 return <section className="b2-strategy" data-challenge={challenge.kind} aria-label="Neue Verhandlungsbedingung"><h4>{challenge.title}</h4>
 <GameConversation speaker="Verhandlungspartner" text={challenge.prompt} variant="customer" reaction="retry"/>
 <div className="decision-options">{challenge.options.map((option,i)=><button key={i} type="button" aria-pressed={value===i} onClick={()=>onChange(i)}>{option}</button>)}</div>
 {value!==null&&<div className="b2-strategy-reply"><GameConversation speaker="Moderation" text={challenge.responses[value]}/></div>}
 <small>Zusätzliche fiktive Gesprächsübung · verändert keine Spielpunkte.</small></section>;
}
const fields=[["thesis","These","Meines Erachtens …"],["reason","Begründung","Dafür spricht, dass …"],["objection","Einwand","Zwar …, jedoch …"],["condition","Bedingung","Unter der Voraussetzung, dass …"],["conclusion","Fazit","Zusammenfassend lässt sich sagen, dass …"]];
export function B2ArgumentBoard({notes,onNote,history,evidence,finished}){
 return <details className="b2-argument-board" open={finished||undefined}><summary>Argumente ordnen · freiwillige Notizen</summary>
 <p>Notiere Stichpunkte für deine mündliche Stellungnahme. Deine Eingaben bleiben nur in diesem Spiel.</p>
 {fields.map(([id,label,placeholder])=><label key={id}>{label}<textarea rows={2} maxLength={500} value={notes[id]||""} placeholder={placeholder} onChange={e=>onNote(id,e.target.value)}/></label>)}
 {history.length>0&&<div><strong>Bestätigte Entscheidungen</strong><ul>{history.map((choice,i)=><li key={i}>{choice[0]}</li>)}</ul></div>}
 {evidence.length>0&&<div><strong>Ausgewählte Prüfpunkte</strong><ul>{evidence.map(item=><li key={item}>{item}</li>)}</ul></div>}
 <small>Keine automatische Bewertung oder Übertragung deiner Notizen.</small></details>;
}
export function B2StrategyOutcome({labels,totals,responses}){
 const low=Math.min(...totals),high=Math.max(...totals);
 const kind=low<0?"open":high-low>=2?"tradeoff":"balanced";
 return <section className="b2-strategy-outcome" data-outcome={kind} aria-label="Strategische Bilanz"><h4>{kind==="open"?"Offene Risiken":kind==="tradeoff"?"Prioritäten und Zielkonflikte":"Ähnliche Auswirkungen"}</h4>
 <div className="b2-strategy-values">{labels.map((label,i)=><span key={label}>{label}: <b>{totals[i]>0?"+":""}{totals[i]}</b></span>)}</div>
 <p>{kind==="open"?"Einige Spielwerte sind negativ. Erkläre, wie du die Folgen begrenzen würdest.":kind==="tradeoff"?"Deine Strategie hat unterschiedliche Auswirkungen. Begründe, welche Priorität du gesetzt hast.":"Die Spielwerte liegen nahe beieinander. Welche Informationen fehlen noch?"}</p>
 {responses.some(Boolean)&&<ul>{responses.filter(Boolean).map((reply,i)=><li key={i}>{reply}</li>)}</ul>}
 <small>Spielsimulation, keine Sprachbewertung und kein Nachweis eines realen Erfolgs.</small></section>;
}

const icons={travel:"🧳",friends:"🤝",media:"📰",office:"💼",classroom:"📚",mobility:"🚲",forms:"📋",river:"🌿",rail:"🚆",housing:"🏠",cinema:"🎬",team:"🤝",restaurant:"🍽️",onlineShop:"🛍️"};
export function B2Dashboard({labels,confirmed,preview,history,rounds,kind,done}){
 return <section className="b2-dashboard" aria-label="Strategieübersicht" data-done={done}>
 <div className="b2-dashboard-heading"><span aria-hidden="true">{icons[kind]||"🧭"}</span><strong>{done?"Strategische Mission abgeschlossen":"Dein Strategieverlauf"}</strong><small>{history.length}/{rounds.length}</small></div>
 <div className="b2-dashboard-rounds">{rounds.map((round,i)=><span key={i} data-state={i<history.length?"confirmed":i===history.length?"current":"pending"}>{i<history.length?"✓ ":""}{round.title}</span>)}</div>
 {labels.map((label,i)=>{const min=Math.min(0,...rounds.map(r=>Math.min(...r.choices.map(c=>c[1][i]))))*rounds.length,max=Math.max(1,...rounds.map(r=>Math.max(...r.choices.map(c=>c[1][i]))))*rounds.length;const scale=n=>Math.max(0,Math.min(100,(n-min)/(max-min)*100));const zero=scale(0),a=scale(confirmed[i]),b=scale(preview[i]);return <div className="b2-dashboard-row" key={label}><strong>{label}</strong><small>{confirmed[i]} bestätigt{preview[i]!==confirmed[i]?" · "+preview[i]+" Vorschau":""}</small><div className="b2-dashboard-track" aria-hidden="true"><i style={{left:zero+"%"}}/><span className="b2-dashboard-confirmed" style={{left:Math.min(zero,a)+"%",width:Math.abs(a-zero)+"%"}}/><span className="b2-dashboard-preview" style={{left:Math.min(a,b)+"%",width:Math.abs(b-a)+"%"}}/></div></div>;})}
 <small>Durchgehend: bestätigt · gestreift: Vorschau · keine Note</small>
 </section>;
}
