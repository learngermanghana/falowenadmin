import AdvancedGameScene from "./AdvancedGameScene";
import {sceneKind} from "./GameScene";
import { playAdvance, playGameSound } from "./gameAudio.js";
import GameProgress from "./GameProgress";
import React, { useState } from "react";
import { RIVER_ROUNDS } from "../data/topicGames";
import "./TopicGame.css";
import { PilotMissionLauncher } from "./PilotMission";

const followUp = {
  A2: "Sag deine Antwort laut. Tausche anschließend einen Ort, eine Zeit oder ein Detail aus.",
  B1: "Erkläre deine Entscheidung mit „weil“ und nenne eine mögliche Alternative.",
  B2: "Formuliere einen Einwand gegen deine Entscheidung. Unter welcher Bedingung wäre die Alternative sinnvoll?",
  C1: "Verteidige deine Entscheidung in zwei Sätzen. Benenne einen Zielkonflikt und eine überprüfbare Bedingung.",
};

const riverFollowUp = {
  B1: "Ergänze laut: „Es ist uns peinlich, dass … Deshalb werden wir …“",
  B2: "Erkläre, wie ihr Restabfall und Rückgabequote messen würdet. Welche Vergleichsdaten braucht ihr?",
  C1: "Formuliere eine Stellungnahme mit Eingeständnis, konkreter Wiedergutmachung und einem überprüfbaren Versprechen.",
};

function RiverGame({ game }) {
  const [decisions, setDecisions] = useState([]);
  const [result, setResult] = useState(null);
  const round = RIVER_ROUNDS[decisions.length];
  const totals = [...decisions, ...(result ? [result] : [])].reduce(
    (sum, choice) => ({ river: sum.river + choice.river, trust: sum.trust + choice.trust }),
    { river: 0, trust: 0 },
  );
  return (
    <>
      <AdvancedGameScene kind="river" level={game.level} step={decisions.length} total={RIVER_ROUNDS.length} phase={!round?"done":result?"selected":"ready"} location={round?.title||"Bilanz"}/>
      <p className="topic-game-scores" aria-live="polite">
        <span>Fluss {totals.river > 0 ? "+" : ""}{totals.river}</span>
        <span>Vertrauen {totals.trust > 0 ? "+" : ""}{totals.trust}</span>
      </p>
      {round ? (
        <>
          <GameProgress value={decisions.length} max={RIVER_ROUNDS.length} label="Spielrunde" />
          <h3 key={decisions.length} className="game-step-enter">{round.title}</h3>
          <p key={"situation:"+decisions.length} className="game-step-enter">{round.situation}</p>
          <div className="topic-game-options" role="group" aria-label="Deine Entscheidung">
            {round.choices.map((choice) => (
              <button key={choice.label} type="button" disabled={Boolean(result)} aria-pressed={result === choice} onClick={() => setResult(choice)}>{choice.label}</button>
            ))}
          </div>
          {result && (
            <>
              <p role="status" className="topic-game-feedback">{result.result}</p>
              <button type="button" onClick={() => { playAdvance(decisions.length+1===RIVER_ROUNDS.length); setDecisions([...decisions, result]); setResult(null); }}>
                {decisions.length + 1 === RIVER_ROUNDS.length ? "Bilanz ansehen" : "Weiter"}
              </button>
            </>
          )}
        </>
      ) : (
        <>
          <h3>Die Bilanz am Fluss</h3>
          <p>{totals.river > 0 ? "Deine Entscheidungen haben das Ufer entlastet." : "Am Ufer bleibt Arbeit. Welche Entscheidung würdest du ändern?"}</p>
          <p>{totals.trust > 0 ? "Die Nachbarschaft hat Gründe, dem Team wieder zu vertrauen." : "Das Vertrauen ist gesunken. Welche Zusage könntest du mit einer Handlung belegen?"}</p>
          <p>{riverFollowUp[game.level]}</p>
          <button type="button" onClick={() => setDecisions([])}>Erneut spielen</button>
        </>
      )}
    </>
  );
}

