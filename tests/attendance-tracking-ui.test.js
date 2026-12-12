import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const overviewPath = new URL("../src/pages/AttendanceOverviewPage.jsx", import.meta.url);
const trackerPath = new URL("../src/components/ClassAttendanceTracker.jsx", import.meta.url);
const studentsPath = new URL("../src/components/LiveClassStudentsPanel.jsx", import.meta.url);
const bccPanelPath = new URL("../src/components/AttendanceBccEmailPanel.jsx", import.meta.url);
const bccPatchPath = new URL("../scripts/patchAttendanceBccEmailTemplates.mjs", import.meta.url);
const servicePath = new URL("../src/services/attendanceAnalyticsService.js", import.meta.url);
const attendanceServicePath = new URL("../src/services/attendanceService.js", import.meta.url);

async function source(path) {
  return readFile(path, "utf8");
}

test("Attendance overview uses active Live Classes and provides a tracker sub-tab", async () => {
  const overview = await source(overviewPath);
  assert.match(overview, /listClassCohorts/);
  assert.match(overview, /listClassSessions/);
  assert.match(overview, /Weekly timetable:/);
  assert.match(overview, /Loading next class/);
  assert.match(overview, /isActiveLiveClass/);
  assert.match(overview, /Active classes/);
  assert.match(overview, /Attendance tracker/);
  assert.match(overview, /ClassAttendanceTracker/);
  assert.match(overview, /View attendance tracker/);
  assert.match(overview, /Class shown in tracker/);
  assert.match(overview, /Track QR check-ins, manual attendance, late arrivals and absence patterns/);
  assert.match(overview, /id="attendance-tracker-panel"/);
  assert.match(overview, /aria-controls="attendance-tracker-panel"/);
  assert.doesNotMatch(overview, /listClasses\(/);
  assert.doesNotMatch(overview, /Show archived completed classes/);
});

test("Attendance overview uses the authoritative communication health panel", async () => {
  const overview = await source(overviewPath);
  assert.match(overview, /AttendanceCommunicationHealthPanel/);
  assert.match(overview, /classId=\{classRecordKey\(selectedTrackerClass\)\}/);
  assert.doesNotMatch(overview, /loadAttendanceEmailSettings/);
  assert.doesNotMatch(overview, /Attendance email:/);
});

test("attendance session provides BCC backup drafts for starting soon and cancellation", async () => {
  const [panel, patch] = await Promise.all([
    source(bccPanelPath),
    source(bccPatchPath),
  ]);
  assert.match(panel, /mailto:\?bcc=/);
  assert.match(panel, /Class starting soon:/);
  assert.match(panel, /Class cancelled:/);
  assert.match(panel, /Student addresses are placed in BCC/);
  assert.match(panel, /Copy BCC email list/);
  assert.match(panel, /Copy starting-soon message/);
  assert.match(panel, /Copy cancellation message/);
  assert.match(patch, /AttendanceBccEmailPanel/);
  assert.match(patch, /CanonicalAttendancePageV3\.jsx/);
});

test("class tracker provides check-in visibility, alerts, filters and CSV", async () => {
  const tracker = await source(trackerPath);
  assert.match(tracker, /Refresh check-ins/);
  assert.match(tracker, /Checked in today/);
  assert.match(tracker, /Missing today/);
  assert.match(tracker, /Consecutive absence alerts/);
  assert.match(tracker, /Student attendance summary/);
  assert.match(tracker, /Session register/);
  assert.match(tracker, /Detailed attendance data/);
  assert.match(tracker, /Export filtered CSV/);
  assert.match(tracker, /Check-in time/);
});

test("Live Classes student profile shows attendance history", async () => {
  const students = await source(studentsPath);
  assert.match(students, /loadClassAttendanceAnalytics/);
  assert.match(students, /Attendance history/);
  assert.match(students, /Sessions held/);
  assert.match(students, /Consecutive absences/);
  assert.match(students, /Last check-in/);
  assert.match(students, /QR scans and manual attendance/);
});

test("analytics loader merges saved attendance and QR check-ins", async () => {
  const [service, attendanceService] = await Promise.all([
    source(servicePath),
    source(attendanceServicePath),
  ]);
  assert.match(service, /loadAttendanceFromFirestore/);
  assert.match(service, /listClassCheckins/);
  assert.match(service, /buildAttendanceAnalytics/);
  assert.match(attendanceService, /collectionGroup\(db, "checkins"\)/);
  assert.match(attendanceService, /listClassCheckinsBySessionPaths/);
});

test("attendance reminders have persistent feedback, a deadline and an admin-only current-roster BCC fallback", async () => {
  const page = await source(new URL("../src/pages/CanonicalAttendancePageV3.jsx", import.meta.url));
  assert.match(page, /disabled=\{Boolean\(reminderBlockReason\)\} onClick=\{sendClassReminder\}/);
  assert.match(page, /if \(isStaff \|\| !klass \|\| !selected \|\| reminderBlockReason\) return/);
  assert.match(page, /Promise\.race\(/);
  assert.match(page, /controller\.abort\(\)/);
  assert.match(page, /Delivery is unknown/);
  assert.match(page, /window\.clearTimeout\(timer\)/);
  assert.match(page, /reminderDiagnostic\?\.key === checkinKey/);
  assert.match(page, /\{!isStaff && <AttendanceBccEmailPanel[\s\S]*?rows=\{reminderRoster\}/);
  assert.match(page, /setReminderRoster\(students\)/);
});
