import { useAuth } from "../context/AuthContext.jsx";
import { requestCheckinInvitations } from "../services/checkinInvitationService.js";
import { getLessonSong } from "../data/a1Day22Music.js";
import { getCuratedMusicByAssignment, getCuratedMusicForSession } from "../data/curatedLessonMusic.js";
import { prepareLessonSong } from "../services/lessonSongService.js";
import useSongTiming from "../hooks/useSongTiming.js";
import WaitingRoomLyricsSlide from "../components/WaitingRoomLyricsSlide.jsx";
import WaitingRoomTransportAnimation from "../components/WaitingRoomTransportAnimation.jsx";
import { isRadZugTrack } from "../utils/musicRadZugStory.js";
import useLobbySlideshow from "../hooks/useLobbySlideshow.js";
import { hasCompleteSongTiming } from "../utils/songLyrics.js";
import "../components/LessonSongStage.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";
import { getClassSchedule } from "../data/classSchedules";
import { getSlidesByCourse, getTeachingSlideByAssignmentId } from "../data/teachingSlides.js";
import { learnerLessonUrl } from "../utils/teacherLessonDashboard.js";
import { buildTeachingPresenterStages } from "../utils/teachingPresenter.js";
import { splitWarmupQuestionSegments } from "../utils/warmupText.js";
import { pianoPlaylist as bundledWaitingPlaylist } from "../data/pianoPlaylist.js";
import { orientationWelcomeTrack } from "../utils/orientationWelcomeMusic.js";

const pianoPlaylist = bundledWaitingPlaylist.filter(track => track.src !== "/Welcome%20to%20Falowen.mp3");
import { waitingRoomApprovedAssignmentTrack, waitingRoomMusicPlaylistForSession, waitingRoomPublishedCatalogTrack, waitingRoomDiscoveredMusicTrack } from "../utils/waitingRoomDayMusic.js";
import { skipWaitingMusicPlaylist, startWaitingMusicPlaylist, stopWaitingMusicPlaylist } from "../utils/pianoAudio.js";
import { checkinSessionDateKey, parseCheckinSessionDate } from "../utils/checkinSessionDate.js";
import { presenterSessionKey } from "../utils/presenterSessionIdentity.js";
import { getCheckinDisplayClassName, getCheckinLobbyPractice } from "../utils/checkinLobbyView.js";
import { formatClassCountdown, formatTeachingDuration, sharedClassClock, presenterSessionDurationSeconds } from "../utils/presenterSessionTiming.js";
import { subscribeSessionCheckins } from "../services/attendanceService.js";
import { listClasses } from "../services/classesService.js";
import { auth } from "../firebase.js";
import { completeAttendanceSession } from "../services/assignedTutorAttendanceService.js";
import {
  endPresenterLiveSession,
  presenterLocalDateKey,
  publishPresenterLiveSession,
  readPresenterLiveSession,
  setPresenterClassContext,
  startPresenterLiveSession,
  subscribePresenterLiveSession,
} from "../services/presenterLiveSessionService.js";
import "./CheckinDisplayPage.css";

const ATTENDANCE_UTC_OFFSET_HOURS = 0;
const ATTENDANCE_TIME_ZONE = "Africa/Accra";
// The verified music.falowen.app website serves the approved public catalog.
// Legacy R2 URL is an optional fallback; never use a private course-audio bucket.
const WAITING_ROOM_MUSIC_CATALOG_URL = "https://music.falowen.app/music/catalog.json";
// Fixed same-origin Vercel rewrite to the already deployed, public, read-only
// Falowen Music discovery API. Only called after the teacher presses Start.
const WAITING_ROOM_DISCOVERED_MUSIC_URL = "/api/attendance-music-library";
const WAITING_ROOM_R2_PUBLIC_BASE_URL = import.meta.env.VITE_WAITING_ROOM_R2_PUBLIC_BASE_URL || "";
const ATTENDANCE_TIME_ZONE_LABEL = "Ghana time (UTC+00:00)";
const START_HANDSHAKE_RETRY_DELAYS_MS = Object.freeze([2000, 5000, 10000]);
const START_HANDSHAKE_MAX_ATTEMPTS = START_HANDSHAKE_RETRY_DELAYS_MS.length + 1;
const SMART_LOBBY_ROTATION_MS = 14000;
const SMART_HANDOFF_MIN_VISIBLE_MS = 3000;
const SMART_HANDOFF_CONNECTED_VISIBLE_MS = 1200;
const END_HANDSHAKE_RETRY_DELAYS_MS = Object.freeze([2000, 5000, 10000]);
const END_HANDSHAKE_MAX_ATTEMPTS = END_HANDSHAKE_RETRY_DELAYS_MS.length + 1;
function resolveDisplayStatusApiUrl() {
  const checkinUrl = String(import.meta.env.VITE_CHECKIN_API_URL || "").trim();
  if (!checkinUrl) return "";
  return new URL(checkinUrl.replace(/\/checkin\/?$/, "/checkinStatus"), window.location.origin).toString();
}

const WAITING_PIANO_CHORDS = [
  [130.81, 261.63, 329.63, 392.0],
  [110.0, 220.0, 261.63, 329.63],
  [87.31, 174.61, 220.0, 261.63],
  [98.0, 196.0, 246.94, 293.66],
];

function formatDisplayTimeLabel(timeText, fallbackDateTimeMs) {
  if (timeText) return timeText;
  if (Number.isFinite(fallbackDateTimeMs)) {
    return new Date(fallbackDateTimeMs).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: ATTENDANCE_TIME_ZONE,
    });
  }
  return "soon";
}

function parseDateTime(dateValue, timeValue) {
  const date = parseCheckinSessionDate(dateValue);
  const time = String(timeValue || "").trim();
  if (!date || !/^\d{2}:\d{2}$/.test(time)) return null;

  const [hours, minutes] = time.split(":").map((value) => Number.parseInt(value, 10));
  return Date.UTC(
    date.year,
    date.month - 1,
    date.day,
    hours - ATTENDANCE_UTC_OFFSET_HOURS,
    minutes,
    0,
    0
  );
}

function formatLiveClockLabel(timestamp) {
  if (!Number.isFinite(timestamp)) return "--:--:--";
  const d = new Date(Number(timestamp));
  if (Number.isNaN(d.getTime())) return "--:--:--";
  return d.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: ATTENDANCE_TIME_ZONE,
  });
}

function formatDuration(ms) {
  if (!Number.isFinite(ms)) return "-";
  if (ms <= 0) return "00:00";
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function sessionDurationSeconds(startTime, endTime) {
  const start = String(startTime || "").trim();
  const end = String(endTime || "").trim();
  if (!/^\d{2}:\d{2}$/.test(start) || !/^\d{2}:\d{2}$/.test(end)) return 0;
  const [startHour, startMinute] = start.split(":").map(Number);
  const [endHour, endMinute] = end.split(":").map(Number);
  if (
    !Number.isInteger(startHour) || !Number.isInteger(startMinute)
    || !Number.isInteger(endHour) || !Number.isInteger(endMinute)
    || startHour < 0 || startHour > 23 || endHour < 0 || endHour > 23
    || startMinute < 0 || startMinute > 59 || endMinute < 0 || endMinute > 59
  ) return 0;
  const startMinutes = (startHour * 60) + startMinute;
  let endMinutes = (endHour * 60) + endMinute;
  if (endMinutes <= startMinutes) endMinutes += 24 * 60;
  return Math.max(0, (endMinutes - startMinutes) * 60);
}

function normalizeClassLookup(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\bklasse\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function inferClassLevel(klass = {}, ...fallbacks) {
  const candidates = [
    klass.resolvedLevelId,
    klass.levelId,
    klass.level,
    klass.classLevel,
    klass.programLevel,
    klass.courseLevel,
    klass.languageLevel,
    klass.name,
    klass.className,
    klass.title,
    klass.slug,
    ...fallbacks,
  ];
  for (const candidate of candidates) {
    const match = String(candidate || "").toUpperCase().match(/\b(A1|A2|B1|B2|C1|C2)\b/);
    if (match) return match[1];
  }
  return "";
}

function renderWaitingWarmupQuestion(question = "", keywords = []) {
  return splitWarmupQuestionSegments(question, keywords).map((segment, index) => (
    segment.highlighted
      ? <mark className="checkin-display-warmup-keyword" key={segment.text + "-" + index}>{segment.text}</mark>
      : segment.text
  ));
}

function schedulePianoNote(context, destination, frequency, startsAt, velocity = 1, duration = 3.6) {
  const noteGain = context.createGain();
  const toneFilter = context.createBiquadFilter();
  const harmonics = [
    { ratio: 1, gain: 0.18, type: "triangle", detune: -1.5 },
    { ratio: 2, gain: 0.055, type: "sine", detune: 1.5 },
    { ratio: 3.01, gain: 0.022, type: "sine", detune: -0.8 },
  ];

  toneFilter.type = "lowpass";
  toneFilter.frequency.setValueAtTime(4200, startsAt);
  toneFilter.frequency.exponentialRampToValueAtTime(1500, startsAt + Math.min(duration, 2.5));
  toneFilter.Q.setValueAtTime(0.7, startsAt);

  noteGain.gain.setValueAtTime(0.0001, startsAt);
  noteGain.gain.exponentialRampToValueAtTime(Math.max(0.0002, 0.42 * velocity), startsAt + 0.008);
  noteGain.gain.exponentialRampToValueAtTime(Math.max(0.0002, 0.16 * velocity), startsAt + 0.22);
  noteGain.gain.exponentialRampToValueAtTime(0.0001, startsAt + duration);

  toneFilter.connect(noteGain);
  noteGain.connect(destination);

  harmonics.forEach((harmonic) => {
    const oscillator = context.createOscillator();
    const harmonicGain = context.createGain();
    oscillator.type = harmonic.type;
    oscillator.frequency.setValueAtTime(frequency * harmonic.ratio, startsAt);
    oscillator.detune.setValueAtTime(harmonic.detune, startsAt);
    harmonicGain.gain.setValueAtTime(harmonic.gain, startsAt);
    oscillator.connect(harmonicGain);
    harmonicGain.connect(toneFilter);
    oscillator.start(startsAt);
    oscillator.stop(startsAt + duration + 0.05);
  });
}

function scheduleStartChime(context, destination) {
  const startsAt = context.currentTime + 0.03;
  schedulePianoNote(context, destination, 523.25, startsAt, 0.55, 1.1);
  schedulePianoNote(context, destination, 659.25, startsAt + 0.18, 0.5, 1.25);
}

function checkinDisplayName(checkin = {}, index = 0) {
  return String(
    checkin.name
    || checkin.studentName
    || checkin.displayName
    || checkin.studentCode
    || checkin.studentId
    || checkin.id
    || `Student ${index + 1}`,
  ).trim();
}

function classStartDecisionStorageKey(classId, sessionId, dateLabel) {
  const safeClassId = String(classId || "").trim();
  const safeSessionId = String(sessionId || "").trim();
  const safeDate = String(dateLabel || "").trim();
  if (!safeClassId || !safeSessionId) return "";
  return `falowen-class-start:${safeClassId}:${safeSessionId}:${safeDate || "no-date"}`;
}

function attendanceStartRequestId(sessionKey, startedAt) {
  const key = String(sessionKey || "").trim();
  const start = Math.floor(Number(startedAt || 0));
  if (!key || !Number.isFinite(start) || start <= 0) return "";
  return `attendance-start:${key}:${start}`;
}

function presenterStartAcknowledged(state = {}, requestId = "") {
  const wanted = String(requestId || "").trim();
  return Boolean(
    wanted
    && String(state.presenterStartAckRequestId || "").trim() === wanted
    && Number(state.presenterStartAckAtMs || 0) > 0
  );
}

function attendanceEndRequestId(sessionKey, endedAt) {
  const key = String(sessionKey || "").trim();
  const end = Math.floor(Number(endedAt || 0));
  if (!key || !Number.isFinite(end) || end <= 0) return "";
  return `attendance-end:${key}:${end}`;
}

function presenterEndAcknowledged(state = {}, requestId = "") {
  const wanted = String(requestId || "").trim();
  return Boolean(
    wanted
    && String(state.presenterEndAckRequestId || "").trim() === wanted
    && Number(state.presenterEndAckAtMs || 0) > 0
  );
}

function readClassStartDecision(storageKey) {
  if (!storageKey) return { actualStartedAt: null, actualEndedAt: null, delayUntil: null };
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey) || "null");
    return {
      actualStartedAt: Number.isFinite(Number(saved?.actualStartedAt)) ? Number(saved.actualStartedAt) : null,
      actualEndedAt: Number.isFinite(Number(saved?.actualEndedAt)) ? Number(saved.actualEndedAt) : null,
      delayUntil: Number.isFinite(Number(saved?.delayUntil)) ? Number(saved.delayUntil) : null,
    };
  } catch {
    return { actualStartedAt: null, actualEndedAt: null, delayUntil: null };
  }
}

function writeClassStartDecision(storageKey, value) {
  if (!storageKey) return;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(value));
  } catch {
    // The waiting screen remains usable when browser storage is unavailable.
  }
}

