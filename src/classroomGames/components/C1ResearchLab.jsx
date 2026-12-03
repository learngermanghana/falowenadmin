import React from "react";
import GameConversation from "./GameConversation";
import "./C1ResearchLab.css";

const relations=[["supports","Stützt meine These"],["limits","Schränkt meine These ein"],["unclear","Zusammenhang noch offen"]];
const criteria=[["origin","Herkunft und Urheberschaft"],["method","Methode und Datengrundlage"],["scope","Geltungsbereich"],["interest","Mögliche Interessen"]];
const findings={
1:"Eine weitere Lerngruppe berichtet von mehr Lernzeit, aber nicht von besserem spontanem Sprechen.",
2:"Ein weiteres Interview widerspricht der bisherigen Deutung der gemeinsamen Identität.",
3:"Eine zweite Auswertung zeigt einen ähnlichen Anstieg in einer Region ohne die Reform.",
4:"Eine schriftliche Rückmeldung zeigt, dass ein zuvor übergangener Einwand weiterhin besteht.",
5:"Ein Pilotprojekt zeigt Nutzen im eigenen Team, jedoch nicht in einem anderen Aufgabenbereich.",
6:"In einem weiteren Viertel steigt die Nutzung trotz unveränderter Infrastruktur.",
7:"Eine zusätzliche Befragung berichtet von höheren Einnahmen, aber auch stärkerer Belastung.",
8:"Ein weiterer Wohnungsentwurf zeigt mögliche Vorteile, enthält jedoch keine belastbaren Mietprognosen.",
9:"Eine zweite Auswertung zeigt mehr Aufmerksamkeit, aber keinen nachgewiesenen zusätzlichen Nutzen für Verbraucher.",
10:"Eine Rückmeldung zeigt, dass ein Teil der Zielgruppe trotz neuer Angebote nicht erreicht wird.",
11:"Eine weitere Gruppe von Freiwilligen berichtet über bisher nicht erfasste Zeitkonflikte.",
12:"Ein zusätzliches Kulturformat erreicht neue Besucher, ist aber schlechter ausgelastet.",
13:"Ein weiteres Interview zeigt, dass ein zentraler Begriff unterschiedlich verstanden wird.",
14:"Ein zusätzlicher Alltagstest liefert andere Ergebnisse als der Test unter Idealbedingungen.",
15:"Eine zweite Lerngruppe erreicht eine höhere Abschlussquote; ihre Ausgangsbedingungen unterscheiden sich jedoch.",
16:"Eine weitere Nutzergruppe bewertet die Technik positiv, bevorzugt aber weiterhin eine analoge Alternative.",
17:"Ein weiteres Aufräumprotokoll zeigt weniger Säcke; vergleichbare Besucherzahlen fehlen weiterhin.",
18:"Eine bislang nicht vertretene Gruppe meldet andere Bedürfnisse an.",
19:"Ein weiterer Pilot zeigt Zeitgewinne, aber auch zusätzliche Aufgaben für einzelne Beschäftigte.",
20:"Eine zusätzliche Rückmeldung zeigt kürzere Wartezeiten für einige, aber Schwierigkeiten beim digitalen Zugang für andere.",
21:"Eine weitere Auswertung zeigt einen Anstieg der Teilnahme, während sich mehrere Rahmenbedingungen gleichzeitig verändert haben."
};
export function hypotheticalFinding(id){
 return findings[Number(id.split(":")[1])]||"Eine zusätzliche Auswertung liefert ein abweichendes Ergebnis; die Vergleichbarkeit ist noch ungeklärt.";
}
export function C1ResearchLab({world,claim,links,checks,onClaim,onLink,onCheck}){
 const evidence=world.evidence||[world.intro];
 return <details className="c1-research"><summary>Argumentationslandkarte und Quellenvergleich</summary>
 <p>Formuliere eine vorläufige These. Verbinde die Auszüge mit deiner These und prüfe, welche Angaben zur Glaubwürdigkeit noch fehlen.</p>
 <label>Meine vorläufige These<textarea rows={2} maxLength={500} value={claim} onChange={e=>onClaim(e.target.value)}/></label>
 <div className="c1-research-map">{evidence.map((item,i)=><article key={i}><small>Auszug {i+1}</small><p>{item}</p><label>Beziehung zur These<select value={links[i]||""} onChange={e=>onLink(i,e.target.value)}><option value="">Noch nicht zugeordnet</option>{relations.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
 <fieldset><legend>Welche Aspekte möchtest du prüfen?</legend>{criteria.map(([id,label])=><label key={id}><input type="checkbox" checked={Boolean(checks[i]?.includes(id))} onChange={()=>onCheck(i,id)}/>{label}</label>)}</fieldset></article>)}</div>
 <small>Prüfkriterien sind keine verifizierten Quellenbewertungen. Alle Fallakten sind fiktiv.</small></details>;
}
export function C1NewFinding({id,response,onResponse}){
 const options=["Ich halte die These vorläufig aufrecht, schränke aber ihren Geltungsbereich ein.","Ich revidiere die These und erläutere, welche neue Information ausschlaggebend ist.","Ich enthalte mich eines abschließenden Urteils, bis die Vergleichbarkeit geprüft ist."];
 return <section className="c1-new-finding" aria-label="Hypothetischer neuer Befund"><h4>Hypothetischer neuer Befund</h4><GameConversation speaker="Forschungsgruppe" text={hypotheticalFinding(id)} variant="customer"/><p>Wie verändert dieser fiktive Befund deine Schlussfolgerung?</p><div className="decision-options">{options.map((option,i)=><button key={i} type="button" aria-pressed={response===option} onClick={()=>onResponse(option)}>{option}</button>)}</div>{response&&<p className="c1-research-response">Begründe deine Reaktion: „Angesichts des neuen Befunds …“</p>}<small>Zusatzübung · ohne Spielpunkte.</small></section>;
}
export function C1ResearchSummary({world,claim,links,checks,response}){
 const evidence=world.evidence||[world.intro];
 return <section className="c1-research-summary" aria-label="Revidierte Schlussfolgerung"><h4>Forschungsbilanz</h4>
 {claim&&<p><strong>Vorläufige These:</strong> {claim}</p>}
 <ul>{evidence.map((item,i)=>(links[i]||checks[i]?.length>0)&&<li key={i}><strong>Auszug {i+1}:</strong> {item}{links[i]&&<p>{relations.find(([key])=>key===links[i])?.[1]}</p>}{checks[i]?.length>0&&<p>Zu prüfen: {criteria.filter(([key])=>checks[i].includes(key)).map(([,label])=>label).join(", ")}</p>}</li>)}</ul>
 {response&&<p><strong>Reaktion auf den neuen Befund:</strong> {response}</p>}
 <p>Formuliere nun deine überarbeitete Schlussfolgerung. Benenne ausdrücklich, welche Unsicherheit bestehen bleibt.</p></section>;
}
