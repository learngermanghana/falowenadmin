import { waitingRoomApprovedAssignmentTrack } from "../src/utils/waitingRoomDayMusic.js";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { requestCheckinInvitations } from "../src/services/checkinInvitationService.js";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("display does not hide waiting music behind the teacher controls", () => {
  const source = read("../src/pages/CheckinDisplayPage.jsx");
  assert.match(source, /!teacherPanelOpen && !actualEndedAt[^\n]*Start waiting music/);
  assert.match(source, /const waitingSongTitle = [^;]*curatedDayMusic\?\.title/);
  assert.match(source, /getCuratedMusicByAssignment\(effectiveAssignmentId\) \|\| getCuratedMusicForSession/);
});

test("display invites require the administrator, explicit confirmation and the non-projector view", () => {
  const source = read("../src/pages/CheckinDisplayPage.jsx");
  assert.match(source, /canSendInvitation = role === "admin".*\n[^;]*!displayFullscreen/);
  assert.match(source, /\{teacherPanelOpen \? \([\s\S]*\{canSendInvitation \? <button/);
  assert.match(source, /if \(!window\.confirm\([^\n]+\) return;/);
  const api = read("../api/checkin-invitations.js");
  assert.ok(api.indexOf("await verifyFirebaseAdminUser(") < api.indexOf('stage = "recipient-lookup"'));
  assert.match(api, /expectedDate !== localDate\(starts\)/);
  assert.match(api, /expectedAssignment\.toUpperCase\(\) !== assignmentId\.toUpperCase\(\)/);
  assert.ok(api.indexOf("expectedDate !== localDate(starts)") < api.indexOf('stage = "recipient-lookup"'));
});

test("invitation client uses the existing authenticated endpoint and passes the display date and lesson", async (t) => {
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, "/api/checkin-invitations");
    assert.equal(options.method, "POST");
    assert.equal(options.headers.Authorization, "Bearer synthetic-token");
    assert.deepEqual(JSON.parse(options.body), { classId: "test-class", sessionId: "test-session", sessionDate: "2026-12-16", assignmentId: "A2-7.18" });
    return new Response(JSON.stringify({ ok: true, sent: 1, skipped: 0 }), { status: 200 });
  });
  const result = await requestCheckinInvitations({ getIdToken: async () => "synthetic-token" }, {
    classId: "test-class", sessionId: "test-session", sessionDate: "2026-12-16", assignmentId: "A2-7.18",
  });
  assert.equal(result.sent, 1);
});


test("A2 Day 18 waiting room uses the approved replacement only for the matching assignment", () => {
  assert.equal(waitingRoomApprovedAssignmentTrack(" a2-7.18 ").title, "Ein neues Leben");
  assert.match(waitingRoomApprovedAssignmentTrack("A2-7.18").audioUrl, /track=r2-a2-day-18-b64_/);
  assert.equal(waitingRoomApprovedAssignmentTrack("A2-7.19"), null);
});
