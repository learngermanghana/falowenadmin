// Shared by games, workbooks, and confirmation toasts. No media files or requests.
const preferenceKey = "falowen:game-sound-muted";
const cues = {
  typing: { priority: 0, notes: [[790, 0, .048, .045, 540]] },
  click: { priority: 1, notes: [[560, 0, .065, .082, 400]] },
  open: { priority: 1, notes: [[660, 0, .075, .075]] },
  select: { priority: 2, notes: [[440, 0, .085, .088], [587, .078, .105, .07]] },
  evidence: { priority: 2, notes: [[660, 0, .075, .077], [880, .074, .095, .062]] },
  info: { priority: 2, notes: [[740, 0, .085, .077], [880, .082, .1, .067]] },
  next: { priority: 2, notes: [[360, 0, .12, .065, 620]] },
  success: { priority: 3, notes: [[523, 0, .12, .11], [784, .106, .18, .092]] },
  retry: { priority: 3, notes: [[330, 0, .14, .087, 230]] },
  complete: { priority: 4, notes: [[523, 0, .12, .11], [659, .11, .12, .095], [784, .22, .12, .087], [1047, .33, .24, .082]] },
};
const maxPendingAge = 750;
const subscribers = new Set();
let muted = false;
try { muted = globalThis.localStorage?.getItem(preferenceKey) === "true"; } catch {}

let context;
let bus;
let pending;
let resumeAttempt;
let replacedStalledContext = false;
let active;
let lastTyping = -Infinity;
let bindings = 0;

export const getMuted = () => muted;
export function subscribeToMute(listener) {
  subscribers.add(listener);
  return () => subscribers.delete(listener);
}

function stopCue() {
  const previous = active;
  active = undefined;
  for (const { oscillator, envelope } of previous?.nodes || []) {
    try { oscillator.stop(); } catch {}
    oscillator.disconnect();
    envelope.disconnect();
  }
}

function clearFeedback() {
  pending = undefined;
  stopCue();
}

function updateMute(value) {
  muted = Boolean(value);
  if (muted) clearFeedback();
  subscribers.forEach(listener => listener());
}
export function setMuted(value) {
  updateMute(value);
  try { globalThis.localStorage?.setItem(preferenceKey, String(muted)); } catch {}
}

function speechOrMediaPlaying() {
  if (globalThis.speechSynthesis?.speaking || globalThis.speechSynthesis?.pending) return true;
  return Array.from(globalThis.document?.querySelectorAll("audio,video") || []).some(
    media => !media.paused && !media.ended && !media.muted && media.volume > 0,
  );
}
function canPlay() {
  return !muted && !globalThis.document?.hidden && !speechOrMediaPlaying();
}

function getContext() {
  const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!Context) return;
  if (!context || context.state === "closed") {
    clearFeedback();
    resumeAttempt = undefined;
    context = new Context();
    const current = context;
    current.addEventListener?.("statechange", () => {
      if (context !== current) return;
      if (current.state === "running") flushPending(current);
      else stopCue();
    });
    bus = context.createGain();
    bus.connect(context.destination);
  }
  return context;
}

function schedule(cue, name) {
  const now = Date.now();
  if (active?.until > context.currentTime &&
      (active.priority > cue.priority || (active.name === name && now - active.startedAt < 110))) return false;
  stopCue();
  const start = context.currentTime + .01;
  const playback = { name, nodes: [], until: start, priority: cue.priority, startedAt: now };
  active = playback;
  try {
    for (const [frequency, offset, duration, peak, endFrequency] of cue.notes) {
      const at = start + offset;
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      playback.nodes.push({ oscillator, envelope });
      playback.until = Math.max(playback.until, at + duration);
      oscillator.frequency.setValueAtTime(frequency, at);
      if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, at + duration);
      envelope.gain.setValueAtTime(.0001, at);
      envelope.gain.exponentialRampToValueAtTime(peak, at + .008);
      envelope.gain.exponentialRampToValueAtTime(.0001, at + duration);
      oscillator.connect(envelope);
      envelope.connect(bus);
      oscillator.onended = () => {
        oscillator.disconnect();
        envelope.disconnect();
        playback.nodes = playback.nodes.filter(node => node.oscillator !== oscillator);
        if (active === playback && !playback.nodes.length) active = undefined;
      };
      oscillator.start(at);
      oscillator.stop(at + duration);
    }
    if (name === "typing") lastTyping = now;
    return true;
  } catch {
    stopCue();
    return false;
  }
}

function flushPending(current) {
  if (current !== context || current.state !== "running") return;
  replacedStalledContext = false;
  const request = pending;
  pending = undefined;
  if (request && Date.now() - request.at <= maxPendingAge && canPlay()) {
    schedule(request.cue, request.name);
  }
}

