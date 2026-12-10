import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "../firebase.js";
import { courseDictionary } from "../data/courseDictionary.js";
import { getCourseSessionGroups } from "../data/courseSessionGroups.js";
import { selectLatestCompletedSession, selectNextSession, sessionDateInTimezone } from "../utils/liveClassScheduling.js";
import { belongsToSelectedClass } from "../utils/liveClassSessionOwnership.js";
import { buildDisplayedCurriculumPatch } from "../utils/liveClassCurriculumSync.js";
import {
  assignmentIdsForSession,
  dedupeCompatibleSessionRecords,
  enrichSessionsWithStableCurriculum,
  filterObsoleteTeachingSlots,
  recoverA1MissingGreetings,
} from "../utils/liveClassSessionDedupe.js";
import { syncClassCurriculum as syncBaseClassCurriculum } from "./liveClassService.js";

import { missingB1CurriculumTail } from "../utils/liveClassCurriculumTail.js";
import { restoreB1CurriculumTail } from "./liveClassCurriculumTailService.js";

function normalize(value) {
  return String(value || "").trim();
}

function comparable(value) {
  return normalize(value).toLowerCase().replace(/\s+/g, " ");
}

function levelFromValue(value) {
  const match = normalize(value).match(/(?:^|[^a-z0-9])(A1|A2|B1|B2|C1|C2)(?:[^a-z0-9]|$)/i);
  return match ? match[1].toUpperCase() : "";
}

function resolveLevel(klass = {}) {
  const candidates = [
    klass.levelId,
    klass.level,
    klass.levelName,
    klass.languageLevel,
    klass.curriculumLevel,
    klass.courseLevel,
    klass.courseId,
    klass.course,
    klass.program,
    klass.programId,
    klass.name,
    klass.title,
    klass.className,
    klass.classId,
    klass.slug,
    klass.id,
  ];
  for (const candidate of candidates) {
    const level = levelFromValue(candidate);
    if (level) return level;
  }
  return "";
}

function identifiersFor(classId, klass = {}) {
  return [...new Set([classId, klass.id, klass.name, klass.classId, klass.className, klass.slug]
    .map(normalize)
    .filter(Boolean))];
}

function currentAssignmentIds(session = {}) {
  return assignmentIdsForSession(session);
}

function resolveLevelFromSessions(sessions = []) {
  for (const session of sessions) {
    const values = [
      ...currentAssignmentIds(session),
      session.assignmentId,
      session.assignment_id,
      session.chapterId,
      session.curriculumId,
      session.levelId,
      session.level,
    ];
    for (const value of values) {
      const level = levelFromValue(value);
      if (level) return level;
    }
  }

  const topicScores = Object.fromEntries(Object.keys(courseDictionary).map((level) => [level, 0]));
  sessions.forEach((session) => {
    const topic = comparable(session.topic || session.title || session.sessionLabel);
    if (!topic) return;
    Object.entries(courseDictionary).forEach(([level, dictionary]) => {
      Object.values(dictionary).forEach((entry) => {
        const labels = [entry.en, entry.de].map(comparable).filter(Boolean);
        if (labels.some((label) => topic === label || topic.includes(label) || label.includes(topic))) {
          topicScores[level] += 1;
        }
      });
    });
  });

  const ranked = Object.entries(topicScores).sort((left, right) => right[1] - left[1]);
  if (ranked[0]?.[1] > 0 && ranked[0][1] > (ranked[1]?.[1] || 0)) return ranked[0][0];
  return "";
}

async function loadClassRecord(classId) {
  const snap = await getDoc(doc(db, "classes", normalize(classId)));
  if (!snap.exists()) throw new Error("Class not found");
  return { ...snap.data(), id: snap.id };
}

function persistResolvedLevel(classId, klass, inferredLevel) {
  const existingLevel = levelFromValue(klass.levelId);
  if (!inferredLevel || existingLevel === inferredLevel) return;
  updateDoc(doc(db, "classes", normalize(classId)), {
    levelId: inferredLevel,
    levelResolutionSource: "automatic-compatibility-repair",
    levelResolvedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }).catch(() => {});
}

async function querySessions(field, identifier) {
  const snap = await getDocs(query(collection(db, "classSessions"), where(field, "==", identifier)));
  return snap.docs.map((item) => ({ ...item.data(), id: item.id }));
}

function addSessions(target, results = []) {
  results.forEach((result) => {
    if (result.status !== "fulfilled") return;
    result.value.forEach((session) => target.set(session.id, session));
  });
}

function isVisibleSession(session = {}) {
  const status = normalize(session.status || "scheduled").toLowerCase();
  return session.superseded !== true && status !== "superseded";
}

