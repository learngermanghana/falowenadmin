import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import usePresenterLiveSession from "../hooks/usePresenterLiveSession.js";
import { endPresenterLiveSession, startPresenterLiveSession, repairAttendancePresenterTimer } from "../services/presenterLiveSessionService.js";
import {
  formatClassCountdown,
  formatTeachingDuration,
  sharedClassClock,
  presenterClassMatches,
  SESSION_MINUTES_BY_LEVEL,
  inferPresenterLevel,
  presenterSessionMinutes,
} from "../utils/presenterSessionTiming.js";
import "./PresenterSessionTimer.css";

export { SESSION_MINUTES_BY_LEVEL, presenterSessionMinutes };

export const CLASS_WARNING_MINUTES = Object.freeze([30, 15, 10, 5, 0]);

const SOUND_PREFERENCE_KEY = "falowen:presenter:class-timer:sound";
const LAST_CLASS_KEY = "falowen:presenter:last-class";
const ENDED_SCREEN_DISMISSAL_PREFIX = "falowen:presenter:ended-screen-dismissed";

function normalize(value) {
  return String(value || "").trim();
}

function localDateKey(now = new Date()) {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function currentPresenterClassId() {
  if (typeof window === "undefined") return "unassigned";
  try {
    return normalize(window.localStorage.getItem(LAST_CLASS_KEY)) || "unassigned";
  } catch {
    return "unassigned";
  }
}

function formatSessionTime(totalSeconds = 0) {
  return formatClassCountdown(totalSeconds);
}

export function presenterClassTimerStorageKey(level = "", classId = "", now = new Date(), sessionKey = "") {
  const safeLevel = normalize(level).toUpperCase() || "course";
  const safeClass = encodeURIComponent(normalize(classId) || "unassigned");
  const safeSession = encodeURIComponent(normalize(sessionKey) || "legacy");
  return `falowen:presenter:class-timer:${localDateKey(now)}:${safeLevel}:${safeClass}:${safeSession}`;
}

function warningSeconds() {
  return CLASS_WARNING_MINUTES.map((minutes) => minutes * 60);
}

function warningLabel(thresholdSeconds) {
  const minutes = Math.round(Number(thresholdSeconds || 0) / 60);
  return minutes > 0 ? `${minutes} minutes left` : "Class time is up.";
}

function baselineWarnings(remaining) {
  return warningSeconds().filter((threshold) => remaining <= threshold);
}

function readSoundPreference() {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(SOUND_PREFERENCE_KEY) === "on";
  } catch {
    return false;
  }
}

function endedScreenDismissalKey(classRecordId = "", sessionKey = "", endRequestId = "") {
  const identity = [classRecordId, sessionKey, endRequestId].map((value) => encodeURIComponent(normalize(value)));
  return identity.every(Boolean) ? `${ENDED_SCREEN_DISMISSAL_PREFIX}:${identity.join(":")}` : "";
}