function resume(current, gesture = false) {
  if (current.state === "running") {
    flushPending(current);
    return;
  }
  // A browser can leave a resume promise pending until a later user gesture.
  if (resumeAttempt && !gesture) return;
  const attempt = { since: resumeAttempt?.since ?? Date.now() };
  resumeAttempt = attempt;
  try {
    // Call synchronously inside the trusted gesture. Awaiting first can lose activation.
    Promise.resolve(current.resume()).then(() => flushPending(current), () => {}).finally(() => {
      if (resumeAttempt === attempt) resumeAttempt = undefined;
    });
  } catch {
    if (resumeAttempt === attempt) resumeAttempt = undefined;
  }
}

export function playSound(name) {
  const cue = Object.hasOwn(cues, name) ? cues[name] : undefined;
  if (!cue || !canPlay()) return false;
  const now = Date.now();
  if (name === "typing" && now - lastTyping < 95) return false;
  try {
    const current = getContext();
    if (!current) return false;
    if (current.state === "running") {
      pending = undefined;
      return schedule(cue, name);
    }
    if (!pending || now - pending.at > maxPendingAge || cue.priority >= pending.cue.priority) {
      pending = { cue, name, at: now };
    }
    resume(current);
    return true;
  } catch {
    return false;
  }
}

function trustedActivation(event) {
  if (!event.isTrusted || muted || document.hidden || event.repeat) return;
  if (event.type === "keydown" && (event.metaKey || event.ctrlKey || event.altKey || event.key === "Escape")) return;
  try {
    // Some WebKit resumes stay pending even after a subsequent activation.
    // Retire that context once. The fresh context must also unlock inside this gesture.
    if (context && context.state !== "running" && resumeAttempt &&
        Date.now() - resumeAttempt.since > maxPendingAge && !replacedStalledContext) {
      replacedStalledContext = true;
      clearFeedback();
      const stalled = context;
      context = undefined;
      try { Promise.resolve(stalled.close()).catch(() => {}); } catch {}
    }
    const current = getContext();
    if (current) resume(current, true);
  } catch {}
}

function workbookRoute() {
  return /^\/(?:campus\/)?course(?:\/|$)/.test(window.location.pathname);
}
function typingFeedback(event) {
  if (!event.isTrusted || event.isComposing || !/^(insertText|deleteContentBackward|deleteContentForward)$/.test(event.inputType)) return;
  const field = event.target;
  if (!field.matches?.('textarea, input:not([type]), input[type="text"], input[type="number"], [contenteditable="true"], [contenteditable="plaintext-only"]')) return;
  if (field.closest('[data-feedback-silent],[data-game-silent]') || field.readOnly) return;
  if (field.closest("[data-game-audio]") || workbookRoute()) playSound("typing");
}
function workbookClick(event) {
  if (!event.isTrusted) return;
  const button = event.target.closest?.(".lesson-activity-row button");
  if (button && !button.matches(':disabled,[aria-disabled="true"]') && !button.closest("[data-game-audio],[data-feedback-silent]")) playSound("click");
}
function recover() {
  if (document.hidden) {
    clearFeedback();
    return;
  }
  // Try to recover after returning, then let the next activation retry if needed.
  if (!muted && context && context.state !== "closed") resume(context, true);
}
function onStorage(event) {
  if (event.key === preferenceKey || event.key === null) updateMute(event.newValue === "true");
}
const activationEvents = ["pointerup", "touchend", "click", "keydown"];

export function installFeedbackAudio() {
  if (typeof document === "undefined") return () => {};
  if (++bindings === 1) {
    for (const type of activationEvents) document.addEventListener(type, trustedActivation, true);
    document.addEventListener("input", typingFeedback);
    document.addEventListener("click", workbookClick);
    document.addEventListener("visibilitychange", recover);
    document.addEventListener("play", clearFeedback, true);
    document.addEventListener("falowen:game-listen", clearFeedback);
    window.addEventListener("pagehide", clearFeedback);
    window.addEventListener("pageshow", recover);
    window.addEventListener("focus", recover);
    window.addEventListener("storage", onStorage);
  }
  return () => {
    if (--bindings !== 0) return;
    for (const type of activationEvents) document.removeEventListener(type, trustedActivation, true);
    document.removeEventListener("input", typingFeedback);
    document.removeEventListener("click", workbookClick);
    document.removeEventListener("visibilitychange", recover);
    document.removeEventListener("play", clearFeedback, true);
    document.removeEventListener("falowen:game-listen", clearFeedback);
    window.removeEventListener("pagehide", clearFeedback);
    window.removeEventListener("pageshow", recover);
    window.removeEventListener("focus", recover);
    window.removeEventListener("storage", onStorage);
    clearFeedback();
  };
}