function SentenceRound({ sentence, onReplay }) {
  const words = sentence.split(" ");
  const chunkSize = Math.ceil(words.length / 3);
  const chunks = Array.from({ length: Math.ceil(words.length / chunkSize) }, (_, index) =>
    words.slice(index * chunkSize, (index + 1) * chunkSize).join(" "),
  );
  const [selected, setSelected] = useState([]);
  const complete = selected.length === chunks.length;
  const correct = complete && selected.every((index, position) => index === position);

  return (
    <>
      <h3>Satzwerkstatt</h3>
      <p>Tippe die Satzteile in der richtigen Reihenfolge an.</p>
      <output className="topic-game-feedback" aria-label="Dein Satz">
        {selected.length ? selected.map((index) => chunks[index]).join(" ") : "…"}
      </output>
      <div className="topic-game-options" role="group" aria-label="Satzteile">
        {chunks.map((_, index) => chunks.length - index - 1).map((index) => (
          <button key={index} type="button" disabled={selected.includes(index)} onClick={() => {
            const next = [...selected, index];
            if (next.length === chunks.length) playGameSound(next.every((item, position) => item === position) ? "complete" : "retry");
            setSelected(next);
          }}>
            {chunks[index]}
          </button>
        ))}
      </div>
      {complete && <p role="status">{correct ? "Der Satz stimmt!" : "Die Satzteile stehen noch nicht in der richtigen Reihenfolge."}</p>}
      {correct ? <button type="button" onClick={onReplay}>Erneut spielen</button> : (
        <button type="button" disabled={!selected.length} onClick={() => setSelected([])}>Satz zurücksetzen</button>
      )}
    </>
  );
}

function ScenarioGame({ game }) {
  const [choice, setChoice] = useState("");
  const [replay, setReplay] = useState(0);
  const options = (game.day + replay) % 2 ? [game.alternative, game.suggested] : [game.suggested, game.alternative];
  const success = choice === game.suggested;
  const restart = () => { setReplay(replay + 1); setChoice(""); };
  return (
    <>
      <AdvancedGameScene kind={sceneKind(game.level+":"+game.day+" "+game.title)} level={game.level} phase={success?"done":choice?"retry":"ready"}/>
      <p>{game.situation}</p>
      <div className="topic-game-options" role="group" aria-label="Deine Entscheidung">
        {options.map((option) => <button key={option} type="button" aria-pressed={choice === option} disabled={success} onClick={() => {
          playGameSound(option === game.suggested ? (game.level === "A2" ? "success" : "complete") : "retry");
          setChoice(option);
        }}>{option}</button>)}
      </div>
      {choice && (
        <div className="topic-game-feedback" role="status">
          <strong>{success ? "Gut entschieden!" : "Der Auftrag ist noch offen."}</strong>
          <p>{success ? game.feedback : "Lies die Situation noch einmal. Welche Antwort erfüllt die Vorgabe?"}</p>
        </div>
      )}
      {success && (
        <>
          <p>{followUp[game.level]}</p>
          {game.level === "A2" ? <SentenceRound sentence={game.suggested} onReplay={restart} /> : (
            <button type="button" onClick={restart}>Erneut spielen</button>
          )}
        </>
      )}
    </>
  );
}

export default function TopicGame({ game }) {
  return (
    <section className="topic-game" aria-label="Optionales Lernspiel" lang="de">
      <header>
        <span>{game.level} · Tag {game.day}</span>
        <h2>{game.environment ? "Scham am Fluss" : game.title}</h2>
        <p>Freiwilliges Spiel · ohne Bewertung</p>
      </header>
      <div className="topic-game-body">
        <PilotMissionLauncher key={`${game.level}:${game.day}`} id={game.level === "A2" && game.day === 8 ? "A2-3.8" : game.level === "B1" && game.day === 4 ? "B1-2.4" : ""} />
        {game.environment
          ? <RiverGame key={`${game.level}:${game.day}`} game={game} />
          : <ScenarioGame key={`${game.level}:${game.day}`} game={game} />}
      </div>
    </section>
  );
}
