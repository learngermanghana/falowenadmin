const text = value => String(value || "").trim();
const terminal = new Set(["completed", "complete", "done", "cancelled", "canceled", "superseded", "deleted"]);

export function attendanceStatusUrl(openUrl, origin) {
  const url = new URL(openUrl, origin);
  if (!/\/openSession\/?$/.test(url.pathname)) throw new Error("Invalid attendance API URL.");
  url.pathname = url.pathname.replace(/\/openSession\/?$/, "/checkinStatus");
  return url;
}

export function recoveryStatus(data = {}) {
  const completed = ["completed", "complete", "done"].includes(text(data.sessionStatus || data.status).toLowerCase());
  return { open: !completed && data.status === "open" && data.opened === true,
    wasOpened: Boolean(data.opened || Number(data.openFrom) > 0), completed };
}

export function recoverableAttendanceSession(session = {}, saved = {}, today = "") {
  if (session.superseded || terminal.has(text(session.status).toLowerCase())) return false;
  return text(session.status).toLowerCase() === "live"
    || Boolean(saved.opened && !terminal.has(text(saved.sessionStatus).toLowerCase()))
    || Boolean(today && text(saved.date) === today && saved.openFrom);
}

export function selectRecoveredSession(sessions, saved, requestedId, today) {
  if (requestedId) return sessions.find(row => row.id === requestedId) || null;
  const matches = sessions.filter(row => recoverableAttendanceSession(row, saved[row.id], today));
  // Do not silently select another session when more than one is open.
  return matches.length === 1 ? matches[0] : null;
}
