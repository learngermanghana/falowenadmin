const { isAppAssessment } = require("./appAssessment.js");
const crypto = require("crypto");
const { runAutoOpenCheckins } = require("./classSessionAutoCheckin.js");
const { sessionBelongsToAttendanceClass } = require("./attendanceSessionOwnership.js");

const TZ = "Africa/Accra";
const DEFAULT_LEADS = [15];
const DEFAULT_GRACE_MIN = 7;
const DEFAULT_CHECKIN_BASE_URL = "https://admin.falowen.app";
const PROCESSING_STALE_MS = 20 * 60 * 1000;
const BLOCKED_SESSION_STATUSES = new Set([
  "cancelled", "canceled", "completed", "superseded", "deleted",
]);
const BLOCKED_CLASS_STATUSES = new Set([
  "archived", "inactive", "deleted", "cancelled", "canceled",
]);

function text(value) {
  return String(value || "").trim();
}

function comparable(value) {
  return text(value).toLowerCase().replace(/\s+/g, " ");
}

function asDate(value) {
  if (!value) return null;
  if (typeof value?.toDate === "function") return value.toDate();
  if (typeof value?.toMillis === "function") return new Date(value.toMillis());
  const parsed = value instanceof Date ? value : new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function dateParts(value, timezone = TZ) {
  const date = asDate(value);
  if (!date) return null;
  return Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date).map((part) => [part.type, part.value]));
}

function isoDate(value, timezone = TZ) {
  const parts = dateParts(value, timezone);
  return parts ? `${parts.year}-${parts.month}-${parts.day}` : "";
}

