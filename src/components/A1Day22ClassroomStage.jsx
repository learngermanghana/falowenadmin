import {useEffect,useState} from "react";
import LinkedPublishedSongLessonStage from "./LinkedPublishedSongLessonStage.jsx";
import {DAY22_POLITE_QUESTIONS,DAY22_WEIL_PRACTICE,DAY22_WORKBOOK} from "../data/a1Day22Classroom.js";
import "./A1Day13ClassroomStage.css";

const Card=({children})=><div className="a1day13-card">{children}</div>;
const Visual=({icon,title,sub})=><Card><span className="a1day13-illustration" aria-hidden="true">{icon}</span><h2>{title}</h2><p>{sub}</p></Card>;
function Practice({items,instruction}){
 const [index,setIndex]=useState(0),[show,setShow]=useState(false);
 return <Card><p>{instruction}</p><strong className="a1day13-prompt">{items[index][0]}</strong>
 {show?<strong role="status" className="a1day13-answer">{items[index][1]}</strong>:<p className="a1day13-muted">Erst selbst antworten. Dann die Lösung zeigen.</p>}
 <div className="a1day13-actions"><button type="button" onClick={()=>setShow(v=>!v)}>{show?"Antwort verbergen":"Antwort zeigen"}</button><button type="button" onClick={()=>{setIndex(i=>(i+1)%items.length);setShow(false)}}>Nächste Aufgabe →</button></div></Card>;
}
export default function A1Day22ClassroomStage({step}){
 const [show,setShow]=useState(false);
 useEffect(()=>setShow(false),[step]);
 if(step==="music")return <LinkedPublishedSongLessonStage music={{assignmentKey:"A1-14.1",level:"A1",day:22,title:"Ich brauche einen Termin",introQuestion:"Welche Körperteile und Beschwerden hörst du im Lied?"}} />;
 return <section className="a1day13" lang="de">
 {step==="intro"&&<><h1>Ich muss meinen Termin absagen.</h1><p>Heute lernst du: einen Termin absagen, einen Grund nennen und höflich einen neuen Termin vereinbaren.</p><div className="a1day13-grid"><Visual icon="🤒 🛏️" title="Ich bin krank." sub="I am sick."/><Visual icon="🌩️ ☔" title="Es gibt ein Gewitter." sub="There is a thunderstorm."/></div><Card><h2>Könnten wir einen anderen Termin vereinbaren?</h2><p>Could we arrange another appointment?</p></Card></>}
 {step==="symptoms"&&<><h1>Warum kannst du nicht kommen?</h1><div className="a1day13-grid"><Visual icon="🤒" title="Ich habe Fieber." sub="I have a fever."/><Visual icon="🤕" title="Ich habe Kopfschmerzen." sub="I have a headache."/><Visual icon="🤢" title="Mein Bauch tut weh." sub="My stomach hurts."/><Visual icon="🛏️" title="Ich bin krank." sub="I am sick."/></div><Card><p><strong>Merke:</strong> Ich bin krank. · Ich habe Fieber. · Mein Kopf tut weh. · Meine Beine tun weh.</p></Card></>}


 {step==="body-parts"&&<><h1>Mein Körper · Körperteile</h1><p>Zeige auf das Körperteil. Sprich das Wort mit Artikel. Wo tut es weh?</p><div className="a1day13-grid">
 <Visual icon="🧑🏽‍🦱" title="der Kopf · the head" sub="Mein Kopf tut weh."/>
 <Visual icon="🗣️" title="der Hals · the throat / neck" sub="Mein Hals tut weh."/>
 <Visual icon="🫃🏽" title="der Bauch · the stomach" sub="Mein Bauch tut weh."/>
 <Visual icon="🧍🏽" title="der Rücken · the back" sub="Mein Rücken tut weh."/>
 <Visual icon="💪🏽" title="der Arm · the arm" sub="Mein Arm tut weh."/>
 <Visual icon="✋🏽" title="die Hand · the hand" sub="Meine Hand tut weh."/>
 <Visual icon="🦵🏽" title="das Bein · the leg" sub="Mein Bein tut weh."/>
 <Visual icon="🦶🏽" title="der Fuß · the foot" sub="Mein Fuß tut weh."/>
 </div><Card><h2>Ein Körperteil: tut weh · Mehrere Körperteile: tun weh</h2><p>Mein Arm <strong>tut</strong> weh. · Meine Arme <strong>tun</strong> weh.</p><p><strong>Frage:</strong> Was tut dir weh? <strong>Antwort:</strong> Mein Rücken tut weh.</p></Card></>}
 {step==="body-practice"&&<><h1>Wo tut es weh?</h1><p>Partnerarbeit: Eine Person fragt, eine Person antwortet. Dann tauscht ihr die Rollen.</p><div className="a1day13-grid"><Visual icon="🤕" title="Was tut dir weh?" sub="Mein Kopf tut weh."/><Visual icon="🦵🏽 🦵🏽" title="Was tut dir weh?" sub="Meine Beine tun weh."/></div><Practice key={step} instruction="Ordne das Körperteil dem passenden Satz zu. Sprich die Antwort erst, dann zeige sie." items={[["Kopf · 1 Person","Mein Kopf tut weh."],["Bauch · 1 Person","Mein Bauch tut weh."],["Beine · 2 Körperteile","Meine Beine tun weh."],["Hände · 2 Körperteile","Meine Hände tun weh."]]}/></>}
 {step==="reschedule"&&<><h1>Einen anderen Termin vereinbaren</h1><Card><p>Ich muss meinen Termin am Samstag absagen.</p><h2>Können wir einen anderen Termin vereinbaren?</h2><h2>Könnten wir einen anderen Termin vereinbaren?</h2><p>Beide Fragen sind korrekt. <strong>Könnten</strong> klingt höflicher.</p></Card><div className="a1day13-grid"><Visual icon="📅" title="Hast du am Montag Zeit?" sub="Do you have time on Monday?"/><Visual icon="🕒" title="Passt es dir um 15 Uhr?" sub="Does 3 p.m. work for you?"/></div></>}
 {step==="polite"&&<><h1>Könnten + Subjekt + … + Infinitiv?</h1><div className="a1day13-words"><strong>Könnten</strong><span>Sie / wir</span><span>… helfen / vereinbaren?</span></div><Card><h2>Könnten Sie mir bitte helfen?</h2><p>Could you please help me?</p><h2>Könnten wir einen anderen Termin vereinbaren?</h2><p>Could we arrange another appointment?</p><p>Im Gespräch mit Freunden: <strong>Könntest du …?</strong> · Formal: <strong>Könnten Sie …?</strong></p><p>Das zweite Verb steht am Ende: <strong>vereinbaren</strong>, <strong>helfen</strong>, <strong>sagen</strong>.</p></Card></>}
 {step==="questions"&&<><h1>Bau eine höfliche Frage</h1><Practice key={step} instruction="Ordne die Wörter. Das zweite Verb steht am Ende." items={DAY22_POLITE_QUESTIONS}/></>}
 {step==="message"&&<><h1>Drei Teile einer Absage</h1><Card><h2>Liebe Anna,</h2><p>Ich muss unseren Termin am Samstag leider absagen. Ich bin krank und habe Fieber. Könnten wir einen anderen Termin vereinbaren? Hast du am Montag Zeit?</p><p>Viele Grüße · Bina</p></Card><div className="a1day13-grid"><Visual icon="❌" title="1 · Absage" sub="Ich kann nicht kommen."/><Visual icon="🤒" title="2 · Grund" sub="Ich habe Fieber."/><Visual icon="📅" title="3 · Neuer Termin" sub="Könnten wir uns am Montag treffen?"/></div></>}
 {step==="weil"&&<><h1>Warum? – Weil …</h1><p>Mit <strong>weil</strong> erklärst du einen Grund. Das konjugierte Verb steht am Ende des weil-Satzes.</p><div className="a1day13-words"><span>weil</span><span>ich</span><span>krank</span><strong>bin.</strong></div><Card><p>Normal: Ich <strong>bin</strong> krank.</p><h2>Ich kann nicht kommen, weil ich krank <strong>bin</strong>.</h2><p>Ich muss absagen, weil ich Fieber <strong>habe</strong>.</p><p>Ich muss absagen, weil es stark <strong>regnet</strong>.</p><p>Setze vor <strong>weil</strong> ein Komma. Nach <strong>weil</strong> steht das konjugierte Verb am Ende.</p></Card><Practice key={step} instruction="Ordne die Wörter hinter weil. Sprich den ganzen Satz." items={DAY22_WEIL_PRACTICE}/></>}
 {step==="writing"&&<><h1>Schreiben: Einen Termin absagen</h1><Card><h2>Liebe Anna,</h2><p>Ich muss unseren Termin am Samstag leider absagen, weil ich krank bin.</p><p>Könnten wir einen anderen Termin vereinbaren? Hast du am Montag Zeit?</p><p>Viele Grüße<br/>Bina</p></Card><Card><p><strong>Drei Inhaltspunkte:</strong> 1. Termin absagen · 2. konkreter Grund (Gesundheit oder Wetter) · 3. neuen Termin erfragen/vorschlagen.</p><p>Schreibe nun selbst eine kurze Nachricht. Nutze <strong>weil</strong> und <strong>Könnten wir …?</strong>.</p><p>Das ist eine Übung im Unterricht, keine neue benotete Course-Book-Aufgabe.</p></Card></>}
 {step==="exit"&&<><h1>Kannst du einen Termin absagen?</h1><Card><p>Du hast am Samstag um 15 Uhr einen Termin. Du bist krank oder das Wetter ist schlecht.</p><p>1. Sage ab. 2. Nenne einen Grund mit <strong>weil</strong>. 3. Bitte höflich um einen anderen Termin.</p><button type="button" onClick={()=>setShow(v=>!v)}>{show?"Beispiel verbergen":"Beispiel zeigen"}</button>{show&&<div className="a1day13-answer"><p>Ich muss meinen Termin am Samstag absagen, weil ich Fieber habe. Könnten wir einen anderen Termin vereinbaren?</p></div>}</Card><Card><h2>Kursbuch · bestehende Aufgaben</h2><p>Teil 1: Lesen · Teil 2: Lesen „Ihr Termin“ · Teil 3: Hören.</p><a href={DAY22_WORKBOOK} target="_blank" rel="noreferrer">Course Book öffnen</a></Card></>}
 </section>;
}
