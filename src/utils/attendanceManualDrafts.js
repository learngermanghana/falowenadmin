const clean = value => String(value ?? "").trim();

export function uniqueAttendanceEmails(rows = []) {
  return [...new Set(rows.map(row => clean(row?.email).toLowerCase()).filter(email => /^[^\s@,;?&<>]+@[^\s@,;?&<>]+\.[^\s@,;?&<>]+$/.test(email)))];
}

export function attendanceZoomDetails(klass = {}, profile = {}) {
  const privateProfile = clean(klass.zoomProfileId).startsWith("private-class:");
  const raw = clean(privateProfile ? profile.url || profile.joinUrl : klass.zoomUrl || klass.zoomLink || klass.meetingUrl || klass.joinUrl || profile.joinUrl || profile.url || profile.zoomUrl);
  let url = "";
  try { const candidate = new URL(raw); if (candidate.protocol === "https:" && !candidate.username && !candidate.password) url = candidate.href; } catch {}
  return {
    url,
    meetingId: clean(privateProfile ? profile.meetingId : klass.zoomMeetingId || klass.meetingId || profile.meetingId || profile.zoomMeetingId),
    passcode: clean(privateProfile ? profile.passcode : klass.zoomPasscode || klass.passcode || profile.passcode || profile.zoomPasscode),
  };
}

export function attendanceBccMailto(emails, subject, body) {
  if (!emails.length) return "";
  return `mailto:?bcc=${emails.map(encodeURIComponent).join(",")}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildAttendanceManualDrafts({ rows = [], className, dateLabel, timeLabel, topic, checkinUrl, zoom = {} }) {
  const emails = uniqueAttendanceEmails(rows);
  const details = [`Class: ${className}`, `Date: ${dateLabel}`, `Time: ${timeLabel}`, `Topic: ${topic}`];
  const links = [
    ...(checkinUrl ? ["", "Check in:", checkinUrl] : []),
    ...(zoom.url ? ["", "Join Zoom meeting:", zoom.url] : []),
    ...(zoom.meetingId ? [`Meeting ID: ${zoom.meetingId}`] : []),
    ...(zoom.passcode ? [`Passcode: ${zoom.passcode}`] : []),
  ];
  const draft = (subject, intro) => {
    const body = ["Hello students,", "", intro, "", ...details, ...links, "", "Regards,", "Learn Language Education Academy / Falowen"].join("\n");
    return { subject, body, href: checkinUrl ? attendanceBccMailto(emails, subject, body) : "" };
  };
  return { emails, reminder: draft(`Class starting soon: ${className}`, "Your class is starting soon. Please check in when it opens and join the lesson on time."), invitation: draft(`Check-in is open: ${className}`, "Check-in is now open. Please check in and join your class.") };
}
