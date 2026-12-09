import test from "node:test";
import assert from "node:assert/strict";
import { buildClassUrl, calculateClassEndDate, calculateClassProgress, calculateCountdown, generateSessionOccurrences, getEffectiveClassEndDate, resolveChapterDictionary, selectNextSession, sessionStatusDoesNotArchiveClass, shouldSendReminderForSession, slugifyClassName, zonedLocalToUtcIso } from "../src/utils/liveClassScheduling.js";

test("Ghana timezone conversion stores UTC without one-hour shift", () => {
  assert.equal(zonedLocalToUtcIso("2026-06-20", "09:00", "Africa/Accra"), "2026-06-20T09:00:00.000Z");
});

test("cancelled sessions do not appear as next sessions", () => {
  const next = selectNextSession([
    { startsAt: "2026-06-20T09:00:00.000Z", status: "cancelled" },
    { startsAt: "2026-06-27T09:00:00.000Z", status: "scheduled" },
  ], new Date("2026-06-19T00:00:00.000Z"));
  assert.equal(next.startsAt, "2026-06-27T09:00:00.000Z");
});

test("generated sessions are deterministic for idempotent writes", () => {
  const input = { classId: "abc", startDate: "2026-06-01", endDate: "2026-06-30", timezone: "Africa/Accra", scheduleRules: [{ day: "Sat", startTime: "09:00", durationMinutes: 120 }] };
  assert.deepEqual(generateSessionOccurrences(input), generateSessionOccurrences(input));
  assert.equal(new Set(generateSessionOccurrences(input).map((s) => s.id)).size, generateSessionOccurrences(input).length);
});

test("session generation accepts the canonical class document id", () => {
  const sessions = generateSessionOccurrences({
    id: "a1-munich",
    startDate: "2026-07-01",
    endDate: "2026-07-08",
    timezone: "Africa/Accra",
    scheduleRules: [{ day: "Wed", startTime: "18:00", durationMinutes: 60 }],
  });
  assert.equal(sessions[0].classId, "a1-munich");
  assert.match(sessions[0].id, /^a1-munich_/);
});

test("class remains active after an individual session completes", () => {
  assert.equal(sessionStatusDoesNotArchiveClass("active", "completed"), "active");
});

test("countdown calculation returns days hours and minutes", () => {
  assert.deepEqual(calculateCountdown("2026-06-21T10:30:00.000Z", "2026-06-20T09:00:00.000Z"), { totalMs: 91800000, days: 1, hours: 1, minutes: 30 });
});

test("calendar cancellation and rescheduling sequence data can be represented", () => {
  const cancelled = { uid: "stable", status: "cancelled", sequence: 2 };
  const rescheduled = { uid: "stable", startsAt: "2026-06-21T09:00:00.000Z", sequence: 3 };
  assert.equal(cancelled.uid, rescheduled.uid);
  assert.equal(cancelled.status, "cancelled");
  assert.equal(rescheduled.sequence, 3);
});

test("reminders are not sent for cancelled sessions", () => {
  assert.equal(shouldSendReminderForSession({ status: "cancelled" }), false);
  assert.equal(shouldSendReminderForSession({ status: "scheduled" }), true);
});

test("automatic URL generation is stable from slug", () => {
  assert.equal(slugifyClassName("A1 Dortmund Klasse"), "a1-dortmund-klasse");
  assert.equal(buildClassUrl({ slug: "a1-dortmund-klasse" }), "/classes/a1-dortmund-klasse");
});

test("chapter dictionary resolution loads titles by IDs", () => {
  const chapters = resolveChapterDictionary("A1", ["1.1"]);
  assert.equal(chapters[0].en, "Personal Pronouns and Verb Conjugation");
});


test("effective class end date prefers session-derived, then stored, then session fallback", () => {
  const sessions = [
    { startsAt: "2026-08-01T09:00:00.000Z", status: "scheduled" },
    { startsAt: "2026-08-08T09:00:00.000Z", status: "cancelled" },
  ];

  assert.equal(getEffectiveClassEndDate({ sessionDerivedEndDate: "2026-07-30", endDate: "2026-07-15" }, sessions), "2026-07-30");
  assert.equal(getEffectiveClassEndDate({ endDate: "2026-07-15" }, sessions), "2026-07-15");
  assert.equal(getEffectiveClassEndDate({}, sessions), "2026-08-01");
});

test("progress ignores cancelled sessions", () => {
  assert.equal(calculateClassProgress([{ status: "completed" }, { status: "scheduled" }, { status: "cancelled" }]), 50);
});

test("progress counts scheduled sessions that have already started", () => {
  const sessions = [
    { status: "scheduled", startsAt: "2026-06-20T09:00:00.000Z" },
    { status: "scheduled", startsAt: "2026-06-22T09:00:00.000Z" },
    { status: "scheduled", startsAt: "2026-06-28T09:00:00.000Z" },
    { status: "cancelled", startsAt: "2026-06-21T09:00:00.000Z" },
  ];
  assert.equal(calculateClassProgress(sessions, new Date("2026-06-26T12:00:00.000Z")), 67);
});