export default function CheckinDisplayPage() {
  const [sp] = useSearchParams();
  const { user, role } = useAuth();
  const [displayFullscreen, setDisplayFullscreen] = useState(false);
  const [invitationStatus, setInvitationStatus] = useState(null);
  const invitationBusy = useRef(false);
  useEffect(() => {
    const syncFullscreen = () => setDisplayFullscreen(Boolean(document.fullscreenElement));
    syncFullscreen();
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);
  const classId = sp.get("classId") || sp.get("className") || "";
  const sessionId = sp.get("sessionId") || sp.get("session") || "";
  const date = sp.get("date") || "";
  const sessionLabel = sp.get("sessionLabel") || sp.get("lesson") || "";
  const assignmentId = sp.get("assignmentId") || sp.get("assignment_id") || "";
  const startTime = sp.get("startTime") || "";
  const endTime = sp.get("endTime") || "";
  const expectedCount = sp.get("expectedCount") || "";
  const [nowMs, setNowMs] = useState(() => Date.now());
  const serverClockAnchorRef = useRef(null);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicStarting, setMusicStarting] = useState(false);
  const [musicVolume, setMusicVolume] = useState(0.5);
  const [musicError, setMusicError] = useState("");
  const [currentMusicTrack, setCurrentMusicTrack] = useState(pianoPlaylist[0]?.title || "Waiting room music");
  const [currentLyricTrack,setCurrentLyricTrack]=useState(null);
  const [songPosition,setSongPosition]=useState(0);
  const [songCues,,recordedSongLyrics,recordedSongPack]=useSongTiming(currentLyricTrack);
  const lobbyTransportAvailable=musicPlaying && isRadZugTrack(currentLyricTrack||{});
  const transportTimingConfirmed=hasCompleteSongTiming(songCues,recordedSongLyrics) && recordedSongPack?.timingStatus !== "estimated" && recordedSongPack?.referenceOnly !== true;
  const lobbyLyricsAvailable=musicPlaying && Boolean(currentLyricTrack?.objectKey)
    && hasCompleteSongTiming(songCues,recordedSongLyrics);
  const audioContextRef = useRef(null);
  const musicGainRef = useRef(null);
  const [checkins, setCheckins] = useState([]);
  const [attendanceLive, setAttendanceLive] = useState(false);
  const [attendanceError, setAttendanceError] = useState("");
  const [showNames, setShowNames] = useState(false);
  const [teacherPanelOpen, setTeacherPanelOpen] = useState(false);
  const [showMiniAnswer, setShowMiniAnswer] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [actualStartedAt, setActualStartedAt] = useState(null);
  const [actualEndedAt, setActualEndedAt] = useState(null);
  const [serverCompletion, setServerCompletion] = useState(null);
  const [delayUntil, setDelayUntil] = useState(null);
  const [slideSyncStatus, setSlideSyncStatus] = useState({ state: "idle", message: "" });
  const [attendanceCompletion, setAttendanceCompletion] = useState({ key: "", state: "idle", message: "" });
  const completionRequestRef = useRef(null);
  const [presenterTarget, setPresenterTarget] = useState({ classRecordId: "", sessionKey: "" });
  const [presenterLiveState, setPresenterLiveState] = useState({});
  const [presenterLiveError, setPresenterLiveError] = useState("");
  const [waitingClassLevel, setWaitingClassLevel] = useState(() => inferClassLevel({}, assignmentId, classId));

  const [smartLobbyPaused, setSmartLobbyPaused] = useState(false);
  const [classStartHandoff, setClassStartHandoff] = useState({ phase: "idle", message: "" });
  const classStartStopTimerRef = useRef(null);
  const musicStartGenerationRef = useRef(0);
  const musicStartInFlightRef = useRef(false);
  const musicSessionRef = useRef("");
  const classStartedRef = useRef(false);
  const autoPresenterRecoveryRef = useRef("");
  const presenterWindowRef = useRef(null);
  const preclassPresenterPrimeRef = useRef("");
  const handoffStartedAtRef = useRef(0);
  const handoffPhaseTimerRef = useRef(null);
  const handoffFocusTimerRef = useRef(null);

  const scheduleInfo = useMemo(() => {
    const sessionIndex = Number.parseInt(String(sessionId || ""), 10);
    if (!Number.isInteger(sessionIndex)) return null;

    const schedule = getClassSchedule(classId);
    const zeroBasedIndex = sessionIndex > 0 ? sessionIndex - 1 : sessionIndex;
    const item = schedule[zeroBasedIndex] || schedule[sessionIndex];
    if (!item) return null;

    return {
      dateLabel: item.date || String(date || ""),
      sessionDisplayLabel: `${item.day || ""} - ${item.topic || ""}`.trim().replace(/^\s*-\s*/, ""),
      assignmentId: String(item.assignmentId || "").trim(),
      dayNumber: Number(String(item.day || "").match(/\d+/)?.[0] || 0),
    };
  }, [classId, sessionId, date]);

  const hasDateFromUrl = Boolean(String(date || "").trim());
  const hasSessionLabelFromUrl = Boolean(String(sessionLabel || "").trim());
  const dateLabel = hasDateFromUrl ? String(date).trim() : (scheduleInfo?.dateLabel || "");
  const sessionDisplayLabel = hasSessionLabelFromUrl
    ? String(sessionLabel).trim()
    : (scheduleInfo?.sessionDisplayLabel || "");
  const effectiveAssignmentId = String(assignmentId || scheduleInfo?.assignmentId || "").trim();
  const displayClassName = getCheckinDisplayClassName(sessionId, classId);
  const miniPractice = getCheckinLobbyPractice(effectiveAssignmentId);

  // Canonical links exclude roster names; redact them from legacy URLs too.
  useEffect(() => {
    const currentUrl = new URL(window.location.href);
    if (!currentUrl.searchParams.has("expectedStudents")) return;
    currentUrl.searchParams.delete("expectedStudents");
    window.history.replaceState(window.history.state, "", `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`);
  }, []);

  useEffect(() => {
    const immediateLevel = inferClassLevel({}, assignmentId, classId);
    if (immediateLevel) {
      setWaitingClassLevel(immediateLevel);
      return undefined;
    }

    let cancelled = false;
    listClasses()
      .then((classes) => {
        if (cancelled) return;
        const targetKey = normalizeClassLookup(classId);
        const klass = classes.find((entry) => [
          entry?.classId,
          entry?.name,
          entry?.id,
          entry?.classRecordId,
        ].some((value) => normalizeClassLookup(value) === targetKey));
        if (!cancelled) setWaitingClassLevel(inferClassLevel(klass, assignmentId, classId));
      })
      .catch(() => {
        if (!cancelled) setWaitingClassLevel("");
      });

    return () => {
      cancelled = true;
    };
  // Keep this effect independent of effectiveAssignmentId, which is declared later in render.
  }, [classId, assignmentId]);

  useEffect(() => {
    const statusApiUrl = resolveDisplayStatusApiUrl();
    if (!statusApiUrl || !classId || !String(sessionId || "").trim()) {
      const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
      return () => window.clearInterval(timer);
    }

    let cancelled = false;

    const syncAuthoritativeClock = async () => {
      try {
        const u = new URL(statusApiUrl);
        u.searchParams.set("classId", classId);
        u.searchParams.set("sessionId", String(sessionId || "").trim());
        const response = await fetch(u.toString(), { cache: "no-store" });
        const data = await response.json().catch(() => ({}));
        const authoritativeMs = Number(data?.serverTime || 0);
        if (cancelled || !response.ok || !Number.isFinite(authoritativeMs) || authoritativeMs <= 0) return;
        serverClockAnchorRef.current = {
          serverTimeMs: authoritativeMs,
          performanceMs: performance.now(),
        };
        setNowMs(authoritativeMs);
        if (["completed", "complete", "done"].includes(String(data.sessionStatus || "").toLowerCase())) {
          setServerCompletion({ classId, sessionId, endedAt: Number(data.completedAt) || authoritativeMs });
        }
      } catch (error) {
        console.warn("Could not synchronize authoritative attendance clock", error);
      }
    };

    void syncAuthoritativeClock();
    const syncTimer = window.setInterval(syncAuthoritativeClock, 30 * 1000);
    const tickTimer = window.setInterval(() => {
      setNowMs(() => {
        const anchor = serverClockAnchorRef.current;
        if (!anchor) return Date.now();
        return anchor.serverTimeMs + (performance.now() - anchor.performanceMs);
      });
    }, 1000);

    return () => {
      cancelled = true;
      window.clearInterval(syncTimer);
      window.clearInterval(tickTimer);
    };
  }, [classId, sessionId]);

  useEffect(() => {
    if (!classId || !String(sessionId || "").trim()) {
      setCheckins([]);
      setAttendanceLive(false);
      setAttendanceError("");
      return undefined;
    }

    setCheckins([]);
    setAttendanceLive(false);
    setAttendanceError("");

    return subscribeSessionCheckins({
      classId,
      sessionId,
      onChange: (rows) => {
        setCheckins(rows);
        setAttendanceLive(true);
        setAttendanceError("");
      },
      onError: (cause) => {
        setAttendanceLive(false);
        setAttendanceError(
          cause?.code === "permission-denied"
            ? "Live names are available when this display is opened from a signed-in admin session."
            : (cause?.message || "Live attendance could not be loaded."),
        );
      },
    });
  }, [classId, sessionId]);

  const waitingWarmupTeaser = useMemo(() => {
    const level = String(waitingClassLevel || inferClassLevel({}, assignmentId, classId)).toUpperCase();
    const dayFromLabel = Number(String(sessionDisplayLabel || sessionLabel || "").match(/\bDay\s*(\d+)\b/i)?.[1] || 0);
    const attendanceDayNumber = Number(scheduleInfo?.dayNumber || dayFromLabel || 0);
    const directAssignmentId = effectiveAssignmentId;

    // Attendance owns the A1 class day. A day can contain multiple lesson blocks
    // (for example Day 2: Alphabet + Pronouns/Conjugation), so launch the first
    // block for that attendance day and keep the remaining blocks inside Presenter.
    let slide = level === "A1" && attendanceDayNumber > 0
      ? getSlidesByCourse("A1").find((item) => Number(item.dayNumber || 0) === attendanceDayNumber) || null
      : directAssignmentId
        ? getTeachingSlideByAssignmentId(directAssignmentId)
        : null;

    if (!slide && level && attendanceDayNumber > 0) {
      slide = getSlidesByCourse(level).find((item) => Number(item.dayNumber || 0) === attendanceDayNumber) || null;
    }

    if (!slide && directAssignmentId) {
      slide = getTeachingSlideByAssignmentId(directAssignmentId);
    }

    if (!slide) return null;
    const presenterStages = buildTeachingPresenterStages(slide, slide.topic);
    const warmupStage = presenterStages.find((stage) => stage.id === "warmup");
    const summaryStage = presenterStages.find((stage) => stage.id === "lesson-summary");
    const question = String(warmupStage?.items?.[0] || "").trim();
    const support = warmupStage?.questionSupport?.[0] || {};
    const topic = String(slide.topic || slide.title || "")
      .replace(/^\s*\d+(?:\.\d+)*\s*/, "")
      .replace(/^[A-C]\d\s+Day\s+\d+\s*·\s*/i, "")
      .trim();
    const outcomes = (Array.isArray(summaryStage?.items) ? summaryStage.items : [])
      .filter((item) => String(item?.label || "") !== "Self-check")
      .map((item) => ({
        label: String(item?.label || "").trim(),
        detail: String(item?.detail || "").trim(),
      }))
      .filter((item) => item.detail)
      .slice(0, 3);
    const dayNumber = Number(slide.dayNumber || String(slide.day || "").match(/\d+/)?.[0] || 0);
    const course = String(slide.course || waitingClassLevel || "").trim().toUpperCase();
    const nextLesson = course && dayNumber > 0
      ? getSlidesByCourse(course).find((item) => Number(item.dayNumber || 0) === dayNumber + 1)
      : null;

    return {
      assignmentId: String(slide.assignmentId || "").trim(),
      course,
      slideId: String(slide.id || "").trim(),
      dayNumber,
      nextLesson: nextLesson ? {
        assignmentId: String(nextLesson.assignmentId || "").trim(),
        title: String(nextLesson.topic || nextLesson.title || "").replace(/^\s*\d+(?:\.\d+)*\s*/, "").trim(),
      } : null,
      question,
      keywords: Array.isArray(support.keywords) ? support.keywords : [],
      topic,
      objective: String(slide.objective || "").trim(),
      outcomes,
    };
  }, [
    classId,
    effectiveAssignmentId,
    scheduleInfo?.assignmentId,
    scheduleInfo?.dayNumber,
    sessionDisplayLabel,
    sessionLabel,
    waitingClassLevel,
  ]);

  const startDecisionStorageKey = useMemo(
    () => classStartDecisionStorageKey(classId, sessionId, dateLabel),
    [classId, sessionId, dateLabel],
  );

  useEffect(() => {
    autoPresenterRecoveryRef.current = "";
    const saved = readClassStartDecision(startDecisionStorageKey);
    classStartedRef.current = Boolean(saved.actualStartedAt);
    setActualStartedAt(saved.actualStartedAt);
    setActualEndedAt(saved.actualEndedAt);
    setDelayUntil(saved.delayUntil);
    setSlideSyncStatus(
      saved.actualEndedAt
        ? { state: "ended-restored", message: "Completed class restored locally. Use Sync end now if the earlier shared end save failed." }
        : saved.actualStartedAt
          ? { state: "restored", message: "Class start restored. Reconnecting the shared slide timer automatically…" }
          : { state: "idle", message: "" },
    );
  }, [startDecisionStorageKey]);

  const serverCompleted = serverCompletion?.classId === classId && serverCompletion?.sessionId === sessionId;
  useEffect(() => {
    if (!serverCompleted) return;
    setActualEndedAt(serverCompletion.endedAt);
    setSlideSyncStatus(current => current.state === "ended-acknowledged" ? current : {
      state: "ended-synced", message: "Class completed in Attendance · check-in closed.",
    });
  }, [serverCompleted, serverCompletion?.endedAt]);

  const checkinUrl = useMemo(() => {
    const base = window.location.origin;
    const qs = new URLSearchParams({
      classId,
      sessionId: String(sessionId || ""),
      date: dateLabel,
      sessionLabel: sessionDisplayLabel,
      assignmentId: effectiveAssignmentId,
      startTime: String(startTime || ""),
      endTime: String(endTime || ""),
      expectedCount: String(expectedCount || ""),
    }).toString();
    return `${base}/checkin?${qs}`;
  }, [classId, sessionId, dateLabel, sessionDisplayLabel, effectiveAssignmentId, startTime, endTime, expectedCount]);

  const expectedTotal = useMemo(() => {
    const parsed = Number.parseInt(String(expectedCount || ""), 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [expectedCount]);

  const checkedInCount = checkins.length;
  const attendancePercent = expectedTotal
    ? Math.min(100, Math.round((checkedInCount / expectedTotal) * 100))
    : 0;
  const attendanceConnectionState = attendanceError ? "error" : attendanceLive ? "live" : "connecting";
  const attendanceCountLabel = attendanceLive
    ? (expectedTotal ? checkedInCount + " / " + expectedTotal : String(checkedInCount))
    : checkedInCount > 0
      ? (expectedTotal ? checkedInCount + " / " + expectedTotal + " last known" : checkedInCount + " last known")
      : (expectedTotal ? "— / " + expectedTotal : "—");
  const attendanceConnectionLabel = attendanceError
    ? "Live attendance disconnected"
    : attendanceLive
      ? "Live attendance connected"
      : "Connecting live attendance…";
  const checkedInNames = useMemo(
    () => checkins.map((row, index) => checkinDisplayName(row, index)).filter(Boolean),
    [checkins],
  );

  const smartLobbySlides = useMemo(() => {
    const available = {
      checkin: { id: "checkin", label: "Check in" },
      lesson: waitingWarmupTeaser?.topic || waitingWarmupTeaser?.objective
        ? { id: "lesson", label: "Today’s lesson" }
        : null,
      outcomes: Array.isArray(waitingWarmupTeaser?.outcomes) && waitingWarmupTeaser.outcomes.length
        ? { id: "outcomes", label: "What you’ll learn" }
        : null,
      warmup: waitingWarmupTeaser?.question
        ? { id: "warmup", label: "Get ready" }
        : null,
      starting: { id: "starting", label: "Starting soon" },
    };

    const scheduledStartAt = parseDateTime(dateLabel, startTime);
    const nearStart = Boolean(scheduledStartAt && (scheduledStartAt - nowMs) <= 2 * 60 * 1000);
    const attendanceRatio = expectedTotal > 0 ? checkedInCount / expectedTotal : null;
    const lowAttendance = attendanceRatio !== null && attendanceRatio < 0.6;
    const highAttendance = attendanceRatio !== null && attendanceRatio >= 0.75;

    // QR remains on-screen, so repeated QR-only slides are no longer needed.
    const sequence = nearStart
      ? ["starting", "warmup", "lesson", "outcomes"]
      : lowAttendance
        ? ["checkin", "lesson", "outcomes", "warmup", "starting"]
        : highAttendance
          ? ["lesson", "outcomes", "warmup", "starting", "checkin"]
          : ["checkin", "lesson", "outcomes", "warmup", "starting"];

    if(lobbyTransportAvailable)sequence.push("animation");
    available.animation={id:"animation",label:"Transport animation"};
    if(lobbyLyricsAvailable)sequence.push("lyrics");
    available.lyrics={id:"lyrics",label:"Song lyrics"};
    return sequence
      .map((id, index) => {
        const slide = available[id];
        return slide ? { ...slide, sequenceKey: `${id}-${index}` } : null;
      })
      .filter(Boolean);
  }, [
    checkedInCount,
    dateLabel,
    expectedTotal,
    nowMs,
    startTime,
    waitingWarmupTeaser,
    lobbyLyricsAvailable,
    lobbyTransportAvailable,
  ]);

  const {index:smartLobbyIndex,active:activeSmartLobbySlide,setIndex:setSmartLobbyIndex,lyricsHeld:lobbyLyricsHeld,animationHeld:lobbyAnimationHeld}=useLobbySlideshow(
    smartLobbySlides,{paused:smartLobbyPaused,started:Boolean(actualStartedAt),intervalMs:SMART_LOBBY_ROTATION_MS,sessionKey:`${classId}:${sessionId}:${effectiveAssignmentId}`});

  useEffect(() => {
    setShowMiniAnswer(false);
    if (!miniPractice || activeSmartLobbySlide?.id !== "warmup") return undefined;
    const reveal = window.setTimeout(() => setShowMiniAnswer(true), 7500);
    return () => window.clearTimeout(reveal);
  }, [activeSmartLobbySlide?.sequenceKey, effectiveAssignmentId]);

  const showPreviousLobbySlide = useCallback(() => {
    setSmartLobbyIndex((current) => {
      const total = Math.max(1, smartLobbySlides.length);
      return (current - 1 + total) % total;
    });
  }, [smartLobbySlides.length,setSmartLobbyIndex]);

  const showNextLobbySlide = useCallback(() => {
    setSmartLobbyIndex((current) => {
      const total = Math.max(1, smartLobbySlides.length);
      return (current + 1) % total;
    });
  }, [smartLobbySlides.length,setSmartLobbyIndex]);

  useEffect(() => {
    setSmartLobbyPaused(false);
  }, [classId, sessionId, effectiveAssignmentId]);

  const linkSessionDate = useMemo(() => {
    const raw = String(dateLabel || "").trim();
    if (!raw) return presenterLocalDateKey();
    return checkinSessionDateKey(raw);
  }, [dateLabel]);

  const scheduledStartAtMs = useMemo(
    () => parseDateTime(dateLabel, startTime),
    [dateLabel, startTime],
  );

  const linkPresenterSessionKey = useMemo(
    () => presenterSessionKey({
      sessionDate: linkSessionDate || "",
      sessionId,
      assignmentId: effectiveAssignmentId,
    }),
    [effectiveAssignmentId, linkSessionDate, sessionId],
  );

  const presenterCurriculumDay = useMemo(() => {
    const fromSlide = Number(waitingWarmupTeaser?.dayNumber || 0);
    if (fromSlide > 0) return fromSlide;
    const fromSchedule = Number(scheduleInfo?.dayNumber || 0);
    if (fromSchedule > 0) return fromSchedule;
    return Number(String(sessionDisplayLabel || sessionLabel || "").match(/\bDay\s*(\d+)\b/i)?.[1] || 0);
  }, [
    scheduleInfo?.dayNumber,
    sessionDisplayLabel,
    sessionLabel,
    waitingWarmupTeaser?.dayNumber,
  ]);

  // Read one small public JSON catalog when the teacher changes the class/day.
  // No background polling, Firebase reads, or automatic music generation.
  const orientationTrack = orientationWelcomeTrack(effectiveAssignmentId);
  const lessonSong = orientationTrack ? null : getLessonSong({ level: waitingClassLevel, day: presenterCurriculumDay });
  // The explicit Day 11 assignment in a check-in link takes precedence over an inferred schedule day.
  const curatedDayMusic = orientationTrack ? null : waitingRoomApprovedAssignmentTrack(effectiveAssignmentId) || getCuratedMusicByAssignment(effectiveAssignmentId) || getCuratedMusicForSession({
    level: waitingClassLevel, day: presenterCurriculumDay, assignmentKey: effectiveAssignmentId,
  });
  const [publishedDayMusic, setPublishedDayMusic] = useState(null);
  const musicSessionKey = `${String(waitingClassLevel || "").toUpperCase()}:${presenterCurriculumDay}:${effectiveAssignmentId}`;
  useEffect(() => {
    const controller = new AbortController();
    setPublishedDayMusic(null);
    if (orientationTrack || lessonSong || curatedDayMusic || !waitingClassLevel || !presenterCurriculumDay) return () => controller.abort();
    fetch(WAITING_ROOM_MUSIC_CATALOG_URL, { signal: controller.signal, cache: "no-cache" })
      .then(response => {
        if (!response.ok) throw new Error("Music catalog unavailable");
        return response.json();
      })
      .then(catalog => {
        if (controller.signal.aborted) return;
        const track = waitingRoomPublishedCatalogTrack(catalog, {
          level: waitingClassLevel, day: presenterCurriculumDay,
        });
        setPublishedDayMusic(track ? { key: musicSessionKey, track } : null);
      })
      .catch(() => {}); // Missing catalog must never stop the existing waiting-room playlist.
    return () => controller.abort();
  }, [waitingClassLevel, presenterCurriculumDay, musicSessionKey, lessonSong, curatedDayMusic, orientationTrack]);

  const waitingSessionPlaylist = useMemo(() => {
    // Current approved songs are always picked first and loop alone. They
    // redirect to signed R2 GET URLs and never silently play the old GitHub
    // playlist if a lesson song is unavailable.
    // A1 Day 13 is approved but its uploaded filename is discovered, not hardcoded.
    // Only a validated public Music track may enter the waiting-room player.
    if (orientationTrack) return [orientationTrack];
    if (curatedDayMusic?.discover && publishedDayMusic?.key === musicSessionKey)
      return [{ ...publishedDayMusic.track, nativePlayback:true }];
    if (curatedDayMusic?.discover) return [];
    if (curatedDayMusic) return [{
      id: curatedDayMusic.trackId, title: curatedDayMusic.title,
      src: curatedDayMusic.audioUrl, objectKey: curatedDayMusic.objectKey,
      repeat: true, nativePlayback: true,
    }];
    if (lessonSong) return [{ id: lessonSong.id, title: lessonSong.title,
      src: lessonSong.objectKey, objectKey: lessonSong.objectKey, repeat: true, nativePlayback: true }];
    if (publishedDayMusic?.key === musicSessionKey) {
      return [{...publishedDayMusic.track, nativePlayback: true}];
    }
    return waitingRoomMusicPlaylistForSession({
      level: waitingClassLevel,
      day: presenterCurriculumDay,
      publicBaseUrl: WAITING_ROOM_R2_PUBLIC_BASE_URL,
      fallbackPlaylist: pianoPlaylist,
    });
  }, [waitingClassLevel, presenterCurriculumDay, musicSessionKey, publishedDayMusic, lessonSong, curatedDayMusic, orientationTrack]);
  const dayMusicConfigured = Boolean(waitingSessionPlaylist[0]?.repeat);

  const presenterLessonUrl = useMemo(() => {
    const course = String(waitingWarmupTeaser?.course || waitingClassLevel || "").trim().toUpperCase();
    const slideId = String(waitingWarmupTeaser?.slideId || "").trim();
    if (!course || !slideId) return "";

    const query = new URLSearchParams({
      present: "1",
      classId: String(classId || "").trim(),
      classRecordId: String(presenterTarget.classRecordId || "").trim(),
      sessionId: String(sessionId || "").trim(),
      assignmentId: String(effectiveAssignmentId || "").trim(),
      curriculumDay: String(presenterCurriculumDay || "").trim(),
      sessionDate: String(linkSessionDate || "").trim(),
      sessionKey: String(linkPresenterSessionKey || "").trim(),
    });
    return `/teaching-slides/course/${encodeURIComponent(course)}/${encodeURIComponent(slideId)}?${query.toString()}`;
  }, [
    classId,
    effectiveAssignmentId,
    linkPresenterSessionKey,
    linkSessionDate,
    presenterCurriculumDay,
    presenterTarget.classRecordId,
    sessionId,
    waitingClassLevel,
    waitingWarmupTeaser?.course,
    waitingWarmupTeaser?.slideId,
  ]);

  const falowenLessonUrl = useMemo(() => {
    const slide = getTeachingSlideByAssignmentId(effectiveAssignmentId)
      || getSlidesByCourse(waitingWarmupTeaser?.course || waitingClassLevel)
        .find((candidate) => candidate.id === waitingWarmupTeaser?.slideId);
    const url = learnerLessonUrl(slide);
    return url.startsWith("https://www.falowen.app/campus/course/") ? url : "";
  }, [effectiveAssignmentId, waitingClassLevel, waitingWarmupTeaser?.course, waitingWarmupTeaser?.slideId]);

  const resolvePresenterClass = useCallback(async () => {
    const classes = await listClasses();
    const targetKey = normalizeClassLookup(classId);
    const klass = classes.find((entry) => [
      entry?.classId,
      entry?.name,
      entry?.id,
      entry?.classRecordId,
    ].some((value) => normalizeClassLookup(value) === targetKey));
    const classRecordId = String(klass?.classRecordId || klass?.id || "").trim();
    if (!classRecordId) throw new Error(`Could not find the Firestore class record for ${classId}.`);
    return {
      klass,
      classRecordId,
      level: inferClassLevel(klass, effectiveAssignmentId, classId),
    };
  }, [assignmentId, classId]);

  useEffect(() => {
    setPresenterTarget((current) => (
      String(current.sessionKey || "") === String(linkPresenterSessionKey || "")
        ? current
        : { classRecordId: "", sessionKey: "" }
    ));
    setPresenterLiveState((current) => (
      String(current.sessionKey || "") === String(linkPresenterSessionKey || "")
        ? current
        : {}
    ));

    const today = presenterLocalDateKey();
    if (!classId || !String(sessionId || "").trim() || !linkSessionDate || linkSessionDate !== today) {
      setPresenterTarget({ classRecordId: "", sessionKey: "" });
      setPresenterLiveState({});
      return undefined;
    }

    let cancelled = false;
    resolvePresenterClass()
      .then(({ klass, classRecordId }) => {
        if (cancelled) return;
        setPresenterTarget({ classRecordId, sessionKey: linkPresenterSessionKey });
        setPresenterClassContext({
          classId: String(klass?.classId || classId).trim(),
          classRecordId,
          sessionKey: linkPresenterSessionKey,
        });
      })
      .catch(() => {
        if (!cancelled) setPresenterTarget({ classRecordId: "", sessionKey: "" });
      });

    return () => {
      cancelled = true;
    };
  }, [classId, sessionId, linkSessionDate, linkPresenterSessionKey, resolvePresenterClass]);

  useEffect(() => {
    const classRecordId = String(presenterTarget.classRecordId || "").trim();
    const sessionKey = String(presenterTarget.sessionKey || "").trim();
    if (!classRecordId || !sessionKey || sessionKey !== String(linkPresenterSessionKey || "")) {
      setPresenterLiveState({});
      setPresenterLiveError("");
      return undefined;
    }

    setPresenterLiveError("");
    return subscribePresenterLiveSession(
      classRecordId,
      (next) => {
        setPresenterLiveState(next || {});
        setPresenterLiveError("");
      },
      (error) => {
        setPresenterLiveError(error?.message || "Presenter state could not be loaded.");
      },
      sessionKey,
    );
  }, [linkPresenterSessionKey, presenterTarget.classRecordId, presenterTarget.sessionKey]);

  useEffect(() => {
    const classRecordId = String(presenterTarget.classRecordId || "").trim();
    const sessionKey = String(presenterTarget.sessionKey || "").trim();
    if (
      actualStartedAt
      || actualEndedAt
      || !classRecordId
      || !sessionKey
      || sessionKey !== String(linkPresenterSessionKey || "")
      || !Number.isFinite(scheduledStartAtMs)
      || nowMs >= scheduledStartAtMs
    ) {
      return;
    }

    const state = presenterLiveState || {};
    if (String(state.sessionKey || "") !== sessionKey || state.attendanceCompletionConfirmed === true) return;

    const staleEnded = Boolean(
      state.classLifecycleStatus === "ended"
      || state.classStatus === "ended"
      || Number(state.classEndedAtMs || 0) > 0
      || String(state.attendanceEndRequestId || "").trim()
      || String(state.presenterEndRequestId || "").trim()
    );
    if (!staleEnded) return;

    const primeKey = `${classRecordId}:${sessionKey}:${scheduledStartAtMs}`;
    if (preclassPresenterPrimeRef.current === primeKey) return;
    preclassPresenterPrimeRef.current = primeKey;

    publishPresenterLiveSession(classRecordId, {
      sessionDate: linkSessionDate,
      classId: String(classId || "").trim(),
      curriculumDay: presenterCurriculumDay,
      assignmentId: effectiveAssignmentId,
      lessonId: effectiveAssignmentId,
      classStatus: "waiting",
      classLifecycleStatus: "waiting",
      attendanceCompletionConfirmed: false,
      sessionTimingAuthority: "attendance",
      classStartSource: "checkin",
      classStartedAtMs: 0,
      classEndedAtMs: 0,
      classDurationSeconds: 0,
      attendanceStartRequestId: "",
      attendanceStartRequestedAtMs: 0,
      attendanceStartAttempt: 0,
      attendanceEndRequestId: "",
      attendanceEndRequestedAtMs: 0,
      attendanceEndAttempt: 0,
      attendanceEndSource: "",
      presenterStartAckRequestId: "",
      presenterStartAckAtMs: 0,
      presenterEndAckRequestId: "",
      presenterEndAckAtMs: 0,
      presenterEndRequestId: "",
      presenterEndRequestedAtMs: 0,
      presenterEndSource: "",
      timerRunning: false,
      timerEndAt: 0,
      timerExpired: false,
      timerUpdatedAtMs: Date.now(),
    }, sessionKey).catch((error) => {
      console.error("pre-class Presenter state reset failed", error);
      preclassPresenterPrimeRef.current = "";
    });
  }, [
    actualEndedAt,
    actualStartedAt,
    classId,
    effectiveAssignmentId,
    linkPresenterSessionKey,
    linkSessionDate,
    nowMs,
    presenterCurriculumDay,
    presenterLiveState,
    presenterTarget.classRecordId,
    presenterTarget.sessionKey,
    scheduledStartAtMs,
  ]);

  useEffect(() => {
    const targetSessionKey = String(presenterTarget.sessionKey || "");
    const currentSessionKey = String(linkPresenterSessionKey || "");
    if (!targetSessionKey || targetSessionKey !== currentSessionKey) return;
    if (String(presenterLiveState.sessionKey || "") !== targetSessionKey) return;
    const remoteLooksEnded = Boolean(
      presenterLiveState.classLifecycleStatus === "ended"
      || presenterLiveState.classStatus === "ended"
      || Number(presenterLiveState.classEndedAtMs || 0) > 0
    );
    const waitingBeforeScheduledStart = !actualStartedAt
      && Number.isFinite(scheduledStartAtMs)
      && nowMs < scheduledStartAtMs;
    if (waitingBeforeScheduledStart && remoteLooksEnded && !presenterLiveState.attendanceCompletionConfirmed) return;

    const sharedStart = Number(presenterLiveState.classStartedAtMs || 0);
    if (!sharedStart) {
      if (presenterLiveState.attendanceCompletionConfirmed && Number(presenterLiveState.classEndedAtMs) > 0) {
        setActualEndedAt(Number(presenterLiveState.classEndedAtMs));
        setSlideSyncStatus({ state: "ended-synced", message: "Class completed in Attendance · check-in closed." });
      }
      return;
    }

    const sharedAttendanceEndRequestId = String(presenterLiveState.attendanceEndRequestId || "").trim();
    const sharedEnd = sharedAttendanceEndRequestId
      ? Number(presenterLiveState.classEndedAtMs || 0)
      : 0;
    const nextStart = sharedStart;
    const nextEnd = sharedEnd || actualEndedAt || null;
    const startChanged = Number(actualStartedAt || 0) !== sharedStart;
    const endChanged = Boolean(sharedEnd && Number(actualEndedAt || 0) !== sharedEnd);

    if (!startChanged && !endChanged) return;

    if (startChanged) setActualStartedAt(sharedStart);
    if (endChanged) setActualEndedAt(sharedEnd);
    classStartedRef.current = true;
    writeClassStartDecision(startDecisionStorageKey, {
      actualStartedAt: nextStart,
      actualEndedAt: nextEnd,
      delayUntil: null,
    });
    const restoredRequestId = attendanceStartRequestId(linkPresenterSessionKey, nextStart);
    const restoredAcknowledged = presenterStartAcknowledged(presenterLiveState, restoredRequestId);
    const restoredEndRequestId = sharedEnd ? attendanceEndRequestId(linkPresenterSessionKey, sharedEnd) : "";
    const restoredEndAcknowledged = sharedEnd
      ? presenterEndAcknowledged(presenterLiveState, restoredEndRequestId)
      : false;
    setSlideSyncStatus(
      sharedEnd
        ? restoredEndAcknowledged
          ? { state: "ended-acknowledged", message: "Presenter acknowledged the class end · final session synchronized." }
          : presenterLiveState.attendanceEndRequestId
            ? { state: "end-awaiting-ack", message: "Class end restored · waiting for Presenter acknowledgement…" }
            : { state: "ended-synced", message: "Class ended from Presenter · shared end state synchronized." }
        : restoredAcknowledged
          ? { state: "acknowledged", message: "Class start restored · Slides acknowledgement confirmed." }
          : { state: "awaiting-ack", message: "Class start restored · waiting for Slides acknowledgement…" },
    );
  }, [
    actualEndedAt,
    actualStartedAt,
    presenterLiveState.classStartedAtMs,
    presenterLiveState.classEndedAtMs,
    presenterLiveState.classLifecycleStatus,
    presenterLiveState.classStatus,
    presenterLiveState.attendanceEndRequestId,
    presenterLiveState.sessionKey,
    presenterTarget.sessionKey,
    linkPresenterSessionKey,
    nowMs,
    scheduledStartAtMs,
    startDecisionStorageKey,
  ]);

  const presenterStatus = useMemo(() => {
    if (!actualStartedAt) return "Presenter session will be created when class starts.";
    if (presenterLiveError) return "Presenter state unavailable · check your admin connection.";

    const state = presenterLiveState || {};
    const sessionMatches = String(state.sessionKey || "") === String(presenterTarget.sessionKey || "");
    if (!sessionMatches) {
      return presenterTarget.classRecordId
        ? "Checking shared Presenter session…"
        : "Resolving Presenter connection…";
    }

    const sharedEnded = Boolean(String(state.attendanceEndRequestId || "").trim())
      && (
        state.classLifecycleStatus === "ended"
        || state.classStatus === "ended"
        || Number(state.classEndedAtMs || 0) > 0
      );
    if (sharedEnded) {
      const seconds = Number(state.classDurationSeconds || 0);
      return `Presenter session ended${seconds > 0 ? ` · ${formatDuration(seconds * 1000)} taught` : ""}.`;
    }

    const requestId = attendanceStartRequestId(linkPresenterSessionKey, actualStartedAt);
    const acknowledged = presenterStartAcknowledged(state, requestId);
    const attempt = Math.max(1, Number(state.attendanceStartAttempt || 1));
    const timerRunning = Boolean(state.timerRunning);
    const timerEndAt = Number(state.timerEndAt || 0);
    const remainingMs = timerRunning && timerEndAt > 0 ? Math.max(0, timerEndAt - nowMs) : 0;

    if (acknowledged) {
      const ackAgeMs = Math.max(0, nowMs - Number(state.presenterStartAckAtMs || nowMs));
      if (timerRunning && timerEndAt > 0) {
        return `Slides connected · timer synced · ${formatDuration(remainingMs)} left · acknowledged ${Math.max(0, Math.floor(ackAgeMs / 1000))}s ago.`;
      }
      return "Slides connected · class start acknowledged.";
    }

    if (attempt >= START_HANDSHAKE_MAX_ATTEMPTS) {
      return `Slides not responding · start sent ${attempt} times · Attendance start remains recorded.`;
    }

    return `Start sent to Slides · awaiting acknowledgement · attempt ${attempt}/${START_HANDSHAKE_MAX_ATTEMPTS}.`;
  }, [
    actualStartedAt,
    linkPresenterSessionKey,
    nowMs,
    presenterLiveError,
    presenterLiveState,
    presenterTarget.classRecordId,
    presenterTarget.sessionKey,
  ]);

  const classTiming = useMemo(() => {
    const scheduledStartAt = parseDateTime(dateLabel, startTime);

    if (actualStartedAt && actualEndedAt) {
      return {
        kind: "ended",
        eyebrow: "Class ended",
        value: formatLiveClockLabel(actualEndedAt),
        note: `Ended at ${ATTENDANCE_TIME_ZONE_LABEL} · Taught ${formatTeachingDuration(actualEndedAt - actualStartedAt)}`,
      };
    }

    if (actualStartedAt) {
      const shared = String(presenterLiveState.sessionKey || "") === String(linkPresenterSessionKey || "") ? presenterLiveState : {};
      const level = inferClassLevel({}, effectiveAssignmentId, classId);
      const scheduledDuration = sessionDurationSeconds(startTime, endTime);
      const presetDuration = presenterSessionDurationSeconds(level);
      const rawDuration = Number(shared.timerDurationSeconds || scheduledDuration || presetDuration);
      const durationSeconds = presetDuration && rawDuration ? Math.min(rawDuration, presetDuration) : rawDuration;
      const clock = sharedClassClock(shared, nowMs, { startedAtMs: actualStartedAt, durationSeconds });
      return {
        kind: "active",
        eyebrow: clock.remainingSeconds > 0 ? "Class time remaining" : "Class time is up",
        value: formatClassCountdown(clock.remainingSeconds),
        note: `Started at ${formatLiveClockLabel(clock.startedAtMs)} ${ATTENDANCE_TIME_ZONE_LABEL} · Taught ${formatTeachingDuration(clock.elapsedSeconds * 1000)}`,
      };
    }

    if (scheduledStartAt && nowMs < scheduledStartAt) {
      return {
        kind: "before",
        eyebrow: "Scheduled start in",
        value: formatDuration(scheduledStartAt - nowMs),
        note: `Scheduled for ${formatDisplayTimeLabel(startTime, scheduledStartAt)} ${ATTENDANCE_TIME_ZONE_LABEL}`,
      };
    }

    if (delayUntil && nowMs < delayUntil) {
      return {
        kind: "waiting",
        eyebrow: "Teacher delayed start",
        value: formatDuration(delayUntil - nowMs),
        note: "Waiting for remaining students. Music continues quietly until the teacher starts.",
      };
    }

    return {
      kind: "waiting",
      eyebrow: scheduledStartAt ? "Scheduled start reached" : "Waiting room",
      value: "Waiting for teacher",
      note: "The class begins only when the teacher presses Start class & slides.",
    };
  }, [actualEndedAt, actualStartedAt, dateLabel, delayUntil, nowMs, startTime, endTime, effectiveAssignmentId, classId, presenterLiveState, linkPresenterSessionKey]);

  const completionConfirmed = serverCompleted || (attendanceCompletion.key === linkPresenterSessionKey && attendanceCompletion.state === "confirmed")
    || (presenterLiveState.sessionKey === linkPresenterSessionKey && presenterLiveState.attendanceCompletionConfirmed === true && Boolean(actualEndedAt));
  const completionPending = attendanceCompletion.key === linkPresenterSessionKey && attendanceCompletion.state === "saving";
  const completionError = attendanceCompletion.key === linkPresenterSessionKey ? attendanceCompletion.message : "";

  const statusInfo = useMemo(() => {
    if (actualEndedAt && !completionConfirmed) return {
      kind: "ended", title: "Class completion pending", detail: completionError || "Saving the lesson and closing check-in.",
    };
    if (actualEndedAt) {
      return {
        kind: "ended",
        title: "Class complete",
        detail: slideSyncStatus.message || "The class has ended.",
      };
    }

    if (actualStartedAt) {
      return {
        kind: "active",
        title: "Class in progress",
        detail: slideSyncStatus.message || presenterStatus || "Attendance and Presenter are active.",
      };
    }

    if (attendanceError) {
      return {
        kind: "before",
        title: "Attendance connection issue",
        detail: attendanceError,
      };
    }

    if (!attendanceLive) {
      return {
        kind: "before",
        title: "Connecting live attendance",
        detail: "Check-in counts will be verified after the live attendance connection is ready.",
      };
    }

    return {
      kind: "before",
      title: "Waiting room ready",
      detail: expectedTotal
        ? `${checkedInCount} / ${expectedTotal} students checked in.`
        : `${checkedInCount} ${checkedInCount === 1 ? "student" : "students"} checked in.`,
    };
  }, [
    actualEndedAt,
    actualStartedAt,
    attendanceError,
    attendanceLive,
    checkedInCount,
    completionConfirmed,
    completionError,
    expectedTotal,
    presenterStatus,
    slideSyncStatus.message,
  ]);

  const stopWaitingMusic = useCallback(() => {
    musicStartGenerationRef.current += 1;
    musicStartInFlightRef.current = false;
    const context = audioContextRef.current;
    audioContextRef.current = null;
    musicGainRef.current = null;
    setCurrentMusicTrack(waitingSessionPlaylist[0]?.title || pianoPlaylist[0]?.title || "Waiting room music");

    if (context) stopWaitingMusicPlaylist(context);
    if (context && context.state !== "closed") {
      context.close().catch(() => {});
    }
    setMusicPlaying(false);
    setCurrentLyricTrack(null);
    setSongPosition(0);
    setMusicStarting(false);
  }, [waitingSessionPlaylist]);

  const skipWaitingMusic = useCallback(async () => {
    const context = audioContextRef.current;
    if (!musicPlaying || musicStarting || waitingSessionPlaylist.length <= 1 || !context || context.state === "closed") return;

    try {
      setMusicError("");
      await skipWaitingMusicPlaylist(context);
    } catch (error) {
      setMusicError(error?.message || "The next waiting room track could not start.");
    }
  }, [musicPlaying, musicStarting, waitingSessionPlaylist.length]);

  const startWaitingMusic = useCallback(async () => {
    if (musicPlaying || musicStartInFlightRef.current) return;

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      musicStartInFlightRef.current = false;
      setMusicStarting(false);
      setMusicError("This browser does not support background audio.");
      return;
    }

    musicStartInFlightRef.current = true;
    setMusicStarting(true);
    const startGeneration = musicStartGenerationRef.current + 1;
    musicStartGenerationRef.current = startGeneration;
    setMusicError("");

    try {
      const context = new AudioContextClass();
      const masterGain = context.createGain();
      const compressor = context.createDynamicsCompressor();

      masterGain.gain.setValueAtTime(musicVolume, context.currentTime);
      compressor.threshold.setValueAtTime(-20, context.currentTime);
      compressor.knee.setValueAtTime(16, context.currentTime);
      compressor.ratio.setValueAtTime(3, context.currentTime);
      compressor.attack.setValueAtTime(0.006, context.currentTime);
      compressor.release.setValueAtTime(0.35, context.currentTime);
      masterGain.connect(compressor);
      compressor.connect(context.destination);

      audioContextRef.current = context;
      musicGainRef.current = masterGain;

      await context.resume();
      if (context.state !== "running") {
        await new Promise((resolve) => window.setTimeout(resolve, 80));
        await context.resume();
      }
      if (context.state !== "running") {
        throw new Error("Audio is blocked by this browser. Raise the device media volume, turn off silent mode, and tap Start again.");
      }

      if (musicStartGenerationRef.current !== startGeneration) {
        if (context.state !== "closed") context.close().catch(() => {});
        musicStartInFlightRef.current = false;
        setMusicStarting(false);
        return;
      }

      // Resolve an uploaded song on Start when no catalog song is ready.
      // A failed catalog choice is cleared so the next Start rediscovers it.
      let playlist = lessonSong && !curatedDayMusic
        ? [{ ...waitingSessionPlaylist[0], src: await prepareLessonSong(lessonSong) }]
        : waitingSessionPlaylist;
      if (!orientationTrack && !lessonSong && (!curatedDayMusic || curatedDayMusic.discover)
          && (curatedDayMusic?.discover || publishedDayMusic?.key !== musicSessionKey)
          && waitingClassLevel && presenterCurriculumDay) {
        const uploadedDay = Boolean(curatedDayMusic?.discover)
          || (waitingClassLevel === "A2" && [19, 20].includes(presenterCurriculumDay));
        try {
          const response = await fetch(WAITING_ROOM_DISCOVERED_MUSIC_URL, {cache: "no-store"});
          if (!response.ok) throw new Error("Falowen Music discovery unavailable");
          const data = await response.json();
          if (!data?.ok || !Array.isArray(data.tracks)) throw new Error("No music listing returned");
          const match = waitingRoomDiscoveredMusicTrack(data, {
            level: waitingClassLevel, day: presenterCurriculumDay,
            assignmentKey: effectiveAssignmentId,
          });
          if (match) {
            playlist = [match];
            setPublishedDayMusic({ key: musicSessionKey, track: match });
          } else if (uploadedDay) {
            throw new Error(`The ${waitingClassLevel} Day ${presenterCurriculumDay} recording could not be identified uniquely. Check the approved MP3 in music/${String(waitingClassLevel).toLowerCase()}/day-${String(presenterCurriculumDay).padStart(2, "0")}/.`);
          }
        } catch (error) {
          if (uploadedDay) {
            throw new Error(error?.message || "Today's uploaded Falowen Music could not be loaded.");
          }
          // Other days may use the configured R2 URL. If none is available,
          // attendance continues without music; no bundled MP3 is required.
        }
      }
      if (musicStartGenerationRef.current !== startGeneration) {
        if (context.state !== "closed") context.close().catch(() => {});
        return;
      }
      if (!playlist.length) throw new Error("No waiting-room song is available for this lesson. You can continue attendance without music.");
      await startWaitingMusicPlaylist(context, masterGain, {
        playlist,
        onTimeUpdate: setSongPosition,
        onTrackChange: (track) => {
          setCurrentMusicTrack(track?.title || "Waiting room music");
          setSongPosition(0);
          setCurrentLyricTrack(track?.nativePlayback && /^music\/(a1|a2|b1|b2|c1|c2)\/day-\d{2}\/[^/]+\.mp3$/i.test(track.objectKey || "")
            ? {id:track.id,objectKey:track.objectKey,title:track.title,lyrics:""} : null);
          setMusicError("");
        },
        onError: (message) => {
          setPublishedDayMusic(null);
          stopWaitingMusic();
          setMusicError(message || "Waiting room music could not continue.");
        },
      });
      if (musicStartGenerationRef.current !== startGeneration) {
        stopWaitingMusicPlaylist(context);
        if (context.state !== "closed") context.close().catch(() => {});
        musicStartInFlightRef.current = false;
        setMusicStarting(false);
        return;
      }
      musicStartInFlightRef.current = false;
      setMusicStarting(false);
      setMusicPlaying(true);
    } catch (error) {
      setPublishedDayMusic(null);
      stopWaitingMusic();
      setMusicError(error?.message || "Waiting room music could not start. Raise the device media volume and try again.");
    }
  }, [musicPlaying, musicVolume, stopWaitingMusic, waitingSessionPlaylist, lessonSong, curatedDayMusic,
    publishedDayMusic, musicSessionKey, waitingClassLevel, presenterCurriculumDay, effectiveAssignmentId, orientationTrack]);

  // Reset audio on a different class/day, not merely when an asynchronously
  // discovered song populates the playlist for the *same* class. Otherwise
  // selecting Day 19's R2 song during Start would immediately stop playback.
  useEffect(() => {
    if (musicSessionRef.current !== musicSessionKey) {
      musicSessionRef.current = musicSessionKey;
      if (audioContextRef.current) stopWaitingMusic();
    }
    if (!audioContextRef.current) {
      setCurrentMusicTrack(waitingSessionPlaylist[0]?.title || pianoPlaylist[0]?.title || "Waiting room music");
    }
  }, [musicSessionKey, waitingSessionPlaylist, stopWaitingMusic]);

  useEffect(() => {
    const context = audioContextRef.current;
    const masterGain = musicGainRef.current;
    if (!context || !masterGain || context.state === "closed") return;
    masterGain.gain.setTargetAtTime(musicVolume, context.currentTime, 0.08);
  }, [musicVolume]);

  useEffect(() => {
    const context = audioContextRef.current;
    const masterGain = musicGainRef.current;
    const scheduledStartAt = parseDateTime(dateLabel, startTime);
    if (!musicPlaying || !context || !masterGain || !scheduledStartAt || context.state === "closed") return;
    if (actualStartedAt) return;

    const remainingMs = scheduledStartAt - nowMs;
    if (remainingMs > 60000) {
      masterGain.gain.setTargetAtTime(musicVolume, context.currentTime, 0.08);
      return;
    }

    if (remainingMs > 0) {
      const fadeFactor = 0.35 + (0.65 * (remainingMs / 60000));
      masterGain.gain.setTargetAtTime(
        Math.max(0.05, musicVolume * fadeFactor),
        context.currentTime,
        0.35,
      );
      return;
    }

    masterGain.gain.setTargetAtTime(
      Math.max(0.05, musicVolume * 0.35),
      context.currentTime,
      0.35,
    );
  }, [actualStartedAt, dateLabel, musicPlaying, musicVolume, nowMs, startTime]);

  const syncPresenterStart = useCallback(async (startedAt, { manual = false, recovery = false, handshakeAttempt = 1 } = {}) => {
    if (!classId || !Number.isFinite(Number(startedAt))) return;
    const startMs = Number(startedAt);
    const rawSessionDate = String(dateLabel || "").trim();
    const parsedSessionDate = rawSessionDate ? checkinSessionDateKey(rawSessionDate) : "";
    const sessionDate = rawSessionDate
      ? parsedSessionDate
      : presenterLocalDateKey(new Date(startMs));
    const currentPresenterDate = presenterLocalDateKey();

    if (rawSessionDate && !sessionDate) {
      setSlideSyncStatus({
        state: "skipped-date",
        message: `Slide timer not started because the attendance date "${rawSessionDate}" could not be parsed safely.`,
      });
      return;
    }

    if (sessionDate !== currentPresenterDate) {
      setSlideSyncStatus({
        state: "skipped-date",
        message: `Slide timer not started because this attendance session is ${sessionDate}; Presenter sync only runs for today (${currentPresenterDate}).`,
      });
      return;
    }

    setSlideSyncStatus({
      state: "syncing",
      message: manual
        ? "Checking shared slide timer before retry…"
        : recovery
          ? "Reconnecting shared slide timer…"
          : "Starting slide timer…",
    });

    try {
      const { klass, classRecordId, level } = await resolvePresenterClass();
      const configuredLevelDurationSeconds = presenterSessionDurationSeconds(level);
      const attendanceDurationSeconds = sessionDurationSeconds(startTime, endTime);
      const durationSeconds = attendanceDurationSeconds > 0 && configuredLevelDurationSeconds > 0
        ? Math.min(attendanceDurationSeconds, configuredLevelDurationSeconds)
        : attendanceDurationSeconds || configuredLevelDurationSeconds;
      const sessionKey = presenterSessionKey({
        sessionDate,
        sessionId,
        assignmentId: effectiveAssignmentId,
      });
      const requestId = attendanceStartRequestId(sessionKey, startMs);
      const requestAttempt = Math.max(1, Number(handshakeAttempt || 1));
      const requestSentAtMs = Date.now();

      setPresenterTarget({ classRecordId, sessionKey });
      setPresenterClassContext({
        classId: String(klass?.classId || classId).trim(),
        classRecordId,
        sessionKey,
      });

      const livePatch = {
        sessionDate,
        classId: String(klass?.classId || classId).trim(),
        curriculumDay: presenterCurriculumDay,
        level,
        lessonId: String(effectiveAssignmentId || sessionId || "").trim(),
        assignmentId: effectiveAssignmentId,
        classStartedAtMs: startMs,
        classStartSessionId: String(sessionId || "").trim(),
        classStartLabel: String(sessionDisplayLabel || "").trim(),
        classStartSource: "checkin",
        classStartUpdatedAtMs: startMs,
        classLifecycleStatus: "running",
        sessionTimingAuthority: "attendance",
        attendanceCompletionConfirmed: false,
        attendanceStartRequestId: requestId,
        attendanceStartRequestedAtMs: requestSentAtMs,
        attendanceStartAttempt: requestAttempt,
      };

      if (durationSeconds > 0) {
        livePatch.timerLevel = level;
        livePatch.timerDurationSeconds = durationSeconds;
        livePatch.timerRunning = true;
        livePatch.timerEndAt = startMs + (durationSeconds * 1000);
        livePatch.timerRemaining = durationSeconds;
        livePatch.timerWarned = [];
        livePatch.timerExpired = false;
        livePatch.timerUpdatedAtMs = startMs;
      }

      const startResult = await startPresenterLiveSession(classRecordId, sessionKey, livePatch);
      if (!startResult?.ok) {
        if (startResult?.reason === "newer-active-session") {
          setSlideSyncStatus({
            state: "stale-blocked",
            message: "A newer class session is already active. This older attendance tab was not allowed to replace it.",
          });
          return;
        }
        throw new Error(startResult?.reason || "Presenter session could not be started.");
      }

      await publishPresenterLiveSession(classRecordId, {
        attendanceStartRequestId: requestId,
        attendanceStartRequestedAtMs: requestSentAtMs,
        attendanceStartAttempt: requestAttempt,
      }, sessionKey);

      if (!startResult.created) {
        if (startResult.stale) {
          setSlideSyncStatus({
            state: "stale-blocked",
            message: "A newer class session is already active. This older attendance tab was not allowed to replace it.",
          });
          return;
        }
        let shared = startResult.state || {};
        const sharedStart = Number(shared.classStartedAtMs || 0);
        const sharedEnd = Number(shared.classEndedAtMs || 0);
        const timerStamp = Number(shared.timerUpdatedAtMs || 0);
        const wasChangedAfterStart = timerStamp > sharedStart + 1000;
        const sharedTimerDuration = Math.max(0, Number(shared.timerDurationSeconds || 0));
        const sharedTimerEndAt = Math.max(0, Number(shared.timerEndAt || 0));
        const expectedTimerEndAt = sharedStart > 0 && durationSeconds > 0
          ? sharedStart + (durationSeconds * 1000)
          : 0;
        const timerRemainingTooLong = sharedTimerEndAt > 0
          && sharedTimerEndAt - Date.now() > (durationSeconds * 1000) + 1000;
        const timerDurationMismatch = durationSeconds > 0
          && sharedTimerDuration > 0
          && Math.abs(sharedTimerDuration - durationSeconds) > 1;
        const timerNeverInitialized = shared.classStartSource === "checkin"
          && sharedStart > 0
          && durationSeconds > 0
          && !shared.timerExpired
          && !shared.timerRunning
          && sharedTimerEndAt <= 0;
        const canRepairSharedTimer = !sharedEnd
          && shared.classStatus !== "ended"
          && shared.classLifecycleStatus !== "ended"
          && sharedStart > 0
          && durationSeconds > 0
          && (
            timerNeverInitialized
            || (
              shared.classStartSource === "checkin"
              && (timerDurationMismatch || timerRemainingTooLong)
            )
            || (Boolean(shared.timerRunning) && timerRemainingTooLong)
          );

        if (canRepairSharedTimer) {
          const repairedEndAt = timerNeverInitialized
            || (timerDurationMismatch && shared.classStartSource === "checkin")
            ? expectedTimerEndAt
            : Math.min(sharedTimerEndAt || expectedTimerEndAt, Date.now() + (durationSeconds * 1000));
          const repairedRemaining = Math.max(
            0,
            Math.min(durationSeconds, Math.ceil((repairedEndAt - Date.now()) / 1000)),
          );
          const repairedPatch = {
            classLifecycleStatus: "running",
            sessionTimingAuthority: "attendance",
            timerLevel: level,
            timerDurationSeconds: durationSeconds,
            timerRunning: repairedRemaining > 0,
            timerEndAt: repairedRemaining > 0 ? repairedEndAt : 0,
            timerRemaining: repairedRemaining,
            timerWarned: Array.isArray(shared.timerWarned) ? shared.timerWarned : [],
            timerExpired: repairedRemaining <= 0,
            timerUpdatedAtMs: Date.now(),
          };
          await publishPresenterLiveSession(classRecordId, repairedPatch, sessionKey);
          shared = { ...shared, ...repairedPatch };
        }

        setPresenterLiveState(shared);
        if (sharedStart > 0) setActualStartedAt(sharedStart);
        setActualEndedAt(sharedEnd || null);
        classStartedRef.current = Boolean(sharedStart);
        writeClassStartDecision(startDecisionStorageKey, {
          actualStartedAt: sharedStart || startMs,
          actualEndedAt: sharedEnd || null,
          delayUntil: null,
        });
        const startAcknowledged = presenterStartAcknowledged(shared, requestId);
        setSlideSyncStatus({
          state: sharedEnd || shared.classStatus === "ended"
            ? "ended-synced"
            : startAcknowledged ? "acknowledged" : "awaiting-ack",
          message: sharedEnd || shared.classStatus === "ended"
            ? "This class session is already ended. Shared state was preserved."
            : startAcknowledged
              ? "Slides acknowledged the class start · timer synchronized."
              : timerNeverInitialized
                ? "Timer state repaired · waiting for Slides acknowledgement…"
                : canRepairSharedTimer
                  ? `Timer corrected to the ${durationSeconds / 60}-minute ${level} class duration · waiting for Slides acknowledgement…`
                  : startResult.reactivated
                    ? "Start resent to the active slides · waiting for acknowledgement…"
                    : wasChangedAfterStart || manual || recovery
                      ? "Start resent to Slides · waiting for acknowledgement…"
                      : "Class start sent to Slides · waiting for acknowledgement…",
        });
        return;
      }

      setSlideSyncStatus(
        durationSeconds > 0
          ? { state: "awaiting-ack", message: `Class start sent to Slides · waiting for acknowledgement (attempt ${requestAttempt}/${START_HANDSHAKE_MAX_ATTEMPTS})…` }
          : { state: "started-only", message: level ? `Slides notified; no automatic timer preset is configured for ${level}.` : "Slides notified; class level could not be identified for an automatic timer." },
      );
    } catch (error) {
      console.error("check-in presenter start sync failed", error);
      setSlideSyncStatus({
        state: "error",
        message: "Class started, but slide timer sync failed. You can retry here or use Start class on the slide.",
      });
    }
  }, [classId, dateLabel, effectiveAssignmentId, endTime, resolvePresenterClass, sessionDisplayLabel, sessionId, startDecisionStorageKey, startTime]);

  useEffect(() => {
    if (!actualStartedAt || actualEndedAt) return;
    const requestId = attendanceStartRequestId(linkPresenterSessionKey, actualStartedAt);
    if (!requestId || String(presenterLiveState.sessionKey || "") !== String(linkPresenterSessionKey || "")) return;
    if (!presenterStartAcknowledged(presenterLiveState, requestId)) return;

    const timerRunning = Boolean(presenterLiveState.timerRunning) && Number(presenterLiveState.timerEndAt || 0) > nowMs;
    setSlideSyncStatus({
      state: "acknowledged",
      message: timerRunning
        ? "Slides acknowledged the class start · timer synchronized."
        : "Slides acknowledged the class start.",
    });
  }, [
    actualEndedAt,
    actualStartedAt,
    linkPresenterSessionKey,
    nowMs,
    presenterLiveState.presenterStartAckAtMs,
    presenterLiveState.presenterStartAckRequestId,
    presenterLiveState.sessionKey,
    presenterLiveState.timerEndAt,
    presenterLiveState.timerRunning,
  ]);

  useEffect(() => {
    if (!actualStartedAt || actualEndedAt) return undefined;
    const requestId = attendanceStartRequestId(linkPresenterSessionKey, actualStartedAt);
    if (!requestId || presenterStartAcknowledged(presenterLiveState, requestId)) return undefined;

    const sharedAttempt = Math.max(1, Number(presenterLiveState.attendanceStartAttempt || 1));
    if (sharedAttempt >= START_HANDSHAKE_MAX_ATTEMPTS) {
      if (slideSyncStatus.state !== "error") {
        setSlideSyncStatus({
          state: "unresponsive",
          message: `Slides have not acknowledged after ${START_HANDSHAKE_MAX_ATTEMPTS} attempts. The Attendance start is safe; open Presenter or resend from here.`,
        });
      }
      return undefined;
    }

    const delayMs = START_HANDSHAKE_RETRY_DELAYS_MS[Math.max(0, sharedAttempt - 1)] || 10000;
    const retryTimer = window.setTimeout(() => {
      if (presenterStartAcknowledged(presenterLiveState, requestId)) return;
      void syncPresenterStart(actualStartedAt, {
        recovery: true,
        handshakeAttempt: sharedAttempt + 1,
      });
    }, delayMs);
    return () => window.clearTimeout(retryTimer);
  }, [
    actualEndedAt,
    actualStartedAt,
    linkPresenterSessionKey,
    presenterLiveState.attendanceStartAttempt,
    presenterLiveState.presenterStartAckAtMs,
    presenterLiveState.presenterStartAckRequestId,
    slideSyncStatus.state,
    syncPresenterStart,
  ]);

  useEffect(() => {
    if (!actualStartedAt || actualEndedAt) return;
    if (!["restored", "error"].includes(slideSyncStatus.state)) return;

    const recoveryKey = `${startDecisionStorageKey}:${actualStartedAt}`;
    const sharedMatches = String(presenterLiveState.sessionKey || "") === String(linkPresenterSessionKey || "")
      && Number(presenterLiveState.classStartedAtMs || 0) > 0;
    const sharedTimerMissing = sharedMatches
      && presenterLiveState.classStartSource === "checkin"
      && Number(presenterLiveState.timerDurationSeconds || 0) <= 0
      && Number(presenterLiveState.timerEndAt || 0) <= 0;

    if (sharedMatches && !sharedTimerMissing) {
      const sharedEnded = presenterLiveState.classLifecycleStatus === "ended"
        || presenterLiveState.classStatus === "ended"
        || Number(presenterLiveState.classEndedAtMs || 0) > 0;
      const sharedIsActive = Boolean(presenterLiveState.isActiveSession)
        || String(presenterLiveState.activeSessionKey || "") === String(linkPresenterSessionKey || "");

      if (sharedEnded) {
        autoPresenterRecoveryRef.current = recoveryKey;
        setSlideSyncStatus({
          state: "ended-synced",
          message: "Completed class synchronized from the shared Presenter session.",
        });
        return;
      }

      if (sharedIsActive && presenterLiveState.classStartSource !== "checkin") {
        autoPresenterRecoveryRef.current = recoveryKey;
        setSlideSyncStatus({
          state: "synced",
          message: "Slides are synchronized with the active Presenter session.",
        });
        return;
      }

      // Attendance-owned sessions are revalidated against the level duration on
      // restore/reconnect so an older 120-minute timer cannot survive in an A2/B1
      // class that is configured for 90 minutes.

      // A matching non-ended session may only be inactive because the active pointer
      // is empty or still points at an older/ended session. Let the transaction decide
      // whether this session can be safely reactivated or is genuinely stale.
    }
    if (autoPresenterRecoveryRef.current === recoveryKey) return;

    autoPresenterRecoveryRef.current = recoveryKey;
    void syncPresenterStart(actualStartedAt, { recovery: true });
  }, [
    actualEndedAt,
    actualStartedAt,
    linkPresenterSessionKey,
    presenterLiveState.activeSessionKey,
    presenterLiveState.classEndedAtMs,
    presenterLiveState.classLifecycleStatus,
    presenterLiveState.classStartSource,
    presenterLiveState.classStartedAtMs,
    presenterLiveState.classStatus,
    presenterLiveState.isActiveSession,
    presenterLiveState.sessionKey,
    presenterLiveState.timerDurationSeconds,
    presenterLiveState.timerEndAt,
    slideSyncStatus.state,
    startDecisionStorageKey,
    syncPresenterStart,
  ]);

  useEffect(() => {
    if (!actualStartedAt || actualEndedAt) return undefined;

    const recoverAfterWake = () => {
      if (document.visibilityState && document.visibilityState !== "visible") return;
      autoPresenterRecoveryRef.current = "";
      void syncPresenterStart(actualStartedAt, { recovery: true });
    };
    const recoverOnline = () => {
      autoPresenterRecoveryRef.current = "";
      void syncPresenterStart(actualStartedAt, { recovery: true });
    };

    document.addEventListener("visibilitychange", recoverAfterWake);
    window.addEventListener("online", recoverOnline);
    return () => {
      document.removeEventListener("visibilitychange", recoverAfterWake);
      window.removeEventListener("online", recoverOnline);
    };
  }, [actualEndedAt, actualStartedAt, syncPresenterStart]);

  const openPresenterWindow = useCallback((focus = false) => {
    if (!presenterLessonUrl) return null;
    try {
      const popup = window.open(presenterLessonUrl, "falowen-presenter");
      if (popup) {
        presenterWindowRef.current = popup;
        if (focus) popup.focus?.();
        else window.setTimeout(() => window.focus?.(), 60);
      }
      return popup;
    } catch {
      return null;
    }
  }, [presenterLessonUrl]);

  const retrySmartHandoff = useCallback(() => {
    if (!actualStartedAt) return;
    setClassStartHandoff({
      phase: "connecting",
      message: "Retrying Presenter connection…",
    });
    openPresenterWindow(false);
    void syncPresenterStart(actualStartedAt, {
      manual: true,
      handshakeAttempt: Math.max(1, Number(presenterLiveState.attendanceStartAttempt || 0) + 1),
    });
  }, [
    actualStartedAt,
    openPresenterWindow,
    presenterLiveState.attendanceStartAttempt,
    syncPresenterStart,
  ]);

  const openSlidesManually = useCallback(() => {
    const popup = openPresenterWindow(true);
    if (!popup && presenterLessonUrl) {
      window.location.assign(presenterLessonUrl);
    }
  }, [openPresenterWindow, presenterLessonUrl]);

  const delayClassStart = useCallback((minutes) => {
    if (actualStartedAt || actualEndedAt || serverCompleted) return;
    const scheduledStartAt = parseDateTime(dateLabel, startTime) || nowMs;
    const base = Math.max(nowMs, scheduledStartAt, Number(delayUntil || 0));
    const nextDelayUntil = base + (Number(minutes) * 60 * 1000);
    setDelayUntil(nextDelayUntil);
    writeClassStartDecision(startDecisionStorageKey, {
      actualStartedAt: null,
      actualEndedAt: null,
      delayUntil: nextDelayUntil,
    });
  }, [actualStartedAt, actualEndedAt, serverCompleted, dateLabel, delayUntil, nowMs, startDecisionStorageKey, startTime]);

  const handleStartClassNow = useCallback(() => {
    if (actualStartedAt || actualEndedAt || serverCompleted) return;
    const startedAt = Date.now();
    handoffStartedAtRef.current = Date.now();
    if (handoffPhaseTimerRef.current) window.clearTimeout(handoffPhaseTimerRef.current);
    if (handoffFocusTimerRef.current) window.clearTimeout(handoffFocusTimerRef.current);

    setClassStartHandoff({
      phase: "starting",
      message: "Class starting…",
    });

    // Open Presenter inside the click gesture so popup blockers do not break the handoff.
    openPresenterWindow(false);

    handoffPhaseTimerRef.current = window.setTimeout(() => {
      setClassStartHandoff((current) => (
        current.phase === "starting"
          ? { phase: "connecting", message: "Connecting slides…" }
          : current
      ));
      handoffPhaseTimerRef.current = null;
    }, SMART_HANDOFF_MIN_VISIBLE_MS);

    classStartedRef.current = true;
    musicStartGenerationRef.current += 1;
    setActualStartedAt(startedAt);
    setActualEndedAt(null);
    setDelayUntil(null);
    writeClassStartDecision(startDecisionStorageKey, {
      actualStartedAt: startedAt,
      actualEndedAt: null,
      delayUntil: null,
    });
    void syncPresenterStart(startedAt);

    const context = audioContextRef.current;
    const masterGain = musicGainRef.current;
    if (!context || !masterGain || context.state === "closed" || !musicPlaying) {
      stopWaitingMusic();
      return;
    }

    scheduleStartChime(context, masterGain);
    const fadeStartsAt = context.currentTime + 0.55;
    masterGain.gain.setTargetAtTime(
      Math.max(0.04, musicVolume * 0.28),
      fadeStartsAt,
      0.35,
    );
    masterGain.gain.setTargetAtTime(
      0.0001,
      fadeStartsAt + 0.45,
      0.55,
    );

    if (classStartStopTimerRef.current) window.clearTimeout(classStartStopTimerRef.current);
    classStartStopTimerRef.current = window.setTimeout(() => {
      stopWaitingMusic();
      classStartStopTimerRef.current = null;
    }, SMART_HANDOFF_MIN_VISIBLE_MS);
  }, [
    actualStartedAt,
    actualEndedAt,
    serverCompleted,
    musicPlaying,
    musicVolume,
    openPresenterWindow,
    startDecisionStorageKey,
    stopWaitingMusic,
    syncPresenterStart,
  ]);

  useEffect(() => {
    if (!actualStartedAt || actualEndedAt) return undefined;
    if (!["starting", "connecting"].includes(classStartHandoff.phase)) return undefined;

    const requestId = attendanceStartRequestId(linkPresenterSessionKey, actualStartedAt);
    const acknowledged = presenterStartAcknowledged(presenterLiveState, requestId);
    const timerRunning = Boolean(presenterLiveState.timerRunning)
      && Number(presenterLiveState.timerEndAt || 0) > nowMs;

    if (acknowledged) {
      const minimumDelay = Math.max(
        0,
        Number(handoffStartedAtRef.current || 0) + SMART_HANDOFF_MIN_VISIBLE_MS - Date.now(),
      );
      const connectedTimer = window.setTimeout(() => {
        setClassStartHandoff({
          phase: "connected",
          message: timerRunning
            ? "Slides connected · Timer started"
            : "Slides connected · Class start confirmed",
        });

        if (handoffFocusTimerRef.current) window.clearTimeout(handoffFocusTimerRef.current);
        handoffFocusTimerRef.current = window.setTimeout(() => {
          try {
            presenterWindowRef.current?.focus?.();
          } catch {
            // The manual open action remains available if the browser blocks focus.
          }
          setClassStartHandoff({ phase: "complete", message: "" });
          handoffFocusTimerRef.current = null;
        }, SMART_HANDOFF_CONNECTED_VISIBLE_MS);
      }, minimumDelay);
      return () => window.clearTimeout(connectedTimer);
    }

    if (["error", "unresponsive", "stale-blocked", "skipped-date"].includes(slideSyncStatus.state)) {
      setClassStartHandoff({
        phase: "failed",
        message: slideSyncStatus.message || "Presenter did not confirm the class start.",
      });
    }

    return undefined;
  }, [
    actualEndedAt,
    actualStartedAt,
    classStartHandoff.phase,
    linkPresenterSessionKey,
    nowMs,
    presenterLiveState.presenterStartAckAtMs,
    presenterLiveState.presenterStartAckRequestId,
    presenterLiveState.timerEndAt,
    presenterLiveState.timerRunning,
    slideSyncStatus.message,
    slideSyncStatus.state,
  ]);

  const syncPresenterEnd = useCallback(async (endedAt, { recovery = false, handshakeAttempt = 1 } = {}) => {
    if (!actualStartedAt || !Number.isFinite(Number(endedAt))) return;

    try {
      const { klass, classRecordId } = await resolvePresenterClass();
      const sessionDate = linkSessionDate || presenterLocalDateKey(new Date(actualStartedAt));
      const sessionKey = presenterSessionKey({ sessionDate, sessionId, assignmentId: effectiveAssignmentId });
      // The presenter timer is not the canonical lesson status. Complete the exact
      // attendance session first; retries reuse the successful transaction.
      const completionKey = `${classRecordId}:${sessionKey}`;
      if (completionRequestRef.current?.key !== completionKey) {
        setAttendanceCompletion({ key: sessionKey, state: "saving", message: "" });
        const request = completeAttendanceSession(auth.currentUser, { classId: classRecordId, sessionId, date: sessionDate });
        completionRequestRef.current = { key: completionKey, request };
      }
      const completionRequest = completionRequestRef.current;
      try {
        await completionRequest.request;
        setAttendanceCompletion({ key: sessionKey, state: "confirmed", message: "" });
      } catch (cause) {
        if (completionRequestRef.current === completionRequest) completionRequestRef.current = null;
        setAttendanceCompletion({ key: sessionKey, state: "error", message: cause?.message || "Class completion failed." });
        throw cause;
      }
      // Presenter connectivity must not prevent the canonical completion above.
      const shared = await readPresenterLiveSession(classRecordId, sessionKey);
      const current = shared?.state || {};
      const currentEndedAt = Math.max(0, Number(current.classEndedAtMs || 0));
      const canonicalEndedAt = currentEndedAt || Number(endedAt);
      const durationSeconds = Math.max(0, Math.round((canonicalEndedAt - Number(actualStartedAt)) / 1000));
      const timerRunning = Boolean(current.timerRunning);
      const timerEndAt = Number(current.timerEndAt || 0);
      const timerRemaining = timerRunning && timerEndAt > 0
        ? Math.max(0, Math.ceil((timerEndAt - canonicalEndedAt) / 1000))
        : Math.max(0, Number(current.timerRemaining || 0));
      const requestId = attendanceEndRequestId(sessionKey, canonicalEndedAt);
      const requestAttempt = Math.max(1, Number(handshakeAttempt || 1));
      const requestSentAtMs = Date.now();

      setPresenterTarget({ classRecordId, sessionKey });
      setPresenterClassContext({
        classId: String(klass?.classId || classId).trim(),
        classRecordId,
        sessionKey,
      });

      const endResult = await endPresenterLiveSession(classRecordId, sessionKey, {
        classEndedAtMs: canonicalEndedAt,
        classDurationSeconds: durationSeconds,
        classLifecycleStatus: "ended",
        sessionTimingAuthority: "attendance",
        attendanceCheckedInCountAtEnd: attendanceLive ? checkedInCount : null,
        attendanceLiveAtEnd: Boolean(attendanceLive),
        attendanceEndRequestId: requestId,
        attendanceEndRequestedAtMs: requestSentAtMs,
        attendanceEndAttempt: requestAttempt,
        attendanceEndSource: recovery ? "attendance-retry" : "attendance",
        attendanceCompletionConfirmed: true,
        timerRunning: false,
        timerEndAt: 0,
        timerRemaining,
        timerUpdatedAtMs: canonicalEndedAt,
      });

      if (!endResult?.ok) throw new Error(endResult?.reason || "Presenter end state could not be saved.");

      setActualEndedAt(canonicalEndedAt);
      setSlideSyncStatus({
        state: presenterEndAcknowledged(current, requestId) ? "ended-acknowledged" : "end-awaiting-ack",
        message: presenterEndAcknowledged(current, requestId)
          ? "Presenter acknowledged the class end · final session synchronized."
          : `Class end saved · waiting for Presenter acknowledgement (attempt ${requestAttempt}/${END_HANDSHAKE_MAX_ATTEMPTS})…`,
      });
    } catch (error) {
      console.error("check-in presenter end sync failed", error);
      setSlideSyncStatus({
        state: "end-error",
        message: error?.message || "Class end could not be fully saved. Retry end sync.",
      });
    }
  }, [
    actualStartedAt,
    attendanceLive,
    checkedInCount,
    classId,
    effectiveAssignmentId,
    linkSessionDate,
    resolvePresenterClass,
    sessionId,
  ]);

  const handleEndClass = useCallback(() => {
    if (!actualStartedAt || actualEndedAt) return;
    const endedAt = Date.now();
    setActualEndedAt(endedAt);
    writeClassStartDecision(startDecisionStorageKey, {
      actualStartedAt,
      actualEndedAt: endedAt,
      delayUntil: null,
    });
    setSlideSyncStatus({
      state: "ending",
      message: "Class complete · saving the shared end state…",
    });
    // Start audio directly inside the End class click gesture so browsers do not
    // treat playback as an async autoplay request after the end-sync handshake.
    if (!musicPlaying) void startWaitingMusic();
    void syncPresenterEnd(endedAt, { handshakeAttempt: 1 });
  }, [
    actualEndedAt,
    actualStartedAt,
    musicPlaying,
    startDecisionStorageKey,
    startWaitingMusic,
    syncPresenterEnd,
  ]);

  useEffect(() => {
    if (!actualStartedAt || !actualEndedAt) return;
    const requestId = attendanceEndRequestId(linkPresenterSessionKey, actualEndedAt);
    if (!requestId || String(presenterLiveState.sessionKey || "") !== String(linkPresenterSessionKey || "")) return;
    if (!presenterEndAcknowledged(presenterLiveState, requestId)) return;

    setSlideSyncStatus({
      state: "ended-acknowledged",
      message: "Presenter acknowledged the class end · final session synchronized.",
    });
  }, [
    actualEndedAt,
    actualStartedAt,
    linkPresenterSessionKey,
    presenterLiveState.presenterEndAckAtMs,
    presenterLiveState.presenterEndAckRequestId,
    presenterLiveState.sessionKey,
  ]);

  useEffect(() => {
    if (!actualStartedAt || !actualEndedAt) return undefined;
    if (!["end-awaiting-ack", "ending"].includes(slideSyncStatus.state)) return undefined;

    const requestId = attendanceEndRequestId(linkPresenterSessionKey, actualEndedAt);
    if (!requestId || presenterEndAcknowledged(presenterLiveState, requestId)) return undefined;

    const sharedAttempt = Math.max(1, Number(presenterLiveState.attendanceEndAttempt || 1));
    if (sharedAttempt >= END_HANDSHAKE_MAX_ATTEMPTS) {
      setSlideSyncStatus({
        state: "end-unresponsive",
        message: `Presenter did not acknowledge the class end after ${END_HANDSHAKE_MAX_ATTEMPTS} attempts. The class end is saved; retry when Presenter is available.`,
      });
      return undefined;
    }

    const delayMs = END_HANDSHAKE_RETRY_DELAYS_MS[Math.max(0, sharedAttempt - 1)] || 10000;
    const retryTimer = window.setTimeout(() => {
      if (presenterEndAcknowledged(presenterLiveState, requestId)) return;
      void syncPresenterEnd(actualEndedAt, {
        recovery: true,
        handshakeAttempt: sharedAttempt + 1,
      });
    }, delayMs);
    return () => window.clearTimeout(retryTimer);
  }, [
    actualEndedAt,
    actualStartedAt,
    linkPresenterSessionKey,
    presenterLiveState.attendanceEndAttempt,
    presenterLiveState.presenterEndAckAtMs,
    presenterLiveState.presenterEndAckRequestId,
    slideSyncStatus.state,
    syncPresenterEnd,
  ]);

  useEffect(() => () => {
    if (classStartStopTimerRef.current) window.clearTimeout(classStartStopTimerRef.current);
  }, []);

  useEffect(() => () => {
    if (handoffPhaseTimerRef.current) window.clearTimeout(handoffPhaseTimerRef.current);
    if (handoffFocusTimerRef.current) window.clearTimeout(handoffFocusTimerRef.current);
  }, []);

  useEffect(() => () => {
    const context = audioContextRef.current;
    if (context) stopWaitingMusicPlaylist(context);
    if (context && context.state !== "closed") context.close().catch(() => {});
  }, []);

  const copyCheckinLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(checkinUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      setCopiedLink(false);
    }
  }, [checkinUrl]);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      // Fullscreen can be blocked by browser or device policy; the display still works normally.
    }
  }, []);

  const hasRequiredParams = Boolean(classId && String(sessionId || "").trim());
  const canSendInvitation = role === "admin" && Boolean(user && hasRequiredParams && linkSessionDate
    && effectiveAssignmentId && !displayFullscreen && !actualEndedAt && !serverCompleted);
  const invitationKey = JSON.stringify([classId, sessionId, linkSessionDate, effectiveAssignmentId]);
  const currentInvitation = invitationStatus?.key === invitationKey ? invitationStatus : null;
  async function sendLobbyInvitation() {
    if (!canSendInvitation || invitationBusy.current) return;
    if (!window.confirm(`Send check-in invitation emails for ${displayClassName} on ${linkSessionDate}?`)) return;
    invitationBusy.current = true;
    setInvitationStatus({ key: invitationKey, sending: true });
    try {
      const result = await requestCheckinInvitations(user, { classId, sessionId, sessionDate: linkSessionDate, assignmentId: effectiveAssignmentId });
      setInvitationStatus({ key: invitationKey, message: `Invitations sent: ${result.sent}. Already sent: ${result.skipped}.` });
    } catch (error) {
      setInvitationStatus({ key: invitationKey, message: error?.message || "Could not deliver check-in invitations." });
    } finally {
      invitationBusy.current = false;
    }
  }
  const waitingSongTitle = orientationTrack?.title || curatedDayMusic?.title || lessonSong?.title || publishedDayMusic?.track?.title;

  return (
    <div className="checkin-display-page">
      <div className="checkin-display-card">
        <div className="checkin-display-toolbar">
          <div className="checkin-display-brand">
            <strong>Learn Language Education Academy</strong>
            <small>Learning powered by Falowen</small>
          </div>
          <div className="checkin-display-toolbar-actions">
            <span className="checkin-display-music-status" aria-live="polite">♫ {musicPlaying ? `Now playing: ${currentMusicTrack}` : waitingSongTitle || "Music ready"}</span>
            {!teacherPanelOpen && !actualEndedAt ? <button type="button" disabled={musicStarting} onClick={musicPlaying ? stopWaitingMusic : startWaitingMusic}>{musicPlaying ? "Stop music" : musicStarting ? "Starting music…" : "Start waiting music"}</button> : null}
            <button type="button" onClick={toggleFullscreen}>Full screen</button>
            <button type="button" className="checkin-display-teacher-toggle" aria-expanded={teacherPanelOpen} aria-controls="checkin-display-teacher-panel" onClick={() => setTeacherPanelOpen((open) => !open)}>
              {teacherPanelOpen ? "Hide teacher controls" : "Teacher controls"}
            </button>
          </div>
        </div>
        {teacherPanelOpen ? (
          <section id="checkin-display-teacher-panel" className="checkin-display-teacher-panel" aria-label="Teacher-only classroom controls">
          <div className="checkin-display-toolbar-actions">
            <button type="button" onClick={openSlidesManually} disabled={!presenterLessonUrl}>Open slides</button>
            {falowenLessonUrl && (
              <a href={falowenLessonUrl} target="_blank" rel="noopener noreferrer">Open lesson</a>
            )}
            <button type="button" onClick={copyCheckinLink}>{copiedLink ? "Link copied" : "Copy check-in link"}</button>
            {canSendInvitation ? <button type="button" disabled={currentInvitation?.sending} onClick={sendLobbyInvitation}>{currentInvitation?.sending ? "Sending invitations…" : "Send check-in invitation emails"}</button> : null}
            {canSendInvitation && currentInvitation?.message ? <small role="status">{currentInvitation.message}</small> : null}
            <button type="button" onClick={() => setShowNames((value) => !value)}>
              {showNames ? "Hide names" : "Show names"}
            </button>
          </div>
        <div className="checkin-display-teacher-controls">
          <div className="checkin-display-teacher-control-copy">
            <strong>Teacher class control</strong>
            <span>
              {actualEndedAt
                ? `Class ended at ${formatLiveClockLabel(actualEndedAt)}. ${actualStartedAt ? formatTeachingDuration(actualEndedAt - actualStartedAt) + " taught. " : ""}${slideSyncStatus.message || ""}`
                : actualStartedAt
                  ? `Class started at ${formatLiveClockLabel(actualStartedAt)}. ${slideSyncStatus.message || "Synchronizing slide timer…"}`
                : delayUntil && nowMs < delayUntil
                  ? `Waiting another ${formatDuration(delayUntil - nowMs)} · ${checkedInCount}${expectedTotal ? ` / ${expectedTotal}` : ""} checked in.`
                  : `${checkedInCount}${expectedTotal ? ` / ${expectedTotal}` : ""} checked in. Start when you are ready.`}
            </span>
            {actualStartedAt ? (
              <div className="checkin-display-presenter-status" role="status" aria-live="polite">
                <span className={presenterStatus.startsWith("Slides connected") ? "is-live" : ""} />
                {presenterStatus}
              </div>
            ) : null}
          </div>
          {!actualStartedAt && !actualEndedAt ? (
            <div className="checkin-display-teacher-control-actions">
              <button type="button" className="checkin-display-start-now" onClick={handleStartClassNow}>
                Start class & slides
              </button>
              <button type="button" onClick={() => delayClassStart(5)}>+5 min</button>
              <button type="button" onClick={() => delayClassStart(10)}>+10 min</button>
            </div>
          ) : actualEndedAt ? (
            <div className="checkin-display-teacher-control-actions">
              <div className="checkin-display-ended-badge">{completionConfirmed ? "Class completed · Check-in closed" : completionPending ? "Saving attendance completion…" : "Class ended · Completion not verified"}</div>
              {completionError ? <small role="alert">{completionError}</small> : null}
              {completionConfirmed && presenterTarget.classRecordId ? <a href={`/attendance/session/${encodeURIComponent(presenterTarget.classRecordId)}?session=${encodeURIComponent(sessionId)}`}>Attendance &amp; weekly email ↗</a> : null}
              {!completionConfirmed && !completionPending && !["end-error", "end-unresponsive", "ended-restored"].includes(slideSyncStatus.state) ? <button type="button" onClick={() => syncPresenterEnd(actualEndedAt, { recovery: true })}>Confirm class completion</button> : null}
              {["end-error", "end-unresponsive"].includes(slideSyncStatus.state) ? (
                <button type="button" onClick={() => syncPresenterEnd(actualEndedAt, { recovery: true, handshakeAttempt: Math.max(1, Number(presenterLiveState.attendanceEndAttempt || 0) + 1) })}>Retry end sync</button>
              ) : slideSyncStatus.state === "ended-restored" ? (
                <button type="button" onClick={() => syncPresenterEnd(actualEndedAt, { recovery: true })}>Sync end now</button>
              ) : null}
            </div>
          ) : (
            <div className="checkin-display-teacher-control-actions">
              <div className="checkin-display-started-badge">
                {slideSyncStatus.state === "syncing" ? "Starting slides…" : slideSyncStatus.state === "acknowledged" ? "Slides connected" : slideSyncStatus.state === "unresponsive" ? "Slides not responding" : "Class started"}
              </div>
              {["error", "unresponsive"].includes(slideSyncStatus.state) && classStartHandoff.phase === "complete" ? (
                <button type="button" onClick={retrySmartHandoff}>Retry slide sync</button>
              ) : null}
              <button type="button" className="checkin-display-end-class" onClick={handleEndClass}>End class</button>
            </div>
          )}
        </div>
        <div className={`checkin-display-music ${musicPlaying ? "checkin-display-music-playing" : ""}`}>
          <div className="checkin-display-music-main">
            <div className="checkin-display-music-copy">
              <div className="checkin-display-music-title">
                <span aria-hidden="true">♫</span> Waiting room music
              </div>
              <div className="checkin-display-music-note">
                {orientationTrack ? "Welcome to Falowen · Day 0 orientation. Repeats while students check in." : curatedDayMusic ? `${curatedDayMusic.title} · ${curatedDayMusic.assignmentKey} · Cloudflare. Repeats for this class. A playback failure is shown rather than playing the old song.` : lessonSong ? `${lessonSong.title} · ${lessonSong.assignmentId} · Cloudflare. Repeats until class starts.` : dayMusicConfigured ? `${waitingClassLevel} Day ${presenterCurriculumDay} music repeats for this class.` : waitingClassLevel === "A2" && [19, 20].includes(presenterCurriculumDay) ? `Press Start to load today's uploaded A2 Day ${presenterCurriculumDay} song from Falowen Music.` : "General Falowen music plays on days without an approved lesson song."} {musicPlaying ? `Now playing: ${currentMusicTrack}.` : ""}
              </div>
            </div>
            <div className="checkin-display-music-visual" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </div>
            {waitingSessionPlaylist.length > 1 ? (
              <button
                type="button"
                className="checkin-display-music-skip-button"
                onClick={skipWaitingMusic}
                disabled={!musicPlaying || musicStarting}
                aria-label={musicPlaying ? "Skip to next waiting room track" : "Start waiting music before skipping tracks"}
                title={musicPlaying ? "Skip to next track" : "Start the music to enable skip"}
              >
                Skip
              </button>
            ) : null}
            <button
              type="button"
              className="checkin-display-music-button"
              onClick={musicPlaying ? stopWaitingMusic : startWaitingMusic}
              disabled={musicStarting}
            >
              {musicPlaying ? "Stop music" : musicStarting ? "Starting music…" : "Start waiting music"}
            </button>
          </div>
          <label className="checkin-display-music-volume">
            <span>Volume</span>
            <input
              type="range"
              min="0.1"
              max="1"
              step="0.01"
              value={musicVolume}
              onChange={(event) => setMusicVolume(Number(event.target.value))}
              aria-label="Waiting room music volume"
            />
            <span>{Math.round(musicVolume * 100)}%</span>
          </label>

          {musicError ? <div className="checkin-display-music-error" role="alert">{musicError}</div> : null}
        </div>
            {showNames ? (
              <div className="checkin-display-teacher-roster">
                <strong>Checked-in students · staff view</strong>
                {checkedInNames.length ? checkedInNames.map((name, index) => <span key={name + index}>{name}</span>) : <span>No verified check-ins yet.</span>}
                <small>Hide teacher controls before sharing this screen. Student names are hidden on the projector by default.</small>
              </div>
            ) : null}
          </section>
        ) : null}

        {!teacherPanelOpen && musicError ? <div className="checkin-display-music-error" role="alert">{musicError}</div> : null}
        <header className="checkin-display-hero">
          <div>
            <div className="checkin-display-class-label">{waitingClassLevel || "Deutsch"} · Classroom lobby</div>
            <h1>Willkommen, {displayClassName}!</h1>
            <p>{sessionDisplayLabel || "Wir lernen heute Deutsch!"}</p>
          </div>
          <div className="checkin-display-clock">
            <span>Current time</span>
            <strong>{formatLiveClockLabel(nowMs)}</strong>
            <small>{ATTENDANCE_TIME_ZONE_LABEL}</small>
          </div>
        </header>

        {classTiming ? (
          <div className={"checkin-display-timing checkin-display-timing-" + classTiming.kind} role="status" aria-live="polite">
            <div className="checkin-display-timing-eyebrow">{classTiming.eyebrow}</div>
            <div className="checkin-display-timing-value">{classTiming.value}</div>
            <div className="checkin-display-timing-note">{classTiming.note}</div>
          </div>
        ) : null}

        {hasRequiredParams ? (
          actualEndedAt ? (
            <section className={"checkin-display-smart-end " + (
              ["end-unresponsive", "end-error"].includes(slideSyncStatus.state)
                ? "is-failed"
                : slideSyncStatus.state === "ended-acknowledged"
                  ? "is-confirmed"
                  : ""
            )} role="status" aria-live="polite">
              <div className="checkin-display-smart-end-heading">
                <span>{completionConfirmed ? "Attendance saved" : "Class ended"}</span>
                <h2>{completionConfirmed ? "Class complete" : completionError ? "Class completion needs attention" : "Saving class completion"}</h2>
                <p>{completionConfirmed ? "Lesson marked complete · QR check-in closed." : completionError || "Attendance completion has not yet been confirmed."}</p>
                <p>{slideSyncStatus.message || "Finalizing the shared Presenter session…"}</p>
              </div>

              <div className="checkin-display-smart-end-stats">
                <article>
                  <span>Teaching time</span>
                  <strong>{actualStartedAt ? formatDuration(actualEndedAt - actualStartedAt) : "—"}</strong>
                </article>
                <article>
                  <span>Checked in</span>
                  <strong>{attendanceCountLabel}</strong>
                  <small>{attendanceLive ? "Verified live" : attendanceError ? "Live attendance unavailable" : "Live attendance reconnecting"}</small>
                </article>
                <article>
                  <span>End sync</span>
                  <strong>{slideSyncStatus.state === "ended-acknowledged" ? "Confirmed" : ["end-unresponsive", "end-error"].includes(slideSyncStatus.state) ? "Needs attention" : "Synchronizing…"}</strong>
                </article>
              </div>

              {waitingWarmupTeaser?.outcomes?.length ? (
                <div className="checkin-display-smart-end-outcomes">
                  <span className="checkin-display-smart-end-label">Students should now be able to…</span>
                  {waitingWarmupTeaser.outcomes.map((item, index) => (
                    <div key={(item.label || "outcome") + index}>
                      <span>{index + 1}</span>
                      <p>{item.detail}</p>
                    </div>
                  ))}
                </div>
              ) : null}

              <div className="checkin-display-smart-end-next">
                <div>
                  <span className="checkin-display-smart-end-label">Next up</span>
                  {waitingWarmupTeaser?.nextLesson ? (
                    <>
                      <strong>{waitingWarmupTeaser.nextLesson.assignmentId || "Next lesson"}</strong>
                      <p>{waitingWarmupTeaser.nextLesson.title}</p>
                    </>
                  ) : (
                    <p>This is the final mapped lesson in the current course sequence.</p>
                  )}
                </div>
                <div className="checkin-display-smart-end-actions">
                  {["end-unresponsive", "end-error"].includes(slideSyncStatus.state) ? (
                    <button type="button" onClick={() => syncPresenterEnd(actualEndedAt, {
                      recovery: true,
                      handshakeAttempt: Math.max(1, Number(presenterLiveState.attendanceEndAttempt || 0) + 1),
                    })}>
                      Retry end sync
                    </button>
                  ) : null}
                  {!musicPlaying ? (
                    <button type="button" onClick={startWaitingMusic} disabled={musicStarting}>{musicStarting ? "Starting lobby music…" : "Start lobby music"}</button>
                  ) : (
                    <span>♫ Lobby music playing</span>
                  )}
                </div>
              </div>
            </section>
          ) : actualStartedAt && ["starting", "connecting", "connected", "failed"].includes(classStartHandoff.phase) ? (
            <section className={"checkin-display-smart-handoff is-" + classStartHandoff.phase} role="status" aria-live="polite">
              <div className="checkin-display-handoff-visual" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <div className="checkin-display-handoff-copy">
                <span className="checkin-display-handoff-eyebrow">
                  {classStartHandoff.phase === "failed" ? "Presenter needs attention" : "Smart Start Handoff"}
                </span>
                <h2>
                  {classStartHandoff.phase === "starting"
                    ? "Class starting…"
                    : classStartHandoff.phase === "connecting"
                      ? "Connecting slides…"
                      : classStartHandoff.phase === "connected"
                        ? "Slides connected · Timer started"
                        : "Slides did not confirm"}
                </h2>
                <p>{classStartHandoff.message || slideSyncStatus.message}</p>
                {classStartHandoff.phase === "connected" ? (
                  <div className="checkin-display-handoff-success">✓ Presenter confirmed this exact Attendance start.</div>
                ) : null}
                {classStartHandoff.phase === "failed" ? (
                  <div className="checkin-display-handoff-actions">
                    <button type="button" onClick={retrySmartHandoff}>Retry connection</button>
                    <button type="button" className="is-primary" onClick={openSlidesManually} disabled={!presenterLessonUrl}>
                      Open slides manually
                    </button>
                  </div>
                ) : null}
              </div>
            </section>
          ) : !actualStartedAt && activeSmartLobbySlide ? (
            <section className="checkin-display-smart-lobby" aria-label="Smart class lobby">
              <div className="checkin-display-lobby-topline">
                <div>
                  <span className="checkin-display-lobby-kicker">Smart Class Lobby</span>
                  <strong>{activeSmartLobbySlide.label}</strong>
                </div>
                <div className={"checkin-display-lobby-live-state is-" + attendanceConnectionState} role="status" aria-live="polite">
                  <span />
                  <div>
                    <strong>{attendanceConnectionLabel}</strong>
                    {attendanceError ? <small>{attendanceError}</small> : null}
                  </div>
                </div>
                <div className="checkin-display-lobby-controls" role="group" aria-label="Lobby slideshow controls">
                  <button type="button" onClick={showPreviousLobbySlide}>Previous</button>
                  {lobbyTransportAvailable && <button type="button" aria-pressed={lobbyAnimationHeld}
                    onClick={()=>setSmartLobbyIndex(smartLobbySlides.findIndex(slide=>slide.id==="animation"))}>Show animation</button>}
                  {lobbyLyricsAvailable && <button type="button" aria-pressed={lobbyLyricsHeld}
                    onClick={()=>setSmartLobbyIndex(smartLobbySlides.findIndex(slide=>slide.id==="lyrics"))}>Show lyrics</button>}
                  <button type="button" disabled={lobbyLyricsHeld||lobbyAnimationHeld} onClick={() => setSmartLobbyPaused((value) => !value)}>
                    {lobbyLyricsHeld ? "Lyrics · rotation paused" : lobbyAnimationHeld ? "Animation · rotation paused" : smartLobbyPaused ? "Resume rotation" : "Pause rotation"}
                  </button>
                  <button type="button" onClick={showNextLobbySlide}>Next</button>
                </div>
              </div>

              <div className="checkin-display-lobby-body">
                <aside className="checkin-display-lobby-qr-rail" aria-label="Always-visible attendance QR">
                  <span className="checkin-display-lobby-eyebrow">CHECK IN / ANMELDEN</span>
                  <div className="checkin-display-lobby-persistent-qr">
                    <QRCodeCanvas value={checkinUrl} size={280} includeMargin />
                  </div>
                  <strong>Scan to check in</strong>
                  <p>Point your phone camera at the code to register your attendance.</p>
                  <div className="checkin-display-lobby-verified-count" aria-live="polite">
                    <b>{attendanceCountLabel}</b>
                    <span>{attendanceLive ? "students checked in" : "awaiting verified live attendance"}</span>
                  </div>
                  {expectedTotal ? (
                    <div className="checkin-display-progress" aria-label={attendancePercent + "% checked in"}>
                      <span style={{ width: attendancePercent + "%" }} />
                    </div>
                  ) : null}
                </aside>
              <div className="checkin-display-lobby-stage" key={activeSmartLobbySlide.sequenceKey || activeSmartLobbySlide.id}>
                {activeSmartLobbySlide.id === "animation" ? (
                  <WaitingRoomTransportAnimation title={currentLyricTrack?.title} cues={songCues} time={songPosition} timed={transportTimingConfirmed}/>
                ) : activeSmartLobbySlide.id === "lyrics" ? (
                  <WaitingRoomLyricsSlide title={currentLyricTrack?.title} cues={songCues} time={songPosition} playing={musicPlaying}/>
                ) : activeSmartLobbySlide.id === "checkin" ? (
                  <div className="checkin-display-lobby-content checkin-display-lobby-arrival">
                    <span className="checkin-display-lobby-eyebrow">Schön, dass du da bist!</span>
                    <h2>Willkommen in deiner Deutschklasse.</h2>
                    <p>Bitte melde dich über den QR-Code links an. Danach kannst du dich entspannen und auf den Unterricht vorbereiten.</p>
                    <div className="checkin-display-lobby-count">
                      <strong>{attendanceCountLabel}</strong>
                      <span>{attendanceLive ? "verified check-ins" : "checking live attendance…"}</span>
                    </div>
                  </div>
                ) : activeSmartLobbySlide.id === "lesson" ? (
                  <div className="checkin-display-lobby-content">
                    <span className="checkin-display-lobby-eyebrow">Today’s lesson</span>
                    <h2>{waitingWarmupTeaser?.topic || sessionDisplayLabel || "Today’s lesson"}</h2>
                    {waitingWarmupTeaser?.objective ? (
                      <p className="checkin-display-lobby-objective">{waitingWarmupTeaser.objective}</p>
                    ) : null}
                    <div className="checkin-display-lobby-meta">
                      {waitingClassLevel ? <span>{waitingClassLevel}</span> : null}
                      {waitingWarmupTeaser?.assignmentId ? <span>{waitingWarmupTeaser.assignmentId}</span> : null}
                      <span>{startTime || "--:--"}–{endTime || "--:--"}</span>
                    </div>
                  </div>
                ) : activeSmartLobbySlide.id === "outcomes" ? (
                  <div className="checkin-display-lobby-content">
                    <span className="checkin-display-lobby-eyebrow">By the end of class</span>
                    <h2>You should be able to…</h2>
                    <div className="checkin-display-lobby-outcomes">
                      {(waitingWarmupTeaser?.outcomes || []).map((item, index) => (
                        <div className="checkin-display-lobby-outcome" key={(item.label || "outcome") + index}>
                          <span>{index + 1}</span>
                          <div>
                            {item.label ? <strong>{item.label}</strong> : null}
                            <p>{item.detail}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : activeSmartLobbySlide.id === "warmup" ? (
                  <div className="checkin-display-lobby-content checkin-display-lobby-warmup">
                    <span className="checkin-display-lobby-eyebrow">Get ready · Warm-up preview</span>
                    {waitingWarmupTeaser?.topic ? (
                      <div className="checkin-display-lobby-topic">{waitingWarmupTeaser.topic}</div>
                    ) : null}
                    {miniPractice ? (
                      <div className="checkin-display-mini-practice" lang="de">
                        <p>{miniPractice.question}</p>
                        <h2>{miniPractice.prompt}</h2>
                        <div className="checkin-display-mini-choices">
                          {miniPractice.choices.map((choice, index) => (
                            <span key={choice} className={showMiniAnswer && index === miniPractice.correctIndex ? "is-answer" : ""}>
                              {String.fromCharCode(65 + index)}. {choice}
                            </span>
                          ))}
                        </div>
                        <div className="checkin-display-mini-explanation" aria-live="polite">
                          {showMiniAnswer ? `Lösung: ${miniPractice.choices[miniPractice.correctIndex]} · ${miniPractice.explanation}` : "Denk nach – die Lösung erscheint gleich."}
                        </div>
                      </div>
                    ) : (
                      <h2>{renderWaitingWarmupQuestion(
                        waitingWarmupTeaser?.question || "",
                        waitingWarmupTeaser?.keywords || [],
                      )}</h2>
                    )}
                    <div className="checkin-display-lobby-think-note">
                      <strong>{miniPractice ? "Unbewertete Mini-Übung" : "Think about your answer."}</strong>
                      <span>
                        {miniPractice ? "Nur zum Üben. Du erhältst dafür keine Note." : "You will answer after class starts. Your teacher will set the Activity timer during class."}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="checkin-display-lobby-content checkin-display-lobby-starting">
                    <span className="checkin-display-lobby-eyebrow">Starting soon</span>
                    <h2>{classTiming?.kind === "before" ? classTiming.value : "Teacher will start shortly"}</h2>
                    <p>{classTiming?.kind === "before" ? classTiming.note : "Stay ready — class begins when the teacher presses Start class & slides."}</p>
                    <div className="checkin-display-lobby-status-grid">
                      <div>
                        <span>Checked in</span>
                        <strong>{attendanceCountLabel}</strong>
                      </div>
                      <div>
                        <span>Current time</span>
                        <strong>{formatLiveClockLabel(nowMs)}</strong>
                      </div>
                      <div>
                        <span>Scheduled</span>
                        <strong>{startTime || "Soon"}</strong>
                      </div>
                    </div>
                  </div>
                )}

              </div>

              </div>
              <div className="checkin-display-lobby-footer">
                <div className="checkin-display-lobby-dots" aria-label="Lobby slide position">
                  {smartLobbySlides.map((slide, index) => (
                    <button
                      key={slide.sequenceKey || slide.id + "-" + index}
                      type="button"
                      className={index === smartLobbyIndex ? "is-active" : ""}
                      aria-label={"Show " + slide.label}
                      aria-current={index === smartLobbyIndex ? "true" : undefined}
                      onClick={() => setSmartLobbyIndex(index)}
                    />
                  ))}
                </div>
                <span>
                  {lobbyLyricsHeld ? "Lyrics · rotation paused" : lobbyAnimationHeld ? "Animation · rotation paused" : smartLobbyPaused ? "Rotation paused" : "Adaptive rotation · every 14 seconds"} · {smartLobbyIndex + 1}/{smartLobbySlides.length}
                </span>
              </div>
            </section>
          ) : (
            <div className="checkin-display-main-grid">
              <section className="checkin-display-qr-panel">
                <div className="checkin-display-qr-wrap">
                  <QRCodeCanvas value={checkinUrl} size={320} includeMargin />
                </div>
                <div className="checkin-display-scan-copy">Scan to record your attendance</div>
                <div className="checkin-display-session-mini">
                  <span>{dateLabel || "Today"}</span>
                  <span>{startTime || "--:--"}–{endTime || "--:--"}</span>
                  {assignmentId ? <span>{assignmentId}</span> : null}
                </div>
              </section>

              <section className="checkin-display-attendance-panel" aria-live="polite">
                <div className="checkin-display-attendance-label">Live attendance</div>
                <div className="checkin-display-attendance-count">
                  {expectedTotal ? checkedInCount + " / " + expectedTotal : checkedInCount}
                </div>
                <div className="checkin-display-attendance-copy">
                  {checkedInCount === 1 ? "student checked in" : "students checked in"}
                </div>
                {expectedTotal ? (
                  <div className="checkin-display-progress" aria-label={attendancePercent + "% checked in"}>
                    <span style={{ width: attendancePercent + "%" }} />
                  </div>
                ) : null}
                <div className="checkin-display-live-indicator">
                  <span className={attendanceLive ? "is-live" : ""} />
                  {attendanceLive ? "Updating live" : "Waiting for signed-in live data"}
                </div>

                <div className="checkin-display-privacy-note">Student names are hidden on the projector by default.</div>

                {attendanceError ? <div className="checkin-display-attendance-error">{attendanceError}</div> : null}
              </section>
            </div>
          )
        ) : (
          <div className="checkin-display-warning">
            Missing class/session details. Please reopen this display page from the Attendance screen.
          </div>
        )}

        <div className={"checkin-display-alert checkin-display-alert-" + statusInfo.kind}>
          <div className="checkin-display-alert-title">{statusInfo.title}</div>
          <div>{statusInfo.detail}</div>
        </div>

        <div className="checkin-display-footer">
          <span><b>Class:</b> {displayClassName}</span>
          <span><b>Date:</b> {dateLabel || "-"}</span>
          <span><b>Session:</b> {sessionDisplayLabel || "-"}</span>
          <span><b>Expected:</b> {expectedTotal || "-"}</span>
        </div>
      </div>
    </div>
  );
}
