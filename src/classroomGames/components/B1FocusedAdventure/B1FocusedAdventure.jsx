import React, {useEffect, useId, useRef, useState} from "react";
import {B1_STORY_TITLE} from "../../data/b1StoryCatalog";
import {B1_FOCUSED_HELP} from "../../data/b1FocusedHelp";
import {AdventureAction, AdventureEnglishHelp, AdventureEnglishToggle, AdventureProgress, AdventureWorld} from "../FocusedStoryAdventure";
import {playAdvance} from "../gameAudio";
import {B1_WORKSHOP_PROPS, B1WorkshopScene} from "./B1WorkshopScene";
import {SceneClueSpots, SceneOutcome, SceneTrail} from "../StorySceneVisuals";
import {CLUE_POSITIONS} from "../storyVisualBeats";
import "./B1FocusedAdventure.css";

const START = {picks: [], reviewing: false};
const ENTRY_POSITION = 19;
const LOCATIONS = {
  1: "bedroom", 2: "cafe", 3: "workshop", 4: "home", 5: "home", 6: "street",
  7: "market", 8: "clinic", 9: "office", 10: "park", 11: "park", 12: "park",
  13: "cinema", 14: "classroom", 15: "office", 16: "classroom", 17: "office",
  18: "gallery", 19: "office", 20: "classroom", 21: "home", 22: "cafe", 24: "market",
  25: "home", 26: "station", 27: "street", 28: "workshop",
};

function getScenes(episode, help) {
  return [
    {
      title: "Sieh dich um",
      label: "Dein Hinweis",
      copy: episode.intro,
      prompt: "Was möchtest du dir genauer ansehen?",
      help: episode.help,
      options: episode.objects.map((object, index) => ({
        label: object.label,
        help: help.clues[index],
        result: object.detail,
      })),
    },
    {
      title: "Das Gespräch",
      label: "Deine Antwort",
      copy: episode.dialogue,
      prompt: "Was sagt Lukas?",
      help: help.prompt,
      options: episode.choices.map((choice, index) => ({
        label: choice.text,
        help: help.replies[index][0],
        result: choice.outcome,
        resultEn: help.replies[index][1],
      })),
    },
    {
      title: episode.planTitle,
      label: "Dein Plan",
      copy: episode.mission,
      prompt: "Was machst du als Nächstes?",
      help: "Choose one next step for your plan.",
      options: episode.plan.slice(0, 3).map((item, index) => ({
        label: item,
        help: help.plans[index],
        result: `Lukas hält „${item}“ in seinem Tagebuch fest.`,
        resultEn: `Lukas writes down his next step: ${help.plans[index]}.`,
      })),
    },
  ];
}

