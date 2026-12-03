import React,{useState} from "react";
import GameConversation from "./GameConversation";
import GameProgress from "./GameProgress";
import {hypotheticalFinding} from "./C1ResearchLab";
import "./C1AcademicDefense.css";

// The panel offers prompts, not a language assessment. Questions use only
// authored fictional material and confirmed choices, never inferred speech.
export function defenseQuestions({id,world,history,claim,links,response}){
 const evidence=world.evidence?.length?world.evidence:[world.intro];
 const limited=evidence.find((_,i)=>links[i]==="limits");
 const support=evidence.find((_,i)=>links[i]==="supports");
 const decision=history[history.length-1];
 return [
 {id:"clarify",role:"Vorsitz",grammar:"Nominalstil und Präzisierung",context:claim.trim()||decision?.[0]||world.intro,question:"Könntest du deine zentrale These präzisieren und zwischen deiner Beobachtung und deiner Empfehlung unterscheiden?",frames:["Unter … ist in diesem Zusammenhang … zu verstehen.","Die vorliegenden Angaben lassen zunächst den Schluss zu, dass …"]},
 {id:"evidence",role:"Methodenkritik",grammar:"Konjunktiv II und Einschränkung",context:support||limited||evidence[0],question:limited?"Du hast eine Einschränkung deiner These markiert. Inwiefern verändert sie die Aussagekraft deiner Schlussfolgerung?":"Welche Aussage wird durch die vorliegenden Angaben gestützt, und welche Schlussfolgerung wäre ohne weitere Belege unzulässig?",frames:["Würde man … berücksichtigen, ließe sich möglicherweise …","Daraus dürfte jedoch nicht abgeleitet werden, dass …"]},
 {id:"counter",role:"Gegenposition",grammar:"Konzessivsätze und indirekte Rede",context:hypotheticalFinding(id),question:response?"Du hast auf den neuen Befund reagiert. Wie würdest du gegenüber einer abweichenden Interpretation begründen, weshalb deine revidierte Position vertretbar ist?":"Eine andere Forschungsgruppe könnte den Befund anders interpretieren. Wie würdest du diesen Einwand sachlich einordnen?",frames:["Zwar sei …, jedoch …","Wenngleich dieser Einwand berechtigt ist, bleibt zu berücksichtigen, dass …"]},
 {id:"transfer",role:"Fachbeirat",grammar:"Passiv und konditionale Verknüpfung",context:decision?.[2]||world.intro,question:"Unter welchen überprüfbaren Bedingungen würdest du deine Empfehlung umsetzen, und wann müsste sie revidiert werden?",frames:["Bevor … umgesetzt wird, müsste … überprüft werden.","Sofern sich herausstellen sollte, dass …, wäre … anzupassen."]}
 ];
}
export default function C1AcademicDefense({id,world,history,claim="",links={},response=null}){
 const questions=defenseQuestions({id,world,history,claim,links,response});
 const [index,setIndex]=useState(0),[prepared,setPrepared]=useState({}),[notes,setNotes]=useState({});
 const done=index>=questions.length,q=questions[index];
 const completed=questions.filter(item=>prepared[item.id]).length;
 return <section className="c1-defense" aria-label="Akademische Verteidigung">
 <header><small>Freiwillige Zusatzübung · fiktive Prüfungssituation</small><h4>Akademische Verteidigung</h4><p>Beantworte die Fragen mündlich. Du kannst Stichpunkte notieren oder eine Frage überspringen. Es wird nichts aufgenommen oder bewertet.</p></header>
 <GameProgress label="Fragen der Expertenrunde" value={index} max={questions.length}/>
 {done?<div className="c1-defense-finale"><h5>Verteidigung beendet</h5><p>{completed} von {questions.length} Fragen als vorbereitet markiert. Dies ist keine Leistungsbewertung.</p><ul>{questions.map(item=><li key={item.id}><strong>{item.role}</strong> · {prepared[item.id]?"Vorbereitet":"Übersprungen"}{notes[item.id]&&<p>{notes[item.id]}</p>}</li>)}</ul><button type="button" onClick={()=>{setIndex(0);setPrepared({});setNotes({});}}>Verteidigung wiederholen</button></div>:<>
 <small>Frage {index+1} von {questions.length}</small>
 <div className="c1-defense-context"><strong>Bezugspunkt</strong><p>{q.context}</p></div>
 <GameConversation key={q.id} speaker={q.role} text={q.question} variant={index%2?"customer":"staff"}/>
 <details><summary>Sprachliche Hilfen · {q.grammar}</summary>{q.frames.map(frame=><p key={frame}>{frame}</p>)}</details>
 <label>Meine Stichpunkte<textarea rows={3} maxLength={600} value={notes[q.id]||""} onChange={e=>setNotes(old=>({...old,[q.id]:e.target.value}))}/></label>
 <div className="c1-defense-actions"><button type="button" onClick={()=>{setPrepared(old=>({...old,[q.id]:true}));setIndex(index+1);}}>Antwort vorbereitet · weiter</button><button type="button" onClick={()=>{setPrepared(old=>({...old,[q.id]:false}));setIndex(index+1);}}>Frage überspringen</button>{index>0&&<button type="button" onClick={()=>setIndex(index-1)}>Vorherige Frage</button>}</div>
 </>}
 <small>Keine offizielle C1-Prüfung · keine KI-Bewertung · Notizen bleiben im geöffneten Spiel.</small>
 </section>;
}