async function loadCompatibleSessions(classId, klass = {}) {
  const identifiers = identifiersFor(classId, klass);
  const found = new Map();
  const lookups = identifiers.flatMap((identifier) =>
    ["classId", "classRecordId", "className"].map((field) => [field, identifier]),
  );

  addSessions(found, await Promise.allSettled(
    lookups.map(([field, identifier]) => querySessions(field, identifier)),
  ));

  if (found.size === 0) {
    try {
      const lookup = new Set(identifiers.map(comparable));
      const snap = await getDocs(collection(db, "classSessions"));
      snap.docs.forEach((item) => {
        const session = { ...item.data(), id: item.id };
        const values = [session.classId, session.classRecordId, session.className]
          .map(comparable)
          .filter(Boolean);
        if (values.some((value) => lookup.has(value))) found.set(session.id, session);
      });
    } catch {
      // Return the indexed results already found.
    }
  }

  // className is only a discovery fallback. Once records are loaded, explicitly
  // foreign same-name cohorts must not leak back into Live Classes or Attendance.
  // Legacy class-name/slug ownership remains readable only when no conflicting
  // canonical classRecordId says the record belongs to another cohort.
  const visibleSessions = [...found.values()]
    .filter(isVisibleSession)
    .filter((session) => belongsToSelectedClass(session, classId, identifiers));
  return dedupeCompatibleSessionRecords(visibleSessions, { classId });
}

function enrichSessions(klass, sessions = []) {
  if (klass.language === "Swahili") return sessions;
  const levelId = resolveLevel(klass);
  const groups = getCourseSessionGroups(levelId);
  return enrichSessionsWithStableCurriculum(klass, sessions, groups);
}

async function repairOneBasedCurriculumDays(classId, klass, storedSessions = [], enrichedSessions = [], restoreA1 = false) {
  const levelId = resolveLevel(klass);
  if (!restoreA1 && !["A2", "B1"].includes(levelId)) return 0;

  const storedById = new Map(storedSessions.map((session) => [session.id, session]));
  const repairs = enrichedSessions.filter((session, index) => {
    if (restoreA1 && index === 0) return false;
    const stored = storedById.get(session.id);
    // Explicit B1 assignments are teaching history, including repeated days.
    // Do not persist derived display indexes or metadata over these records.
    const ids = currentAssignmentIds(stored || {});
    if (levelId === "B1" && ids.length && ids.every((id) =>
      id === "B1-ORIENTATION" || courseDictionary.B1[id])) return false;
    return stored && buildDisplayedCurriculumPatch(stored, session);
  });
  if (!repairs.length) return 0;

  const batch = writeBatch(db);
  repairs.forEach((session) => {
    const patch = {
      ...buildDisplayedCurriculumPatch(storedById.get(session.id), session),
      updatedAt: serverTimestamp(),
    };
    batch.update(doc(db, "classSessions", session.id), patch);
    batch.set(
      doc(db, "attendance", String(classId), "sessions", session.id),
      attendanceMetadata(klass, session, patch),
      { merge: true },
    );
  });
  batch.set(doc(db, "classes", String(classId)), {
    ...(!restoreA1 ? { curriculumDayNumbering: "one-based" } : {}),
    curriculumDayNumberingRepairedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }, { merge: true });
  await batch.commit();
  return repairs.length;
}

function attendanceMetadata(klass, session, patch) {
  const merged = { ...session, ...patch };
  const assignmentIds = currentAssignmentIds(merged);
  const startsAt = merged.startsAt || "";
  return {
    classId: klass.id,
    className: klass.name || "",
    classSessionId: merged.id,
    title: normalize(merged.topic || klass.name || "Live class"),
    topic: normalize(merged.topic),
    date: String(startsAt).includes("T") ? String(startsAt).slice(0, 10) : String(startsAt),
    startsAt,
    endsAt: merged.endsAt || "",
    sessionStatus: merged.status || "scheduled",
    ...(merged.sessionType === "app_assessment" ? { sessionType: "app_assessment", attendanceRequired: false } : {}),
    assignmentIds,
    chapterIds: assignmentIds,
    curriculumIds: assignmentIds,
    assignment_id: assignmentIds[0] || "",
    curriculumIndex: Number(merged.curriculumIndex || 0),
    curriculumDay: Number(merged.curriculumDay ?? -1),
    curriculumTaskCount: Number(merged.curriculumTaskCount || assignmentIds.length),
    curriculumSource: "courseDictionary-day-groups",
    curriculumVersion: 2,
    updatedAt: serverTimestamp(),
  };
}

function isA1StuttgartGreetingsCohort(klass = {}) {
  return klass.language !== "Swahili" && resolveLevel(klass) === "A1"
    && comparable(klass.name || klass.className) === "a1 stuttgart klasse"
    && !klass.historical
    && !["graduated", "archived", "deleted"].includes(comparable(klass.status));
}

