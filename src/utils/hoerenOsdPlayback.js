// ÖSD instructions and preparation time play once. Replays use existing WAV
// clips rather than allocating more paid TTS requests.
export function splitOsdPlayback(plan, repeatEachText) {
  const intro = [];
  const texts = [[]];
  let clipIndex = 0;
  for (const item of plan) {
    const spoken = item.type === "speech";
    const entry = spoken ? { ...item, clipIndex: clipIndex++ } : item;
    const narrator = spoken && item.turns.every(turn => turn.speaker === "A");
    if (!texts[0].length && texts.length === 1 && narrator) intro.push(entry);
    else if (repeatEachText && !spoken && item.seconds === 8) texts.push([]);
    else {
      if (narrator) throw new Error("For ÖSD use A only in the opening instructions; use B, C or D for the listening text.");
      texts.at(-1).push(entry);
    }
  }
  if (!intro.length || texts.some(group => !group.some(item => item.type === "speech"))) {
    throw new Error("Add an A: introduction followed by the listening text in B:, C: or D:.");
  }
  if (repeatEachText && texts.length !== 5) throw new Error("Separate the five B1 Teil 1 texts with exactly four [PAUSE 8] markers.");
  return { intro, texts };
}

export function osdPlaybackPlan(plan, profile, repeatGap = 6) {
  const { intro, texts } = splitOsdPlayback(plan, profile.repeatEachText);
  const output = [...intro];
  for (let remaining = profile.prepSeconds; remaining > 0; remaining -= 20) {
    output.push({ type: "pause", seconds: Math.min(remaining, 20) });
  }
  for (const [index, group] of texts.entries()) {
    if (index) output.push({ type: "pause", seconds: 8 });
    output.push(...group);
    if (profile.repeats === 2) {
      output.push({ type: "pause", seconds: repeatGap });
      output.push(...group);
    }
  }
  return output;
}
