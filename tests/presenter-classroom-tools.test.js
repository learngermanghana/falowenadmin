import test from "node:test";
import assert from "node:assert/strict";
import { balancedGroups, checkedInRoster, countdownSeconds, participationPriority, sentenceOpening } from "../src/utils/presenterClassroomTools.js";
const roster = Array.from({ length: 9 }, (_, index) => ({
  name: "Test student", key: String(index), student: { uid: "uid-" + index, studentCode: "code-" + index },
}));
test("group selection uses stable check-in identities, excludes absent, unknown and conflicting matches, and deduplicates", () => {
  const input = [
    { uid: "uid-1", studentCode: "code-1", status: "present" },
    { studentCode: "CODE-1" }, { id: "uid-2", status: "present" },
    { uid: "uid-3", status: "absent" }, { name: "Test student" },
    { uid: "uid-4", studentCode: "code-5" }, { uid: "not-in-roster" },
  ];
  assert.deepEqual(checkedInRoster(roster, input).map(entry => entry.key), ["1", "2"]);
});
test("random ties only include students with the lowest recorded turns", () => {
  assert.deepEqual(participationPriority(roster.slice(0, 3), { 0: { turns: 2 } }).map(entry => entry.key), ["1", "2"]);
});
test("all present learners are grouped once without a singleton", () => {
  assert.deepEqual(balancedGroups(roster.slice(0, 1)), []);
  for (const size of [2, 3, 4]) {
    for (let count = 2; count <= 9; count++) {
      const groups = balancedGroups(roster.slice(0, count), size, () => 0.4);
      assert.equal(new Set(groups.flat().map(s => s.key)).size, count);
      assert.equal(groups.flat().length, count);
      assert.ok(groups.every(group => group.length >= 2));
      assert.ok(Math.max(...groups.map(g => g.length)) - Math.min(...groups.map(g => g.length)) <= 1);
    }
  }
});
test("a starter never gives away a short answer; timer follows the actual deadline", () => {
  assert.equal(sentenceOpening("In Berlin", "Meine Antwort ist …"), "Meine Antwort ist …");
  assert.equal(sentenceOpening("Ich würde Ihnen morgen gerne helfen."), "Ich würde Ihnen …");
  assert.equal(countdownSeconds(32000, 1999), 31);
  assert.equal(countdownSeconds(32000, 34000), 0);
});
