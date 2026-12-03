import { playAdvance } from "./gameAudio.js";
import React, { useEffect, useState, useRef } from "react";
import { getDecisionWorld } from "../data/curriculumGameMetadata";
export { getDecisionWorld } from "../data/curriculumGameMetadata";
import { saveGameStars } from "../data/gameRewards";
import "./CurriculumGames.css";
import GameScene, { sceneKind } from "./GameScene";
import GameListen from "./GameListen";
import GameProgress from "./GameProgress";
import { branchFor, B1Branch, B1AdventureReflection } from "./B1Branch";
import { B1Roleplay, B1Outcome } from "./B1Roleplay";
import { strategyChallenge, B2StrategyChallenge, B2ArgumentBoard, B2StrategyOutcome, B2Dashboard } from "./B2Strategy";
import { B2DebateTable, B2Argument, B2Evidence, B2Comparison } from "./B2DebateExperience";
import { C1ResearchDashboard, C1FocusedPresentation } from "./C1ResearchDashboard";
import C1AcademicDefense from "./C1AcademicDefense";
import { C1ResearchLab, C1NewFinding, C1ResearchSummary } from "./C1ResearchLab";
import { C1EvidenceLab, C1ExpertPanel, C1Presentation } from "./C1AcademicLab";
import { B1Story, B1Impact, B1SpeakingCoach } from "./B1DecisionExperience";

const COPY = {
  de: {
    kind: "Entscheidungssimulation",
    round: "Spielrunde",
    dossier: "Belegakte · fiktive Informationen",
    consequences: "Simulierte Folgen",
    summary: "Deine Bilanz",
    compare: "Vergleiche die Folgen. Welche Priorität war dir besonders wichtig? Was würdest du beim nächsten Versuch anders machen?",
    reflection: "Begründe deine Entscheidung laut",
    recording: "Deine gesprochene Antwort wird nicht aufgenommen oder bewertet.",
    complete: "Mission abgeschlossen · 1 Teilnahmestern",
    replay: "Erneut spielen",
    history: "Bisherige Entscheidungen",
    result: "Folge deiner Entscheidung",
    retry: "Andere Entscheidung ausprobieren",
    finish: "Bilanz ansehen",
    next: "Weiter",
    saveError: "Der Spielstand konnte nicht gespeichert werden.",
    optional: "Fiktive Situation · freiwillig · ohne akademische Bewertung",
  },
  sw: {
    kind: "Mchezo wa maamuzi",
    round: "Hatua ya mchezo",
    dossier: "Taarifa za kisa cha kubuni",
    consequences: "Matokeo katika mchezo",
    summary: "Muhtasari wa maamuzi yako",
    compare: "Linganisha matokeo. Ni jambo gani lilikuwa muhimu zaidi kwako? Ungeamua nini ukicheza tena?",
    reflection: "Eleza uamuzi wako kwa sauti",
    recording: "Jibu lako la sauti halirekodiwi wala kupewa alama.",
    complete: "Umekamilisha mchezo · Nyota 1 ya ushiriki",
    replay: "Cheza tena",
    history: "Maamuzi uliyofanya",
    result: "Matokeo ya uamuzi wako",
    retry: "Jaribu chaguo jingine",
    finish: "Ona muhtasari",
    next: "Endelea",
    saveError: "Nyota yako haikuweza kuhifadhiwa.",
    optional: "Kisa cha kubuni · Zoezi la hiari lisilo na alama za kozi",
  },
};

export function decisionTotals(choices, count) {
  return choices.reduce((total, choice) => total.map((n, i) => n + choice[1][i]), Array(count).fill(0));
}

