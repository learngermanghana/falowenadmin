import React, { useState } from "react";

export default function A2WritingLesson({ lesson, children }) {
  const [step, setStep] = useState(0);
  const [questions, setQuestions] = useState(false);
  const labels = ["Aufgabe", "Hinweis", "Satzanfang", "Musterlösung", "English"];
  const button = active => ({
    border: "1px solid #69948b", borderRadius: 10, padding: "9px 14px",
    background: active ? "#07634e" : "#f3faf7", color: active ? "white" : "#163c36",
    cursor: "pointer", fontSize: "inherit", fontWeight: 600,
  });
  return (
    <section lang="de" style={{display:"grid", gap:"0.8em", maxWidth:"100%", overflowY:"auto", maxHeight:"100%"}}>
      <nav aria-label="Schreiben und Fragen" style={{display:"flex", flexWrap:"wrap", gap:8}}>
        {labels.map((label, i) => <button key={label} type="button" style={button(!questions && i === step)}
          aria-pressed={!questions && i === step} onClick={() => {setQuestions(false); setStep(i);}}>{label}</button>)}
        <button type="button" style={button(questions)} aria-pressed={questions} onClick={() => setQuestions(true)}>Fragen</button>
      </nav>
      {questions ? children : <>
        <strong>{lesson.format} · {lesson.minutes} Minuten</strong>
        <h1 style={{margin:0}}>{lesson.title}</h1>
        {step < 3 ? <>
          <p style={{margin:0}}>{lesson.taskSituationDe}</p>
          <ol style={{margin:0, paddingLeft:"1.6em", lineHeight:1.55}}>
            {lesson.taskPointsDe.map(point => <li key={point}>{point}</li>)}
          </ol>
          {step >= 1 && <p style={{margin:0}}><strong>Wortschatz</strong> · {lesson.hint}</p>}
          {step === 2 && <p style={{margin:0}}>{lesson.starter}</p>}
        </> : <article style={{whiteSpace:"pre-line",lineHeight:1.5,background:"#eff9f4",color:"#153c38",padding:"1em",borderRadius:16}}>
          <strong>{step === 3 ? "Musterlösung · " + lesson.model.split(/\s+/).length + " Wörter" : "English translation"}</strong>
          <p lang={step === 3 ? "de" : "en"} style={{margin:"0.6em 0 0"}}>{step === 3 ? lesson.model : lesson.english}</p>
        </article>}
      </>}
    </section>
  );
}