function formatDate(value, timezone = TZ) {
  const date = asDate(value);
  if (!date) return "";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatTime(value, timezone = TZ) {
  const date = asDate(value);
  if (!date) return "";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

function formatTime24(value, timezone = TZ) {
  const date = asDate(value);
  if (!date) return "";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

function sessionStart(session = {}) {
  return asDate(session.startsAt || session.startAt || session.startDateTime || session.date);
}

function sessionEnd(session = {}) {
  return asDate(session.endsAt || session.endAt || session.endDateTime || session.endDate);
}

function sessionStatus(session = {}) {
  return comparable(session.status || session.sessionStatus || "scheduled");
}

function isSuppressedSession(session = {}) {
  return isAppAssessment(session) || BLOCKED_SESSION_STATUSES.has(sessionStatus(session))
    || session.remindersSuppressed === true
    || session.superseded === true
    || session.isSuperseded === true
    || session.schoolClosed === true
    || session.holidayClosed === true;
}

function assignmentIds(session = {}) {
  return [...new Set([
    ...(Array.isArray(session.assignmentIds) ? session.assignmentIds : []),
    ...(Array.isArray(session.assignments) ? session.assignments : []),
    session.assignmentId,
    session.assignment_id,
  ].map(text).filter(Boolean))];
}

function topicForSession(session = {}) {
  const topic = text(
    session.topic || session.title || session.sessionLabel || session.lesson || session.lessonTitle,
  ) || "Today’s German lesson";
  const missing = assignmentIds(session).filter(
    (assignment) => !comparable(topic).includes(comparable(assignment)),
  );
  return missing.length ? `${topic} (${missing.join(" + ")})` : topic;
}

function applyAttendanceSessionMetadata(session = {}, attendanceSession = {}) {
  const hasCanonicalAssignmentIds = Array.isArray(attendanceSession.assignmentIds);
  const attendanceAssignmentIds = hasCanonicalAssignmentIds
    ? [...new Set(attendanceSession.assignmentIds.map(text).filter(Boolean))]
    : assignmentIds(attendanceSession);
  const assignmentId = attendanceAssignmentIds[0] || "";
  const topic = text(
    attendanceSession.title || attendanceSession.topic || attendanceSession.sessionLabel
    || attendanceSession.lesson || attendanceSession.lessonTitle,
  );
  if (!hasCanonicalAssignmentIds && !assignmentId && !topic) return session;

  return {
    ...session,
    ...(topic ? { topic } : {}),
    ...(hasCanonicalAssignmentIds || assignmentId ? {
      assignmentIds: attendanceAssignmentIds,
      assignments: [],
      assignmentId,
      assignment_id: "",
    } : {}),
    attendanceSessionId: text(attendanceSession.sessionId) || text(session.id),
  };
}

function officialSessionId(session = {}) {
  return text(
    session.officialSessionId || session.classSessionId || session.canonicalSessionId || session.id,
  );
}

function sessionClassKey(session = {}, classes = []) {
  const canonical = comparable(
    session.classRecordId || session.classId || session.classDocumentId,
  );
  if (canonical) return canonical;

  const legacyValues = new Set([
    session.className, session.class, session.group,
  ].map(comparable).filter(Boolean));
  if (!legacyValues.size) return "";

  const matchedIds = new Set(classes
    .filter((klass) => classValues(klass).some((value) => legacyValues.has(value)))
    .map((klass) => comparable(klass.id || klass.classId || klass.classRecordId))
    .filter(Boolean));
  return matchedIds.size === 1 ? [...matchedIds][0] : "";
}

function hasExactClassDocumentId(session = {}, classes = []) {
  const documentIds = new Set(classes
    .map((klass) => comparable(klass.id))
    .filter(Boolean));
  return [session.classRecordId, session.classDocumentId, session.classId]
    .map(comparable)
    .some((id) => id && documentIds.has(id));
}

function preferredSessionScore(session = {}, classes = []) {
  const curriculumIndex = Number(session.curriculumIndex);
  return (session.repairPreferredRecord === true || session.authoritativeSession === true ? 1_000_000 : 0)
    + (text(session.attendanceSessionId || session.attendanceRecordId) ? 100_000 : 0)
    + (session.manuallyCompleted === true || session.manualOverride === true ? 10_000 : 0)
    + (hasExactClassDocumentId(session, classes) ? 1_000 : 0)
    + (text(session.officialSessionId) ? 20 : 0)
    + (text(session.curriculumSource) ? 10 : 0)
    + (Number.isFinite(curriculumIndex) ? 8 + Math.max(0, curriculumIndex) : 0)
    + (assignmentIds(session).length ? 6 : 0)
    + (text(session.topic || session.title) ? 4 : 0);
}

function sessionUpdatedTime(session = {}) {
  return asDate(
    session.updatedAt || session.rescheduledAt || session.manuallyUpdatedAt
    || session.createdAt,
  )?.getTime() || 0;
}

function dedupeSessions(sessions = [], classes = []) {
  const preferred = new Map();
  sessions.forEach((session) => {
    const start = sessionStart(session);
    const officialId = officialSessionId(session);
    if (!start || !officialId) return;
    const classKey = sessionClassKey(session, classes);
    const key = classKey
      ? `${classKey}::${start.toISOString()}`
      : `${officialId}::${start.toISOString()}`;
    const current = preferred.get(key);
    const currentScore = preferredSessionScore(current || {}, classes);
    const candidateScore = preferredSessionScore(session, classes);
    if (!current || candidateScore > currentScore
      || (candidateScore === currentScore && sessionUpdatedTime(session) > sessionUpdatedTime(current))) {
      preferred.set(key, session);
    }
  });
  return [...preferred.values()];
}

function normalizeLeads(value) {
  const raw = Array.isArray(value) ? value : text(value) ? text(value).split(",") : DEFAULT_LEADS;
  const leads = [...new Set(raw.map(Number)
    .filter((lead) => Number.isFinite(lead) && lead > 0 && lead <= 240)
    .map(Math.round))].sort((a, b) => b - a);
  return leads.length ? leads : [...DEFAULT_LEADS];
}

function findDueSessionReminders({
  sessions = [],
  now = new Date(),
  leadMinutes = DEFAULT_LEADS,
  graceMinutes = DEFAULT_GRACE_MIN,
  classes = [],
} = {}) {
  const nowDate = asDate(now);
  if (!nowDate) return [];
  const leads = normalizeLeads(leadMinutes);
  const grace = Math.max(0, Number(graceMinutes) || 0);
  const due = [];

  dedupeSessions(sessions, classes).forEach((session) => {
    if (isSuppressedSession(session)) return;
    const startsAt = sessionStart(session);
    if (!startsAt) return;
    const minutesUntilStart = (startsAt.getTime() - nowDate.getTime()) / 60000;
    if (minutesUntilStart <= 0) return;
    leads.forEach((leadMin) => {
      const windowStart = leadMin === leads[leads.length - 1]
        ? 0
        : Math.max(0, leadMin - grace);
      if (minutesUntilStart <= leadMin && minutesUntilStart > windowStart) {
        due.push({ session, startsAt, leadMin, reminderType: `${leadMin}min` });
      }
    });
  });

  return due.sort((a, b) => a.startsAt - b.startsAt || b.leadMin - a.leadMin);
}

function classValues(klass = {}) {
  return [
    klass.id, klass.classId, klass.classRecordId, klass.name,
    klass.className, klass.group, klass.slug,
  ].map(comparable).filter(Boolean);
}

function studentBelongsToClass(student = {}, klass = {}) {
  const language = comparable(klass.language) === "swahili" ? "swahili" : "german";
  const primary = comparable(student.program || "german");
  const placement = primary === language
    ? student
    : comparable(student.secondaryProgram) === language ? student.coursePlacements?.[language] : null;
  if (!placement) return false;
  const values = new Set(classValues(klass));
  return [
    placement.classId, placement.classRecordId, placement.assignedClassId,
    placement.className, placement.class, placement.group, placement.groupId,
    placement.groupName, placement.cohort, placement.cohortId, placement.cohortName,
  ].map(comparable).some((value) => values.has(value));
}

function isActiveStudent(student = {}) {
  const role = comparable(student.role);
  if (role && role !== "student") return false;
  const status = comparable(student.status || student.studentStatus || student.enrollmentStatus);
  return ![
    "inactive", "archived", "withdrawn", "removed", "cancelled",
    "canceled", "deleted", "blocked", "suspended", "trial_expired",
  ].includes(status);
}

function classContainsDate(klass = {}, startsAt) {
  const sessionDate = isoDate(startsAt, text(klass.timezone) || TZ);
  const start = text(klass.startDate);
  const end = text(klass.endDate || klass.graduationDate);
  return (!start || sessionDate >= start) && (!end || sessionDate <= end);
}

function resolveClassForSession(session = {}, classes = []) {
  const exactIds = [session.classRecordId, session.classId, session.classDocumentId]
    .map(text).filter(Boolean);
  for (const id of exactIds) {
    const exact = classes.find((klass) => text(klass.id) === id);
    if (exact) return exact;
  }

  const sessionValues = new Set([
    ...exactIds, session.className, session.class, session.group,
  ].map(comparable).filter(Boolean));
  const start = sessionStart(session);
  const matches = classes.filter((klass) => classValues(klass).some((value) => sessionValues.has(value)));
  return matches.sort((left, right) => {
    const score = (klass) => (classContainsDate(klass, start) ? 30 : 0)
      + (!BLOCKED_CLASS_STATUSES.has(comparable(klass.status)) ? 20 : 0)
      + (Number(klass.curriculumMappedSessionCount || 0) >= Number(klass.officialSessionCount || 1) ? 15 : 0)
      + (klass.officialTimetableRepairCompletedAt ? 10 : 0);
    return score(right) - score(left);
  })[0] || null;
}

function isHolidayClosed({ holiday = {}, klass = {}, session = {} } = {}) {
  if (holiday.schoolClosed === true || session.schoolClosed === true || session.holidayClosed === true) {
    return true;
  }
  const date = isoDate(sessionStart(session), text(klass.timezone) || TZ);
  return Array.isArray(klass.holidayDatesExcluded)
    && klass.holidayDatesExcluded.map(text).includes(date);
}

function resolveWebhookConfig(runtimeConfig = {}, env = process.env) {
  const communication = runtimeConfig.communication
    || runtimeConfig.announcements
    || runtimeConfig.announcement
    || {};
  return {
    url: text(
      env.CLASS_REMINDER_WEBHOOK_URL
      || env.ANNOUNCEMENT_WEBHOOK_URL
      || env.VITE_ANNOUNCEMENT_WEBHOOK_URL
      || communication.class_reminder_webhook_url
      || communication.announcement_webhook_url
      || communication.webhook_url,
    ),
    token: text(
      env.CLASS_REMINDER_WEBHOOK_TOKEN
      || env.ANNOUNCEMENT_WEBHOOK_TOKEN
      || env.VITE_ANNOUNCEMENT_WEBHOOK_TOKEN
      || communication.class_reminder_webhook_token
      || communication.announcement_webhook_token
      || communication.webhook_token,
    ),
    sheetName: text(
      env.CLASS_REMINDER_SHEET_NAME
      || env.ANNOUNCEMENT_WEBHOOK_SHEET_NAME
      || env.VITE_ANNOUNCEMENT_WEBHOOK_SHEET_NAME
      || communication.class_reminder_sheet_name
      || communication.announcement_sheet_name
      || communication.sheet_name,
    ),
    sheetGid: text(
      env.CLASS_REMINDER_SHEET_GID
      || env.ANNOUNCEMENT_WEBHOOK_SHEET_GID
      || env.VITE_ANNOUNCEMENT_WEBHOOK_SHEET_GID
      || communication.class_reminder_sheet_gid
      || communication.announcement_sheet_gid
      || communication.sheet_gid,
    ),
  };
}

function resolveClassWebhookConfig(klass = {}, fallback = {}) {
  const stored = klass.classReminderEmailDelivery || klass.attendanceConfirmationEmailDelivery || {};
  return {
    url: text(stored.url) || fallback.url || "",
    token: text(stored.token) || fallback.token || "",
    sheetName: text(stored.sheetName) || fallback.sheetName || "",
    sheetGid: text(stored.sheetGid) || fallback.sheetGid || "",
  };
}

function resolveCheckinBaseUrl(runtimeConfig = {}, env = process.env) {
  const communication = runtimeConfig.communication
    || runtimeConfig.announcements
    || runtimeConfig.announcement
    || {};
  return text(
    env.CLASS_CHECKIN_BASE_URL
    || env.FALOWEN_ADMIN_BASE_URL
    || communication.class_checkin_base_url
    || communication.admin_base_url
    || DEFAULT_CHECKIN_BASE_URL,
  ).replace(/\/+$/, "") || DEFAULT_CHECKIN_BASE_URL;
}

function activeClassRoster(students = [], klass = {}) {
  return students
    .filter((student) => isActiveStudent(student) && studentBelongsToClass(student, klass))
    .sort((left, right) => {
      const leftName = text(left.name || left.displayName || left.studentCode || left.email || left.id);
      const rightName = text(right.name || right.displayName || right.studentCode || right.email || right.id);
      return leftName.localeCompare(rightName);
    });
}

function buildCheckinUrl({ klass = {}, session = {}, baseUrl = DEFAULT_CHECKIN_BASE_URL } = {}) {
  const classId = text(klass.id || klass.classId || klass.classRecordId);
  const sessionId = text(session.id);
  if (!classId || !sessionId) return "";

  const params = new URLSearchParams({ classId, sessionId });
  return `${text(baseUrl).replace(/\/+$/, "") || DEFAULT_CHECKIN_BASE_URL}/checkin?${params.toString()}`;
}

function zoomDetails(klass = {}, profile = {}) {
  if (text(klass.zoomProfileId).startsWith("private-class:")) return {url:text(profile.url || profile.joinUrl), meetingId:text(profile.meetingId), passcode:text(profile.passcode), chatUrl:"", sip:""};
  return {
    url: text(
      klass.zoomUrl || klass.zoomLink || klass.meetingUrl || klass.joinUrl
      || profile.joinUrl || profile.url || profile.zoomUrl,
    ),
    chatUrl: text(klass.zoomChatUrl || profile.chatUrl),
    meetingId: text(
      klass.zoomMeetingId || klass.meetingId || profile.meetingId || profile.zoomMeetingId,
    ),
    passcode: text(
      klass.zoomPasscode || klass.passcode || profile.passcode || profile.zoomPasscode,
    ),
    sip: text(klass.zoomSip || profile.sip),
  };
}

function buildReminderMessage({ student, klass, session, leadMin, zoom = {}, checkinUrl = "" } = {}) {
  const timezone = text(klass.timezone) || TZ;
  const startsAt = sessionStart(session);
  const name = text(student.name || student.displayName) || "Student";
  const className = text(klass.name || klass.className || klass.classId || klass.id) || "your class";
  const assignments = assignmentIds(session);
  const lines = [
    `Hello ${name},`,
    "",
    leadMin ? `Your ${className} class starts in ${leadMin} minutes.` : `This is a reminder for your ${className} class.`,
    "",
    `Topic: ${topicForSession(session)}`,
    ...(assignments.length ? [`Assignment${assignments.length === 1 ? "" : "s"}: ${assignments.join(" + ")}`] : []),
    `Date: ${formatDate(startsAt, timezone)}`,
    `Time: ${formatTime(startsAt, timezone)} ${timezone === TZ ? "Ghana time" : timezone}`,
  ];
  if (zoom.url || zoom.chatUrl || zoom.meetingId || zoom.passcode || zoom.sip) {
    lines.push("", "Join Zoom Meeting");
    if (zoom.url) lines.push(zoom.url);
    if (zoom.chatUrl) lines.push("", "Meeting chat link", zoom.chatUrl);
    if (zoom.meetingId) lines.push("", `Meeting ID: ${zoom.meetingId}`);
    if (zoom.passcode) lines.push(`Passcode: ${zoom.passcode}`);
    if (zoom.sip) lines.push("", "Join by SIP", `• ${zoom.sip}`);
  }
  if (checkinUrl) {
    lines.push("", "Check In Now", checkinUrl);
  }
  lines.push("", "Please join 5 minutes early.", "", "Best regards,", "Learn Language Education Academy (Falowen)");
  return lines.join("\n");
}

function rowForReminder({ klass, student, session, leadMin, message, checkinUrl = "", zoom = {} } = {}) {
  return {
    announcement: message,
    class: text(klass.name || klass.className || klass.classId || klass.id),
    date: isoDate(sessionStart(session), text(klass.timezone) || TZ),
    link: text(zoom.url),
    checkin_link: checkinUrl,
    checkin_link_label: checkinUrl ? "Check In Now" : "",
    topic: `Class reminder — ${topicForSession(session)}`,
    email: text(student.email),
    attach_certificate: "FALSE",
    cert_level: text(klass.levelId || klass.level),
    delivery_mode: "individual",
    allow_bcc_fallback: "FALSE",
    email_type: "class_reminder",
    reminder_lead_minutes: String(leadMin),
    show_progress: "FALSE",
    show_review: "FALSE",
    show_app_button: "FALSE",
    show_class: "TRUE",
    show_date: "TRUE",
  };
}

async function postRows(config, rows, fetchImpl = fetch) {
  if (!config.url) {
    throw new Error("Configure communication.announcement_webhook_url or CLASS_REMINDER_WEBHOOK_URL for class reminder emails.");
  }
  const response = await fetchImpl(config.url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...(config.token ? { token: config.token } : {}),
      ...(config.sheetName ? { sheet_name: config.sheetName } : {}),
      ...(config.sheetGid ? { sheet_gid: config.sheetGid } : {}),
      rows,
    }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || body?.ok === false) {
    throw new Error(body?.error || body?.message || `Announcement webhook returned HTTP ${response.status}`);
  }
  return body;
}

function sendId({ classId, session, leadMin }) {
  return crypto.createHash("sha256").update([
    text(classId), officialSessionId(session),
    leadMin === "tutor" ? "" : sessionStart(session)?.toISOString() || "", String(leadMin === "tutor" ? leadMin : `${leadMin}min`),
  ].join("::")).digest("hex");
}

async function reserveSend({ db, admin, klass, session, leadMin, now, manual }) {
  const classId = text(klass.id || klass.classId || klass.classRecordId);
  const ref = db.collection("classReminderSends").doc(sendId({ classId, session, leadMin }));
  const sessionRef = db.collection("classSessions").doc(text(session.id));
  const expectedStart = sessionStart(session)?.toISOString() || "";
  const reserved = await db.runTransaction(async (transaction) => {
    const [sendSnap, currentSessionSnap] = await Promise.all([
      transaction.get(ref), transaction.get(sessionRef),
    ]);
    if (!currentSessionSnap.exists) return;
    const currentSession = { id: currentSessionSnap.id, ...currentSessionSnap.data() };
    if (sessionStart(currentSession)?.toISOString() !== expectedStart || isSuppressedSession(currentSession)) return;
    if (manual && !sessionBelongsToAttendanceClass(currentSession, klass, classId)) return;

    const existing = sendSnap.exists ? sendSnap.data() || {} : {};
    const updated = asDate(existing.updatedAt || existing.processingStartedAt);
    const processingFresh = comparable(existing.status) === "processing"
      && updated && now.getTime() - updated.getTime() < PROCESSING_STALE_MS;
    if (comparable(existing.status) === "sent" || processingFresh) return;

    transaction.set(ref, {
      classId,
      className: text(klass.name || klass.className || klass.classId),
      sessionId: text(session.id),
      officialSessionId: officialSessionId(session),
      sessionStartsAt: expectedStart,
      topic: topicForSession(session),
      assignmentIds: assignmentIds(session),
      leadMinutes: leadMin === "tutor" ? null : leadMin,
      reminderType: leadMin === "tutor" ? "tutor_copy" : `${leadMin}min`,
      status: "processing",
      attemptCount: Number(existing.attemptCount || 0) + 1,
      processingStartedAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      ...(sendSnap.exists ? {} : { createdAt: admin.firestore.FieldValue.serverTimestamp() }),
    }, { merge: true });
    return true;
  });
  return reserved ? ref : null;
}

async function loadHoliday(db, klass, session) {
  const date = isoDate(sessionStart(session), text(klass.timezone) || TZ);
  if (!date) return {};
  const country = text(klass.holidayCalendarCountryCode || "GH").toUpperCase() || "GH";
  const snap = await db.collection("holidayCalendar").doc(`${country}_${date}`).get();
  return snap.exists ? { id: snap.id, ...snap.data() } : {};
}

async function loadZoomProfile(db, klass) {
  const profileId = text(klass.zoomProfileId);
  if (!profileId) return {};
  if (profileId.startsWith("private-class:")) {
    const classId = text(klass.id);
    if (!classId || profileId !== "private-class:"+classId) return {};
    const privateDoc = await db.collection("classPrivateZoomProfiles").doc(classId).get();
    const meeting = privateDoc.data();
    return meeting?.classId === classId ? meeting : {};
  }
  const snap = await db.collection("zoomProfiles").doc(profileId).get();
  return snap.exists ? { id: snap.id, ...snap.data() } : {};
}

async function loadAttendanceSession(db, klass, session) {
  const parentIds = [...new Set([
    klass.id, klass.classId, klass.classRecordId, klass.name, klass.className,
  ].map(text).filter(Boolean))];
  const sessionId = text(session.id);
  if (!parentIds.length || !sessionId) return {};

  let preferred = {};
  let preferredScore = -1;
  for (const parentId of parentIds) {
    const snap = await db.doc(`attendance/${parentId}/sessions/${sessionId}`).get();
    if (!snap.exists) continue;

    const candidate = { id: snap.id, ...snap.data() };
    // Auto-open creates an alias-only placeholder under the canonical class ID.
    // Keep probing because a tutor-authored legacy record may be authoritative.
    const score = (text(candidate.title) ? 4 : 0)
      + (Array.isArray(candidate.assignmentIds) ? 4 : 0)
      + (text(candidate.markedBy || candidate.openedBy || candidate.createdBy) ? 2 : 0)
      + (candidate.autoOpened === true ? 0 : 1);
    if (score > preferredScore) {
      preferred = candidate;
      preferredScore = score;
    }
  }
  return preferred;
}

function classReminderEnabled(klass = {}) {
  if (klass.classReminderEmailEnabled === false) return false;
  return !["off", "disabled"].includes(comparable(klass.classReminderEmailMode));
}

async function sendTutorCopy({ admin, db, klass, session, config, now, fetchImpl, zoom, checkinUrl, manual }) {
  const uid = text(klass.tutorId);
  if (!uid || uid.includes("/")) return;
  const staff = (await db.collection("falowenStaffAccess").doc(uid).get()).data();
  const language = comparable(klass.language) === "swahili" ? "swahili" : "german";
  if (!staff?.active || staff.staffRole !== "teacher" || !staff.languages?.includes(language) || !text(staff.email)) return;
  const ref = await reserveSend({ db, admin, klass, session, leadMin: "tutor", now, manual });
  if (!ref) return;
  const timestamp = admin.firestore.FieldValue.serverTimestamp();
  try {
    const message = buildReminderMessage({ student: staff, klass, session, zoom, checkinUrl });
    await postRows(resolveClassWebhookConfig(klass, config), [{
      ...rowForReminder({ klass, student: staff, session, message, checkinUrl, zoom }),
      topic: `Teacher copy — ${topicForSession(session)}`,
      reminder_lead_minutes: "",
    }], fetchImpl);
    await ref.set({ status: "sent", sentAt: timestamp, updatedAt: timestamp, recipientCount: 1 }, { merge: true });
  } catch (error) {
    await ref.set({ status: "failed", updatedAt: timestamp, lastError: error.message }, { merge: true });
    throw error;
  }
}

async function processReminder({ admin, db, due, classes, students, config, now, fetchImpl, runtimeConfig = {} }) {
  const { leadMin } = due;
  let { session } = due;
  const klass = resolveClassForSession(session, classes);
  if (!klass || BLOCKED_CLASS_STATUSES.has(comparable(klass.status)) || !classReminderEnabled(klass)) {
    return { sent: 0, skipped: "inactive_or_missing_class" };
  }

  // The attendance record is what tutors and students use at check-in. A stale
  // timetable alias can otherwise make the reminder advertise the next lesson
  // while the check-in page correctly shows today's lesson.
  const attendanceSession = await loadAttendanceSession(db, klass, session);
  session = applyAttendanceSessionMetadata(session, attendanceSession);
  if (isAppAssessment(session)) return { sent: 0, skipped: "app_assessment" };

  const holiday = await loadHoliday(db, klass, session);
  if (isHolidayClosed({ holiday, klass, session })) {
    console.log("class_reminder_skipped_holiday", {
      classId: klass.id,
      sessionId: session.id,
      holiday: text(holiday.name || holiday.localName),
    });
    return { sent: 0, skipped: "holiday_closed" };
  }

  const recipients = students.filter((student) =>
    isActiveStudent(student) && studentBelongsToClass(student, klass) && text(student.email),
  );
  if (!recipients.length) return { sent: 0, skipped: "no_recipients" };

  const sendRef = await reserveSend({ db, admin, klass, session, leadMin, now, manual: due.manual });
  if (!sendRef) return { sent: 0, skipped: "already_sent_or_changed" };

  const profile = await loadZoomProfile(db, klass);
  const zoom = zoomDetails(klass, profile);
  const checkinUrl = buildCheckinUrl({
    klass,
    session,
    baseUrl: resolveCheckinBaseUrl(runtimeConfig),
  });
  const rows = recipients.map((student) => {
    const message = buildReminderMessage({ student, klass, session, leadMin: due.manual ? undefined : leadMin, zoom, checkinUrl });
    return rowForReminder({ klass, student, session, leadMin, message, checkinUrl, zoom });
  });
  const timestamp = admin.firestore.FieldValue.serverTimestamp();

  try {
    const upstream = await postRows(resolveClassWebhookConfig(klass, config), rows, fetchImpl);
    await sendRef.set({
      status: "sent",
      sentAt: timestamp,
      updatedAt: timestamp,
      recipientCount: rows.length,
      upstreamCount: Number(upstream?.count || upstream?.sent || rows.length),
      checkinUrl,
      checkinLinkIncluded: Boolean(checkinUrl),
      lastError: "",
    }, { merge: true });
    try {
      await db.collection("classes").doc(klass.id).set({
        classReminderEmailLastRunAt: timestamp,
        classReminderEmailLastSentAt: timestamp,
        classReminderEmailLastStatus: "sent",
        classReminderEmailLastSentCount: rows.length,
        classReminderEmailLastSessionId: text(session.id),
        classReminderEmailLastTopic: topicForSession(session),
        classReminderEmailLastCheckinUrl: checkinUrl,
        classReminderEmailLastCheckinIncluded: Boolean(checkinUrl),
        classReminderEmailLastError: "",
      }, { merge: true });
    } catch (diagnosticError) {
      console.warn("class_reminder_success_diagnostic_write_failed", { classId: klass.id, sessionId: session.id, message: diagnosticError.message });
    }
    let tutorCopyFailed = false;
    try {
      await sendTutorCopy({ admin, db, klass, session, config, now, fetchImpl, zoom, checkinUrl, manual: due.manual });
    } catch {
      tutorCopyFailed = true;
      console.warn("class_reminder_tutor_copy_failed", { classId: klass.id, sessionId: session.id });
    }
    return { sent: rows.length, skipped: "", checkinUrl, tutorCopyFailed };
  } catch (error) {
    const message = error?.message || "Class reminder email delivery failed";
    await sendRef.set({ status: "failed", failedAt: timestamp, updatedAt: timestamp, lastError: message }, { merge: true });
    await db.collection("classes").doc(klass.id).set({
      classReminderEmailLastRunAt: timestamp,
      classReminderEmailLastStatus: "failed",
      classReminderEmailLastError: message,
    }, { merge: true });
    throw error;
  }
}

function addSnapshotDocs(target, snapshot) {
  for (const docSnap of snapshot?.docs || []) {
    target.set(docSnap.id, { id: docSnap.id, ...docSnap.data() });
  }
}

async function runBoundedRangeQuery({ db, collectionName, field, start, end, target, label }) {
  const ranges = [
    [start, end],
    [start.toISOString(), end.toISOString()],
  ];
  for (const [lower, upper] of ranges) {
    try {
      const snapshot = await db.collection(collectionName)
        .where(field, ">=", lower)
        .where(field, "<=", upper)
        .get();
      addSnapshotDocs(target, snapshot);
    } catch (error) {
      console.warn("bounded_firestore_query_failed", {
        label,
        collection: collectionName,
        field,
        valueType: typeof lower === "string" ? "iso_string" : "timestamp",
        message: error?.message || String(error),
      });
    }
  }
}

async function loadReminderSessionWindow({ db, now, graceMinutes = DEFAULT_GRACE_MIN }) {
  const nowDate = asDate(now) || new Date();
  // Reminder leads and automatic attendance opening are both capped at 240 minutes.
  const end = new Date(nowDate.getTime() + (240 + Math.max(0, Number(graceMinutes) || 0) + 5) * 60000);
  const sessions = new Map();
  for (const field of ["startsAt", "startAt", "startDateTime"]) {
    await runBoundedRangeQuery({
      db,
      collectionName: "classSessions",
      field,
      start: nowDate,
      end,
      target: sessions,
      label: "class_reminder_window",
    });
  }
  return [...sessions.values()];
}

async function loadClassesForSessions(db, sessions = []) {
  const classes = new Map();
  const ids = new Set();
  const aliases = new Set();
  for (const session of sessions) {
    [session.classRecordId, session.classId, session.classDocumentId].map(text).filter(Boolean).forEach((value) => ids.add(value));
    [session.className, session.class, session.group].map(text).filter(Boolean).forEach((value) => aliases.add(value));
  }

  await Promise.all([...ids].map(async (id) => {
    try {
      const snap = await db.collection("classes").doc(id).get();
      if (snap.exists) classes.set(snap.id, { id: snap.id, ...snap.data() });
    } catch (error) {
      console.warn("class_reminder_class_lookup_failed", { id, message: error?.message || String(error) });
    }
  }));

  const values = [...new Set([...ids, ...aliases])];
  for (const value of values) {
    for (const field of ["classId", "classRecordId", "name", "className", "group", "slug"]) {
      try {
        addSnapshotDocs(classes, await db.collection("classes").where(field, "==", value).get());
      } catch (error) {
        console.warn("class_reminder_class_alias_lookup_failed", { field, value, message: error?.message || String(error) });
      }
    }
  }
  return [...classes.values()];
}

async function loadStudentsForDueClasses(db, classes = []) {
  if (!classes.length) return [];
  const students = new Map();
  const plans = [];

  for (const klass of classes) {
    const ids = [...new Set([klass.id, klass.classId, klass.classRecordId].map(text).filter(Boolean))];
    const names = [...new Set([klass.name, klass.className, klass.group, klass.slug].map(text).filter(Boolean))];
    for (const value of ids) {
      for (const field of ["classId", "classRecordId", "assignedClassId", "groupId", "cohortId"]) {
        plans.push([field, value]);
      }
    }
    for (const value of names) {
      for (const field of ["className", "class", "group", "groupName", "cohort", "cohortName"]) {
        plans.push([field, value]);
      }
    }
  }

  // Secondary placements use the same class IDs and names as primary placements.
  for (const klass of classes) {
    const language = comparable(klass.language) === "swahili" ? "swahili" : "german";
    for (const id of new Set([klass.id, klass.classId, klass.classRecordId].map(text).filter(Boolean))) {
      plans.push([`coursePlacements.${language}.classId`, id], [`coursePlacements.${language}.classRecordId`, id]);
    }
    for (const name of new Set([klass.name, klass.className].map(text).filter(Boolean))) {
      plans.push([`coursePlacements.${language}.className`, name]);
    }
  }

  for (const [field, value] of plans) {
    try {
      addSnapshotDocs(students, await db.collection("students").where(field, "==", value).get());
    } catch (error) {
      console.warn("class_reminder_roster_lookup_failed", { field, value, message: error?.message || String(error) });
    }
  }

  if (!students.size) {
    // Compatibility fallback for old student records that have no canonical class fields.
    // This only runs when a reminder is actually due, never on every five-minute scheduler tick.
    const snapshot = await db.collection("students").get();
    for (const docSnap of snapshot.docs || []) {
      const student = { id: docSnap.id, ...docSnap.data() };
      if (classes.some((klass) => studentBelongsToClass(student, klass))) {
        students.set(docSnap.id, student);
      }
    }
  }

  return [...students.values()];
}

async function runClassSessionReminderEmailJob({
  admin, db, runtimeConfig = {}, now = new Date(), fetchImpl = fetch,
} = {}) {
  const nowDate = asDate(now) || new Date();
  const communication = runtimeConfig.communication || {};
  const graceMinutes = communication.class_reminder_grace_minutes
    || process.env.CLASS_REMINDER_GRACE_MINUTES
    || DEFAULT_GRACE_MIN;
  const sessions = await loadReminderSessionWindow({ db, now: nowDate, graceMinutes });
  if (!sessions.length) {
    const emptyAutoOpen = { due: 0, opened: 0, refreshed: 0, results: [] };
    console.log("class_session_reminder_job_complete", {
      candidateSessions: 0,
      candidateClasses: 0,
      rosterDocs: 0,
      due: 0,
      sent: 0,
      autoOpened: 0,
    });
    return { due: 0, sent: 0, autoOpen: emptyAutoOpen, results: [] };
  }
  const classes = await loadClassesForSessions(db, sessions);
  const autoOpen = await runAutoOpenCheckins({
    admin,
    db,
    classes,
    sessions: dedupeSessions(sessions, classes),
    runtimeConfig,
    now: nowDate,
  });
  const due = findDueSessionReminders({
    sessions,
    classes,
    now: nowDate,
    graceMinutes,
  });
  const dueClasses = [...new Map(due.map((item) => {
    const klass = resolveClassForSession(item.session, classes);
    return klass ? [klass.id, klass] : null;
  }).filter(Boolean)).values()];
  const students = due.length ? await loadStudentsForDueClasses(db, dueClasses) : [];
  const config = resolveWebhookConfig(runtimeConfig);
  const results = [];

  for (const item of due) {
    try {
      results.push({
        sessionId: text(item.session.id),
        leadMin: item.leadMin,
        ok: true,
        ...await processReminder({
          admin,
          db,
          due: item,
          classes,
          students,
          config,
          now: nowDate,
          fetchImpl,
          runtimeConfig,
        }),
      });
    } catch (error) {
      console.error("class_session_reminder_failed", {
        sessionId: text(item.session.id),
        leadMin: item.leadMin,
        message: error?.message || String(error),
      });
      results.push({
        sessionId: text(item.session.id), leadMin: item.leadMin,
        ok: false, sent: 0, error: error?.message || String(error),
      });
    }
  }

  const sent = results.reduce((sum, result) => sum + Number(result.sent || 0), 0);
  console.log("class_session_reminder_job_complete", {
    candidateSessions: sessions.length,
    candidateClasses: classes.length,
    rosterDocs: students.length,
    due: due.length,
    sent,
    autoOpened: autoOpen.opened,
  });
  return { due: due.length, sent, autoOpen, results };
}

function createClassSessionReminderEmailJob({ admin, db, onSchedule, runtimeConfig = {} }) {
  return onSchedule({
    schedule: "*/5 10-20 * * 1-5",
    timeZone: TZ,
    retryCount: 1,
  }, async () => runClassSessionReminderEmailJob({ admin, db, runtimeConfig }));
}

async function sendManualClassReminder({ admin, db, classId, sessionId, runtimeConfig, now = new Date(), fetchImpl = fetch }) {
  const [classDoc, sessionDoc] = await Promise.all([
    db.collection("classes").doc(classId).get(),
    db.collection("classSessions").doc(sessionId).get(),
  ]);
  if (!classDoc.exists || !sessionDoc.exists) throw new Error("Class or session not found.");
  const klass = { ...classDoc.data(), id: classId };
  const session = { ...sessionDoc.data(), id: sessionId };
  if (!sessionBelongsToAttendanceClass(session, klass, classId)) throw new Error("Session does not belong to this class.");
  if (isSuppressedSession(session) || sessionEnd(session)?.getTime() <= now.getTime()) throw new Error("This session can no longer receive a reminder.");
  const students = await loadStudentsForDueClasses(db, [klass]);
  return processReminder({
    admin, db, due: { session, leadMin: DEFAULT_LEADS[0], manual: true }, classes: [klass], students,
    config: resolveWebhookConfig(runtimeConfig), now, runtimeConfig, fetchImpl,
  });
}

module.exports = {
  createClassSessionReminderEmailJob,
  sendManualClassReminder,
  loadStudentsForDueClasses,
  studentBelongsToClass,
  isActiveStudent,
  runClassSessionReminderEmailJob,
  _test: {
    activeClassRoster,
    applyAttendanceSessionMetadata,
    assignmentIds,
    buildCheckinUrl,
    buildReminderMessage,
    dedupeSessions,
    findDueSessionReminders,
    formatTime24,
    isHolidayClosed,
    isSuppressedSession,
    loadAttendanceSession,
    normalizeLeads,
    officialSessionId,
    processReminder,
    resolveCheckinBaseUrl,
    resolveClassForSession,
    resolveClassWebhookConfig,
    resolveWebhookConfig,
    rowForReminder,
    studentBelongsToClass,
    topicForSession,
    zoomDetails,
  },
};
