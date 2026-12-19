// Public contract only; the answers stay in the staff-only Firestore registry.
export const SWAHILI_DAY_EIGHT_LESSON = "swahili-day-8";
export const SWAHILI_DAY_EIGHT_KEY = "swahili-day-8-v2";
export const SWAHILI_LEGACY_DAY_EIGHT_WRITING = "Write a short message giving a classroom number in words and a four-digit fictional contact code in digits and in words.";
const legacyReading = ["read-1", "read-2", "read-3"];
const reading = [...legacyReading, "read-4", "read-5"];
const listening = ["listen-age-b", "listen-sibling-age", "listen-children", "listen-first-child", "listen-second-child"];

const isMap = value => value != null && typeof value === "object" && !Array.isArray(value);
const nonempty = value => typeof value === "string" && Boolean(value.trim());
const exactKeys = (map, ids, valid) => isMap(map) && Object.keys(map).length === ids.length && ids.every(id => Object.hasOwn(map, id) && valid(map[id]));

export function swahiliDayEightVariant(work) {
  if (work?.lessonId !== SWAHILI_DAY_EIGHT_LESSON) return null;
  const versions = [work.assignmentVersion, work.readingVersion].filter(value => value != null);
  if (versions.some(value => value !== 1 && value !== 2) || new Set(versions).size > 1) return null;
  const hasNewIds = [...Object.keys(work.readingAnswers || {}), ...Object.keys(work.listeningAnswers || {})]
    .some(id => ["read-4", "read-5", ...listening].includes(id));
  if (versions.includes(1) && hasNewIds) return null;
  if (versions.includes(2) || hasNewIds) return "revised";
  return exactKeys(work.readingAnswers, legacyReading, nonempty) &&
    exactKeys(work.listeningAnswers ?? {}, [], nonempty) ? "legacy" : null;
}

export function hasCompleteSwahiliDayEightV2(work) {
  return swahiliDayEightVariant(work) === "revised" && work.listeningTeacherLed !== true &&
    exactKeys(work.readingAnswers, reading, nonempty) && exactKeys(work.listeningAnswers, listening, nonempty) &&
    exactKeys(work.writing, ["response"], nonempty) &&
    [...Object.values(work.readingAnswers), ...Object.values(work.listeningAnswers), work.writing.response].every(answer => answer.length <= 4000);
}

export function validateSwahiliDayEightReference(reference) {
  if (reference?.lessonId !== SWAHILI_DAY_EIGHT_LESSON || reference.version !== 2) return null;
  const isRow = row => isMap(row) && nonempty(row.prompt) && nonempty(row.answer);
  if (!exactKeys(reference.reading, reading, isRow) || !exactKeys(reference.listening, listening, isRow)) return null;
  return { version: 2, reading: reference.reading, listening: reference.listening };
}