function readEndedScreenDismissal(key) {
  if (!key || typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function readStoredTimer(key, durationSeconds) {
  if (typeof window === "undefined") {
    return { remaining: durationSeconds, running: false, endAt: 0, warned: [] };
  }
  try {
    const saved = JSON.parse(window.localStorage.getItem(key) || "{}");
    if (saved.date !== localDateKey()) {
      return { remaining: durationSeconds, running: false, endAt: 0, warned: [] };
    }
    if (saved.running && Number(saved.endAt) > 0) {
      const nowMs = Date.now();
      const remaining = Math.max(
        0,
        Math.min(durationSeconds, Math.ceil((Number(saved.endAt) - nowMs) / 1000)),
      );
      const warned = Array.isArray(saved.warned) ? saved.warned.map(Number).filter(Number.isFinite) : baselineWarnings(remaining);
      return {
        remaining,
        running: remaining > 0,
        endAt: remaining > 0 ? Math.min(Number(saved.endAt), nowMs + (durationSeconds * 1000)) : 0,
        warned,
      };
    }
    const remaining = Math.max(0, Math.min(durationSeconds, Number(saved.remaining ?? durationSeconds)));
    const warned = Array.isArray(saved.warned) ? saved.warned.map(Number).filter(Number.isFinite) : baselineWarnings(remaining);
    return { remaining, running: false, endAt: 0, warned };
  } catch {
    return { remaining: durationSeconds, running: false, endAt: 0, warned: [] };
  }
}

function visualWarningClass(remaining) {
  if (remaining <= 0) return "is-expired";
  if (remaining <= 5 * 60) return "is-critical";
  if (remaining <= 10 * 60) return "is-warning";
  if (remaining <= 15 * 60) return "is-caution";
  if (remaining <= 30 * 60) return "is-notice";
  return "";
}

export default function PresenterSessionTimer({ slide, stage = null, toolbarActions = null, onTimeStateChange = null }) {
  const presenterLive = usePresenterLiveSession(slide);
  const level = inferPresenterLevel(
    slide?.course,
    slide?.levelId,
    slide?.assignmentId,
    slide?.id,
    slide?.title,
    slide?.topic,
    presenterLive.liveState?.timerLevel,
    presenterLive.liveState?.level,
  );
  const configuredDurationMinutes = presenterSessionMinutes(level);
  const configuredDurationSeconds = configuredDurationMinutes * 60;
  const rawSharedDurationSeconds = Number(presenterLive.liveState?.timerDurationSeconds || 0);
  const sharedTimerLevel = normalize(presenterLive.liveState?.timerLevel).toUpperCase();
  const sharedDurationSeconds = presenterLive.isToday
    && sharedTimerLevel === level
    && Number.isFinite(rawSharedDurationSeconds)
    && rawSharedDurationSeconds > 0
    ? rawSharedDurationSeconds
    : 0;
  // Academy presets cap oversized shared durations, but deliberately shorter
  // live-class sessions (for example a 45-minute A1 class) remain shorter.
  const durationSeconds = configuredDurationSeconds > 0 && sharedDurationSeconds > 0
    ? Math.min(configuredDurationSeconds, sharedDurationSeconds)
    : sharedDurationSeconds || configuredDurationSeconds;
  const durationMinutes = durationSeconds / 60;
  const liveState = presenterLive.liveState || {};
  const currentLessonIds = [slide?.assignmentId, slide?.id]
    .map((value) => normalize(value).toLowerCase())
    .filter(Boolean);
  const liveLessonIds = [liveState.assignmentId, liveState.lessonId]
    .map((value) => normalize(value).toLowerCase())
    .filter(Boolean);
  const liveSessionMatchesCurrentLesson = currentLessonIds.length > 0
    && liveLessonIds.some((value) => currentLessonIds.includes(value));
  const currentClassId = normalize(presenterLive.expectedClassId || presenterLive.classContext?.classId).toLowerCase();
  const liveClassId = normalize(liveState.classId).toLowerCase();
  const currentCurriculumDay = Number(
    presenterLive.expectedCurriculumDay
      || slide?.dayNumber
      || String(slide?.day || "").match(/\d+/)?.[0]
      || 0,
  );
  const liveCurriculumDay = Number(liveState.curriculumDay || 0);
  const liveSessionMatchesCurrentClass = presenterClassMatches(currentClassId, presenterLive.classRecordId, { ...liveState, classId: liveClassId });
  const liveSessionMatchesCurrentDay = Boolean(
    currentCurriculumDay > 0
      && liveCurriculumDay > 0
      && currentCurriculumDay === liveCurriculumDay
  );
  const liveSessionMatchesCurrentClassDay = liveSessionMatchesCurrentLesson
    && liveSessionMatchesCurrentClass
    && liveSessionMatchesCurrentDay;
  const attendanceStartRequestId = normalize(liveState.attendanceStartRequestId);
  const attendanceEndRequestId = normalize(liveState.attendanceEndRequestId);
  const attendanceControlsTimer = presenterLive.isToday
    && liveSessionMatchesCurrentClassDay
    && liveState.classStartSource === "checkin"
    && Number(liveState.classStartedAtMs || 0) > 0
    && normalize(liveState.sessionTimingAuthority || "attendance") === "attendance";
  const attendanceSessionEnded = presenterLive.isToday
    && liveSessionMatchesCurrentClassDay
    && Boolean(attendanceEndRequestId)
    && normalize(liveState.sessionTimingAuthority || "attendance") === "attendance"
    && (
      liveState.classLifecycleStatus === "ended"
      || liveState.classStatus === "ended"
      || Number(liveState.classEndedAtMs || 0) > 0
    );
  const attendanceTimerNeedsManualStart = attendanceControlsTimer
    && !attendanceSessionEnded
    && !Boolean(liveState.timerExpired)
    && !Boolean(liveState.timerRunning)
    && Number(liveState.timerEndAt || 0) <= 0;
  const presenterStartAckMatches = Boolean(
    attendanceStartRequestId
    && normalize(liveState.presenterStartAckRequestId) === attendanceStartRequestId
    && Number(liveState.presenterStartAckAtMs || 0) > 0
  );
  const presenterEndAckMatches = Boolean(
    attendanceEndRequestId
    && normalize(liveState.presenterEndAckRequestId) === attendanceEndRequestId
    && Number(liveState.presenterEndAckAtMs || 0) > 0
  );
  const attendanceOriginatedEnd = Boolean(attendanceEndRequestId);
  const agendaAutoStartRequested = typeof window !== "undefined"
    && new URLSearchParams(window.location.search).get("autostart") === "1";
  const [classId, setClassId] = useState(() => normalize(slide?.course).toUpperCase() === "SWAHILI" ? normalize(presenterLive.classContext?.classId) : currentPresenterClassId());
  const storageKey = useMemo(
    () => presenterClassTimerStorageKey(level, classId, new Date(), presenterLive.sessionKey),
    [level, classId, presenterLive.sessionKey],
  );
  const [remaining, setRemaining] = useState(durationSeconds);
  const [running, setRunning] = useState(false);
  const [endAt, setEndAt] = useState(0);
  const [warnedMilestones, setWarnedMilestones] = useState([]);
  const [notice, setNotice] = useState("");
  const [attendanceRepairState, setAttendanceRepairState] = useState("idle");
  const [presenterEndSyncState, setPresenterEndSyncState] = useState("idle");
  const [soundEnabled, setSoundEnabled] = useState(readSoundPreference);
  const [hydratedKey, setHydratedKey] = useState("");
  const endedScreenKey = endedScreenDismissalKey(
    presenterLive.classRecordId,
    presenterLive.sessionKey,
    attendanceEndRequestId,
  );
  const [dismissedEndedScreenKey, setDismissedEndedScreenKey] = useState("");
  const previousRemainingRef = useRef(durationSeconds);
  const audioContextRef = useRef(null);
  const lastRemoteTimerStampRef = useRef(0);
  const lastRemoteTimerSignatureRef = useRef("");
  const expiryPublishedRef = useRef(false);
  const agendaAutoStartHandledRef = useRef(false);
  const manualAttendanceRepairRef = useRef(false);
  const autoAttendanceRepairKeyRef = useRef("");
  const pendingPresenterEndRef = useRef(null);

  useEffect(() => {
    const next = normalize(presenterLive.classContext?.classId) || (normalize(slide?.course).toUpperCase() === "SWAHILI" ? "" : currentPresenterClassId());
    setClassId((current) => current === next ? current : next);
  }, [presenterLive.classContext?.classId]);

  const endedScreenDismissed = Boolean(
    endedScreenKey
      && (dismissedEndedScreenKey === endedScreenKey || readEndedScreenDismissal(endedScreenKey)),
  );

  function dismissEndedScreen() {
    if (!endedScreenKey) return;
    setDismissedEndedScreenKey(endedScreenKey);
    try {
      window.localStorage.setItem(endedScreenKey, "1");
    } catch {
      // The in-memory dismissal still prevents this ended session from blocking the slides.
    }
  }

  useEffect(() => {
    setHydratedKey("");
    lastRemoteTimerStampRef.current = 0;
    lastRemoteTimerSignatureRef.current = "";
    if (!durationSeconds) return;
    const restored = readStoredTimer(storageKey, durationSeconds);
    setRemaining(restored.remaining);
    setRunning(restored.running);
    setEndAt(restored.endAt);
    setWarnedMilestones(restored.warned);
    setNotice(restored.remaining <= 0 ? "Class time is up." : "");
    previousRemainingRef.current = restored.remaining;
    expiryPublishedRef.current = restored.remaining <= 0;
    setHydratedKey(storageKey);
  }, [durationSeconds, storageKey]);

  useEffect(() => {
    if (!durationSeconds || hydratedKey !== storageKey || typeof window === "undefined") return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify({
        date: localDateKey(),
        remaining,
        running,
        endAt,
        warned: warnedMilestones,
      }));
    } catch {
      // The timer still works when browser storage is unavailable.
    }
  }, [durationSeconds, storageKey, hydratedKey, remaining, running, endAt, warnedMilestones]);

  useEffect(() => {
    const remote = presenterLive.liveState || {};
    const remoteStamp = Number(remote.timerUpdatedAtMs || (attendanceControlsTimer ? remote.classStartedAtMs : 0) || 0);
    if (!presenterLive.hasSnapshot || !presenterLive.isToday || !remoteStamp) return;
    if (!liveSessionMatchesCurrentClassDay) return;
    if (normalize(remote.timerLevel || (attendanceControlsTimer ? remote.level : "")).toUpperCase() !== level) return;
    const signature = JSON.stringify([remoteStamp, remote.timerRunning, remote.timerEndAt, remote.timerRemaining, remote.classStartedAtMs, remote.classEndedAtMs, remote.classLifecycleStatus]);
    if (remoteStamp === lastRemoteTimerStampRef.current && signature === lastRemoteTimerSignatureRef.current) return;
    lastRemoteTimerSignatureRef.current = signature;

    lastRemoteTimerStampRef.current = remoteStamp;
    const remoteEnded = remote.classLifecycleStatus === "ended"
      || remote.classStatus === "ended"
      || Number(remote.classEndedAtMs || 0) > 0;
    const remoteRunning = !remoteEnded && Boolean(remote.timerRunning);
    const nowMs = Date.now();
    const remoteDurationSeconds = Math.max(0, Number(remote.timerDurationSeconds || 0));
    const checkinStartedAtMs = remote.classStartSource === "checkin"
      ? Math.max(0, Number(remote.classStartedAtMs || 0))
      : 0;
    const clock = sharedClassClock(remote, nowMs, { durationSeconds });
    const candidateRemoteEndAt = remoteRunning ? clock.deadlineMs : 0;
    const maximumAllowedEndAt = checkinStartedAtMs > 0 && durationSeconds > 0
      ? checkinStartedAtMs + (durationSeconds * 1000)
      : nowMs + (durationSeconds * 1000);
    const remoteEndAt = candidateRemoteEndAt > 0 && durationSeconds > 0
      ? Math.min(candidateRemoteEndAt, maximumAllowedEndAt)
      : candidateRemoteEndAt;
    const remoteRemaining = remoteRunning && remoteEndAt
      ? Math.max(0, Math.min(durationSeconds, Math.ceil((remoteEndAt - nowMs) / 1000)))
      : Math.max(0, Math.min(durationSeconds, Number(remote.timerRemaining ?? remoteDurationSeconds ?? durationSeconds)));
    const remoteWarned = Array.isArray(remote.timerWarned)
      ? remote.timerWarned.map(Number).filter(Number.isFinite)
      : baselineWarnings(remoteRemaining);

    previousRemainingRef.current = remoteRemaining;
    expiryPublishedRef.current = remoteRemaining <= 0;
    setRemaining(remoteRemaining);
    setRunning(remoteRunning && remoteRemaining > 0);
    setEndAt(remoteRunning && remoteRemaining > 0 ? remoteEndAt : 0);
    setWarnedMilestones(remoteWarned);
    setNotice(
      remoteEnded
        ? "Class ended from check-in"
        : remoteRemaining <= 0
          ? "Class time is up."
          : remote.classStartSource === "checkin"
            ? "Running from Attendance"
            : presenterLive.isRemoteState
              ? "Updated from other device"
              : "Timer synchronized",
    );
  }, [presenterLive.liveState, presenterLive.hasSnapshot, presenterLive.isToday, presenterLive.isRemoteState, presenterLive.publish, liveSessionMatchesCurrentClassDay, level, durationSeconds]);

  useEffect(() => {
    if (!presenterLive.classRecordId || !presenterLive.hasSnapshot || !durationSeconds) return;
    if (attendanceControlsTimer) return;
    const remote = presenterLive.liveState || {};
    const hasRemoteTimer = presenterLive.isToday
      && normalize(remote.timerLevel).toUpperCase() === level
      && Number(remote.timerUpdatedAtMs || 0) > 0;
    if (hasRemoteTimer) return;
    presenterLive.publish({
      timerLevel: level,
      timerDurationSeconds: durationSeconds,
      timerRunning: running,
      timerEndAt: Number(endAt || 0),
      timerRemaining: Number(remaining || 0),
      timerWarned: warnedMilestones,
      timerExpired: remaining <= 0,
      timerUpdatedBy: presenterLive.deviceId,
      timerUpdatedAtMs: Date.now(),
    });
  }, [presenterLive.classRecordId, presenterLive.hasSnapshot, presenterLive.isToday, presenterLive.liveState?.timerUpdatedAtMs, presenterLive.publish, attendanceControlsTimer, durationSeconds, level, running, endAt, remaining, warnedMilestones]);

  function publishTimerState(patch = {}) {
    if (!presenterLive.classRecordId || attendanceControlsTimer) return;
    presenterLive.publish({
      timerLevel: level,
      timerDurationSeconds: durationSeconds,
      timerWarned: warnedMilestones,
      timerUpdatedBy: presenterLive.deviceId,
      timerUpdatedAtMs: Date.now(),
      ...patch,
    });
  }

  function ensureAudioContext() {
    if (typeof window === "undefined") return null;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioContextRef.current) audioContextRef.current = new AudioContextClass();
    return audioContextRef.current;
  }

  async function playWarningTone(thresholdSeconds, force = false) {
    if (!force && !soundEnabled) return;
    try {
      const context = ensureAudioContext();
      if (!context) return;
      if (context.state === "suspended") await context.resume();
      const pulses = thresholdSeconds <= 0 ? 2 : 1;
      for (let index = 0; index < pulses; index += 1) {
        const start = context.currentTime + index * 0.18;
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.frequency.value = thresholdSeconds <= 0 ? 660 : 520;
        gain.gain.setValueAtTime(0.035, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.12);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(start);
        oscillator.stop(start + 0.13);
      }
    } catch {
      // Visible warnings remain available when the browser blocks audio.
    }
  }

  function recordCrossedWarnings(previous, next) {
    const crossed = warningSeconds().filter(
      (threshold) => previous > threshold && next <= threshold && !warnedMilestones.includes(threshold),
    );
    if (!crossed.length) return;
    setWarnedMilestones((current) => [...new Set([...current, ...crossed])]);
    const mostUrgent = Math.min(...crossed);
    setNotice(warningLabel(mostUrgent));
    playWarningTone(mostUrgent);
  }

  useEffect(() => {
    if (!running || !endAt) return undefined;
    const tick = () => {
      const next = Math.max(0, Math.min(durationSeconds, Math.ceil((endAt - Date.now()) / 1000)));
      const previous = previousRemainingRef.current;
      recordCrossedWarnings(previous, next);
      previousRemainingRef.current = next;
      setRemaining(next);
      if (next <= 0) {
        setRunning(false);
        setEndAt(0);
        if (!expiryPublishedRef.current) {
          expiryPublishedRef.current = true;
          if (!attendanceControlsTimer) publishTimerState({
            timerRunning: false,
            timerEndAt: 0,
            timerRemaining: 0,
            timerExpired: true,
          });
        }
      }
    };
    tick();
    const timer = window.setInterval(tick, 500);
    return () => window.clearInterval(timer);
  }, [running, endAt, durationSeconds, warnedMilestones, soundEnabled, presenterLive.classRecordId, attendanceControlsTimer]);

  useEffect(() => {
    if (!attendanceTimerNeedsManualStart || !durationSeconds || !presenterLive.classRecordId) {
      if (!attendanceTimerNeedsManualStart && attendanceRepairState === "repairing") {
        setAttendanceRepairState("repaired");
      }
      return undefined;
    }

    const repairKey = `${presenterLive.sessionKey}:${attendanceStartRequestId || Number(liveState.classStartedAtMs || 0)}`;
    if (!repairKey || autoAttendanceRepairKeyRef.current === repairKey) return undefined;
    autoAttendanceRepairKeyRef.current = repairKey;
    setAttendanceRepairState("repairing");

    // Start the repair immediately. Setting repair state must not cancel a deferred write.
    void (async () => {
      const nowMs = Date.now();
      const classStartedAtMs = Math.max(0, Number(liveState.classStartedAtMs || 0));
      const targetEndAt = classStartedAtMs > 0
        ? classStartedAtMs + (durationSeconds * 1000)
        : nowMs + (durationSeconds * 1000);
      const repairedRemaining = Math.max(0, Math.min(durationSeconds, Math.ceil((targetEndAt - nowMs) / 1000)));
      const result = await repairAttendancePresenterTimer(presenterLive.classRecordId, presenterLive.sessionKey, classStartedAtMs, {
        timerLevel: level,
        timerDurationSeconds: durationSeconds,
        timerRunning: repairedRemaining > 0,
        timerEndAt: repairedRemaining > 0 ? targetEndAt : 0,
        timerRemaining: repairedRemaining,
        timerWarned: baselineWarnings(repairedRemaining),
        timerExpired: repairedRemaining <= 0,
        timerRepairSource: "presenter-auto-repair",
        timerUpdatedAtMs: nowMs,
      });
      if (!result?.ok) {
        setAttendanceRepairState("failed");
      }
    })().catch(() => setAttendanceRepairState("failed"));
    return undefined;
  }, [
    attendanceRepairState,
    attendanceStartRequestId,
    attendanceTimerNeedsManualStart,
    durationSeconds,
    level,
    liveState.classStartedAtMs,
    presenterLive.classRecordId,
    presenterLive.publish,
    presenterLive.sessionKey,
  ]);

  useEffect(() => {
    if (attendanceRepairState !== "repairing" || !attendanceTimerNeedsManualStart) return undefined;
    const verifyTimer = window.setTimeout(() => {
      setAttendanceRepairState((current) => current === "repairing" ? "failed" : current);
    }, 4000);
    return () => window.clearTimeout(verifyTimer);
  }, [attendanceRepairState, attendanceTimerNeedsManualStart]);

  useEffect(() => {
    if (!attendanceControlsTimer || !attendanceSessionEnded || !attendanceEndRequestId) return;
    if (presenterEndAckMatches) return;

    presenterLive.publish({
      presenterEndAckRequestId: attendanceEndRequestId,
      presenterEndAckAtMs: Date.now(),
      presenterEndAckDeviceId: presenterLive.deviceId,
      presenterEndAckStatus: "ended",
      presenterEndAckDurationSeconds: Math.max(0, Number(liveState.classDurationSeconds || 0)),
    });
  }, [
    attendanceControlsTimer,
    attendanceEndRequestId,
    attendanceSessionEnded,
    liveState.attendanceEndAttempt,
    liveState.attendanceEndRequestedAtMs,
    liveState.classDurationSeconds,
    presenterEndAckMatches,
    presenterLive.deviceId,
    presenterLive.publish,
  ]);

  useEffect(() => {
    if (!attendanceControlsTimer || attendanceSessionEnded || !attendanceStartRequestId) return;
    if (presenterStartAckMatches) return;
    const timerReady = Boolean(liveState.timerRunning) && Number(liveState.timerEndAt || 0) > Date.now();
    const timerFinished = Boolean(liveState.timerExpired);
    if (!timerReady && !timerFinished) return;

    presenterLive.publish({
      presenterStartAckRequestId: attendanceStartRequestId,
      presenterStartAckAtMs: Date.now(),
      presenterStartAckDeviceId: presenterLive.deviceId,
      presenterStartAckStatus: timerReady ? "timer-running" : "time-up",
      presenterStartAckTimerEndAt: timerReady ? Number(liveState.timerEndAt || 0) : 0,
    });
  }, [
    attendanceControlsTimer,
    attendanceSessionEnded,
    attendanceStartRequestId,
    liveState.attendanceStartAttempt,
    liveState.attendanceStartRequestedAtMs,
    liveState.timerEndAt,
    liveState.timerExpired,
    liveState.timerRunning,
    presenterLive.deviceId,
    presenterLive.publish,
    presenterStartAckMatches,
  ]);

  useEffect(() => () => {
    try {
      audioContextRef.current?.close?.();
    } catch {
      // Nothing to clean up when audio is unavailable.
    }
  }, []);

  useEffect(() => {
    if (!agendaAutoStartRequested || agendaAutoStartHandledRef.current || !durationSeconds) return;
    if (hydratedKey !== storageKey) return;
    if (attendanceControlsTimer) {
      agendaAutoStartHandledRef.current = true;
      return;
    }
    if (presenterLive.classRecordId && !presenterLive.hasSnapshot) return;
    agendaAutoStartHandledRef.current = true;
    startOrResume();
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete("autostart");
      window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
    } catch {
      // Autostart is already guarded in-memory if URL cleanup is unavailable.
    }
  }, [
    agendaAutoStartRequested,
    attendanceControlsTimer,
    durationSeconds,
    hydratedKey,
    presenterLive.classRecordId,
    presenterLive.hasSnapshot,
    storageKey,
  ]);

  const expired = remaining <= 0;
  const warningClass = visualWarningClass(remaining);

  useEffect(() => {
    if (typeof onTimeStateChange !== "function") return;
    onTimeStateChange({
      remainingSeconds: Math.max(0, Number(remaining || 0)),
      durationSeconds: Math.max(0, Number(durationSeconds || 0)),
      running: Boolean(running),
      expired,
    });
  }, [durationSeconds, expired, onTimeStateChange, remaining, running]);

  async function startTimerSession(seconds, nextEndAt, nextWarned = warnedMilestones, { source = "presenter" } = {}) {
    const nowMs = Date.now();
    const safeSeconds = Math.max(0, Math.min(durationSeconds, Number(seconds || 0)));
    if (safeSeconds <= 0) {
      setRemaining(0);
      setRunning(false);
      setEndAt(0);
      setNotice("Class time is up.");
      return;
    }

    expiryPublishedRef.current = false;
    previousRemainingRef.current = safeSeconds;
    setRemaining(safeSeconds);
    setEndAt(nextEndAt);
    setRunning(true);
    if (source === "attendance-repair") setNotice("Timer started manually from the slide.");

    const patch = {
      classLifecycleStatus: "running",
      timerLevel: level,
      timerDurationSeconds: durationSeconds,
      timerRunning: true,
      timerEndAt: nextEndAt,
      timerRemaining: safeSeconds,
      timerWarned: nextWarned,
      timerExpired: false,
      timerUpdatedAtMs: nowMs,
    };

    if (source === "attendance-repair") {
      manualAttendanceRepairRef.current = true;
      await presenterLive.publish({
        ...patch,
        sessionTimingAuthority: "attendance",
        timerRepairSource: "presenter-manual-fallback",
      });
      return;
    }

    const remoteStartedAt = Number(liveState.classStartedAtMs || 0);
    if (presenterLive.classRecordId && presenterLive.sessionKey && remoteStartedAt <= 0) {
      const startResult = await startPresenterLiveSession(
        presenterLive.classRecordId,
        presenterLive.sessionKey,
        {
          sessionDate: presenterLive.sessionDate,
          classId: normalize(presenterLive.expectedClassId || presenterLive.classContext?.classId),
          curriculumDay: Number(
            presenterLive.expectedCurriculumDay
              || slide?.dayNumber
              || String(slide?.day || "").match(/\d+/)?.[0]
              || 0,
          ),
          level,
          lessonId: normalize(slide?.id || slide?.assignmentId),
          assignmentId: normalize(slide?.assignmentId || slide?.id),
          classStartedAtMs: nowMs,
          classStartSource: "presenter",
          classStartUpdatedAtMs: nowMs,
          sessionTimingAuthority: "presenter",
          ...patch,
        },
      );
      if (startResult?.ok) return;
    }

    publishTimerState(patch);
  }

  async function startAttendanceTimerManually() {
    if (!attendanceTimerNeedsManualStart || !durationSeconds) return;
    setAttendanceRepairState("manual");
    const nowMs = Date.now();
    const classStartedAtMs = Math.max(0, Number(liveState.classStartedAtMs || 0));
    const targetEndAt = classStartedAtMs > 0
      ? classStartedAtMs + (durationSeconds * 1000)
      : nowMs + (durationSeconds * 1000);
    const seconds = Math.max(0, Math.min(durationSeconds, Math.ceil((targetEndAt - nowMs) / 1000)));
    await startTimerSession(seconds, targetEndAt, baselineWarnings(seconds), { source: "attendance-repair" });
    if (soundEnabled) ensureAudioContext()?.resume?.().catch?.(() => {});
  }

  function startOrResume() {
    if (attendanceControlsTimer) return;
    const restarting = remaining <= 0;
    const seconds = restarting ? durationSeconds : remaining;
    const nextWarned = restarting ? [] : warnedMilestones;
    if (restarting) {
      setWarnedMilestones([]);
      setNotice("");
    }
    const nextEndAt = Date.now() + seconds * 1000;
    void startTimerSession(seconds, nextEndAt, nextWarned);
    if (soundEnabled) ensureAudioContext()?.resume?.().catch?.(() => {});
  }

  function pause() {
    if (attendanceControlsTimer || !running) return;
    const next = Math.max(0, Math.min(durationSeconds, Math.ceil((endAt - Date.now()) / 1000)));
    previousRemainingRef.current = next;
    setRemaining(next);
    setRunning(false);
    setEndAt(0);
    publishTimerState({
      classLifecycleStatus: "paused",
      timerRunning: false,
      timerEndAt: 0,
      timerRemaining: next,
      timerExpired: next <= 0,
    });
  }

  function reset() {
    if (attendanceControlsTimer) return;
    previousRemainingRef.current = durationSeconds;
    expiryPublishedRef.current = false;
    setRemaining(durationSeconds);
    setRunning(false);
    setEndAt(0);
    setWarnedMilestones([]);
    setNotice("");
    publishTimerState({
      classLifecycleStatus: "waiting",
      timerRunning: false,
      timerEndAt: 0,
      timerRemaining: durationSeconds,
      timerWarned: [],
      timerExpired: false,
    });
  }

  async function writePresenterEnd(payload, { retry = false } = {}) {
    if (!payload || !presenterLive.classRecordId || !presenterLive.sessionKey) return false;

    setPresenterEndSyncState("saving");
    setNotice(retry ? "Retrying class end sync…" : "Ending class…");

    try {
      const result = await endPresenterLiveSession(
        presenterLive.classRecordId,
        presenterLive.sessionKey,
        payload,
      );
      if (!result?.ok) throw new Error(result?.reason || "Presenter end state could not be saved.");

      pendingPresenterEndRef.current = null;
      setPresenterEndSyncState("synced");
      setNotice("Class ended from Presenter");
      return true;
    } catch (error) {
      console.error("presenter end sync failed", error);
      pendingPresenterEndRef.current = payload;
      setPresenterEndSyncState("failed");
      setNotice("Class end could not be synchronized. Retry end sync.");
      return false;
    }
  }

  async function endClassFromPresenter() {
    if (!presenterLive.classRecordId || !presenterLive.sessionKey || attendanceSessionEnded) return;
    if (typeof window !== "undefined" && !window.confirm("End this class now? Attendance and Presenter will both receive the shared end state.")) return;

    const endedAtMs = Date.now();
    const startedAtMs = Math.max(0, Number(liveState.classStartedAtMs || 0));
    const duration = startedAtMs > 0
      ? Math.max(0, Math.round((endedAtMs - startedAtMs) / 1000))
      : Math.max(0, durationSeconds - Number(remaining || 0));
    const requestId = `presenter-end:${presenterLive.sessionKey}:${endedAtMs}`;
    const payload = {
      classEndedAtMs: endedAtMs,
      classDurationSeconds: duration,
      presenterEndRequestId: requestId,
      presenterEndRequestedAtMs: endedAtMs,
      presenterEndDeviceId: presenterLive.deviceId,
      presenterEndSource: "presenter",
      timerRunning: false,
      timerEndAt: 0,
      timerRemaining: Math.max(0, Number(remaining || 0)),
      timerUpdatedAtMs: endedAtMs,
    };

    pendingPresenterEndRef.current = payload;
    setRunning(false);
    setEndAt(0);
    await writePresenterEnd(payload);
  }

  async function retryPresenterEndSync() {
    const payload = pendingPresenterEndRef.current;
    if (!payload || presenterEndSyncState === "saving") return;
    await writePresenterEnd(payload, { retry: true });
  }

  function toggleSound() {
    const next = !soundEnabled;
    setSoundEnabled(next);
    try {
      window.localStorage.setItem(SOUND_PREFERENCE_KEY, next ? "on" : "off");
    } catch {
      // Sound preference remains usable for this page even without storage.
    }
    if (next) playWarningTone(10 * 60, true);
  }

  const canReturnToAttendanceForEnd = Boolean(
    presenterLive.classRecordId
    && presenterLive.sessionKey
    && !attendanceSessionEnded
    && (Number(liveState.classStartedAtMs || 0) > 0 || running)
  );

  const attendanceHandshakeLabel = !attendanceControlsTimer
    ? ""
    : presenterStartAckMatches
      ? presenterEndAckMatches
        ? " · Attendance end confirmed"
        : " · Attendance connected · timer synced"
      : attendanceRepairState === "repairing"
        ? " · Attendance connected · repairing timer"
        : attendanceTimerNeedsManualStart
          ? " · Attendance connected · timer needs attention"
          : attendanceStartRequestId
            ? " · Attendance connected · acknowledging start"
            : " · Attendance connected";

  const syncLabel = !presenterLive.classRecordId
    ? ""
    : presenterLive.syncState === "live"
      ? " · computer ↔ iPad live"
      : presenterLive.syncState === "connecting"
        ? " · connecting remote"
        : presenterLive.syncState === "offline"
          ? " · remote offline"
          : "";
  const endedClassDuration = formatTeachingDuration(sharedClassClock(liveState).elapsedSeconds * 1000);
  const elapsedSeconds = Math.max(0, durationSeconds - Number(remaining || 0));
  const usedMinutes = Math.min(Math.round(durationMinutes), Math.floor(elapsedSeconds / 60));
  const remainingMinutes = Math.max(0, Math.ceil(Number(remaining || 0) / 60));
  const lessonProgressPercent = durationSeconds > 0
    ? Math.max(0, Math.min(100, (elapsedSeconds / durationSeconds) * 100))
    : 0;
  const stageGuideMinutes = Math.max(
    0,
    Number(stage?.suggestedMinutes || stage?.items?.[0]?.minutes || 0),
  );

  const statusText = attendanceSessionEnded
    ? "Class ended · countdown stopped"
    : attendanceControlsTimer
    ? (expired
      ? "Class time is up."
      : attendanceTimerNeedsManualStart
        ? "Attendance marked the class started, but the timer is not running."
        : notice || (running ? "Running from Attendance" : "Attendance timer stopped"))
    : expired
      ? "Class time is up."
      : notice
        || (running ? "Time remaining" : remaining < durationSeconds ? "Paused" : "Ready to start");

  const attendanceClassId = normalize(
    presenterLive.expectedClassId || presenterLive.classContext?.classId || classId,
  );
  const attendanceReturnUrl = attendanceClassId
    ? `/attendance/session/${encodeURIComponent(attendanceClassId)}`
    : "/attendance";

  function returnToAttendance() {
    if (typeof window === "undefined") return;
    try {
      if (window.opener && !window.opener.closed) {
        window.opener.focus();
        return;
      }
    } catch {
      // Cross-window access can be blocked; use the canonical Attendance route below.
    }
    window.location.assign(attendanceReturnUrl);
  }

  function closePresenter() {
    if (typeof window === "undefined") return;
    window.close();
    window.setTimeout(() => {
      if (!window.closed) window.location.assign(attendanceReturnUrl);
    }, 160);
  }

  if (!durationSeconds) return null;

  const classEndedScreen = attendanceSessionEnded && !endedScreenDismissed && typeof document !== "undefined"
    ? createPortal(
      <div className="presenter-class-ended-screen" role="dialog" aria-modal="true" aria-labelledby="presenter-class-ended-title">
        <section className="presenter-class-ended-panel">
          <span className="presenter-class-ended-eyebrow">Class complete</span>
          <h1 id="presenter-class-ended-title">Class has ended</h1>
          <p>
            Attendance ended this exact class session. The Presenter will not use an older or different session to show this screen.
          </p>
          <div className="presenter-class-ended-sync" role="status" aria-live="polite">
            <strong>{presenterEndAckMatches ? "Attendance and slides synchronized" : "Confirming with Attendance…"}</strong>
          </div>
          <div className="presenter-class-ended-actions">
            <button type="button" className="is-primary" onClick={closePresenter}>Close presenter</button>
            <button type="button" onClick={returnToAttendance}>Return to Attendance</button>
            <button type="button" onClick={dismissEndedScreen}>Back to slides</button>
          </div>
        </section>
      </div>,
      document.body,
    )
    : null;

  return (
    <>
      {classEndedScreen}
      <div className={`presenter-session-timer ${warningClass}`} aria-live="polite">
      <div className="presenter-session-timer-copy">
        <span>Class time · {level} · {durationMinutes} min</span>
        <strong>{attendanceSessionEnded ? `Taught ${endedClassDuration}` : expired ? "TIME UP" : formatSessionTime(remaining)}</strong>
        <div className="presenter-session-budget" aria-label="Lesson time budget">
          <div className="presenter-session-budget-copy">
            <span>{usedMinutes} / {Math.round(durationMinutes)} min used</span>
            <span>· {remainingMinutes} min remaining</span>
            {stageGuideMinutes > 0 ? <span>· Stage guide {stageGuideMinutes} min</span> : null}
          </div>
          <div
            className="presenter-session-budget-track"
            role="progressbar"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow={Math.round(lessonProgressPercent)}
            aria-label="Lesson time used"
          >
            <div className="presenter-session-budget-bar" style={{ width: `${lessonProgressPercent}%` }} />
          </div>
        </div>
        <small>{statusText}{attendanceHandshakeLabel}{syncLabel}</small>
      </div>
      <div className="presenter-session-timer-actions">
        {attendanceControlsTimer ? (
          attendanceTimerNeedsManualStart && attendanceRepairState === "failed" ? (
            <button
              type="button"
              className="presenter-session-start is-attendance-repair"
              onClick={startAttendanceTimerManually}
              title="Attendance marked the class started, but its timer did not start. Start the timer from this slide using the original class start time."
            >
              Start timer manually
            </button>
          ) : attendanceTimerNeedsManualStart && attendanceRepairState === "repairing" ? (
            <button
              type="button"
              className="presenter-session-start is-attendance-active"
              disabled
              title="Presenter is rebuilding the missing timer from the original Attendance class start."
            >
              Repairing timer…
            </button>
          ) : (
            <button
              type="button"
              className="presenter-session-start is-attendance-active"
              disabled
              title="The class timer was started from Attendance."
            >
              {attendanceSessionEnded ? "Class ended" : expired ? "Time up" : presenterStartAckMatches ? "Attendance synced" : "Class started"}
            </button>
          )
        ) : (
          <>
            <button type="button" className="presenter-session-start" onClick={running ? pause : startOrResume}>{running ? "Pause" : expired ? "Restart" : remaining === durationSeconds ? "Start class" : "Resume"}</button>
            <button type="button" onClick={reset}>Reset</button>
          </>
        )}
        {canReturnToAttendanceForEnd ? (
          <button
            type="button"
            className="presenter-session-end"
            onClick={returnToAttendance}
            title="Attendance is the authority for ending the class."
          >
            End in Attendance
          </button>
        ) : null}
        <button type="button" className="presenter-session-sound" onClick={toggleSound} aria-pressed={soundEnabled} title="Optional short sound at 30, 15, 10 and 5 minutes left and at time up.">
          Sound: {soundEnabled ? "on" : "off"}
        </button>
        {toolbarActions}
      </div>
      </div>
    </>
  );
}
