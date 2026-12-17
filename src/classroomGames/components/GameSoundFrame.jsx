import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { getMuted, subscribeToGameReaction, getSoundRevision, playGameSound, setMuted, subscribeToMute } from "./gameAudio.js";

import GameSoundtrack from "./GameSoundtrack.jsx";
import "./GameExperience.css";

export default function GameSoundFrame({ as: Element = "div", children, language = "de", level, day, ...props }) {
  const swahili = language === "sw";
  const muted = useSyncExternalStore(subscribeToMute, getMuted, () => false);
  const clickRevision = useRef(null);
  const frame = useRef(null);
  const interaction = useRef(false);
  const [hidden,setHidden]=useState(false);
  useEffect(()=>{const sync=()=>setHidden(document.hidden);sync();document.addEventListener("visibilitychange",sync);return ()=>document.removeEventListener("visibilitychange",sync);},[]);
  const [reaction, setReaction] = useState(null);
  useEffect(() => subscribeToGameReaction((kind, revision) => {
    if (interaction.current || frame.current?.contains(document.activeElement)) setReaction(previous => ({kind, revision, streak: kind === "success" ? (previous?.streak || 0) + 1 : 0}));
  }), []);

  function captureClick(event) {
    interaction.current = true;
    queueMicrotask(() => { interaction.current = false; });
    clickRevision.current = null;
    const button = event.target.closest?.("button, summary");
    if (!button || button.matches(":disabled, [aria-disabled=true], [data-game-silent]")) return;
    if (button.closest("[data-game-audio]") !== event.currentTarget) return;
    clickRevision.current = getSoundRevision();
  }

  function handleClick() {
    if (clickRevision.current === getSoundRevision()) playGameSound("click");
  }

  return (
    <Element
      {...props}
      ref={frame}
      onDropCapture={() => { interaction.current = true; queueMicrotask(() => { interaction.current = false; }); }}
      data-game-audio=""
      data-game-hidden={hidden}
      data-game-reaction={reaction?.kind}
      data-game-reaction-cycle={reaction ? reaction.revision % 2 : undefined}
      onClickCapture={captureClick}
      onClick={handleClick}
    >
      <div style={{ display: "flex", justifyContent: "flex-end", marginBlockEnd: 8 }}>
        <button
          type="button"
          className="city-secondary"
          data-game-silent=""
          lang={language}
          aria-label={swahili ? "Sauti ya mchezo" : "Spielton"}
          aria-pressed={!muted}
          onClick={() => { setMuted(!muted); if (muted) playGameSound("click"); }}
        >
          {swahili ? (muted ? "Washa sauti" : "Zima sauti") : `Spielton ${muted ? "aus" : "an"}`}
        </button>
      </div>
      {reaction && <span key={reaction.revision} aria-hidden="true" className={"game-reaction game-reaction-"+reaction.kind}>{reaction.kind === "retry" ? "↻" : reaction.kind === "complete" ? "★ ✨ ★" : reaction.streak >= 3 && reaction.streak % 3 === 0 ? `✦ ${reaction.streak}×` : "✦"}</span>}
      <GameSoundtrack slides level={level} day={day} language={language} muted={muted} />
      {children}
    </Element>
  );
}
