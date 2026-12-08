const test = require("node:test");
const assert = require("node:assert/strict");
const { sessionBelongsToAttendanceClass: matches } = require("../functions/attendanceSessionOwnership.js");
const id = "sGtN97NmKOcSOCZJGfxV";
const klass = { name: "A1 Leipzig Klasse", slug: "a1-leipzig-klasse" };
test("accepts the canonical ID and trusted legacy names for Leipzig", () => {
  for (const owner of [id, klass.name, klass.slug]) {
    assert.equal(matches({classId: owner}, klass, id), true);
    assert.equal(matches({classRecordId: owner}, klass, id), true);
  }
});
test("a conflicting authoritative owner cannot be overridden by a matching class name", () => {
  assert.equal(matches({classRecordId:"foreign-id", classId:klass.name}, klass, id),false);
  assert.equal(matches({classId:"foreign-id",className:klass.name},klass,id),false);
});
test("aliases require trusted class record and positive session owner", () => {
  assert.equal(matches({classId:klass.name},{},id),false);
  assert.equal(matches({},klass,id),false);
  assert.equal(matches({classId:id},{},id),true);
});
