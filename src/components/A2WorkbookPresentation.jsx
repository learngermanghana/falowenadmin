import {useState} from 'react';
import PresentationFollowUpQuestions from './PresentationFollowUpQuestions.jsx';
import './A2WorkbookPresentation.css';
import A2LivePresentation from './A2LivePresentation.jsx';

function SpeakingMock({ stage }) {
 const [partIndex, setPartIndex] = useState(0);
 const part = stage.speakingMock[partIndex];
 return <section className="presenter-workbook-presentation" lang="de" aria-label="Goethe A2 Sprechprüfung">
  <header><span>{stage.kicker}</span><h1>{stage.title}</h1></header>
  <label className="presenter-presentation-choice">Prüfungsteil
   <select value={partIndex} onChange={event => setPartIndex(Number(event.target.value))}>
    {stage.speakingMock.map((item, index) => <option key={item.title} value={index}>{item.title}</option>)}
   </select>
  </label>
  <h2>{part.title}</h2>
  <p>{part.instruction}</p>
  {part.cards.map((card, index) => (
   <details key={part.title + index}>
    <summary>Karte {index === 0 ? "A" : "B"}</summary>
    <ul>{card.map(point => <li key={point}>{point}</li>)}</ul>
   </details>
  ))}
  <small>Unbewertete Unterrichtsübung</small>
 </section>;
}

export default function A2WorkbookPresentation(props) {
 return props.stage.speakingMock ? <><SpeakingMock stage={props.stage} /><MockPreparation {...props}/></> : <WorkbookTask {...props} />;
}

function MockPreparation({stage,assignmentId,timerRemaining,timerRunning,timerDurationSeconds,timerControlVersion,presentationSessions}) {
 const [choice,setChoice]=useState(0);
 const task=stage.presentation;
 if(!task?.choices?.length)return null;
 return <details className="presenter-workbook-presentation" aria-label="Ungraded presentation preparation">
  <summary>Optional classroom practice · Saved presentations</summary>
  <A2LivePresentation task={task} choice={choice} assignmentId={assignmentId} timerRemaining={timerRemaining} timerRunning={timerRunning} timerDurationSeconds={timerDurationSeconds} timerControlVersion={timerControlVersion} presentationSessions={presentationSessions}>
   <label className="presenter-presentation-choice">Practice topic
    <select value={choice} onChange={e=>setChoice(Number(e.target.value))}>{task.choices.map((item,index)=><option key={item.id} value={index}>{item.prompt}</option>)}</select>
   </label>
   <p>{task.choices[choice]?.keywords}</p>
   <small>Ungraded practice only. This does not change the speaking assessment.</small>
  </A2LivePresentation>
 </details>;
}

function WorkbookTask({stage,assignmentId,timerRemaining,timerRunning,timerDurationSeconds,timerControlVersion,presentationSessions}) {
 const task=stage.presentation;
 const [choice,setChoice]=useState(0);
 const selected=task.choices?.[choice]||task.choices?.[0];
 return <A2LivePresentation task={task} choice={choice} assignmentId={assignmentId} timerRemaining={timerRemaining} timerRunning={timerRunning} timerDurationSeconds={timerDurationSeconds} timerControlVersion={timerControlVersion} presentationSessions={presentationSessions}><section className="presenter-workbook-presentation" aria-label="Workbook presentation">
  <header><span>{stage.kicker}</span><h1>{stage.title}</h1></header>
  {selected && <label className="presenter-presentation-choice">Workbook question
   <select value={choice} onChange={event=>setChoice(Number(event.target.value))}>
    {task.choices.map((item,index)=><option key={item.id} value={index}>{item.prompt}</option>)}
   </select>
  </label>}
  {task.presentationPractice && <section aria-label="Individual presentation practice">
   <strong>Präsentation · Von sich erzählen · Übung zu Goethe A2 Teil 2</strong>
   <h2>{task.presentationPractice.prompt}</h2>
   <p>{task.presentationPractice.instruction}</p>
   <p lang="en">{task.presentationPractice.instructionEn}</p>
   <p className="presenter-presentation-keywords">Stichpunkte: {task.presentationPractice.keywords.join(' · ')}</p>
   <details><summary>Beispiel zeigen</summary><p>{task.presentationPractice.branches.map(point=>point.modelSentence).join(' ')}</p></details>
   <h2>Zusatzübung · Restaurant-Rollenspiel</h2>
  </section>}
  <h2>{selected?.prompt||task.prompt}</h2>
  {task.keywords && <p className="presenter-presentation-keywords">Stichpunkte: {task.keywords.join(' · ')}</p>}
  {task.instructionEn && <p lang="en" className="presenter-presentation-instruction">{task.instructionEn}</p>}
  {task.situation && <p className="presenter-presentation-instruction">{task.situation}</p>}
  {selected ? <p className="presenter-presentation-keywords">{selected.keywords}</p> :
   <ol className="presenter-presentation-points">{task.branches.map(item=><li key={item.id}>
    <strong>{item.label}</strong><p>{item.question}</p>
    {item.starter && <details><summary>Satzanfang zeigen</summary><p>{item.starter}</p></details>}
   </li>)}</ol>}
  <p className="presenter-presentation-instruction">{task.instruction}</p>
  <PresentationFollowUpQuestions level="A2" day={task.day}/>
  <small>{selected?'Aus dem Workbook-Aufgabenpool · unbewertete Unterrichtsübung':'Workbook · Präsentationsübung zu Goethe A2 Teil 2'}</small>
 </section></A2LivePresentation>;
}
