import React from "react";
import lukas from "./C1StoryAdventure/assets/lukas.webp";
import "./FocusedStoryAdventure.css";

export function AdventureEnglishHelp({children}) {
  return <p className="english-copy" lang="en"><strong>EN</strong>{children}</p>;
}

export function AdventureEnglishToggle({enabled, onToggle}) {
  return <button type="button" className="language" aria-pressed={enabled} aria-label="English help" lang="en" onClick={onToggle}>
    <span className="language-icon" aria-hidden="true" />
    <span>English help</span>
    <span className="switch" aria-hidden="true" />
  </button>;
}

export function AdventureAction({children, english, onClick, marker, moving = false}) {
  return <button
    type="button"
    className={marker ? "command" : "command command-primary"}
    onClick={onClick}
    aria-disabled={moving || undefined}
  >
    {marker && <span className="command-icon" aria-hidden="true">{marker}</span>}
    <span className="command-label">
      {children}
      {english && <span className="command-help" lang="en">{english}</span>}
    </span>
  </button>;
}

export function AdventureProgress({total, index, completed, finished}) {
  return <div className="progress">
    <p>{finished ? `${total} von ${total} Szenen` : `Szene ${index + 1} von ${total}`}</p>
    <div className="progress-track" role="progressbar" aria-label="Spielfortschritt"
      aria-valuemin={0} aria-valuemax={total} aria-valuenow={completed}>
      {Array.from({length: total}, (_, number) => <span key={number} className="progress-step" aria-hidden="true"
        data-state={finished || number < index ? "done" : number === index ? "current" : undefined} />)}
    </div>
  </div>;
}

export function AdventureWorld({place, time, zone, arrived, walking, start, destination, anchored, children}) {
  const positions = start === undefined ? undefined : {"--start": `${start}%`, "--destination": `${destination}%`};
  return <figure className={`world${walking ? " walking" : ""}${arrived ? " arrived" : ""}`}
    data-location={zone} data-anchored={anchored || undefined} aria-label={place} style={positions}>
    <div className="world-image" />
    <div className="world-shading" />
    <div className="world-top" aria-hidden="true">
      <span className="placard"><span className="place-icon" />{place}</span>
      <span className="world-time">{time}</span>
    </div>
    <div className="target" aria-hidden="true" />
    <div className="lukas" aria-hidden="true">
      <div className="lukas-shadow" />
      <img src={lukas} alt="" width="205" height="570" draggable={false} />
    </div>
    {children}
    <figcaption className="world-caption">
      <span className="caption-icon" aria-hidden="true" />
      <span><strong>Lukas Weber</strong><small>Deine Spielfigur</small></span>
    </figcaption>
  </figure>;
}
