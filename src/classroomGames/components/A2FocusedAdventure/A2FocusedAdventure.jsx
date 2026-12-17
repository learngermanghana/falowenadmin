import React, {useEffect, useId, useRef, useState} from "react";
import {AdventureAction, AdventureEnglishHelp, AdventureEnglishToggle, AdventureProgress, AdventureWorld} from "../FocusedStoryAdventure";
import {A2_STORY_TITLE, getFocusedA2Story} from "../../data/a2FocusedStories";
import {LanguageSceneVisual} from "../StorySceneVisuals";
import {A2_BEATS} from "../storyVisualBeats";
import {playAdvance, playAnswer} from "../gameAudio";
import "../B1FocusedAdventure/B1FocusedAdventure.css";

const START = {index: 0, result: null, errors: 0};

export default function A2FocusedAdventure({identity = "A2:1"}) {
  const {episode, scenes, recap, closing, closingEn} = getFocusedA2Story(identity);
  const [game, setGame] = useState(START);
  const [english, setEnglish] = useState(false);
  const titleId = useId();
  const taskId = useId();
  const heading = useRef(null);
  const played = useRef(false);

  const {index, result, errors} = game;
  const finished = index === scenes.length;
  const scene = scenes[Math.min(index, scenes.length - 1)];
  const beats = A2_BEATS[episode.day];
  const stageIndex = Math.min(index, scenes.length - 1);
  const travels = false;
  const correct = result === "correct";
  const wrong = result === "retry";
  const lastScene = index === scenes.length - 1;

  useEffect(() => {
    const title = heading.current;
    if (!played.current || !title) return;
    title.focus({preventScroll: true});
    const bounds = title.getBoundingClientRect();
    if (bounds.top < 10 || bounds.bottom > window.innerHeight - 42) {
      title.scrollIntoView?.({block: "center"});
    }
  }, [index, result]);

  function choose(option) {
    if (result || finished) return;
    played.current = true;
    const isCorrect = option === scene.answer;
    playAnswer(isCorrect);
    setGame(current => current.result ? current : {
      ...current, result: isCorrect ? "correct" : "retry",
      errors: current.errors === null ? null : current.errors + Number(!isCorrect),
    });
  }

  function advance() {
    if (!result || finished) return;
    if (correct) playAdvance(lastScene);
    setGame(current => ({...current, index: index + Number(correct), result: null}));
  }

  return <section className="focused-story-adventure b1-focused-adventure a2-focused-adventure" data-focused-a2={identity} lang="de" aria-labelledby={titleId}>
    <header className="site-header">
      <div className="header-inner">
        <p className="eyebrow"><span className="level">A2</span><span>{A2_STORY_TITLE}</span></p>
        <AdventureEnglishToggle enabled={english} onToggle={() => setEnglish(value => !value)} />
      </div>
    </header>
    <div className="game">
      <div className="masthead">
        <h2 className="adventure-title" id={titleId}>{episode.title}</h2>
        <AdventureProgress total={scenes.length} index={index} completed={index + Number(correct)} finished={finished} />
      </div>
      <div className="game-grid">
        <AdventureWorld place={scene.place} time={scene.time || `Tag ${episode.day}`} zone={scene.zone}
          start={24} destination={travels ? scene.destination : 24}
          arrived={correct || finished} walking={correct && travels} anchored={!travels}>
          <LanguageSceneVisual beats={beats} index={stageIndex} correct={correct} wrong={wrong} finished={finished} scene={scene} physicalScene={episode.day === 6 ? "shelf" : episode.day === 8 ? "table" : undefined} />
        </AdventureWorld>
        <section className="story" aria-labelledby={taskId}>
          <div>
            <p className="story-kicker">{finished ? "Abenteuer abgeschlossen" : `Szene ${index + 1} · ${scene.place}`}</p>
            <h3 className="task-title" id={taskId} ref={heading} tabIndex={-1}>
              {finished ? "Geschafft, Lukas!" : correct ? "Richtig!" : wrong ? "Versuch es noch einmal" : scene.title}
            </h3>

            {finished ? <>
              <p className="story-copy">{closing}</p>
              <ul className="results" aria-label="Deine Sätze">
                {recap.map(line => <li key={line.de}><div><strong>{line.de}</strong>{english && <small lang="en">{line.en}</small>}</div></li>)}
              </ul>
              {english && <AdventureEnglishHelp>{closingEn}</AdventureEnglishHelp>}
            </> : correct ? <>
              <p className="story-copy">{scene.choices[scene.answer].text}</p>
              <p className="feedback-quote"><strong>{scene.replySpeaker || scene.speaker}</strong> · {scene.reply}</p>
              {english && <AdventureEnglishHelp>{scene.replyEn}</AdventureEnglishHelp>}
            </> : wrong ? <>
              <p className="story-copy">{scene.retry}</p>
              {english && <AdventureEnglishHelp>{scene.retryEn}</AdventureEnglishHelp>}
            </> : <>
              <p className="story-copy">{scene.situation}</p>
              <p className="feedback-quote"><strong>{scene.speaker}</strong> · {scene.line}</p>
              <p className="story-brief">{scene.prompt}</p>
              {english && <AdventureEnglishHelp>{scene.situationEn} {scene.lineEn} {scene.promptEn}</AdventureEnglishHelp>}
            </>}
          </div>

          <div className="actions">
            {finished ? <>
              <AdventureAction onClick={() => setGame(START)} english={english && "Play again"}>Noch einmal spielen</AdventureAction>
              <p className="story-copy">Gemeinsam geschafft!</p>
            </> : result ? <AdventureAction onClick={advance}
              english={english && (wrong ? "Try again" : lastScene ? "Finish the adventure" : "Continue")}>
              {wrong ? "Noch einmal versuchen" : lastScene ? "Abenteuer abschließen" : "Weiter"}
            </AdventureAction> : scene.choices.map((option, number) => <AdventureAction key={option.text}
              marker={number === 0 ? "A" : "B"} onClick={() => choose(number)} english={english && option.en}>
              {option.text}
            </AdventureAction>)}
          </div>
        </section>
      </div>
    </div>
  </section>;
}
