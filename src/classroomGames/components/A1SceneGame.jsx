import { playAnswer, playGameSound } from "./gameAudio.js";
import React, { useEffect, useRef, useState } from "react";
import CityAvatar from "./CityAvatar";
import { localGermanVoice } from "./A1SpeakingStudio";
import { isCorrect, shuffledCards } from "../data/a1ChapterGames";
import "./A1SceneGame.css";

const scenes = {
  "A1-6": { kind: "room", name: "Room Detective" },
  "A1-2": { kind: "street", name: "Parcel Delivery" },
  "A1-10": { kind: "cafe", name: "Café Counter" },
};
const objects = [
  { id: "lamp", label: "Lampe", icon: "💡", color: "rot" },
  { id: "book", label: "Buch", icon: "📗", color: "grün" },
  { id: "bag", label: "Tasche", icon: "", color: "blau" },
];
const menu = { Pizza: "🍕", Wasser: "🥛", Tee: "☕", Brot: "🥖", Käse: "🧀", Rechnung: "🧾" };
const dragType = "application/x-falowen-item";
export const hasChapterScene = id => Object.hasOwn(scenes, id);

export default function A1SceneGame({ mission, round, character, onNext }) {
  const scene = scenes[mission.id];
  const step = mission.steps[round];
  return (
    <section className={"a1-scene a1-scene--" + scene.kind} aria-label={scene.name}>
      <header className="a1-scene-heading">
        <div><span>Day {mission.day} · Kapitel {mission.chapter}</span><h3>{scene.name}</h3></div>
        <strong>{step ? `Round ${round + 1} / ${mission.steps.length}` : "✓ Complete"}</strong>
      </header>
      {step && <SceneRound key={round} scene={scene.kind} step={step} round={round}
        character={character} onNext={onNext} finished={round + 1 === mission.steps.length} />}
    </section>
  );
}

function SceneRound({ scene, step, round, character, onNext, finished }) {
  const [selected, setSelected] = useState([]);
  const [wrong, setWrong] = useState(false);
  const isCafe = scene === "cafe";
  const value = isCafe ? selected : selected[0];
  const solved = isCorrect(step, value);
  function tryTarget(item) {
    if (solved) return;
    if (item !== step.answer) {
      playAnswer(false);
      setWrong(true);
      return;
    }
    setWrong(false);
    playAnswer(true);
    setSelected([item]);
  }
  function addItem(item) {
    if (solved || selected.includes(item) || !step.options.includes(item)) return;
    if (!step.answer.includes(item)) {
      playAnswer(false);
      setWrong(true);
      return;
    }
    setWrong(false);
    const next = [...selected, item];
    if (isCorrect(step, next)) playAnswer(true);
    else playGameSound("click");
    setSelected(next);
  }
  return (
    <>
      <div className="a1-scene-clue">
        {isCafe && <CityAvatar character={character} size={48} />}
        <div><h4 lang="de">{step.prompt}</h4>
          <p>{scene === "room" ? "Tap the object in the room." : isCafe ? "Drag or tap items to fill the tray." : "Tap a door or drag the parcel to it."}</p>
        </div>
        {scene !== "room" && <ReadClue text={step.prompt} />}
      </div>
      {scene === "room" && <div className="a1-scene-room">
        {objects.map(({ id, label, icon, color }) => (
          <button className="a1-detective-object" data-object={id} data-found={selected.includes(id)}
            disabled={solved} key={id} type="button" aria-label={`${label}, ${color}`} onClick={() => tryTarget(id)}>
            <span aria-hidden="true">{icon}</span><span lang="de">{label}</span>
          </button>
        ))}
      </div>}
      {scene === "street" && <div className="a1-scene-street">
        <div className="a1-scene-doors">
          {shuffledCards(step.options, 60 + round).map(({ text }) => (
            <button className="a1-street-door" key={text} type="button" disabled={solved}
              data-delivered={selected.includes(text)} aria-label={`Door ${text}`} onClick={() => tryTarget(text)}
              onDragOver={event => { if (event.dataTransfer.types.includes(dragType)) event.preventDefault(); }}
              onDrop={event => { event.preventDefault(); if (event.dataTransfer.getData(dragType) === "parcel") tryTarget(text); }}>
              <span>{text}</span><span aria-hidden="true">{selected.includes(text) ? "📦" : "●"}</span>
            </button>
          ))}
        </div>
        <div className="a1-scene-road"><span draggable={!solved} aria-label="Parcel" role="img"
          onDragStart={event => event.dataTransfer.setData(dragType, "parcel")}>{solved ? "✓" : "📦"}</span></div>
      </div>}
      {isCafe && <div className="a1-scene-counter">
        <div className="a1-scene-menu" aria-label="Menu">
          {step.options.map(item => (
            <button key={item} type="button" disabled={solved || selected.includes(item)} draggable={!solved && !selected.includes(item)}
              onDragStart={event => event.dataTransfer.setData(dragType, item)} onClick={() => addItem(item)}>
              <span aria-hidden="true">{menu[item]}</span><span lang="de">{item}</span>
            </button>
          ))}
        </div>
        <div className="a1-scene-tray" data-ready={solved} aria-label="Order tray"
          onDragOver={event => { if (event.dataTransfer.types.includes(dragType)) event.preventDefault(); }}
          onDrop={event => { event.preventDefault(); addItem(event.dataTransfer.getData(dragType)); }}>
          {Array.from({ length: step.answer.length }, (_, index) => (
            <span key={index} className="a1-tray-slot" aria-label={selected[index] || "Empty tray slot"}>{menu[selected[index]] || "＋"}</span>
          ))}
        </div>
      </div>}
      <div className="a1-scene-footer">
        <p role="status">{solved ? step.feedback : wrong ? (
          scene === "room" ? "Check both the object and its colour." :
          isCafe ? "That item is not on this order. Read the customer's request again." :
            round < 2 ? "Listen for the ones before und and the tens after it." : "Fünfzehn has zehn in it. Look for fifteen, not fifty."
        ) : ""}</p>
        {solved && <button type="button" autoFocus onClick={() => onNext(value)}>{finished ? "Finish game" : "Next round"}</button>}
      </div>
    </>
  );
}

function ReadClue({ text }) {
  const [voice, setVoice] = useState(null);
  const speaking = useRef(null);
  useEffect(() => {
    const engine = window.speechSynthesis;
    if (!engine || !window.SpeechSynthesisUtterance) return;
    const update = () => setVoice(localGermanVoice(engine.getVoices()));
    update();
    engine.addEventListener?.("voiceschanged", update);
    return () => {
      engine.removeEventListener?.("voiceschanged", update);
      if (speaking.current) engine.cancel();
    };
  }, []);
  if (!voice) return null;
  return <button type="button" className="city-secondary" data-game-silent="" onClick={() => {
    if (speaking.current) window.speechSynthesis.cancel();
    const utterance = new window.SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = .85;
    utterance.onend = utterance.onerror = () => {
      if (speaking.current === utterance) speaking.current = null;
    };
    speaking.current = utterance;
    window.speechSynthesis.speak(utterance);
  }}>Listen</button>;
}
