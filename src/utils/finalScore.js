import { calculateWeightedMarkingOutcome } from "./markingScorePolicy.js";
import { isA1Day2Assignment } from "./a1Day2VersionedReference.js";

export function calculateFinalScore(objectivePercentage, schreibenMark = "", options = {}) {
  const hasObjective = options.hasObjective !== false && objectivePercentage !== null && objectivePercentage !== undefined;
  const objectiveScore = Number(objectivePercentage);
  const safeObjectiveScore = Number.isFinite(objectiveScore) ? objectiveScore : 0;

  if (isA1Day2Assignment(options.assignmentId, options.assignmentKey)) {
    const hasWriting = schreibenMark !== "" && schreibenMark !== null && schreibenMark !== undefined && Number.isFinite(Number(schreibenMark));
    return calculateWeightedMarkingOutcome({
      ...options,
      objectiveScore: hasObjective ? safeObjectiveScore : null,
      writingPercent: hasWriting ? Number(schreibenMark) : null,
      hasWriting,
    }).finalScore;
  }

  if (schreibenMark === "" || schreibenMark === null || schreibenMark === undefined) {
    return safeObjectiveScore;
  }

  const writingScore = Number(schreibenMark);
  if (!Number.isFinite(writingScore)) return safeObjectiveScore;

  if (!hasObjective) {
    return calculateWeightedMarkingOutcome({
      ...options, writingPercent: writingScore, objectiveScore: null, hasWriting: true,
    }).finalScore;
  }

  const level = options.level || options.assignmentId || options.assignmentKey || "";
  if (/\b(?:A2|B1)\b/i.test(String(level))) {
    return calculateWeightedMarkingOutcome({
      level,
      assignmentId: options.assignmentId,
      assignmentKey: options.assignmentKey,
      writingPercent: writingScore,
      objectiveScore: safeObjectiveScore,
      objectiveDetails: options.objectiveDetails || {},
      hasWriting: true,
    }).finalScore;
  }

  return Math.ceil((safeObjectiveScore + writingScore) / 2);
}
