import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { attendanceStatusUrl, recoveryStatus, recoverableAttendanceSession, selectRecoveredSession } from "../src/utils/attendanceSessionRecovery.js";
import { presenterSessionKey } from "../src/utils/presenterSessionIdentity.js";
const require = createRequire(import.meta.url);
const { presenterCompletionUpdates, sessionKey } = require("../functions/attendancePresenterCompletion.js");
const { sanitizeSession, activeForNext } = require("../functions/publicLiveClassApi.js");

test("refresh restores the exact open lesson even after its scheduled end", () => {
  const rows = [{ id: "lesson-a", status: "scheduled" }, { id: "lesson-b", status: "scheduled" }];
  const saved = { "lesson-a": { opened: true, openFrom: 1, date: "2026-12-08" } };
  assert.equal(selectRecoveredSession(rows, saved, "", "2026-12-08").id, "lesson-a");
  assert.equal(selectRecoveredSession(rows, saved, "lesson-a", "2026-12-08").id, "lesson-a");
  assert.equal(selectRecoveredSession(rows, saved, "lesson-b", "2026-12-08").id, "lesson-b");
  assert.equal(selectRecoveredSession(rows, { ...saved, "lesson-b": { opened: true } }, "", "2026-12-08"), null);
  assert.equal(recoverableAttendanceSession({ status: "completed" }, saved["lesson-a"], "2026-12-08"), false);
  assert.deepEqual(recoveryStatus({ status: "open", opened: true, openFrom: 1 }), { open: true, wasOpened: true, completed: false });
  assert.deepEqual(recoveryStatus({ status: "ended", opened: true, openFrom: 1 }), { open: false, wasOpened: true, completed: false });
  assert.deepEqual(recoveryStatus({ status: "closed", sessionStatus: "completed", opened: false, openFrom: 1 }), { open: false, wasOpened: true, completed: true });
  assert.equal(attendanceStatusUrl("/api/openSession", "https://admin.example").href, "https://admin.example/api/checkinStatus");
});

test("ending a refreshed session stops only its presenter and is safe to retry", () => {
  const date = "2026-12-08";
  const a = presenterSessionKey({ sessionDate: date, sessionId: "lesson-a", assignmentId: "A1-7" });
  const b = presenterSessionKey({ sessionDate: date, sessionId: "lesson-b", assignmentId: "A1-8" });
  assert.equal(sessionKey(date, "lesson-a", "A1-7"), a);
  const row = { sessionDate: date, assignmentId: "A1-7", classStartedAtMs: 1000, timerRunning: true, timerEndAt: 100000 };
  const klass = { presenterActiveSessionKey: b, presenterSessions: { [a]: row, [b]: { ...row, classStartSessionId: "lesson-b" } } };
  const patch = presenterCompletionUpdates(klass, "lesson-a", 6000, "timestamp");
  assert.equal(patch["presenterSessions." + a + ".classStatus"], "ended");
  assert.equal(patch["presenterSessions." + a + ".classDurationSeconds"], 5);
  assert.equal(patch["presenterSessions." + a + ".timerRunning"], false);
  assert.equal(patch["presenterSessions." + a + ".attendanceCompletionConfirmed"], true);
  assert.equal(Object.keys(patch).some(key => key.startsWith("presenterSessions." + b + ".")), false);
  assert.equal("presenterActiveSessionKey" in patch, false);
  const completed = { ...row, classEndedAtMs: 6000, attendanceCompletionConfirmed: true };
  assert.deepEqual(presenterCompletionUpdates({ presenterSessions: { [a]: completed } }, "lesson-a", 7000, "timestamp"), {});
});

test("manual end immediately removes a lesson from student next-class display", () => {
  const now = Date.parse("2026-12-08T18:30:00Z");
  const session = sanitizeSession({ id: "a", startsAt: "2026-12-08T18:00:00Z", endsAt: "2026-12-08T19:30:00Z", status: "completed", completedAt: "2026-12-08T18:30:00Z" }, { sessionStatus: "scheduled" });
  assert.equal(session.status, "completed");
  assert.equal(session.completedAt, "2026-12-08T18:30:00.000Z");
  assert.equal(activeForNext(session, now), false);
  assert.equal(activeForNext({ ...session, status: "scheduled" }, now), true);
});

test("canonical completion is not gated on presenter connectivity", () => {
  const source = readFileSync(new URL("../src/pages/CheckinDisplayPage.jsx", import.meta.url), "utf8");
  const end = source.slice(source.indexOf("const syncPresenterEnd"), source.indexOf("const handleEndClass"));
  assert.ok(end.indexOf("await completionRequest.request") < end.indexOf("await readPresenterLiveSession"));
  const attendance = readFileSync(new URL("../src/pages/CanonicalAttendancePageV3.jsx", import.meta.url), "utf8");
  assert.match(attendance, /attendanceStatusUrl\(openSessionApiUrl\(\)/);
  assert.match(attendance, /!canEndClass/);
  assert.doesNotMatch(attendance, /setSessionOpen\(false\)/);
});