export async function getCompatibleClassDashboard(classId) {
  const klass = await loadClassRecord(classId);
  let rawSessions = await loadCompatibleSessions(classId, klass);
  const inferredLevel = resolveLevel(klass) || resolveLevelFromSessions(rawSessions);
  persistResolvedLevel(classId, klass, inferredLevel);
  const normalizedClass = {
    ...klass,
    levelId: inferredLevel || normalize(klass.levelId),
    resolvedLevelId: inferredLevel || normalize(klass.levelId),
  };
  // Repair against stored records before enrichment can change assignment IDs
  // or suppress a scheduled row, and before day-number repair persists changes.
  let sessionRepair = null;
  if (missingB1CurriculumTail(normalizedClass, rawSessions).length) {
    try {
      sessionRepair = await restoreB1CurriculumTail(classId, { klass: normalizedClass, sessions: rawSessions });
      if (sessionRepair.repaired) rawSessions = await loadCompatibleSessions(classId, normalizedClass);
    } catch (error) {
      sessionRepair = { repaired: false, error: error?.message || "Missing B1 lessons could not be repaired" };
    }
  }
  const groups = normalizedClass.language === "Swahili" ? [] : getCourseSessionGroups(normalizedClass.levelId);
  const teachingSessions = filterObsoleteTeachingSlots(normalizedClass, rawSessions);
  const stuttgartRepair = isA1StuttgartGreetingsCohort(normalizedClass)
    ? recoverA1MissingGreetings(teachingSessions, groups)
    : null;
  const restoredA1 = stuttgartRepair
    && sessionDateInTimezone(stuttgartRepair[1].startsAt, "Africa/Accra") === "2026-11-16"
    && sessionDateInTimezone(stuttgartRepair.at(-1).startsAt, "Africa/Accra") === "2027-01-05"
    ? stuttgartRepair
    : null;
  const displayedSessions = restoredA1 || enrichSessions(normalizedClass, rawSessions);
  const sessions = isA1StuttgartGreetingsCohort(normalizedClass)
    ? displayedSessions.map((session) => Number.isInteger(session.curriculumDay) && session.curriculumDay >= 0
      ? { ...session, curriculumIndex: session.curriculumDay + 1 }
      : session)
    : displayedSessions;
  let repairedDayNumbers = 0;
  let dayNumberRepairError = "";
  try {
    repairedDayNumbers = await repairOneBasedCurriculumDays(
      classId,
      normalizedClass,
      rawSessions,
      sessions,
      Boolean(restoredA1),
    );
  } catch (error) {
    dayNumberRepairError = error?.message || "Could not update existing session day numbers.";
  }
  const availableCurriculumItems = normalizedClass.language === "Swahili" ? 0 : Object.keys(courseDictionary[normalizedClass.levelId] || {}).length;

  return {
    klass: normalizedClass,
    sessions,
    sessionRepair,
    curriculumSync: {
      updated: 0,
      mapped: Math.min(sessions.length, groups.length),
      total: sessions.length,
      availableCurriculumItems,
      attendanceDays: groups.length,
      hiddenExtraSessionCount: Math.max(0, rawSessions.length - sessions.length),
      repairedDayNumbers,
      error: dayNumberRepairError,
      readOnly: true,
    },
    nextSession: selectNextSession(sessions),
    latestCompletedSession: selectLatestCompletedSession(sessions),
  };
}

export async function updateCompatibleSession(classId, sessionId, patch = {}) {
  const [klass, sessionSnap] = await Promise.all([
    loadClassRecord(classId),
    getDoc(doc(db, "classSessions", normalize(sessionId))),
  ]);
  if (!sessionSnap.exists()) throw new Error("Session not found");

  const session = { ...sessionSnap.data(), id: sessionSnap.id };
  const merged = { ...session, ...patch };
  const assignmentIds = currentAssignmentIds(merged);
  const nextPatch = {
    ...patch,
    classId: klass.id,
    classRecordId: klass.id,
    className: klass.name || "",
    assignmentIds,
    chapterIds: assignmentIds,
    curriculumIds: assignmentIds,
    assignment_id: assignmentIds[0] || "",
    updatedAt: serverTimestamp(),
  };

  const batch = writeBatch(db);
  batch.update(doc(db, "classSessions", session.id), nextPatch);
  batch.set(
    doc(db, "attendance", klass.id, "sessions", session.id),
    attendanceMetadata(klass, session, nextPatch),
    { merge: true },
  );
  await batch.commit();
  return { ...session, ...nextPatch };
}

export async function syncCompatibleClassCurriculum(classId, options = {}) {
  return syncBaseClassCurriculum(classId, {
    removeExtraFuture: options.removeExtraFuture !== false,
  });
}
