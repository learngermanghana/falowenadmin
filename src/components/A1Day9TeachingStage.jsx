import { useState } from "react";
import "./A1Day7TeachingStage.css";

const genders=["Maskulin","Feminin","Neutrum","Plural"];
const rows=[
 ["Nominativ · bestimmt","der","die","das","die"],
 ["Nominativ · unbestimmt","ein","eine","ein","—"],
 ["Akkusativ · bestimmt","den","die","das","die"],
 ["Akkusativ · unbestimmt","einen","eine","ein","—"],
 ["Plural · Verneinung","—","—","—","keine"],
];
const examples=[
 ["___ Hund schläft.",["der","den"],"der","Nominativ: Der Hund ist das Subjekt."],
 ["Ich sehe ___ Hund.",["der","den"],"den","Akkusativ: den Hund ist das direkte Objekt."],
 ["Das ist ___ Stuhl.",["ein","einen"],"ein","Nach sein: Nominativ."],
 ["Ich brauche ___ Stuhl.",["ein","einen"],"einen","Maskulin im Akkusativ: einen."],
 ["Sie kauft ___ Lampe.",["eine","einen"],"eine","Feminin: eine bleibt eine."],
 ["Wir lesen ___ Buch.",["ein","einen"],"ein","Neutrum: ein bleibt ein."],
 ["Ich habe ___ Bücher.",["kein","keine"],"keine","Plural mit Verneinung: keine."],
 ["Er wird ___ guter Lehrer.",["ein","einen"],"ein","Nach werden: Nominativ."],
];
const identify=[
 ["Der Lehrer ist müde. → Der Lehrer",["Nominativ","Akkusativ"],"Nominativ","Der Lehrer ist das Subjekt."],
 ["Das ist ein Tisch. → ein Tisch",["Nominativ","Akkusativ"],"Nominativ","Nach sein steht ein Nomen, das das Subjekt identifiziert, im Nominativ."],
 ["Sie wird Ärztin. → Ärztin",["Nominativ","Akkusativ"],"Nominativ","Nach werden: Nominativ."],
 ["Der Mann kauft einen Apfel. → einen Apfel",["Nominativ","Akkusativ"],"Akkusativ","Was kauft der Mann? Einen Apfel."],
 ["Die Frau liest das Buch. → Die Frau",["Nominativ","Akkusativ"],"Nominativ","Wer liest? Die Frau."],
 ["Die Frau liest das Buch. → das Buch",["Nominativ","Akkusativ"],"Akkusativ","Was liest die Frau? Das Buch."],
];
function Page({title,section,lead,notesUrl,children}){
 return <section className="a1-day7-page" lang="de">
  <span className="a1-day7-kicker">A1 · Day 9 · {section}</span><h1>{title}</h1>
  {lead&&<p className="a1-day7-lead">{lead}</p>}{children}
  {notesUrl&&<a className="a1-day7-note" href={notesUrl} target="_blank" rel="noreferrer">Original-Grammatik öffnen · {section}</a>}
 </section>;
}
function Cards({items}){
 return <div className="a1-day7-three">{items.map(([title,example],i)=><article key={title} className={"a1-day7-"+["blue","teal","violet"][i%3]}><strong>{title}</strong><small>{example}</small></article>)}</div>;
}
function ArticleTable({mode}){
 const shown=mode==="nom"?rows.slice(0,2):mode==="acc"?rows.slice(2,4):rows.slice(0,4);
 return <div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse",fontSize:"clamp(15px,2vw,26px)",textAlign:"center"}}>
 <thead><tr><th scope="col" style={{padding:8}}>Artikel</th>{genders.map(g=><th key={g} scope="col" style={{padding:8}}>{g}</th>)}</tr></thead>
 <tbody>{shown.map(([label,...cells])=><tr key={label}><th scope="row" style={{textAlign:"left",padding:9,borderBottom:"1px solid #bad0ef"}}>{label}</th>{cells.map((cell,i)=><td key={i} style={{padding:9,borderBottom:"1px solid #bad0ef",background:i===0?"#eaf2ff":"#f2f7ff",color:i===0?"#1557a3":"#163855",fontWeight:i===0?800:500}}>{cell}</td>)}</tr>)}</tbody>
 </table><p className="a1-day7-note">Plural: kein unbestimmter Artikel. Verneinung: keine Hunde / keine Bücher.</p></div>;
}
function Drill({items,title,section,notesUrl}){
 const [index,setIndex]=useState(0),[selected,setSelected]=useState(""),[reveal,setReveal]=useState(false);
 const [prompt,options,correct,reason]=items[index];
 const move=delta=>{setIndex(i=>Math.max(0,Math.min(items.length-1,i+delta)));setSelected("");setReveal(false);};
 return <Page title={title} section={section+" · "+(index+1)+"/"+items.length} notesUrl={notesUrl} lead="Unterrichtsbeispiele · Erst selbst antworten, dann die Lösung zeigen.">
 <div className="a1-day7-drill"><strong className="a1-day7-big">{prompt}</strong>
 <div className="a1-day7-choice-row" role="group" aria-label="Antwort auswählen">{options.map(v=><button type="button" key={v} aria-pressed={selected===v} className={selected===v?"is-selected":""} onClick={()=>{setSelected(v);setReveal(false);}}>{v}</button>)}</div>
 <div className="a1-day7-actions"><button type="button" className="a1-day7-outline" disabled={!index} onClick={()=>move(-1)}>Zurück</button><button type="button" className="a1-day7-action" aria-expanded={reveal} onClick={()=>setReveal(v=>!v)}>{reveal?"Antwort verbergen":"Antwort zeigen"}</button><button type="button" className="a1-day7-outline" disabled={index===items.length-1} onClick={()=>move(1)}>Weiter</button></div>
 {reveal&&<div className="a1-day7-answer" role="status"><strong>{correct}</strong><small>{selected?(selected===correct?"Richtig! ":"Noch einmal prüfen. "):""}{reason}</small></div>}</div>
 </Page>;
}
export default function A1Day9TeachingStage({step,notesUrl}){
 const page=(title,section,lead,children)=><Page title={title} section={section} lead={lead} notesUrl={notesUrl}>{children}</Page>;
 switch(step){
 case "intro":return page("Nominativ und Akkusativ","Einführung","Heute: Artikel, Plural, Subjekt und direktes Objekt.",<Cards items={[["Wer?","Der Hund schläft."],["Wen? / Was?","Ich sehe den Hund."],["Artikel","der → den · ein → einen"]]}/>);
 case "plural":return page("Einzahl und Mehrzahl","1 · Plural und Artikel","Lerne jedes Nomen mit Artikel und Plural. Die Endungen sind unterschiedlich.",<><Cards items={[["der Hund → die Hunde","-e"],["das Buch → die Bücher","-er"],["die Blume → die Blumen","-n"],["das Auto → die Autos","-s"],["der Lehrer → die Lehrer","keine Endung"],["der Apfel → die Äpfel","Umlaut"]]}/><div className="a1-day7-rule">Im Nominativ und Akkusativ: die Bücher · keine Bücher.</div></>);
 case "articles":return page("The, a/an oder no?","1 · Plural und Artikel","Bestimmt = the · unbestimmt = a/an · Verneinung = no.",<><Cards items={[["der Hund","the dog"],["ein Hund","a dog"],["keine Hunde","no dogs"]]}/><ArticleTable mode="nom"/></>);
 case "cases":return page("Die vier Fälle","2 · Das Kasussystem","Die Funktion im Satz bestimmt den Fall. Heute achten wir besonders auf das Verb.",<><Cards items={[["Nominativ","Subjekt · Wer oder was?"],["Akkusativ","direktes Objekt · Wen oder was?"],["Dativ","später · Wem?"],["Genitiv","später · Wessen?"]]}/><div className="a1-day7-rule">Heute üben wir nur Nominativ und Akkusativ.</div></>);
 case "nominative":return page("Wer oder was?","3 · Nominativ","Das Subjekt steht im Nominativ. Es muss keine Handlung ausführen.",<><Cards items={[["Der Mann","arbeitet."],["Die Frau","ist müde."],["Das Kind","spielt."]]}/><ArticleTable mode="nom"/></>);
 case "sein-werden":return page("Sein und werden","3 · Nominativ","Ein Nomen nach sein oder werden kann das Subjekt benennen. Es ist dann kein Akkusativobjekt.",<><Cards items={[["Der Lehrer ist glücklich.","glücklich = Adjektiv"],["Das ist ein Auto.","ein Auto = Nominativ"],["Er wird Arzt.","Arzt = Nominativ"]]}/><div className="a1-day7-rule">Das ist ein Lehrer. Nicht: Das ist einen Lehrer.</div></>);
 case "accusative":return page("Wen oder was?","4 · Akkusativ","Finde das Verb, das Subjekt und das direkte Objekt.",<><Cards items={[["Der Student","Subjekt · Nominativ"],["sieht","Verb"],["den Lehrer","direktes Objekt · Akkusativ"]]}/><ArticleTable mode="acc"/></>);
 case "compare":return page("Was ändert sich?","4 · Artikelvergleich","Nur die maskulinen Artikel ändern sich beim Wechsel von Nominativ zu Akkusativ.",<><ArticleTable/><div className="a1-day7-rule">der → den · ein → einen. Feminin, Neutrum und Plural bleiben gleich.</div></>);
 case "verbs":return page("Verben helfen dir","5 · Verben","Finde zuerst das Verb. Frage dann: Wer? Wen oder was?",<><div className="a1-day7-compare"><article><span>Nominativ: sein / werden</span><strong>Er ist ein Lehrer.<br/>Sie wird Ärztin.</strong></article><article><span>Häufig mit Akkusativobjekt</span><strong>haben · sehen · finden · kaufen · nehmen · brauchen · essen · trinken · hören · lesen</strong></article></div><Cards items={[["Ich habe einen Bruder.","haben"],["Sie kauft eine Lampe.","kaufen"],["Wir lesen das Buch.","lesen"]]}/></>);
 case "identify":return <Drill title="Welcher Fall?" section="6 · Wissenstest" items={identify} notesUrl={notesUrl}/>;
 case "article-quiz":return <Drill title="Welcher Artikel passt?" section="6 · Wissenstest" items={examples} notesUrl={notesUrl}/>;
 default:return null;
 }
}
