import { useState } from "react";
import { PERFORMANCE_GESTURES, performanceWords, validWordStarts } from "../utils/musicPerformance.js";

export default function MusicPerformanceEditor({ performance, update, lines, cues, duration, audioRef, disabled }) {
  const [selected, setSelected] = useState(0);
  const index = Math.min(selected, Math.max(0, cues.length - 1));
  const line = lines[index] || "";
  const cue = cues[index];
  const starts = performance.words?.[index] || [];
  const accents = performance.accents?.[index] || {};
  const valid = validWordStarts(line, starts, cue, cues[index + 1]?.start, duration);
  function markWord(word, time) {
    const next = [...starts];
    next[word] = time;
    update({ words: { ...performance.words, [index]: next } });
  }
  return (
    <details className="animation-fold">
      <summary>Word highlights &amp; beat movement</summary>
      <label><input type="checkbox" disabled={disabled} checked={performance.automatic}
        onChange={event => update({ automatic: event.target.checked })} /> Use existing lyric timing automatically</label>
      {performance.automatic && <small>Word highlights are estimated from line timing. Movement follows lyric phrases unless you set a tempo.</small>}
      <fieldset disabled={disabled}>
        <legend>Beat movement</legend>
        <label>Tempo (BPM) <input type="number" min="40" max="240" step="0.1"
          value={performance.bpm ?? ""} onChange={event => update({ bpm: event.target.value === "" ? null : Number(event.target.value) })} /></label>
        {" "}
        <label>First downbeat (seconds) <input type="number" min="0" step="0.01"
          value={performance.firstBeat ?? 0} onChange={event => update({ firstBeat: Number(event.target.value) })} /></label>
        {" "}
        <button type="button" onClick={() => update({ firstBeat: Number((audioRef.current?.currentTime ?? 0).toFixed(3)) })}>
          Mark downbeat at player time
        </button>
      </fieldset>
      <fieldset disabled={disabled || !cue}>
        <legend>Word timing</legend>
        {cue && <label>Lyric line <select value={index} onChange={event => setSelected(Number(event.target.value))}>
          {cues.map((item, i) => <option key={i} value={i}>{i + 1}. {item.text}</option>)}
        </select></label>}
        {cue && <button type="button" onClick={() => {
          if (audioRef.current) audioRef.current.currentTime = Math.max(0, cue.start - .7);
        }}>Cue up this line</button>}
        {cue && performanceWords(line).map((word, wordIndex) => (
          <div key={wordIndex} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
            <label>{word} (seconds) <input type="number" min={cue.start} step="0.001" style={{ width: 90 }}
              value={starts[wordIndex] ?? ""} onChange={event => markWord(wordIndex, event.target.value === "" ? null : Number(event.target.value))} /></label>
            <button type="button" onClick={() => markWord(wordIndex, Number((audioRef.current?.currentTime ?? 0).toFixed(3)))}
              aria-label={`Mark word ${wordIndex + 1}, ${word}, at player time`}>Mark now</button>
            <select aria-label={`Gesture on word ${wordIndex + 1}, ${word}`} value={accents[wordIndex] || ""}
              onChange={event => update({ accents: { ...performance.accents, [index]: { ...accents, [wordIndex]: event.target.value } } })}>
              <option value="">No gesture</option>
              {Object.entries(PERFORMANCE_GESTURES).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </div>
        ))}
      </fieldset>
      <small role="status">{!cue ? "Mark the sung lines in Lyric timing first." : valid
        ? "Word highlights are ready for this line. Review them against the recording."
        : "Mark every word in order to replace automatic timing for this line."}</small>
    </details>
  );
}
