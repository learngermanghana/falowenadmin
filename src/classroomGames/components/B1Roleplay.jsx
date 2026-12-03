import React from "react";
import GameConversation from "./GameConversation";
import "./B1Roleplay.css";

// Each role represents a criterion in the existing fictional simulation,
// not a real person's judgement or an assessment of German proficiency.
const roles={
  1:["Reisebegleitung","Planungsberatung"],2:["Freundin","Vermittlung"],3:["Redaktion","Publikum"],4:["Wohnberatung","Mitbewohner"],5:["Vermieter","Wohnberatung"],6:["Umzugsberatung","Nachbarschaft"],7:["Kochteam","Gast"],8:["Gesprächspartner","Begleitung"],9:["Kollegin","Teamkoordination"],10:["Freundin","Kontaktperson"],11:["Bau-Team","Test-Team"],12:["Wandergruppe","Tourenplanung"],13:["Filmjury","Publikum"],14:["Lernpartnerin","Kursplanung"],15:["Kollegin","Projektleitung"],16:["Lernpartner","Prüfungsvorbereitung"],17:["Mina","Formularhilfe"],18:["Berufsberatung","Praxispartner"],19:["Interviewerin","Bewerbungscoach"],20:["Ausbildungsberatung","Praxispartner"],21:["Mitbewohnerin","Mitbewohner"],22:["Gesprächspartnerin","Vermittlung"],24:["Änderungsschneiderei","Budgetberatung"],25:["Kaufberatung","Vergleichspartner"],26:["Reisebegleitung","Service-Schalter"],27:["Organisationsteam","Nachbarschaft"],28:["Kollegin","Mobilitätsberatung"]
};
function signed(n){return n>0?"+"+n:String(n);}
export function outcomeProfile(labels,totals){
 const max=Math.max(...totals),min=Math.min(...totals);
 return {balanced:max-min<=1,highest:labels.filter((_,i)=>totals[i]===max),lowest:labels.filter((_,i)=>totals[i]===min)};
}
export function B1Roleplay({id,labels,selected}){
 const names=roles[Number(id.split(":")[1])]||["Gesprächspartner","Planungspartner"];
 const indices=[0,1].filter(i=>i<labels.length);
 return <section className="b1-roleplay" aria-label="Rollenspiel · zwei Perspektiven">
 <small>Fiktive Gesprächsimpulse · keine Bewertung</small>
 <div className="b1-roleplay-grid">{indices.map((i)=>{
  const delta=selected?.[1][i];
  const line=delta===undefined?"Mir ist "+labels[i]+" besonders wichtig. Was schlägst du vor?":delta>0?"Bei "+labels[i]+" ergibt sich im Spiel ein Plus von "+delta+". Was bedeutet das für uns?":delta<0?"Bei "+labels[i]+" verlieren wir "+Math.abs(delta)+" Spielpunkte. Welche Alternative wäre denkbar?":"Bei "+labels[i]+" bleibt der Spielwert unverändert. Ist das für uns in Ordnung?";
  return <div key={i+":"+String(delta)} className="b1-roleplay-turn" data-delta={delta===undefined?"pending":Math.sign(delta)}>
  <GameConversation speaker={names[i]+" · "+labels[i]} text={line} variant={i===0?"staff":"customer"} reaction={delta>0?"positive":delta<0?"retry":"neutral"}/>
  </div>;
 })}</div>
 {selected&&<div className="b1-compromise"><strong>Ein Kompromiss?</strong><p>Ich verstehe beide Seiten. Wir könnten …, damit …</p><small>Erkläre, welche Priorität du beibehalten oder ändern würdest.</small></div>}
 </section>;
}
export function B1Outcome({labels,totals}){
 const p=outcomeProfile(labels,totals);
 return <section className="b1-outcome" aria-label="Dein alternatives Spielende" data-ending={p.balanced?"balanced":"priority"}>
 <strong>{p.balanced?"Ähnliche Auswirkungen":"Unterschiedliche Auswirkungen"}</strong>
 <p>{p.balanced?"Die Spielwerte liegen nahe beieinander. Welche Maßnahme würdest du noch verbessern?":"Die höchsten Spielwerte betreffen "+p.highest.join(", ")+". Die niedrigsten betreffen "+p.lowest.join(", ")+". Welchen Kompromiss würdest du beim nächsten Versuch ändern?"}</p>
 <div className="b1-outcome-values">{labels.map((label,i)=><span key={label}>{label} <b>{signed(totals[i])}</b></span>)}</div>
 <small>Simulierte Folgen · keine Note · kein richtiges oder falsches Spielende.</small>
 </section>;
}
