import React from "react";
import GameConversation from "./GameConversation";
import "./C1AcademicLab.css";

const categories=[["evidence","Angabe aus der Akte"],["claim","Zu prüfende Behauptung"],["limit","Grenze der Aussagekraft"]];
export function C1EvidenceLab({world,annotations,onAnnotate}){
 return <section className="c1-academic-lab" aria-label="Quellenanalyse">
 <h4>Quellenanalyse · fiktive Fallakte</h4><p>Ordne die Aussagen ein. Begründe deine Zuordnung mündlich: Eine Angabe in der Akte ist nicht automatisch ein Beweis für eine Ursache.</p>
 <div className="c1-evidence-grid">{(world.evidence||[world.intro]).map((item,i)=><div className="c1-evidence-card" key={i} data-annotated={Boolean(annotations[i])}><small>Auszug {i+1}</small><p>{item}</p><div className="c1-category-options" role="group" aria-label={"Einordnung Auszug "+(i+1)}>{categories.map(([id,label])=><button type="button" key={id} aria-pressed={annotations[i]===id} onClick={()=>onAnnotate(i,annotations[i]===id?null:id)}>{label}</button>)}</div></div>)}</div>
 <small>Eigene Einordnung · keine automatische Korrektur oder Bewertung.</small>
 </section>;
}
export function expertQuestion(labels,choice){
 if(!choice)return "Welche Schlussfolgerung lässt sich anhand der Fallakte tatsächlich vertreten?";
 const low=Math.min(...choice[1]),high=Math.max(...choice[1]);
 const weakest=labels.filter((_,i)=>choice[1][i]===low).join(", ");
 return high-low>=2?"Wie ließe sich der Zielkonflikt bei "+weakest+" begrenzen, ohne die anderen Ziele zu gefährden?":"Welche alternative Erklärung oder Einschränkung müsste berücksichtigt werden, bevor aus diesem Vorschlag eine belastbare Empfehlung wird?";
}
export function C1ExpertPanel({world,selected}){
 return <section className="c1-expert-panel" aria-label="Expertenrunde">
 <h4>Expertenrunde</h4>
 <GameConversation speaker="Forschungsleitung" text="Auf welche Angaben stützt sich deine Position? Trenne Beobachtung, Deutung und Empfehlung."/>
 <GameConversation speaker="Kritische Perspektive" variant="customer" reaction={selected?"retry":"neutral"} text={expertQuestion(world.labels,selected)}/>
 <small>Fiktive Gesprächsimpulse · keine fachliche Begutachtung.</small>
 </section>;
}
const prompts=[["Einordnung","Vor dem Hintergrund der vorliegenden Angaben …"],["These","Die Auffassung, dass …, lässt sich insofern vertreten, als …"],["Beleg","Aus den Angaben geht hervor, dass …"],["Einschränkung","Daraus lässt sich jedoch nicht zwangsläufig ableiten, dass …"],["Gegenposition","Dem Einwand, dass …, ist entgegenzuhalten, dass …"],["Fazit","Unter Berücksichtigung dieser Einschränkungen erscheint es sinnvoll, …"]];
export function C1Presentation({world,history,annotations}){
 return <section className="c1-presentation" aria-label="Akademische Abschlusspräsentation"><h4>Akademische Abschlusspräsentation</h4><p>Entwickle eine differenzierte Stellungnahme und benenne die Grenzen deiner Schlussfolgerung.</p>
 <ol>{prompts.map(([label,phrase])=><li key={label}><strong>{label}</strong><p>{phrase}</p></li>)}</ol>
 <details><summary>Meine Entscheidungen</summary><ol>{history.map((choice,i)=><li key={i}>{choice[0]}</li>)}</ol></details>
 <details><summary>Meine Einordnung der Fallakte</summary><ul>{(world.evidence||[world.intro]).map((item,i)=>annotations[i]&&<li key={i}><strong>{categories.find(([id])=>id===annotations[i])?.[1]}:</strong> {item}</li>)}</ul></details>
 <p>{world.reflection}</p><small>Frei sprechen · keine Aufnahme · keine Note</small></section>;
}
