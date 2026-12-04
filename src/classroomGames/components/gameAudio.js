import { playSound } from "../../services/feedbackAudio.js";
export { getMuted, setMuted, subscribeToMute } from "../../services/feedbackAudio.js";

let revision = 0;
const reactions = new Set();
export function subscribeToGameReaction(listener) { reactions.add(listener); return () => reactions.delete(listener); }

export function getSoundRevision() { return revision; }

export function playGameSound(name) {
  revision += 1;
  if (["success", "retry", "complete"].includes(name)) reactions.forEach(listener => listener(name, revision));
  playSound(name);
}

export function playAnswer(correct) {
  playGameSound(correct ? "success" : "retry");
}

export function playAdvance(complete) {
  playGameSound(complete ? "complete" : "next");
}
