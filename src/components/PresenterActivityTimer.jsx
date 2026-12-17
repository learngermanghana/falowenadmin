import { useEffect, useState } from "react";

// Shared A2-style activity countdown. Keep it local to the presenter: it does
// not start, end or modify the official class-session clock.
export const ACTIVITY_TIMER_PRESETS = Object.freeze([7, 5, 3, 2, 1, 0.5]);

export function formatActivityTime(totalSeconds = 0) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  return `${String(Math.floor(safe / 60)).padStart(2, "0")}:${String(safe % 60).padStart(2, "0")}`;
}

export function usePresenterActivityTimer(initialMinutes = 7) {
  const [minutes, setMinutes] = useState(initialMinutes);
  const [remaining, setRemaining] = useState(Math.round(initialMinutes * 60));
  const [deadline, setDeadline] = useState(0);
  const running = deadline > 0;
  useEffect(() => {
    if (!deadline) return undefined;
    const tick = () => {
      const next = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(next);
      if (!next) setDeadline(0);
    };
    const interval = window.setInterval(tick, 250);
    tick();
    return () => window.clearInterval(interval);
  }, [deadline]);
  const chooseDuration = (value) => {
    setMinutes(value);
    setRemaining(Math.round(value * 60));
    setDeadline(0);
  };
  const reset = () => chooseDuration(minutes);
  const toggle = () => {
    if (running) {
      setRemaining(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
      setDeadline(0);
    } else if (remaining > 0) setDeadline(Date.now() + remaining * 1000);
  };
  const addTime = () => {
    if (running) setDeadline(value => Math.max(Date.now(), value) + 30000);
    else setRemaining(value => value + 30);
  };
  return { minutes, remaining, running, chooseDuration, reset, toggle, addTime };
}

// Uses the same CSS classes as the A2/B1 TeachingSlidePresenter controls.
// The optional callbacks keep the existing German timer behavior unchanged.
export default function PresenterActivityTimer({
  remaining, running, minutes, presets = ACTIVITY_TIMER_PRESETS,
  onDurationChange, onToggle, onReset, onAddTime, expired = false, highlightSelection = true, focus = false,
}) {
  if (focus) return <div className={`presenter-focus-stage-timer ${expired ? "is-expired" : ""}`} aria-label="Active stage timer">
    <span>Activity timer</span><strong>{formatActivityTime(remaining)}</strong>
    <div className="presenter-focus-stage-timer-actions">
      {presets.map(value=><button key={value} type="button" className={minutes===value ? "is-active" : ""} aria-pressed={minutes===value} onClick={()=>onDurationChange?.(value)}>{value < 1 ? `${value*60}s` : `${value}m`}</button>)}
      <button type="button" disabled={remaining<=0} onClick={onToggle}>{running ? "Pause" : remaining!==Math.round(minutes*60) ? "Resume" : "Start"}</button>
      {onAddTime && <button type="button" onClick={onAddTime}>+30s</button>}
      <button type="button" onClick={onReset}>Reset</button>
    </div>
  </div>;
  return (
    <div className={`presenter-timer ${expired ? "presenter-timer-expired" : ""}`}>
      <span className="presenter-timer-mode">Activity timer</span>
      <strong>{formatActivityTime(remaining)}</strong>
      <div className="presenter-timer-presets" role="group" aria-label="Activity timer duration">
        {presets.map(value => (
          <button key={value} type="button"
            className={highlightSelection && minutes === value ? "is-active" : ""}
            aria-pressed={highlightSelection ? minutes === value : undefined}
            onClick={() => onDurationChange?.(value)}>
            {value < 1 ? `${value * 60}s` : `${value}m`}
          </button>
        ))}
      </div>
      <button type="button" disabled={remaining <= 0} onClick={onToggle}>{running ? "Pause" : remaining !== Math.round(minutes * 60) ? "Resume" : "Start"}</button>
      {onAddTime && <button type="button" onClick={onAddTime}>+30s</button>}
      <button type="button" onClick={onReset}>Reset</button>
    </div>
  );
}
