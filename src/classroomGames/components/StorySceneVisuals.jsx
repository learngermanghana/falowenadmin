import React from "react";
import {CLUE_POSITIONS} from "./storyVisualBeats";
import "./StorySceneVisuals.css";

export function SceneOutcome({kind = "object", icon, label, children, walk = false, side = "right"}) {
  return <div className="story-scene-outcome" data-story-outcome={kind} data-side={side} data-after-walk={walk || undefined} aria-hidden="true">
    {icon && <span className="scene-outcome-art">{icon}</span>}
    <div className="scene-outcome-copy"><strong>{label}</strong>{children && <span>{children}</span>}</div>
  </div>;
}

export function SceneTrail({entries, className = "", label = "Bisher in dieser Geschichte"}) {
  if (!entries.some(Boolean)) return null;
  return <ol className={"story-scene-trail " + className} aria-label={label}>
    {entries.filter(Boolean).map(({icon, label}, i) =>
      <li key={i} title={label}><span aria-hidden="true">{icon}</span><span>{label}</span></li>)}
  </ol>;
}

export function SceneClueSpots({objects, selected}) {
  return <div className="story-clue-spots" aria-hidden="true">
    {objects.map((object, index) => <span key={index} className="story-clue-spot"
      data-clue-spot={index} data-selected={selected === index}
      style={{left:`${CLUE_POSITIONS[index]}%`}}>
      <span>{object.icon}</span> <b>{"ABC"[index]}</b>
    </span>)}
  </div>;
}

function RoomProps({installed, booksShelved}) {
  return <svg className="story-scene-props" data-story-props="shelf" data-installed={installed}
    data-shelved={booksShelved} viewBox="0 0 170 112" aria-hidden="true">
    <ellipse fill="#2a203650" cx="84" cy="99" rx="82" ry="8"/>
    <g fill="#547a69" stroke="#2d5146" strokeWidth="3" strokeLinejoin="round">
      <rect x="8" y="61" width="77" height="33" rx="8"/>
      <path d="M8 85h77v11H8z" fill="#79a58f"/>
    </g>
    <g className="story-shelf">
      <path d="M99 97V25h48v72m-48-48h48m-48 23h48m-48 23h48" fill="#ffe1ac" stroke="#69432e" strokeWidth="4"/>
      <g className="story-books">
        <rect x="105" y="75" width="8" height="18" fill="#aa5346"/><rect x="115" y="79" width="7" height="14" fill="#366b68"/>
        <path d="m126 92-1-15 7-1 4 16z" fill="#b17a27"/>
      </g>
    </g>
  </svg>;
}
function RestaurantProps({stage}) {
  return <svg className="story-scene-props" data-story-props="table" data-table-stage={stage} viewBox="0 0 170 112" aria-hidden="true">
    <path d="M31 77v28m109-28v28" stroke="#542d24" strokeWidth="7"/>
    <ellipse cx="84" cy="74" rx="78" ry="24" fill="#9a6450" stroke="#553329" strokeWidth="3"/>
    <ellipse cx="70" cy="69" rx="37" ry="17" fill="#fff9e6" stroke="#704539" strokeWidth="2"/>
    {stage==="empty" ? null : stage==="salad" ? <g fill="#587e32"><ellipse cx="60" cy="67" rx="14" ry="8"/><ellipse cx="79" cy="68" rx="15" ry="9"/><circle cx="67" cy="67" r="4" fill="#b63b3c"/></g>
      : <ellipse cx="70" cy="68" rx="25" ry="10" fill="#bc6a32" stroke="#7b432d" strokeWidth="2"/>}
    <path d="m112 64 4 20h15l4-20z" fill="#b1e1e3" stroke="#4d7e80" strokeWidth="2"/>
    {stage==="bill" && <path d="m130 46 23 7-6 27-23-8z" fill="#fff4d5" stroke="#7f604a" strokeWidth="2"/>}
  </svg>;
}

function ClockProp({index}) {
  const [hours, minutes] = [[3,0],[3,30],[8,0]][index];
  return <svg className="story-scene-props" data-story-props="clock" viewBox="0 0 124 112" aria-hidden="true">
    <circle cx="62" cy="56" r="49" fill="#fff6de" stroke="#503c38" strokeWidth="5"/>
    {[12,3,6,9].map((hour,i)=><text key={hour} x={[62,99,62,25][i]} y={[22,60,98,60][i]} textAnchor="middle" fontSize="12" fill="#292530">{hour}</text>)}
    <path d="M62 56V34" transform={`rotate(${(hours+minutes/60)*30} 62 56)`} stroke="#2a473a" strokeWidth="5" strokeLinecap="round"/>
    <path d="M62 56V28" transform={`rotate(${minutes*6} 62 56)`} stroke="#9f5538" strokeWidth="3" strokeLinecap="round"/>
    <circle cx="62" cy="56" r="3" fill="#2a473a"/>
  </svg>;
}
function DoorProp({open}) {
  return <svg className="story-scene-props" data-story-props="door" data-door-open={open} viewBox="0 0 120 112" aria-hidden="true">
    <path d="M24 106V9h62v97" fill="#503a39" stroke="#8b654b" strokeWidth="6"/>
    <path d={open?"M26 10 53 22v72l-27 11z":"M28 12h54v92H28z"} fill="#ba8760" stroke="#664536" strokeWidth="2"/>
    <circle cx={open?46:73} cy="64" r="3" fill="#f2d884"/>
  </svg>;
}

export function LanguageSceneVisual({beats, index, correct, wrong, finished, scene, physicalScene, firstDay = false}) {
  const beat = beats?.[index];
  const entries = (beats || []).slice(0, finished ? beats?.length : index).map(([icon, label]) => ({icon, label}));
  const count = finished ? beats?.length : index + Number(correct);
  return <>
    {physicalScene === "clock" && <ClockProp index={index} />}
    {physicalScene === "door" && index === 0 && <DoorProp open={correct} />}
    {physicalScene === "shelf" && <RoomProps installed={count > 0} booksShelved={count > 2} />}
    {physicalScene === "table" && <RestaurantProps stage={count > 2 ? "bill" : count > 1 || index === 0 && correct ? "soup" : index === 1 ? "salad" : "empty"} />}
    {correct && beat && <SceneOutcome key={index} kind={firstDay ? "dialogue" : "object"}
      icon={beat[0]} label={beat[1]}
      walk={firstDay && index < 2}>{firstDay ? scene.reply : null}</SceneOutcome>}
    {wrong && <SceneOutcome kind="retry" icon="↺" label="Noch einmal versuchen" />}
    {!correct && !wrong && !finished && beat?.[2] &&
      <SceneOutcome kind="preview" icon={beat[2]} label="" />}
    <SceneTrail entries={entries} />
  </>;
}
