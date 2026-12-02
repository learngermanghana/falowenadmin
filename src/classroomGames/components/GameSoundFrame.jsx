import React, { useRef, useSyncExternalStore } from "react";
import { getMuted, getSoundRevision, playGameSound, setMuted, subscribeToMute } from "./gameAudio.js";

export default function GameSoundFrame({ as: Element = "div", children, ...props }) {
  const muted = useSyncExternalStore(subscribeToMute, getMuted, () => false);
  const clickRevision = useRef(null);

  function captureClick(event) {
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
      data-game-audio=""
      onClickCapture={captureClick}
      onClick={handleClick}
    >
      <div style={{ display: "flex", justifyContent: "flex-end", marginBlockEnd: 8 }}>
        <button
          type="button"
          className="city-secondary"
          data-game-silent=""
          lang="de"
          aria-label="Spielton"
          aria-pressed={!muted}
          onClick={() => { setMuted(!muted); if (muted) playGameSound("click"); }}
        >
          Spielton {muted ? "aus" : "an"}
        </button>
      </div>
      {children}
    </Element>
  );
}