export default function DecisionWorld({ id, storageKey, world = getDecisionWorld(id), language = "de" }) {
  const copy = COPY[language];
  const immersive = language === "de" && id.startsWith("B1:");
  const advancedDebate = language === "de" && id.startsWith("B2:");
  const academic = language === "de" && id.startsWith("C1:");
  const [annotations,setAnnotations]=useState({});
  const [researchClaim,setResearchClaim]=useState("");
  const [researchLinks,setResearchLinks]=useState({});
  const [researchChecks,setResearchChecks]=useState({});
  const [findingResponse,setFindingResponse]=useState(null);
  function toggleResearchCheck(i,key){setResearchChecks(old=>{const list=old[i]||[];return {...old,[i]:list.includes(key)?list.filter(x=>x!==key):[...list,key]};});}
  function annotate(index,value){setAnnotations(old=>({...old,[index]:value}));}
  const advanced = useRef(null);
  const [history, setHistory] = useState([]);
  const [chosenEvidence,setChosenEvidence]=useState([]);
  const [strategyAnswer,setStrategyAnswer]=useState(null);
  const [strategyReplies,setStrategyReplies]=useState([]);
  const [notes,setNotes]=useState({});
  const [revision,setRevision]=useState(0);
  const [strategyVersion,setStrategyVersion]=useState(0);
  function toggleEvidence(item){setChosenEvidence(old=>old.includes(item)?old.filter(x=>x!==item):[...old,item]);}
  const [selected, setSelected] = useState(null);
  const [branchAnswer,setBranchAnswer]=useState(null);
  const [branches,setBranches]=useState([]);
  const branch=immersive?branchFor(world.labels,history[history.length-1]):null;
  const [saveFailed, setSaveFailed] = useState(false);
  const done = history.length === world.rounds.length;
  const round = world.rounds[history.length];
  const lastRound = history.length === world.rounds.length - 1;
  const totals = decisionTotals(selected ? [...history, selected] : history, world.labels.length);

  const challenge=advancedDebate?strategyChallenge(world.labels,history,decisionTotals(history,world.labels.length)):null;
  function revise(){
    if(!advancedDebate||done||!history.length)return;
    advanced.current=null;
    setHistory(old=>old.slice(0,-1));
    setStrategyReplies(old=>old.slice(0,-1));
    setStrategyAnswer(null);
    setSelected(null);
    setRevision(n=>n+1);
    setStrategyVersion(n=>n+1);
  }
  // A completion star records participation independently of the choices made.
  useEffect(() => {
    if (done && storageKey && !saveGameStars(storageKey, id, 1)) setSaveFailed(true);
  }, [done, storageKey, id]);

  function advance() {
    if (!selected || done || advanced.current === history.length) return;
    advanced.current = history.length;
    playAdvance(lastRound);
    setHistory(old => [...old, selected]);
    if(advancedDebate)setStrategyReplies(old=>[...old,challenge&&strategyAnswer!==null?challenge.responses[strategyAnswer]:null]);
    setStrategyAnswer(null);
    if(immersive)setBranches(old=>[...old,branch&&branchAnswer!==null?branch.replies[branchAnswer]:null]);
    setBranchAnswer(null);
    setSelected(null);
  }

  function replay() {
    advanced.current = null;
    setHistory([]);
    setAnnotations({});
    setResearchClaim("");
    setResearchLinks({});
    setResearchChecks({});
    setFindingResponse(null);
    setChosenEvidence([]);
    setStrategyReplies([]);
    setStrategyAnswer(null);
    setNotes({});
    setRevision(0);
    setStrategyVersion(n=>n+1);
    setBranches([]);
    setBranchAnswer(null);
    setSelected(null);
    setSaveFailed(false);
  }

  return (
    <section className="world-mission decision-world" data-b1={immersive} data-b2={advancedDebate} data-c1={academic} aria-label={world.title} lang={language}>
      <header>
        <small>{id.split(":")[0]} · {copy.kind}</small>
        <h2>{world.title}</h2>
        <p>{world.intro}</p>
        {(immersive || advancedDebate || academic) ? <GameProgress label={copy.round} value={history.length} max={world.rounds.length}/> : <progress aria-label={copy.round} value={history.length} max={world.rounds.length} />}
      </header>
      <GameScene kind={world.scene || sceneKind(id + " " + world.title)} active={Boolean(selected) || done} />
      {advancedDebate && <B2Dashboard labels={world.labels} confirmed={decisionTotals(history,world.labels.length)} preview={totals} history={history} rounds={world.rounds} kind={world.scene||sceneKind(id+" "+world.title)} done={done}/>}
      {immersive && <B1Story world={world} history={history} selected={selected}/>}
      {advancedDebate && !done && <B2Evidence world={world} chosen={chosenEvidence} onToggle={toggleEvidence}/>}
      {!advancedDebate && world.evidence?.length > 0 && (
        <details className="decision-history" open>
          <summary>{copy.dossier}</summary>
          <ul>{world.evidence.map(item => <li key={item}>{item}</li>)}</ul>
        </details>
      )}
      {academic && <C1ResearchDashboard world={world} history={history} annotations={annotations} links={researchLinks} claim={researchClaim} response={findingResponse} kind={world.scene||sceneKind(id+" "+world.title)} done={done}/>}
      {academic && !done && <C1EvidenceLab world={world} annotations={annotations} onAnnotate={annotate}/>}
      {academic && !done && <C1ResearchLab world={world} claim={researchClaim} links={researchLinks} checks={researchChecks} onClaim={setResearchClaim} onLink={(i,value)=>setResearchLinks(old=>({...old,[i]:value}))} onCheck={toggleResearchCheck}/>}
      <div className="decision-meters" aria-label={copy.consequences}>
        {world.labels.map((label, i) => (
          <div key={label}>
            <strong>{label}</strong>
            <output>{totals[i] > 0 ? "+" : ""}{totals[i]}</output>
            <meter min={-3} max={world.rounds.length * 3} value={totals[i]} aria-label={label} />
          </div>
        ))}
      </div>
      {advancedDebate && <B2ArgumentBoard notes={notes} onNote={(id,value)=>setNotes(old=>({...old,[id]:value}))} history={history} evidence={chosenEvidence} finished={done}/>}
      {done ? <>
        <h3>{copy.summary}</h3>
        {academic && <C1ResearchSummary world={world} claim={researchClaim} links={researchLinks} checks={researchChecks} response={findingResponse}/>}
        {advancedDebate && <B2StrategyOutcome labels={world.labels} totals={totals} responses={strategyReplies}/>}
        {immersive && <B1Outcome labels={world.labels} totals={totals}/> }
        <p>{copy.compare}</p>
        <ol>{history.map((choice, i) => (
          <li key={i}><strong>{world.rounds[i].title}</strong><p>{choice[0]}</p><p>{choice[2]}</p></li>
        ))}</ol>
        <div className="interview-dialogue">
          <strong>{copy.reflection}</strong>
          {advancedDebate ? <B2Argument world={world} history={history} evidence={chosenEvidence}/> : academic ? <C1Presentation world={world} history={history} annotations={annotations}/> : <p>{world.reflection}</p>}
          {immersive && <><B1SpeakingCoach/><B1AdventureReflection history={history} branches={branches}/></>}
          <small>{copy.recording}</small>
        </div>
        {academic && <C1FocusedPresentation world={world} history={history} claim={researchClaim} links={researchLinks} response={findingResponse}/>}
        {academic && <C1AcademicDefense id={id} world={world} history={history} claim={researchClaim} links={researchLinks} response={findingResponse}/>}
        <p role="status">{copy.complete}</p>
        <button type="button" onClick={replay}>{copy.replay}</button>
      </> : <>
        <div className="interview-dialogue">
          <h3>{round.title}</h3>
          <p>{round.prompt}</p>
          {history.length > 0 && (
            <details className="decision-history">
              <summary>{copy.history}</summary>
              <ol>{history.map((choice, i) => <li key={i}>{choice[0]}</li>)}</ol>
            </details>
          )}
          <GameListen text={round.prompt} language={language} />
        </div>
        {branch && <B1Branch branch={branch} answer={branchAnswer} onChoose={setBranchAnswer}/>}
        {immersive && <B1Roleplay id={id} labels={world.labels} selected={selected}/>}
        {advancedDebate && history.length>0 && <button type="button" className="city-secondary" onClick={revise}>Letzte Strategie überarbeiten</button>}
        {advancedDebate && revision>0 && <small>Überarbeitungen in diesem Spiel: {revision}</small>}
        {advancedDebate && challenge && <B2StrategyChallenge key={strategyVersion+":"+history.length} challenge={challenge} value={strategyAnswer} onChange={setStrategyAnswer}/>}
        {advancedDebate && <B2DebateTable world={world} round={round} selected={selected}/>}
        {academic && history.length>=1 && <C1NewFinding id={id} response={findingResponse} onResponse={setFindingResponse}/>}
        {academic && <C1ExpertPanel world={world} selected={selected}/>}
        <div className="decision-options">
          {round.choices.map(choice => (
            <button type="button" key={choice[0]} aria-pressed={selected === choice} disabled={Boolean(selected)}
              onClick={() => setSelected(choice)}>{choice[0]}</button>
          ))}
        </div>
        {selected && <>
          <div role="status" aria-label={copy.result} className="interview-dialogue"><strong>{copy.result}</strong><p>{selected[2]}</p>{immersive && <B1Impact labels={world.labels} choice={selected}/>}</div>
          {immersive && <B1SpeakingCoach/>}
          {advancedDebate && <B2Comparison key={history.length+":"+round.choices.indexOf(selected)} world={world} round={round} selected={selected}/>}
          <button type="button" className="city-secondary" onClick={() => setSelected(null)}>{copy.retry}</button>
          <button type="button" onClick={advance}>{lastRound ? copy.finish : copy.next}</button>
        </>}
      </>}
      {saveFailed && <p>{copy.saveError}</p>}
      <small>{copy.optional}</small>
    </section>
  );
}