export default function B1FocusedAdventure({episode, characters}) {
  const help = B1_FOCUSED_HELP[episode.day];
  const scenes = getScenes(episode, help);
  const [progress, setProgress] = useState(START);
  const [english, setEnglish] = useState(false);
  const heading = useRef(null);
  const interacted = useRef(false);
  const titleId = useId();
  const taskId = useId();
  const {picks, reviewing} = progress;
  const finished = picks.length === scenes.length && !reviewing;
  const index = Math.min(reviewing ? picks.length - 1 : picks.length, scenes.length - 1);
  const scene = scenes[index];
  const chosen = reviewing ? scene.options[picks[index]] : null;
  const speaker = characters[episode.speaker]?.name || episode.speaker;
  const workshop = episode.day === 3;
  const clue = episode.objects[picks[0]];
  const cluePosition = (workshop ? B1_WORKSHOP_PROPS[picks[0]]?.position : CLUE_POSITIONS[picks[0]]) ?? ENTRY_POSITION;
  const trail = index === 0 ? [] : [
    clue && {icon: clue.icon, label: clue.label},
    index >= 2 && {icon: "💬", label: speaker},
    finished && {icon: "📖", label: scenes[2].options[picks[2]]?.label},
  ];

  useEffect(() => {
    const target = heading.current;
    if (!interacted.current || !target) return;
    target.focus({preventScroll: true});
    const box = target.getBoundingClientRect();
    if (box.top < 10 || box.bottom > window.innerHeight - 42) target.scrollIntoView?.({block: "center"});
  }, [index, reviewing, finished]);

  function choose(option) {
    interacted.current = true;
    playAdvance(false);
    setProgress(current => current.reviewing || current.picks.length !== index
      ? current : {picks: [...current.picks, option], reviewing: true});
  }

  function advance() {
    interacted.current = true;
    playAdvance(picks.length === scenes.length);
    setProgress(current => ({...current, reviewing: false}));
  }

  function replay() {
    interacted.current = true;
    setProgress(START);
  }

  return <section className="focused-story-adventure b1-focused-adventure" data-focused-b1={episode.id} lang="de" aria-labelledby={titleId}>
    <header className="site-header">
      <div className="header-inner">
        <p className="eyebrow"><span className="level">B1</span>{B1_STORY_TITLE}</p>
        <AdventureEnglishToggle enabled={english} onToggle={() => setEnglish(value => !value)} />
      </div>
    </header>
    <div className="game">
      <div className="masthead">
        <h2 className="adventure-title" id={titleId}>{episode.title}</h2>
        <AdventureProgress total={scenes.length} index={index} completed={picks.length} finished={finished} />
      </div>
      <div className="game-grid">
        <AdventureWorld zone={LOCATIONS[episode.day]} place={episode.location} time={`Tag ${episode.day}`}
          start={index === 0 ? ENTRY_POSITION : cluePosition} destination={cluePosition} arrived={reviewing || finished}
          walking={reviewing && index === 0} anchored={!workshop || index > 0}>
          {workshop && <B1WorkshopScene index={index} reviewing={reviewing} finished={finished}
            pickedProp={picks[0]} reply={index === 1 ? chosen?.result : null} plan={index === 2 ? chosen?.label : null} speaker={speaker} />}
          {!workshop && index === 0 && <SceneClueSpots objects={episode.objects} selected={picks[0]} />}
          {!workshop && index === 0 && reviewing && clue &&
            <SceneOutcome icon={clue.icon} label={clue.label} side={cluePosition >= 50 ? "left" : "right"} walk />}
          {!workshop && index === 1 && chosen &&
            <SceneOutcome kind="dialogue" icon="💬" label={speaker} side={cluePosition >= 50 ? "left" : "right"}>{chosen.result}</SceneOutcome>}
          {!workshop && index === 2 && chosen &&
            <SceneOutcome kind="plan" icon="📖" label="Mein Tagebuch" side={cluePosition >= 50 ? "left" : "right"}>{chosen.label}</SceneOutcome>}
          <SceneTrail entries={trail} />
        </AdventureWorld>
        <section className="story" aria-labelledby={taskId}>
          <div>
            <p className="story-kicker">{finished ? "Abenteuer abgeschlossen" : `Szene ${index + 1} · ${episode.location}`}</p>
            <h3 className="task-title" id={taskId} ref={heading} tabIndex={-1}>
              {finished ? "Dein Tagebuch" : reviewing ? scene.label : scene.title}
            </h3>
            {finished ? <>
              <p className="story-copy">{episode.closing}</p>
              <ul className="results" aria-label="Deine Entscheidungen">
                {scenes.map((entry, step) => {
                  const selected = entry.options[picks[step]];
                  return <li key={entry.label}><span>{entry.label}</span><div><strong>{selected.label}</strong>
                    {english && <small lang="en">{selected.help}</small>}</div></li>;
                })}
              </ul>
            </> : chosen ? <>
              <p className="story-copy">{chosen.label}</p>
              <p className="feedback-quote">{index === 1 && <strong>{speaker} · </strong>}{chosen.result}</p>
              {english && <AdventureEnglishHelp>{chosen.resultEn || scene.help}</AdventureEnglishHelp>}
            </> : <>
              {index === 1
                ? <p className="feedback-quote"><strong>{speaker} · </strong>{scene.copy}</p>
                : <p className="story-copy">{scene.copy}</p>}
              <p className="story-brief">{scene.prompt}</p>
              {english && <AdventureEnglishHelp>{scene.help}</AdventureEnglishHelp>}
            </>}
          </div>
          <div className="actions">
            {finished ? <>
              <AdventureAction onClick={replay} english={english && "Play again"}>Noch einmal spielen</AdventureAction>
              <p className="story-copy">Gemeinsam geschafft!</p>
            </> : reviewing ? <AdventureAction onClick={advance} english={english && (picks.length === scenes.length ? "Open your diary" : "Continue")}>
              {picks.length === scenes.length ? "Zum Tagebuch" : "Weiter"}
            </AdventureAction> : scene.options.map((option, choice) => <AdventureAction key={option.label}
              marker={["A", "B", "C"][choice]} onClick={() => choose(choice)} english={english && option.help}>
              {option.label}
            </AdventureAction>)}
          </div>
        </section>
      </div>
    </div>
  </section>;
}
