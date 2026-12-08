"use strict";
const text = value => String(value || "").trim();

function sessionKey(date, sessionId, assignmentId) {
  const raw = [date, sessionId, assignmentId].map(text);
  let hash = 2166136261;
  for (const ch of raw.join("|").split("")) {
    hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619);
  }
  const part = (value, fallback) => value.replace(/[^A-Za-z0-9_-]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 48) || fallback;
  return [part(raw[0], "no-date"), part(raw[1], "session"), part(raw[2], "lesson"), (hash >>> 0).toString(36)].join("__");
}

// Match explicit canonical identity or reconstruct the exact legacy key. Never
// use the active pointer alone: an old tab may be ending a different lesson.
function presenterCompletionUpdates(klass = {}, sessionId, endedAtMs, timestamp) {
  const updates = {};
  let completedKey = "";
  for (const [key, state] of Object.entries(klass.presenterSessions || {})) {
    if (!state || typeof state !== "object" || !/^[A-Za-z0-9_-]+$/.test(key)) continue;
    const explicit = text(state.classStartSessionId || state.sessionId);
    const exact = explicit ? explicit === sessionId :
      Boolean(state.sessionDate && state.assignmentId && key === sessionKey(state.sessionDate, sessionId, state.assignmentId));
    if (!exact) continue;
    if (state.attendanceCompletionConfirmed === true && Number(state.classEndedAtMs) > 0) continue;
    const end = Number(state.classEndedAtMs) || endedAtMs;
    const start = Number(state.classStartedAtMs) || 0;
    const requestId = state.attendanceEndRequestId || "attendance-end:" + key + ":" + end;
    const remaining = state.timerRunning && Number(state.timerEndAt) > 0
      ? Math.max(0, Math.ceil((Number(state.timerEndAt) - end) / 1000))
      : Math.max(0, Number(state.timerRemaining) || 0);
    const patch = {
      classStartSessionId: sessionId, classStatus: "ended", classLifecycleStatus: "ended",
      classEndedAtMs: end, classDurationSeconds: start ? Math.max(0, Math.round((end - start) / 1000)) : 0,
      sessionTimingAuthority: "attendance", attendanceCompletionConfirmed: true,
      attendanceEndRequestId: requestId, attendanceEndRequestedAtMs: end,
      attendanceEndAttempt: Math.max(1, Number(state.attendanceEndAttempt) || 0),
      attendanceEndSource: state.attendanceEndSource || "attendance",
      timerRunning: false, timerEndAt: 0, timerRemaining: remaining, timerUpdatedAtMs: end,
      updatedAt: timestamp, updatedAtMs: end,
    };
    for (const [field, value] of Object.entries(patch)) updates["presenterSessions." + key + "." + field] = value;
    if (!completedKey || key === klass.presenterActiveSessionKey) completedKey = key;
  }
  // Completing a stale tab must not replace a newer session's completion pointer.
  if (completedKey && endedAtMs >= Number(klass.presenterLastCompletedAtMs || 0)) {
    updates.presenterLastCompletedSessionKey = completedKey;
    updates.presenterLastCompletedAt = timestamp;
    updates.presenterLastCompletedAtMs = endedAtMs;
  }
  return updates;
}
module.exports = { presenterCompletionUpdates, sessionKey };
