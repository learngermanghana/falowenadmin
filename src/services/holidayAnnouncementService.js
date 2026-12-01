import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../firebase.js";

export function holidayKey(holiday) {
  return `${holiday.countryCode || "GH"}_${holiday.date}`;
}

export function holidayEventId(holiday, row) {
  // Stable for the same holiday, message and audience, even across browsers.
  const input = JSON.stringify([holidayKey(holiday), row.className, row.subject, row.announcement]);
  return crypto.subtle.digest("SHA-256", new TextEncoder().encode(input)).then(bytes =>
    "holiday_" + Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2, "0")).join(""));
}

export async function loadHolidayAnnouncementEvents() {
  const snap = await getDocs(query(collection(db, "auditLogs"), where("request.metadata.source", "==", "holiday")));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export function holidayEvents(holiday, events) {
  return events.filter(e => e.request?.metadata?.holidayKey === holidayKey(holiday));
}

export function holidayNoticeLabel(holiday, events) {
  const related = holidayEvents(holiday, events);
  if (related.some(e => e.status === "processed")) return "Notice submitted — delivery unconfirmed";
  if (related.some(e => e.status === "dispatching")) return "Notice processing — check System Events";
  if (holiday.noticeStatus === "sent") return "Notice sent (legacy)";
  if (related.some(e => e.status === "failed")) return "Submission failed — review before retry";
  return "Email not sent";
}
