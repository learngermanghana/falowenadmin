export const PERFORMANCE_GESTURES = {
  beckon: "Beckon",
  turn: "Turn",
  reach: "Reach up",
};

export function performanceWords(line) {
  return line.match(/\S+/g) || [];
}

export function validWordStarts(line, starts, cue, nextStart, duration) {
  const end = Math.min(cue?.end ?? Infinity, nextStart ?? Infinity, duration || Infinity);
  return Boolean(cue && Array.isArray(starts) && starts.length &&
    starts.length === performanceWords(line).length &&
    Array.from(starts).every((start, index) => Number.isFinite(start) && start >= cue.start &&
      start < end && (index === 0 || start > starts[index - 1])));
}

// Published line cues supply real boundaries. Interior word onsets are an estimate.
export function estimateWordStarts(line, cue, nextStart, duration) {
  if (!cue) return null;
  const end = Math.min(cue.end ?? Infinity, nextStart ?? Infinity, duration || Infinity);
  if (!Number.isFinite(end) || end <= cue.start) return null;
  const weights = performanceWords(line).map(word => Math.sqrt(Math.max(1, word.replace(/[^\p{L}\p{N}]/gu, "").length)));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let spoken = 0;
  return weights.map(weight => {
    const start = cue.start + (end - cue.start) * spoken / total;
    spoken += weight;
    return start;
  });
}

export function automaticAccents(line) {
  const words = performanceWords(line.toLowerCase()).map(word => word.replace(/[^\p{L}]/gu, ""));
  if (words.includes("komm") && words.includes("mit")) return { [words.indexOf("mit")]: "beckon" };
  if (words.includes("dreh") && words.includes("um")) return { [words.indexOf("um")]: "turn" };
  if (words.includes("mikono") && words.includes("juu")) return { [words.indexOf("juu")]: "reach" };
  return {};
}

export function wordAtTime(starts, time) {
  return starts?.findLastIndex(start => start <= time) ?? -1;
}

export function performancePose(performance, lineIndex, starts, word, time, cue, nextStart, duration, fallbackAccents) {
  const { bpm, firstBeat = 0, accents } = performance || {};
  const onBeat = Number.isFinite(bpm) && bpm >= 40 && bpm <= 240 &&
    Number.isFinite(firstBeat) && firstBeat >= 0 && time >= firstBeat;
  const beats = (time - firstBeat) * bpm / 60;
  const phase = onBeat ? beats * Math.PI * 2 : 0;
  const downbeat = onBeat && Math.floor(beats) % 4 === 0;
  const lift = onBeat ? (1 - Math.cos(phase)) * (downbeat ? 2.6 : 1.6) : 0;
  const end = Math.min(cue?.end ?? Infinity, nextStart ?? Infinity, duration || Infinity);
  const progressInLine = cue && Number.isFinite(end) && end > cue.start
    ? Math.max(0, Math.min(1, (time - cue.start) / (end - cue.start))) : 0;
  const phrase = performance?.automatic ? Math.sin(Math.PI * progressInLine) ** 2 : 0;
  const lineAccents = { ...fallbackAccents, ...accents?.[lineIndex] };
  const upcoming = time - (starts?.[word + 1] ?? Infinity);
  const gestureWord = upcoming >= -.16 && Object.hasOwn(PERFORMANCE_GESTURES, lineAccents?.[word + 1])
    ? word + 1 : word;
  const gesture = gestureWord >= 0 ? lineAccents?.[gestureWord] : null;
  const elapsed = time - (starts?.[gestureWord] ?? time);
  const progress = elapsed < 0 ? 1 + elapsed / .16 : 1 - elapsed / .55;
  const amount = Math.max(0, progress) ** 2;
  return {
    sway: onBeat ? Math.sin(phase / 2) : phrase * (lineIndex % 2 === 0 ? .6 : -.6),
    lift: onBeat ? lift : phrase * 3,
    gesture: Object.hasOwn(PERFORMANCE_GESTURES, gesture) && amount > 0 ? gesture : null,
    amount,
  };
}

export function drawHighlightedWord(ctx, row, index, y, maxWidth, baseColor) {
  ctx.fillStyle = baseColor;
  ctx.fillText(row, ctx.canvas.width / 2, y, maxWidth);
  if (index < 0) return;
  const match = Array.from(row.matchAll(/\S+/g))[index];
  if (!match) return;
  const width = ctx.measureText(row).width;
  const scale = Math.min(1, maxWidth / width);
  const left = (ctx.canvas.width - width * scale) / 2 +
    ctx.measureText(row.slice(0, match.index)).width * scale;
  ctx.save();
  ctx.beginPath();
  ctx.rect(left, 0, ctx.measureText(match[0]).width * scale, ctx.canvas.height);
  ctx.clip();
  ctx.fillStyle = "#ffd779";
  ctx.fillText(row, ctx.canvas.width / 2, y, maxWidth);
  ctx.restore();
}
