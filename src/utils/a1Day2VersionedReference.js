import snapshot from "../data/courseMarkingSnapshot.json" with { type: "json" };
import { normalizeAnswerKeyEntry } from "./answerKeyNormalizer.js";

export const A1_DAY2_KEY = "A1-0.2_1.1";
export const A1_DAY2_V3_MARKER = "A1-DAY2-ALPHABET-PRONOUNS-V3";
export const isA1Day2Assignment = (...keys) => keys.some(value =>
  String(value || "").trim().toUpperCase().replace(/_/g, ".") === "A1-0.2.1.1");

export function selectA1Day2Reference(reference = {}, submissionText = "", assignmentKey = "") {
  if (!isA1Day2Assignment(assignmentKey, reference.assignmentKey, reference.assignment_id, reference.assignmentId)) return reference;
  const source = Object.values(snapshot.answerKeys).find(entry => entry.assignment_id === A1_DAY2_KEY);
  if (!source) return reference;
  const isV3 = String(submissionText || "").split(/\r?\n/).some(line => line.trim() === A1_DAY2_V3_MARKER);
  // Keep an explicitly supplied legacy reference (including historical custom keys).
  if (!isV3 && reference.workbookVersion !== A1_DAY2_V3_MARKER && (Object.keys(reference.parts || {}).length || Object.keys(reference.answers || {}).length || Object.keys(reference.rawAnswers || {}).length)) return reference;
  // Untagged work belongs to the prior published version, not the new exercise.
  const revision = isV3 ? source.workbookRevisions?.["a1-day2-alphabet-pronouns-v3"] : null;
  if (isV3 && !revision) throw new Error("A1 Day 2 V3 marking reference is missing");
  const selected = revision ? { ...source, ...revision,
    answers: { ...source.answers, ...revision.answers },
    partGrading: { ...source.partGrading, ...revision.partGrading },
  } : source;
  const normalized = normalizeAnswerKeyEntry("A1 Day 2 · Alphabet and Personal Pronouns", selected);
  // Discard stale representations of the same answer key (e.g. synced V2 data).
  const { parts, rawAnswers, answers, answerKeys, answer_key, key, partGrading, ...rest } = reference;
  return { ...rest, ...normalized, workbookVersion: selected.workbookVersion };
}
