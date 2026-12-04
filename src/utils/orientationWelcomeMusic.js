const WELCOME_TRACK = Object.freeze({
  id: "falowen-orientation-welcome",
  title: "Welcome to Falowen",
  src: "/Welcome%20to%20Falowen.mp3",
  repeat: true,
});

// Day 0 has a canonical assignment ID; an unknown day must not count as orientation.
export function orientationWelcomeTrack(assignmentId) {
  return ["A1-TUTORIAL", "A2-ORIENTATION", "B1-ORIENTATION"].includes(String(assignmentId || "").trim().toUpperCase())
    ? WELCOME_TRACK : null;
}
