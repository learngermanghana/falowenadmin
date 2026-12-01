import { useState } from "react";
import "./A1Day7TeachingStage.css";

const countries = [
  ["🇬🇭", "Ghana", "Englisch", "blue"],
  ["🇩🇪", "Deutschland", "Deutsch", "teal"],
  ["🇫🇷", "Frankreich", "Französisch", "violet"],
  ["🇬🇧", "Großbritannien", "Englisch", "blue"],
  ["🇮🇹", "Italien", "Italienisch", "teal"],
  ["🇪🇸", "Spanien", "Spanisch", "violet"],
];
const places = [
  ["↤", "Woher? · From where?", "Ich komme aus Ghana.", "blue"],
  ["📍", "Wo? · Where?", "Ich wohne in Accra.", "teal"],
  ["→", "Wohin? · Where to?", "Ich fahre nach Deutschland.", "violet"],
];
const drills = [
  { prompt: "Ich komme ___ Ghana.", options: ["aus", "in", "nach"], correct: "aus", answer: "Ich komme aus Ghana.", note: "Woher? Herkunft (origin)." },
  { prompt: "Ich wohne ___ Berlin.", options: ["aus", "in", "nach"], correct: "in", answer: "Ich wohne in Berlin.", note: "Wo? Wohnort (location)." },
  { prompt: "Wir fahren ___ Frankreich.", options: ["aus", "in", "nach"], correct: "nach", answer: "Wir fahren nach Frankreich.", note: "Wohin? Länder ohne Artikel: nach." },
  { prompt: "Ich fahre ___ Schweiz.", options: ["nach", "in die", "in der"], correct: "in die", answer: "Ich fahre in die Schweiz.", note: "Wohin? In die Schweiz." },
  { prompt: "Ich bin ___ Schweiz.", options: ["nach", "in die", "in der"], correct: "in der", answer: "Ich bin in der Schweiz.", note: "Wo? In der Schweiz." },
  { prompt: "Ich komme ___ Schweiz.", options: ["aus der", "in die", "nach"], correct: "aus der", answer: "Ich komme aus der Schweiz.", note: "Woher? Aus der Schweiz." },
];
const verbs = [
  { prompt: "Ich ___ Deutsch.", options: ["spreche", "sprichst", "spricht"], correct: "spreche", answer: "Ich spreche Deutsch.", note: "ich + spreche" },
  { prompt: "Du ___ Englisch.", options: ["spreche", "sprichst", "spricht"], correct: "sprichst", answer: "Du sprichst Englisch.", note: "du: e → i" },
  { prompt: "Er ___ Französisch.", options: ["sprechen", "sprichst", "spricht"], correct: "spricht", answer: "Er spricht Französisch.", note: "er/sie/es: e → i" },
  { prompt: "Wir ___ Deutsch.", options: ["sprechen", "sprecht", "spricht"], correct: "sprechen", answer: "Wir sprechen Deutsch.", note: "wir + sprechen" },
  { prompt: "In Italien ___ man Italienisch.", options: ["sprechen", "sprecht", "spricht"], correct: "spricht", answer: "In Italien spricht man Italienisch.", note: "man uses the same form as er/sie/es." },
];
function Cards({items}) {
  return <div className="a1-day7-three">{items.map(([icon,title,example,tone])=>
    <article key={title} className={"a1-day7-"+tone}>
      <span aria-hidden="true">{icon}</span><strong>{title}</strong><small>{example}</small>
    </article>)}</div>;
}
function Page({kicker,title,lead,children}) {
  return <section className="a1-day7-page" lang="de">
    <span className="a1-day7-kicker">{kicker}</span><h1>{title}</h1>
    {lead && <p className="a1-day7-lead">{lead}</p>}{children}
  </section>;
}
function Drill({items,title}) {
  const [index,setIndex]=useState(0),[choice,setChoice]=useState(""),[show,setShow]=useState(false);
  const item=items[index];
  const move=offset=>{setIndex(i=>Math.max(0,Math.min(items.length-1,i+offset)));setChoice("");setShow(false);};
  return <Page kicker={`Übung · ${index+1}/${items.length}`} title={title} lead="Wähle die richtige Antwort. Erkläre sie, bevor die Lösung erscheint.">
    <div className="a1-day7-drill">
      <strong className="a1-day7-big">{item.prompt}</strong>
      <div className="a1-day7-choice-row" role="group" aria-label="Antwort auswählen">
        {item.options.map(option=><button key={option} type="button" className={choice===option?"is-selected":""}
          aria-pressed={choice===option} onClick={()=>{setChoice(option);setShow(false);}}>{option}</button>)}
      </div>
      <div className="a1-day7-actions">
        <button type="button" className="a1-day7-outline" disabled={index===0} onClick={()=>move(-1)}>Zurück</button>
        <button type="button" className="a1-day7-action" aria-expanded={show} onClick={()=>setShow(v=>!v)}>{show?"Antwort verbergen":"Antwort zeigen"}</button>
        <button type="button" className="a1-day7-outline" disabled={index===items.length-1} onClick={()=>move(1)}>Nächstes Beispiel</button>
      </div>
      {show && <div className="a1-day7-answer" role="status"><strong>{item.answer}</strong>
        <small>{choice && (choice===item.correct?"Richtig! ":"Noch einmal prüfen. ")}{item.note}</small></div>}
    </div>
  </Page>;
}
function Dialogue({dialogue}) {
  const [index,setIndex]=useState(0),[show,setShow]=useState(false);
  const turns=dialogue?.turns || [];
  const turn=turns[index];
  if(!turn) return <Page kicker="Sprechen" title="Partnerarbeit" lead="Woher kommst du? Wo wohnst du? Wohin fährst du? Welche Sprachen sprichst du?" />;
  return <Page kicker={`Sprechen · Partnerarbeit · ${index+1}/${turns.length}`} title={dialogue.title}
    lead="Person A fragt. Person B antwortet zuerst frei.">
    <div className="a1-day7-dialogue">
      <div className="a1-day7-speech"><span>Person A</span><strong>{turn.questionDe}</strong></div>
      <div className="a1-day7-actions">
        <button type="button" className="a1-day7-action" aria-expanded={show} onClick={()=>setShow(v=>!v)}>{show?"Modell verbergen":"Modellantwort zeigen"}</button>
        <button type="button" className="a1-day7-outline" onClick={()=>{setIndex(i=>(i+1)%turns.length);setShow(false);}}>Nächste Frage</button>
      </div>
      {show && <div className="a1-day7-answer" role="status"><span>Person B</span><strong>{turn.answerDe}</strong></div>}
    </div>
    <div className="a1-day7-rule">Tauscht die Rollen. Ändert das Herkunftsland, das Reiseziel und die Sprache. Fragt auch: Wo wohnst du?</div>
  </Page>;
}
export default function A1Day8TeachingStage({step,dialogue}) {
  if(step==="intro") return <Page kicker="A1 · Day 8" title="Länder und Sprachen"
    lead="Heute sprechen wir über Herkunft, Wohnort, Reiseziele und Sprachen.">
    <Cards items={places}/><small className="a1-day7-note">Am Ende kannst du dich vorstellen und über eine Reise sprechen.</small>
  </Page>;
  if(step==="countries") return <Page kicker="Wortschatz" title="Land und Sprache"
    lead="Lies die Ländernamen und die Beispiele für Sprachen. In vielen Ländern spricht man mehrere Sprachen.">
    <Cards items={countries}/><div className="a1-day7-rule">Ich komme aus Ghana. Ich spreche Englisch und ein bisschen Deutsch.</div>
  </Page>;
  if(step==="places") return <Page kicker="Grammatik" title="Woher, wo oder wohin?"
    lead="Woher = origin · Wo = location · Wohin = destination">
    <Cards items={places}/><div className="a1-day7-rule">Woher kommst du? → aus · Wo wohnst du? → in · Wohin fährst du? → nach / in</div>
  </Page>;
  if(step==="prepositions") return <Page kicker="Grammatik" title="Nach Deutschland oder in die Schweiz?"
    lead="Städte und die meisten Länder haben in diesen Sätzen keinen Artikel. Die Schweiz hat einen Artikel.">
    <div className="a1-day7-compare">
      <article><span>Deutschland / Berlin</span><strong>Woher? aus Deutschland<br/>Wo? in Berlin<br/>Wohin? nach Berlin</strong></article>
      <article><span>die Schweiz</span><strong>Woher? aus der Schweiz<br/>Wo? in der Schweiz<br/>Wohin? in die Schweiz</strong></article>
    </div>
    <small className="a1-day7-note">Wrong: nach die Schweiz. Correct: in die Schweiz.</small>
  </Page>;
  if(step==="places-drill") return <Drill items={drills} title="Aus, in oder nach?"/>;
  if(step==="languages") return <Page kicker="Grammatik · sprechen" title="Welche Sprachen sprichst du?"
    lead="Bei du und er/sie/es ändert sich e zu i: sprechen → sprichst / spricht.">
    <Cards items={[
      ["👤","ich spreche","Ich spreche Englisch.","blue"],
      ["💬","du sprichst","Du sprichst Deutsch.","teal"],
      ["👤","er / sie / es spricht","Er spricht Französisch.","violet"],
    ]}/>
    <div className="a1-day7-rule">wir sprechen · ihr sprecht · sie/Sie sprechen</div>
    <div className="a1-day7-rule">man spricht = people speak. In Deutschland spricht man Deutsch.</div>
  </Page>;
  if(step==="language-drill") return <Drill items={verbs} title="Spreche, sprichst oder spricht?"/>;
  if(step==="dialogue") return <Dialogue dialogue={dialogue}/>;
  return null;
}
