import test from "node:test";
import assert from "node:assert/strict";
import { buildAttendanceManualDrafts, attendanceZoomDetails } from "../src/utils/attendanceManualDrafts.js";

const fixture = {
  rows: [{ email: " ONE@example.com " }, { email: "one@example.com" }, { email: "two@example.com" }, { email: "bad@example.com?bcc=evil@example.com" }, {}],
  className: "A2 Dortmund", dateLabel: "14 December 2026", timeLabel: "19:00–20:00", topic: "Übung",
  checkinUrl: "https://admin.falowen.app/checkin?classId=a&sessionId=b",
  zoom: { url: "https://zoom.us/j/123456789?pwd=a&x=b", meetingId: "123456789", passcode: "a&b" },
};

test("both drafts contain only BCC recipients and preserve exact check-in and Zoom links", () => {
  const drafts = buildAttendanceManualDrafts(fixture);
  assert.deepEqual(drafts.emails, ["one@example.com", "two@example.com"]);
  for (const draft of [drafts.reminder, drafts.invitation]) {
    const url = new URL(draft.href);
    assert.equal(url.protocol, "mailto:");
    assert.equal(url.pathname, "");
    assert.equal(url.searchParams.get("bcc"), "one@example.com,two@example.com");
    assert.equal(url.searchParams.has("to"), false);
    assert.equal(url.searchParams.has("cc"), false);
    assert.equal(url.searchParams.get("subject"), draft.subject);
    assert.equal(url.searchParams.get("body"), draft.body);
    for (const value of [fixture.className, fixture.dateLabel, fixture.timeLabel, fixture.topic, fixture.checkinUrl, fixture.zoom.url, fixture.zoom.meetingId, fixture.zoom.passcode]) assert.ok(draft.body.includes(value));
  }
  assert.notEqual(drafts.reminder.subject, drafts.invitation.subject);
});

test("no recipients or missing check-in link produces no manual mailto", () => {
  for (const override of [{ rows: [] }, { checkinUrl: "" }]) {
    const drafts = buildAttendanceManualDrafts({ ...fixture, ...override });
    assert.equal(drafts.reminder.href, "");
    assert.equal(drafts.invitation.href, "");
  }
});

test("Zoom profile precedence matches class reminder policy and never falls back from a private profile", () => {
  const legacy = { zoomUrl: fixture.zoom.url, zoomMeetingId: "123456789", zoomPasscode: "legacy" };
  const profile = { joinUrl: "https://zoom.us/j/987654321", meetingId: "987654321", passcode: "private" };
  assert.equal(attendanceZoomDetails(legacy, profile).url, fixture.zoom.url);
  assert.equal(attendanceZoomDetails({}, profile).url, profile.joinUrl);
  const privateClass = { ...legacy, zoomProfileId: "private-class:a" };
  assert.deepEqual(attendanceZoomDetails(privateClass, profile), { url: profile.joinUrl, meetingId: profile.meetingId, passcode: profile.passcode });
  assert.deepEqual(attendanceZoomDetails(privateClass), { url: "", meetingId: "", passcode: "" });
  assert.equal(attendanceZoomDetails({zoomUrl: "javascript:alert(1)"}).url, "");
});

test("a missing Zoom configuration does not invent a link", () => {
  const drafts = buildAttendanceManualDrafts({ ...fixture, zoom: {} });
  assert.ok(drafts.invitation.body.includes(fixture.checkinUrl));
  assert.ok(!drafts.invitation.body.includes("Join Zoom meeting:"));
});
