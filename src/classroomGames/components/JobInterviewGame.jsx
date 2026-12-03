import { classroomStorage as localStorage } from "../classroomStorage.js";
import AdvancedGameScene from "./AdvancedGameScene";
import { playAnswer, playAdvance } from "./gameAudio.js";
import React,{useEffect,useState,useRef} from "react";
import "./CurriculumGames.css";
import "./A2MissionScene.css";
import A2Consequence from "./A2Consequence";
import GameProgress from "./GameProgress";
import GameConversation from "./GameConversation";
import {saveGameStars,starsForErrors} from "../data/gameRewards";

// Original fictional, ungraded A2 interview mission. Selecting a document
// changes the interviewer's response; no personal data is collected.
const documents=[
 {id:"cv",icon:"📄",label:"Lebenslauf",detail:"Ausbildung und Berufserfahrung"},
 {id:"team",icon:"👥",label:"Teamprojekt",detail:"Mit drei Kollegen Aufgaben geplant"},
 {id:"course",icon:"🎓",label:"Deutschkurs",detail:"Deutsch A2, jeden Abend"},
 {id:"ticket",icon:"🎫",label:"Kinokarte",detail:"Samstag um 18 Uhr"}
];
const rounds=[
 {title:"Am Empfang",speech:"Guten Tag! Haben Sie Ihren Lebenslauf dabei?",answer:"cv",good:"Danke. Nehmen Sie bitte Platz.",hint:"Zeigen Sie das Dokument mit Ihrer Ausbildung und Berufserfahrung."},
 {title:"Im Gespräch",speech:"Warum arbeiten Sie gut im Team? Haben Sie ein Beispiel?",answer:"team",good:"Das klingt gut. Sie haben also gemeinsam Aufgaben geplant.",hint:"Die Interviewerin möchte ein konkretes Beispiel für Teamarbeit."},
 {title:"Ihre Weiterbildung",speech:"Was tun Sie, um Ihr Deutsch zu verbessern?",answer:"course",good:"Sehr gut. Sie lernen regelmäßig Deutsch.",hint:"Welches Dokument zeigt, dass Sie Deutsch lernen?"}
];
const dialogueRounds=[
 {title:"Motivation",speech:"Warum möchten Sie bei uns arbeiten?",options:[{id:"motivation",label:"Ich arbeite gern mit Kunden und möchte Neues lernen."},{id:"irrelevant",label:"Ich gehe heute ins Kino."},{id:"informal",label:"Keine Ahnung."}],answer:"motivation",good:"Das freut mich. Bei uns können Sie viel lernen.",hint:"Sprechen Sie über Ihre Motivation für die Arbeit."},
 {title:"Arbeitszeit",speech:"Können Sie auch am Samstag arbeiten?",options:[{id:"time",label:"Ja, am Samstag habe ich Zeit."},{id:"place",label:"Ich wohne in der Nähe."},{id:"price",label:"Das kostet zehn Euro."}],answer:"time",good:"Sehr gut. Das passt zu unserem Dienstplan.",hint:"Antworten Sie auf die Frage nach Ihrer Verfügbarkeit."},
 {title:"Ihre Frage",speech:"Haben Sie noch Fragen an uns?",options:[{id:"food",label:"Wo ist meine Kinokarte?"},{id:"question",label:"Wie sieht ein typischer Arbeitstag bei Ihnen aus?"},{id:"exit",label:"Tschüss, ich gehe jetzt."}],answer:"question",good:"Gerne erkläre ich Ihnen den Tagesablauf. Vielen Dank für das Gespräch!",hint:"Stellen Sie eine höfliche Frage zur Arbeitsstelle."}
];
const stages=[...rounds,...dialogueRounds];
export default function JobInterviewGame({storageKey}){
 const [round,setRound]=useState(0),[selected,setSelected]=useState(null),[attempts,setAttempts]=useState(0);
 const advanced=useRef(null);
 const done=round===stages.length;
 useEffect(()=>{if(done&&storageKey)saveGameStars(storageKey,"A2:13",starsForErrors(attempts,3));},[done,storageKey,attempts]);
 const current=stages[round],correct=selected===current?.answer;
 useEffect(()=>{if(done&&storageKey)try{localStorage.setItem(storageKey+":A2:13:best","true");}catch{}},[done,storageKey]);
 const options=current?.options||documents;
 const restart=()=>{advanced.current=null;setRound(0);setSelected(null);setAttempts(0);};
 return <section className="interview-game" aria-label="Job Challenge">
  <header><small>A2 · Tag 13 · Vorstellungsgespräch</small><h2>Job Challenge</h2><p>Zeige deine Unterlagen und überzeuge die Interviewerin.</p><GameProgress value={round} max={stages.length} label="Interview progress"/></header>
  <div className="interview-track" aria-label="Interview progress">{stages.map((r,i)=><span key={r.title} className={i<round?"done":i===round?"active":""}>{i<round?"✓":i+1} · {r.title}</span>)}</div>
  <AdvancedGameScene kind="office" step={round} total={stages.length} phase={done?"done":correct?"selected":selected?"retry":"ready"} location={done?"Gespräch beendet":current.title}><div className="interview-scene world-scene" data-success={correct||done}>
   <svg viewBox="0 0 340 160" role="img" aria-label="Bewerber und Interviewerin im Büro">
    <rect width="340" height="160" rx="12" fill="#dbe9f4"/><rect x="15" y="15" width="90" height="75" rx="4" fill="#a7c9df" stroke="#fff" strokeWidth="4"/><path d="M60 15V90M15 52H105" stroke="#fff" strokeWidth="3"/>
    <rect x="266" y="17" width="56" height="91" rx="3" fill="#a6b9ca"/><path d="M271 40H317M271 62H317M271 84H317" stroke="#fff" strokeWidth="2"/>
    <g className="interview-person world-character"><path d="M40 145V112Q40 87 72 87Q104 87 104 112V145" fill="#d49b42"/><circle cx="72" cy="65" r="24" fill="#a66a43"/><path d="M48 65Q39 33 72 33Q105 32 96 64L84 46L48 65" fill="#332a25"/><circle cx="80" cy="64" r="2" fill="#17202c"/></g>
    <g><path d="M236 145V112Q236 87 268 87Q300 87 300 112V145" fill="#304e70"/><circle cx="268" cy="65" r="24" fill="#e0b092"/><path d="M244 64Q234 32 268 32Q301 33 292 64L279 46L244 64" fill="#633e2d"/><circle cx="260" cy="64" r="2" fill="#17202c"/></g>
    <rect x="92" y="106" width="154" height="15" rx="4" fill="#947452"/><path d="M107 120V151M231 120V151" stroke="#795b43" strokeWidth="9"/><rect x="148" y="93" width="39" height="24" rx="2" fill="#fff"/><path d="M152 100H183M152 105H183M152 110H174" stroke="#8ca2b6"/>
   </svg>
  </div></AdvancedGameScene>
  <A2Consequence kind="desk" title="Vorgelegte Unterlagen" items={rounds.slice(0,Math.min(round+Number(correct),rounds.length)).map(r=>documents.find(d=>d.id===r.answer)).map(d=>({id:d.id,label:d.label,icon:d.icon}))}/>
  {done?<div className="interview-result a2-finale" role="status"><span className="a2-finale-icon" aria-hidden="true">💼</span><h3>Geschafft! Du hast eine Einladung zur nächsten Runde.</h3><p>Du hast passende Nachweise gezeigt und das Gespräch geführt. Fehlversuche: {attempts}.</p><p>{attempts===0?"★★★":attempts<3?"★★☆":"★☆☆"} · Freiwillige Übung</p><p>Erzähle jetzt frei von deiner Teamarbeit. Warum möchtest du bei dieser Firma arbeiten?</p><button type="button" onClick={restart}>Erneut spielen</button></div>:<>
   <div key={round} className="interview-dialogue game-step-enter"><GameConversation speaker="Interviewerin" text={current.speech} reaction={correct?"positive":selected?"retry":"neutral"}/></div>
   <h3>{current.options?"Deine Antwort":"Deine Bewerbungsmappe"}</h3>
   <div className="interview-documents">{options.map(d=><button type="button" key={d.id} aria-pressed={selected===d.id} disabled={correct} onClick={()=>{playAnswer(d.id===current.answer);setSelected(d.id);if(d.id!==current.answer)setAttempts(n=>n+1);}}>{d.icon&&<span aria-hidden="true">{d.icon}</span>}<strong>{d.label}</strong>{d.detail&&<small>{d.detail}</small>}</button>)}</div>
   {selected&&<div role="status" className="interview-result"><p>{correct?current.good:current.hint}</p>{correct&&<button type="button" onClick={()=>{if(advanced.current===round)return;advanced.current=round;playAdvance(round===stages.length-1);setSelected(null);setRound(n=>n+1);}}>{round===stages.length-1?"Ergebnis ansehen":"Weiter zum Gespräch"}</button>}</div>}
  </>}
  <small>Fiktive Mission · freiwillig · ohne Bewertung</small>
 </section>;
}
