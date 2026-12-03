import { playAnswer, playGameSound } from "./gameAudio.js";
import React, { useState } from "react";
import { isCorrect, shuffledCards } from "../data/a1ChapterGames";
import "./KasusParkGame.css";
import "./A1AdventurePolish.css";

const checkpoints = [
  { name: "Gate", icon: "🚪", x: 12, y: 66 },
  { name: "Pond", icon: "🦆", x: 35, y: 47 },
  { name: "Woods", icon: "🌲", x: 65, y: 65 },
  { name: "Finish", icon: "🏁", x: 87, y: 37 },
];
const hints = [
  "Who is small? The dog is the subject.",
  "What do you see? The dog is the object.",
  "Start with Ich habe. Which article goes with the object Hund?",
];

export default function KasusParkGame({ mission, round, onNext }) {
  const [solvedRound, setSolvedRound] = useState(-1);
  const step = mission.steps[round];
  const solved = solvedRound === round;
  const position = checkpoints[round + Number(solved)];
  return (
    <section className="kasus-park" aria-label="Kasus-Werkstatt park game">
      <header className="kasus-park-header">
        <div><p>Day {mission.day} · Kapitel {mission.chapter}</p><h3>{mission.name}</h3></div>
        <strong>{Math.min(round + Number(solved), mission.steps.length)} / {mission.steps.length}</strong>
      </header>
      <div className="kasus-map" aria-label={`Dog at the ${position.name}`} role="img">
        <svg className="a1-park-art" viewBox="0 0 600 260" preserveAspectRatio="none" aria-hidden="true" focusable="false"><g fill="#73965c">{[20,82,170,290,400,550,590].map((x,i)=><g key={x}><path d={`M${x} ${i%2?35:210}v32`} stroke="#94734e" strokeWidth="7"/><circle cx={x} cy={i%2?32:205} r="20"/><circle cx={x-12} cy={i%2?40:214} r="12"/></g>)}</g><g fill="#f5d77a">{[110,180,410,485].map(x=><circle key={x} cx={x} cy="235" r="4"/>)}</g></svg>
        <div className="kasus-water" aria-hidden="true" />
        <div className="kasus-trail" aria-hidden="true" />
        {checkpoints.map(({ name, icon, x, y },index) => (
          <div className="kasus-landmark" data-visited={index<=round+Number(solved)} key={name} aria-hidden="true" style={{ left: x + "%", top: y + "%" }}>
            <span>{icon}</span><small>{name}</small>
          </div>
        ))}
        <span className="kasus-dog" data-solved={solved} aria-hidden="true" style={{ left: position.x + "%", top: position.y + "%" }}><span className="game-dog-body">🐕</span></span>
      </div>
      {step && <ParkRound key={round} step={step} round={round} solved={solved}
        onSolve={() => setSolvedRound(round)} onNext={value => {
          setSolvedRound(-1);
          onNext(value);
        }} />}
    </section>
  );
}

function ParkRound({ step, round, solved, onSolve, onNext }) {
  const ordering = step.type === "order";
  const cards = shuffledCards(ordering ? step.answer : step.options, 909 + round);
  const [selection, setSelection] = useState([]);
  const [wrong, setWrong] = useState(null);
  const value = ordering ? selection.map(index => step.answer[index]) : step.answer;
  const prompt = ordering ? [step.prompt.replace(/^Build: /, ""), ""] : step.prompt.split("___");

  function place(index) {
    const card = cards.find(item => item.index === index);
    if (!card || solved || selection.includes(index)) return;
    const correct = ordering ? card.text === step.answer[selection.length] : isCorrect(step, card.text);
    if (!correct) {
      playAnswer(false);
      setWrong({ index });
      return;
    }
    setWrong(null);
    const updated = [...selection, index];
    setSelection(updated);
    if (!ordering || isCorrect(step, updated.map(id => step.answer[id]))) {
      playAnswer(true);
      onSolve();
    } else {
      playGameSound("click");
    }
  }

  return (
    <div className="kasus-round">
      <p className="kasus-caption">Checkpoint {round + 1}</p>
      {ordering && <h4>{prompt[0]}</h4>}
      <div className="kasus-sentence" lang="de"
        onDragOver={event => { if (!solved && event.dataTransfer.types.includes("application/x-kasus-tile")) event.preventDefault(); }}
        onDrop={event => {
          event.preventDefault();
          const tile = event.dataTransfer.getData("application/x-kasus-tile");
          if (tile) place(Number(tile));
        }}>
        {!ordering && <span>{prompt[0]}</span>}
        <span className="kasus-slots" aria-label="Sentence tiles">
          {Array.from({ length: ordering ? step.answer.length : 1 }, (_, index) => (
            <span className={selection[index] === undefined ? "kasus-slot" : "kasus-slot filled"} key={index}>
              {selection[index] === undefined ? "___" : cards.find(card => card.index === selection[index]).text}
            </span>
          ))}
        </span>
        {!ordering && <span>{prompt[1]}</span>}
      </div>
      {!solved && <><p className="kasus-caption">Drag or tap a tile to fill the next space.</p>
        <div className="kasus-bank" aria-label="Word tiles">
          {cards.map(card => (
            <button key={card.index} type="button" lang="de" className={wrong?.index === card.index ? "kasus-tile wrong" : "kasus-tile"}
              disabled={selection.includes(card.index)} draggable={!selection.includes(card.index)}
              onDragStart={event => {
                event.dataTransfer.effectAllowed = "move";
                event.dataTransfer.setData("application/x-kasus-tile", String(card.index));
              }}
              onClick={() => place(card.index)}>{card.text}</button>
          ))}
        </div>
      </>}
      <p className="kasus-feedback" role="status">{solved ? step.feedback : wrong ? hints[round] : ""}</p>
      {solved && <button autoFocus type="button" onClick={() => onNext(value)}>
        {round === checkpoints.length - 2 ? "Finish the walk" : "Next checkpoint"}
      </button>}
    </div>
  );
}
