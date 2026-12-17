import React, { useEffect, useRef } from "react";

// Eight bars at 100 bpm. Render once per game, then let Web Audio loop it.
function score(context) {
  const rate = 22050;
  const buffer = context.createBuffer(1, rate * 19.2, rate);
  const samples = buffer.getChannelData(0);
  function pluck(beat, note, strength) {
    const start = Math.round(rate * beat * .6);
    const frequency = 440 * 2 ** ((note - 69) / 12);
    for (let i = 0; i < rate; i++) {
      const t = i / rate;
      const phase = 2 * Math.PI * frequency * t;
      const envelope = Math.min(1, t * 60) * (1 - t) ** 4;
      samples[(start + i) % samples.length] +=
        strength * envelope * (Math.sin(phase) + .15 * Math.sin(2 * phase));
    }
  }
  const chords = [[48,64,67,72], [43,62,67,71], [45,60,64,69], [41,60,65,69]];
  const melody = [76,74,72,69,79,74,76,72];
  melody.forEach((top, bar) => {
    const [bass, a, b, c] = chords[bar % 4];
    [bass, a, b, c, bass + 12, top, b, a].forEach((note, step) => {
      if (step === 7 && bar % 2) return;
      pluck(bar * 4 + step / 2, note, step === 0 ? .45 : .25);
    });
  });
  return buffer;
}

export default function GameSoundtrack({ paused, muted }) {
  const anchor = useRef(null);
  useEffect(() => {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context || paused || muted || anchor.current.parentElement.closest("[data-game-audio]")?.parentElement.closest("[data-game-audio]")) return;
    let context;
    let source;
    let away = false;
    let quietUntil = 0;
    const media = new Set();
    function sync() {
      if (away || document.hidden) {
        context?.suspend().catch(() => {});
        return;
      }
      try {
        if (!context) {
          context = new Context();
          source = context.createBufferSource();
          source.buffer = score(context);
          source.loop = true;
          const volume = context.createGain();
          volume.gain.value = .12;
          source.connect(volume);
          volume.connect(context.destination);
          source.start();
          function duck() {
            const quiet = media.size || window.speechSynthesis?.speaking || Date.now() < quietUntil;
            volume.gain.setTargetAtTime(quiet ? .015 : .12, context.currentTime, .06);
          }
          duck();
          timer = window.setInterval(duck, 200);
        }
        if (context.state !== "running") context.resume().catch(() => {});
      } catch {
        // Audio support is not required for gameplay.
        context?.close().catch(() => {});
        context = null;
      }
    }
    let timer;
    function playing({ target }) { if (target instanceof HTMLMediaElement) media.add(target); }
    function stopped({ target }) { media.delete(target); }
    function listen() { quietUntil = Date.now() + 1800; }
    function hide() { away = true; sync(); }
    function show() { away = false; sync(); }
    const events = [
      [document, "visibilitychange", sync], [window, "pagehide", hide], [window, "pageshow", show],
      [document, "pointerdown", sync], [document, "keydown", sync], [document, "click", sync],
      [document, "play", playing], [document, "pause", stopped], [document, "ended", stopped],
      [document, "falowen:game-listen", listen],
    ];
    events.forEach(([target, name, fn]) => target.addEventListener(name, fn, true));
    sync();
    return () => {
      events.forEach(([target, name, fn]) => target.removeEventListener(name, fn, true));
      window.clearInterval(timer);
      context?.close().catch(() => {});
    };
  }, [paused, muted]);
  return <span ref={anchor} hidden />;
}
