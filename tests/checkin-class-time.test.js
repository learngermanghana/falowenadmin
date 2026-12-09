import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {resolveCheckinZone,checkinZoneLabel,checkinTimestamp} from "../src/utils/checkinClassTime.js";

test("class clocks preserve German summer and winter times from UTC",()=>{
  const clock = value => new Intl.DateTimeFormat("en-GB",{timeZone:resolveCheckinZone("Europe/Berlin"),hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(checkinTimestamp(value));
  assert.equal(clock("2027-01-18T17:00:00Z"),"18:00");
  assert.equal(clock("2027-07-19T16:00:00Z"),"18:00");
  assert.equal(checkinTimestamp(""),null);
  assert.equal(checkinTimestamp("bad"),null);
  assert.equal(checkinTimestamp(String(Date.parse("2027-07-19T16:00:00Z"))),Date.parse("2027-07-19T16:00:00Z"));
  assert.equal(resolveCheckinZone("invalid","Europe/Berlin"),"Europe/Berlin");
  assert.equal(checkinZoneLabel(resolveCheckinZone()),"Ghana time");
});
test("attendance link and waiting room carry class time without changing session identity",()=>{
  const attendance=fs.readFileSync("src/pages/CanonicalAttendancePageV3.jsx","utf8");
  const student=fs.readFileSync("src/pages/CheckinPage.jsx","utf8");
  const display=fs.readFileSync("src/pages/CheckinDisplayPage.jsx","utf8");
  assert.ok(attendance.includes("startTime: localTime(selected?.startsAt, timezone)"));
  assert.ok(attendance.includes("sessionId: String(selected?.id"));
  assert.ok(student.includes("checkinTimestamp(checkinStatus?.startsAt) || linkedStartsAt"));
  assert.ok(display.includes("checkinTimestamp(currentTiming?.startsAt) || checkinTimestamp(sp.get"));
  assert.ok(display.includes("formatLiveClockLabel(nowMs, timezone)"));
});
