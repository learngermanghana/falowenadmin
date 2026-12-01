import {
  addDoc,
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import { db } from "../firebase.js";
import { listClasses } from "./classesService.js";
import { listStudentsByClass } from "./studentsService.js";
import { cancelSession } from "./liveClassSessionDirectService.js";
import { belongsToSelectedClass } from "../utils/liveClassSessionOwnership.js";
import {
  deliveryFailureMessage,
  historyStatusBlocksDuplicate,
  receiptHasSuccessfulDelivery,
} from "../utils/communicationDelivery.js";
import { dispatchIntegrationEvent, fetchIntegrationHealth } from "./integrationEventService.js";

const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;
const HISTORY_LIMIT_DEFAULT = 30;

function normalize(value) {
  return String(value || "").trim();
}

function normalizeLower(value) {
  return normalize(value).toLowerCase().replace(/\s+/g, " ");
}

function boolToSheetValue(value) {
  return value ? "TRUE" : "FALSE";
}

function inferLevelFromText(value) {
  const match = normalize(value).match(/\b(A1|A2|B1|B2|C1|C2)\b/i);
  return match?.[1]?.toUpperCase() || "";
}

function inferCertificateLevel(input = {}) {
  const candidates = [
    input.certLevel,
    input.cert_level,
    input.level,
    input.classLevel,
    input.courseLevel,
    input.languageLevel,
    input.className,
    input.class,
    input.topic,
    input.announcement,
  ];

  for (const candidate of candidates) {
    const direct = normalize(candidate);
    if (/^(A1|A2|B1|B2|C1|C2)$/i.test(direct)) return direct.toUpperCase();
    const inferred = inferLevelFromText(direct);
    if (inferred) return inferred;
  }
  return "";
}

function inferDeliveryMode(input = {}) {
  const requestedMode = normalize(input.deliveryMode || input.delivery_mode).toLowerCase();
  if (["auto", "individual", "bcc_batch", "queue_only"].includes(requestedMode)) return requestedMode;
  return "auto";
}

function canUseBccFallback(input = {}) {
  const announcement = normalize(input.announcement).toLowerCase();
  const hasSingleEmailTarget = Boolean(normalize(input.email));

  if (input.attachCertificate) return false;
  if (hasSingleEmailTarget) return false;
  if (announcement.includes("{student_name}") || announcement.includes("student_name")) return false;

  return true;
}

function isClassCancellation(input = {}) {
  const topic = normalize(input.topic).toLowerCase();
  const action = normalize(input.liveClassAction || input.action).toLowerCase();
  return action === "cancel" || action === "cancel_class" || topic === "class cancellation";
}

function toDate(value) {
  if (!value) return null;
  if (typeof value?.toDate === "function") return value.toDate();
  if (typeof value?.toMillis === "function") return new Date(value.toMillis());
  if (typeof value === "object" && Number.isFinite(value.seconds)) {
    return new Date((Number(value.seconds) * 1000) + Math.round(Number(value.nanoseconds || 0) / 1000000));
  }
  const parsed = value instanceof Date ? value : new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function localDate(value, timezone = "Africa/Accra") {
  const date = toDate(value);
  if (!date) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: normalize(timezone) || "Africa/Accra",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function classAliases(klass = {}) {
  return [...new Set([
    klass.id,
    klass.classId,
    klass.name,
    klass.className,
    klass.slug,
  ].map(normalize).filter(Boolean))];
}

function classDisplayName(klass = {}) {
  return normalize(klass.name || klass.className || klass.classId || klass.id);
}

function findCommunicationClass(classes = [], value = "") {
  const target = normalize(value);
  if (!target) return null;
  return classes.find((klass) => classAliases(klass).includes(target)) || null;
}

function sessionStatus(session = {}) {
  return normalize(session.status || session.sessionStatus || "scheduled").toLowerCase();
}

function activeCancellationTarget(session = {}) {
  return !["cancelled", "canceled", "completed", "superseded", "deleted"].includes(sessionStatus(session))
    && session.superseded !== true;
}

function createdAtMs(value) {
  if (!value) return 0;
  if (typeof value?.toMillis === "function") return value.toMillis();
  if (typeof value?.toDate === "function") return value.toDate().getTime();
  if (typeof value === "object" && Number.isFinite(value.seconds)) return Number(value.seconds) * 1000;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? 0 : parsed.getTime();
}

function hashText(value) {
  const text = String(value || "");
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

function recipientKey(input = {}) {
  if (Array.isArray(input.recipientKeys) && input.recipientKeys.length) {
    return hashText(input.recipientKeys.map(normalizeLower).filter(Boolean).sort().join("|"));
  }
  return normalizeLower(input.email || input.studentId || input.studentCode || "");
}

export function buildAnnouncementFingerprint(input = {}, row = buildAnnouncementRow(input)) {
  const parts = [
    normalizeLower(row.topic),
    normalizeLower(row.announcement),
    normalizeLower(row.class),
    normalizeLower(row.date),
    normalizeLower(row.link),
    normalizeLower(row.cert_level),
    normalizeLower(input.recipientFilter || input.audienceMode || "all"),
    normalizeLower(input.sessionId || input.classSessionId),
    recipientKey(input),
  ];
  return `ann_${hashText(parts.join("||"))}`;
}

async function findRecentDuplicate(fingerprint, windowMs = DUPLICATE_WINDOW_MS) {
  if (!fingerprint) return null;
  try {
    const snap = await getDocs(query(collection(db, "announcements"), where("fingerprint", "==", fingerprint)));
    const cutoff = Date.now() - Math.max(0, Number(windowMs) || DUPLICATE_WINDOW_MS);
    const rows = snap.docs
      .map((item) => ({ id: item.id, ...item.data() }))
      .filter(historyStatusBlocksDuplicate)
      .filter((item) => createdAtMs(item.createdAt) >= cutoff)
      .sort((a, b) => createdAtMs(b.createdAt) - createdAtMs(a.createdAt));
    return rows[0] || null;
  } catch (error) {
    console.warn("Could not check communication duplicate history; continuing without blocking send.", error);
    return null;
  }
}

async function assertNotRecentDuplicate(input, row) {
  if (input.skipDuplicateGuard || isClassCancellation(input)) return;
  const fingerprint = buildAnnouncementFingerprint(input, row);
  const duplicate = await findRecentDuplicate(fingerprint, input.duplicateWindowMs);
  if (!duplicate) return;
  const error = new Error("This exact message was already sent to the same audience recently. Change the message/audience or wait before sending it again.");
  error.code = "duplicate_communication";
  error.duplicate = duplicate;
  throw error;
}

async function loadClassSessionsForCommunication(klass = {}) {
  const classId = normalize(klass.id || klass.classId);
  const aliases = classAliases(klass);
  const lookups = aliases.flatMap((identifier) => [
    ["classId", identifier],
    ["classRecordId", identifier],
    ["className", identifier],
  ]);
  const results = await Promise.allSettled(lookups.map(async ([field, identifier]) => {
    const snap = await getDocs(query(collection(db, "classSessions"), where(field, "==", identifier)));
    return snap.docs.map((item) => ({ id: item.id, ...item.data() }));
  }));
  const found = new Map();
  results.forEach((result) => {
    if (result.status !== "fulfilled") return;
    result.value.forEach((session) => {
      if (!belongsToSelectedClass(session, classId, aliases)) return;
      found.set(session.id, session);
    });
  });
  return [...found.values()];
}

async function prepareCommunicationCancellation(input = {}, row = {}) {
  const health = await fetchIntegrationHealth();
  if (!health?.integrations?.communication?.configured) {
    throw new Error("Class cancellation email delivery is not configured. The Live Classes session was not changed.");
  }

  const classes = await listClasses();
  const klass = findCommunicationClass(classes, row.class || input.className);
  if (!klass) {
    throw new Error("Select one actual class before cancelling. Level-wide and all-active broadcasts cannot cancel a Live Classes session.");
  }

  const classId = normalize(klass.id || klass.classId);
  if (!classId) throw new Error("The selected class has no permanent class document ID.");
  const timezone = normalize(klass.timezone) || "Africa/Accra";
  const sessions = await loadClassSessionsForCommunication(klass);
  const requestedSessionId = normalize(input.sessionId || input.classSessionId);
  const targetDate = normalize(row.date || input.date);
  const candidates = requestedSessionId
    ? sessions.filter((session) => normalize(session.id) === requestedSessionId && activeCancellationTarget(session))
    : sessions
      .filter(activeCancellationTarget)
      .filter((session) => localDate(session.startsAt, timezone) === targetDate)
      .sort((left, right) => (toDate(left.startsAt)?.getTime() || 0) - (toDate(right.startsAt)?.getTime() || 0));

  if (!candidates.length) {
    throw new Error(requestedSessionId
      ? "The selected Live Classes session no longer exists or is no longer active. Nothing was emailed."
      : `No active Live Classes session was found for ${classDisplayName(klass)} on ${targetDate}. Nothing was emailed.`);
  }
  if (candidates.length > 1) {
    throw new Error(`More than one Live Classes session exists for ${classDisplayName(klass)} on ${targetDate}. Select the exact lesson so Falowen can use its permanent Firestore document ID. Nothing was emailed.`);
  }

  const session = candidates[0];
  const reason = normalize(input.cancellationReason || input.reason || input.announcement) || "Class cancelled from Communication page.";
  const result = await cancelSession(session.id, {
    classId,
    reason,
    adminId: normalize(input.adminId) || "communication-page",
  });

  await setDoc(doc(db, "attendance", classId, "sessions", session.id), {
    classId,
    classSessionId: session.id,
    opened: false,
    closed: true,
    autoOpened: false,
    closedBy: normalize(input.adminId) || "communication-page",
    closedAt: serverTimestamp(),
    sessionStatus: "cancelled",
    remindersSuppressed: true,
    updatedAt: serverTimestamp(),
  }, { merge: true });

  const students = await listStudentsByClass(classDisplayName(klass)).catch(() => []);
  const recipientKeys = new Set(students.map((student) => normalize(student.email || student.contactEmail || student.id)).filter(Boolean));
  return {
    classId,
    className: classDisplayName(klass),
    sessionId: session.id,
    session,
    recipientCount: recipientKeys.size,
    result,
  };
}

export function buildAnnouncementRow(input = {}) {
  const rowDate = normalize(input.date) || new Date().toISOString().slice(0, 10);
  const deliveryMode = inferDeliveryMode(input);

  return {
    announcement: normalize(input.announcement),
    class: normalize(input.className),
    date: rowDate,
    link: normalize(input.link),
    topic: normalize(input.topic),
    email: normalize(input.email),
    attach_certificate: boolToSheetValue(Boolean(input.attachCertificate)),
    cert_level: inferCertificateLevel(input),
    // The Announcements Apps Script owns the branded HTML/email layout.
    // Ordinary Admin messages must not inherit unrelated progress/review cards.
    email_type: normalize(input.emailType || input.email_type) || "general",
    subject: normalize(input.subject || input.topic),
    show_progress: boolToSheetValue(input.showProgress === true),
    show_review: boolToSheetValue(input.showReview === true),
    show_app_button: boolToSheetValue(input.showAppButton !== false),
    show_class: boolToSheetValue(input.showClass !== false),
    show_date: boolToSheetValue(input.showDate !== false),
    link_label: normalize(input.linkLabel || input.link_label),
    delivery_mode: deliveryMode,
    allow_bcc_fallback: boolToSheetValue(deliveryMode !== "individual" && canUseBccFallback(input)),
  };
}

async function writeCommunicationHistory(input, row, receipt, extra = {}) {
  const fingerprint = extra.fingerprint || buildAnnouncementFingerprint(input, row);
  const status = extra.status || (
    receipt?.sheet?.success
      ? receipt.sheet.unverified ? "unverified" : "sent"
      : "failed"
  );
  const recipientCount = Number(extra.recipientCount ?? input.recipientCount ?? (row.email ? 1 : 0)) || 0;

  const payload = {
    ...row,
    fingerprint,
    communicationHistory: true,
    ...(input.holidayKey ? { holidayKey: input.holidayKey, integrationEventId: receipt?.sheet?.integrationEventId || input.integrationEventId || "" } : {}),
    audienceMode: normalize(extra.audienceMode || input.audienceMode || input.recipientFilter || (row.email ? "individual" : "class")),
    recipientFilter: normalize(extra.recipientFilter || input.recipientFilter),
    recipientCount,
    successCount: Number(extra.successCount ?? (status === "sent" || status === "unverified" ? recipientCount : 0)) || 0,
    failureCount: Number(extra.failureCount || 0) || 0,
    deliveryStatus: status,
    classId: normalize(extra.classId || input.classId),
    classSessionId: normalize(extra.sessionId || input.sessionId || input.classSessionId),
    sessionLabel: normalize(extra.sessionLabel || input.sessionLabel),
    liveClassAction: normalize(extra.liveClassAction || input.liveClassAction),
    createdAt: new Date().toISOString(),
  };

  const saved = await addDoc(collection(db, "announcements"), payload);
  return { id: saved.id, ...payload };
}

export async function listCommunicationHistory({ limit = HISTORY_LIMIT_DEFAULT } = {}) {
  const snap = await getDocs(collection(db, "announcements"));
  return snap.docs
    .map((item) => ({ id: item.id, ...item.data() }))
    .sort((a, b) => createdAtMs(b.createdAt) - createdAtMs(a.createdAt))
    .slice(0, Math.max(1, Number(limit) || HISTORY_LIMIT_DEFAULT));
}

export async function saveAnnouncementRow(input = {}) {
  const row = buildAnnouncementRow(input);
  await assertNotRecentDuplicate(input, row);

  const cancellation = isClassCancellation(input)
    ? await prepareCommunicationCancellation(input, row)
    : null;

  const receipt = {
    row,
    ...(cancellation ? { liveClass: cancellation } : {}),
    sheet: {
      attempted: true,
      success: false,
      message: "Pending integration dispatch.",
      unverified: false,
    },
    firestore: {
      attempted: !input.skipHistory,
      success: Boolean(input.skipHistory),
      message: input.skipHistory ? "Grouped history will be saved by the caller." : "Pending",
    },
  };

  try {
    const integration = await dispatchIntegrationEvent({
      type: Boolean(input.attachCertificate) ? "certificate.send" : "communication.send",
      rows: [row],
      eventId: normalize(input.integrationEventId),
      metadata: {
        source: input.holidayKey ? "holiday" : "communication",
        holidayKey: normalize(input.holidayKey),
        classId: normalize(input.classId),
        sessionId: normalize(input.sessionId || input.classSessionId),
        studentId: normalize(input.studentId),
      },
    });
    receipt.sheet.success = true;
    receipt.sheet.integrationEventId = integration.event?.id || "";
    const responseBody = integration.receipt || {};
    if (cancellation) {
      const reportedRecipients = Number(responseBody?.recipientCount || responseBody?.recipients || 0);
      const recipientCount = reportedRecipients > 0 ? reportedRecipients : cancellation.recipientCount;
      receipt.sheet.message = `Class cancelled successfully. The timetable was updated, reminders were stopped, check-in was closed, and the cancellation email request was accepted${recipientCount ? ` for ${recipientCount} students` : ""}.`;
    } else {
      receipt.sheet.message = "Communication accepted by the Falowen communication worker.";
    }
  } catch (error) {
    receipt.sheet.success = false;
    receipt.sheet.message = String(error?.message || "Communication delivery failed.");
  }

  if (!input.skipHistory) {
    try {
      const history = await writeCommunicationHistory(input, row, receipt, {
        classId: cancellation?.classId,
        sessionId: cancellation?.sessionId,
        recipientCount: cancellation?.recipientCount ?? input.recipientCount,
        liveClassAction: cancellation ? "cancelled" : input.liveClassAction,
        ...(input.holidayKey && receipt.sheet.success ? { status: "queued" } : {}),
      });
      receipt.firestore.success = true;
      receipt.firestore.message = "Saved to communication history.";
      receipt.history = history;
    } catch (error) {
      receipt.firestore.success = false;
      receipt.firestore.message = String(error?.message || "Communication history save failed.");
    }
  }

  if (!receipt.sheet.success) {
    const saveError = new Error(receipt.sheet.message || "Announcement delivery failed.");
    saveError.receipt = receipt;
    throw saveError;
  }

  return receipt;
}

// One verified webhook request for a multi-class broadcast. Sending each
// class in parallel can contend on the single Apps Script lock and retry
// individual classes after only part of the audience was accepted.
export async function saveAnnouncementRows(inputs = []) {
  if (!Array.isArray(inputs) || !inputs.length) {
    throw new Error("Select at least one announcement audience.");
  }
  if (inputs.length === 1) {
    const receipt = await saveAnnouncementRow(inputs[0]);
    return { acceptedRows: 1, requestedRows: 1, receipts: [receipt] };
  }

  const rows = inputs.map(buildAnnouncementRow);
  for (let index = 0; index < inputs.length; index += 1) {
    await assertNotRecentDuplicate(inputs[index], rows[index]);
  }
  const result = await dispatchIntegrationEvent({
    type: "communication.send",
    rows,
    metadata: { source: "communication", audienceGroups: rows.length },
  });
  const upstream = result.receipt || {};
  const receivedCount = Number(upstream.count);
  const acceptedRows = Number.isFinite(receivedCount) ? receivedCount : rows.length;
  if (acceptedRows < rows.length && !upstream.duplicate) {
    throw new Error(`The announcement sheet accepted only ${acceptedRows} of ${rows.length} class rows. Review System Events before retrying.`);
  }

  // A history failure does not turn an already accepted webhook into a
  // resendable failure. Per-class records remain useful for duplicate checks.
  await Promise.allSettled(inputs.map((input, index) =>
    writeCommunicationHistory(input, rows[index], {
      sheet: { success: true, unverified: false },
    }, { status: "queued" })
  ));
  return { acceptedRows: rows.length, requestedRows: rows.length, integrationEventId: result.event?.id || "" };
}

export async function saveAnnouncementBatch({ input = {}, recipients = [], recipientFilter = "all", session = null } = {}) {
  const unique = new Map();
  recipients.forEach((recipient) => {
    const email = normalizeLower(recipient.email || recipient.contactEmail);
    if (!email || unique.has(email)) return;
    unique.set(email, { ...recipient, email });
  });
  const targetRecipients = [...unique.values()];
  if (!targetRecipients.length) throw new Error("No students with valid email addresses match this audience.");

  const recipientKeys = targetRecipients.map((recipient) => recipient.email).sort();
  const groupInput = {
    ...input,
    email: "",
    recipientFilter,
    audienceMode: recipientFilter,
    recipientKeys,
    recipientCount: targetRecipients.length,
    sessionId: normalize(session?.id || session?.classSessionId || input.sessionId),
    sessionLabel: normalize(session?.title || session?.sessionLabel || input.sessionLabel),
  };
  const groupRow = buildAnnouncementRow(groupInput);
  await assertNotRecentDuplicate(groupInput, groupRow);
  const fingerprint = buildAnnouncementFingerprint(groupInput, groupRow);

  const settled = await Promise.allSettled(targetRecipients.map((recipient) => saveAnnouncementRow({
    ...input,
    email: recipient.email,
    studentId: normalize(recipient.id || recipient.studentCode),
    studentName: normalize(recipient.name || recipient.studentName),
    deliveryMode: "individual",
    skipDuplicateGuard: true,
    skipHistory: true,
  })));

  const successCount = settled.filter((result) => result.status === "fulfilled" && receiptHasSuccessfulDelivery(result.value)).length;
  const failures = settled
    .map((result, index) => {
      if (result.status === "rejected") {
        return {
          email: targetRecipients[index].email,
          name: normalize(targetRecipients[index].name),
          message: String(result.reason?.message || result.reason || "Delivery failed"),
        };
      }
      if (!receiptHasSuccessfulDelivery(result.value)) {
        return {
          email: targetRecipients[index].email,
          name: normalize(targetRecipients[index].name),
          message: deliveryFailureMessage(result.value),
        };
      }
      return null;
    })
    .filter(Boolean);
  const failureCount = failures.length;
  const status = failureCount === 0 ? "sent" : successCount > 0 ? "partial" : "failed";

  let history = null;
  try {
    history = await writeCommunicationHistory(groupInput, groupRow, {
      sheet: { success: successCount > 0, unverified: false },
    }, {
      fingerprint,
      status,
      recipientFilter,
      recipientCount: targetRecipients.length,
      successCount,
      failureCount,
      sessionId: groupInput.sessionId,
      sessionLabel: groupInput.sessionLabel,
      classId: normalize(input.classId),
    });
  } catch (error) {
    console.warn("Could not save grouped communication history.", error);
  }

  if (!successCount) {
    const error = new Error(`Message delivery failed for all ${targetRecipients.length} selected students.`);
    error.failures = failures;
    throw error;
  }

  return {
    recipientCount: targetRecipients.length,
    successCount,
    failureCount,
    failures,
    status,
    history,
  };
}
