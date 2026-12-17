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

const origin = "https://www.falowen.app";

function matchSong(tracks, level, day, sw, slides) {
  return tracks.find(song => {
    if (!song || song.level !== level || Number(song.day) !== Number(day)) return false;
    if (sw !== /swahili|kiswahili/i.test(song.language || "")) return false;
    // The separate public Kiswahili catalogue has no approval field.
    if (song.approved === false || (!sw && song.approved !== true)) return false;
    if (slides ? song.slides === false : song.coursebook === false) return false;
    return song.id && song.audioUrl === origin + "/api/music?track=" + encodeURIComponent(song.id);
  });
}

export default function GameSoundtrack({ paused, muted, level, day, language, slides = false }) {
  const anchor = useRef(null);
  const syncPlayback = useRef(null);
  const blocked = useRef(false);
  useEffect(() => {
    blocked.current = paused || muted;
    syncPlayback.current?.();
  }, [paused, muted]);

  useEffect(() => {
    const frame = anchor.current.closest("[data-game-audio]");
    if (frame?.parentElement?.closest("[data-game-audio]")) return;
    const controller = new AbortController();
    const { signal } = controller;
    const media = new Set();
    let away = false;
    let quietUntil = 0;
    let audio, context, gain, timeout;
    let fallback = false;
    let pending = false;

    function duck() {
      const quiet = media.size || window.speechSynthesis?.speaking || Date.now() < quietUntil;
      const volume = quiet ? .015 : .12;
      if (audio) audio.volume = volume;
      if (gain) gain.gain.setTargetAtTime(volume, context.currentTime, .06);
    }
    function releaseAudio() {
      if (!audio) return;
      audio.onerror = null;
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      audio = null;
    }
    function useInstrumental() {
      if (signal.aborted || fallback) return;
      clearTimeout(timeout);
      releaseAudio();
      fallback = true;
      sync();
    }
    function sync() {
      if (signal.aborted) return;
      if (blocked.current || away || document.hidden) {
        audio?.pause();
        context?.suspend().catch(() => {});
        return;
      }
      if (audio && audio.paused && !pending) {
        duck();
        pending = true;
        audio.play().catch(error => {
          if (!["NotAllowedError", "AbortError"].includes(error.name)) useInstrumental();
        }).finally(() => { pending = false; });
      }
      if (!fallback) return;
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      try {
        if (!context) {
          context = new Context();
          const source = context.createBufferSource();
          source.buffer = score(context);
          source.loop = true;
          gain = context.createGain();
          gain.gain.value = .12;
          source.connect(gain);
          gain.connect(context.destination);
          duck();
          source.start();
        }
        if (context.state !== "running") context.resume().catch(() => {});
      } catch {
        context?.close().catch(() => {});
        context = gain = null;
      }
    }
    async function load() {
      if (!level || !day) return useInstrumental();
      const sw = language === "sw";
      timeout = setTimeout(useInstrumental, 8000);
      try {
        const response = await fetch(origin + (sw ? "/music/swahili-catalog.json" : "/music/catalog.json"),
          { signal, cache: "no-cache" });
        if (!response.ok) return useInstrumental();
        const { tracks } = await response.json();
        if (signal.aborted || fallback) return;
        const song = matchSong(tracks, level, day, sw, slides);
        if (!song) return useInstrumental();
        clearTimeout(timeout);
        audio = new Audio();
        audio.loop = true;
        audio.volume = .12;
        // Some mobile players ignore volume changes. Never start at full volume.
        if (audio.volume > .13) return useInstrumental();
        audio.onerror = useInstrumental;
        audio.src = song.audioUrl;
        sync();
      } catch { useInstrumental(); }
    }
    function playing({ target }) { if (target instanceof HTMLMediaElement) media.add(target); }
    function stopped({ target }) { media.delete(target); }
    function listen() { quietUntil = Date.now() + 1800; duck(); }
    function hide() { away = true; sync(); }
    function show() { away = false; sync(); }
    const events = [
      [document, "visibilitychange", sync], [window, "pagehide", hide], [window, "pageshow", show],
      [document, "pointerdown", sync], [document, "keydown", sync], [document, "click", sync],
      [document, "play", playing], [document, "pause", stopped], [document, "ended", stopped],
      [document, "falowen:game-listen", listen],
    ];
    events.forEach(([target, name, fn]) => target.addEventListener(name, fn, true));
    syncPlayback.current = sync;
    const timer = setInterval(duck, 200);
    load();
    return () => {
      controller.abort();
      clearTimeout(timeout);
      clearInterval(timer);
      syncPlayback.current = null;
      events.forEach(([target, name, fn]) => target.removeEventListener(name, fn, true));
      releaseAudio();
      context?.close().catch(() => {});
    };
  }, [level, day, language, slides]);
  return <span ref={anchor} hidden />;
}