test("progress remains zero before the first class starts", () => {
  const sessions = [
    { status: "scheduled", startsAt: "2026-06-27T09:00:00.000Z" },
    { status: "scheduled", startsAt: "2026-06-28T09:00:00.000Z" },
  ];
  assert.equal(calculateClassProgress(sessions, new Date("2026-06-26T12:00:00.000Z")), 0);
});

test("calculates class end date from course dictionary and weekly schedule", () => {
  assert.equal(calculateClassEndDate({
    levelId: "A1",
    startDate: "2026-06-20",
    scheduleRules: [{ day: "Sat", startTime: "09:00", durationMinutes: 120 }],
  }), "2026-12-19");
});

test("calculates class end date using multiple weekly sessions", () => {
  assert.equal(calculateClassEndDate({
    levelId: "A2",
    startDate: "2026-06-22",
    scheduleRules: [
      { day: "Mon", startTime: "18:00", durationMinutes: 120 },
      { day: "Wed", startTime: "18:00", durationMinutes: 120 },
    ],
  }), "2026-09-23");
});



test("calculates A2 end date to include all 28 sessions when a teaching day is closed", () => {
  assert.equal(calculateClassEndDate({
    levelId: "A2",
    startDate: "2026-06-01",
    scheduleRules: [
      { day: "Mon", startTime: "19:00", durationMinutes: 120 },
      { day: "Tue", startTime: "19:00", durationMinutes: 120 },
      { day: "Wed", startTime: "19:00", durationMinutes: 120 },
    ],
    excludedDates: ["2026-06-22"],
  }), "2026-08-04");
});

test("session generation rejects duplicate weekly date/time rules", () => {
  assert.throws(() => generateSessionOccurrences({
    classId: "abc",
    startDate: "2026-06-01",
    endDate: "2026-06-30",
    timezone: "Africa/Accra",
    scheduleRules: [
      { day: "Thu", startTime: "06:00", durationMinutes: 60 },
      { day: "Thursday", startTime: "06:00", durationMinutes: 60 },
    ],
  }), /Duplicate schedule rule/);
});

test("A2 generation uses all 28 dictionary sessions even when an old record requested 26", () => {
  const sessions = generateSessionOccurrences({
    classId: "a2-munich",
    levelId: "A2",
    totalSessions: 26,
    startDate: "2026-06-01",
    endDate: "2026-12-31",
    timezone: "Africa/Accra",
    scheduleRules: [{ day: "Mon", startTime: "19:00", durationMinutes: 120 }],
  });
  assert.equal(sessions.length, 28);
});

test("B1 generation uses all 28 dictionary sessions even when an old record requested 26", () => {
  const sessions = generateSessionOccurrences({
    classId: "b1-munich",
    levelId: "B1",
    totalSessions: 26,
    startDate: "2026-06-01",
    endDate: "2026-12-31",
    timezone: "Africa/Accra",
    scheduleRules: [{ day: "Mon", startTime: "19:00", durationMinutes: 120 }],
  });
  assert.equal(sessions.length, 28);
});

test("Swahili A1 ends on the twentieth teaching day and skips school closures", () => {
  const monday = { day: "Mon", startTime: "09:15", durationMinutes: 90 };
  const thursday = { day: "Thu", startTime: "09:15", durationMinutes: 60 };
  const input = {
    classId: "kiswahili-arusha",
    language: "Swahili",
    levelId: "A1",
    startDate: "2026-10-26",
    scheduleRules: [monday, thursday],
    excludedDates: [],
  };

  assert.equal(calculateClassEndDate(input), "2026-12-31");
  assert.equal(calculateClassEndDate({ ...input, scheduleRules: [monday] }), "2027-03-08");
  const holidaySchedule = { ...input, excludedDates: ["2026-12-31"] };
  const endDate = calculateClassEndDate(holidaySchedule);
  assert.equal(endDate, "2027-01-04");
  assert.equal(generateSessionOccurrences({ ...holidaySchedule, endDate }).length, 20);
});

 test("international class wall times respect DST and reject ambiguous or missing local times", () => {
  assert.equal(zonedLocalToUtcIso("2027-01-18", "18:00", "Europe/Berlin"), "2027-01-18T17:00:00.000Z");
  assert.equal(zonedLocalToUtcIso("2027-07-19", "18:00", "Europe/Berlin"), "2027-07-19T16:00:00.000Z");
  assert.equal(zonedLocalToUtcIso("2027-07-19", "00:00", "Africa/Accra"), "2027-07-19T00:00:00.000Z");
  assert.throws(() => zonedLocalToUtcIso("2027-03-28", "02:30", "Europe/Berlin"), /does not exist/);
  assert.throws(() => zonedLocalToUtcIso("2027-10-31", "02:30", "Europe/Berlin"), /occurs twice/);
});
