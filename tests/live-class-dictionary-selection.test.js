import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { courseDictionary } from "../src/data/courseDictionary.js";
import { getCourseSessionDictionary, resolveCourseDictionaryLevel } from "../src/data/courseSessionGroups.js";
import {
  buildDictionarySelectionTopic,
  canonicalDictionarySelection,
  currentDictionarySessionTopic,
  dictionaryEntriesForSelection,
  filterSessionDictionaryEntries,
  toggleDictionarySelection,
} from "../src/utils/liveClassDictionarySelection.js";

const entries = [
  { assignment_id: "A1-Tutorial", chapter: "0", en: "Orientation and Tutorial", de: "Einführung und Orientierung" },
  { assignment_id: "A1-1.1-practice", chapter: "1.1", en: "Personal Information", de: "Persönliche Informationen" },
  { assignment_id: "A1-1.2", chapter: "1.2", en: "Present-Tense Practice", de: "Präsens üben" },
];

test("canonical selection preserves dictionary casing and multiple session items", () => {
  assert.deepEqual(
    canonicalDictionarySelection(entries, ["A1-TUTORIAL", "A1-1.1-PRACTICE", "A1-1.2"]),
    ["A1-Tutorial", "A1-1.1-practice", "A1-1.2"],
  );
});

test("checkbox toggling adds and removes dictionary items without replacing the full selection", () => {
  const added = toggleDictionarySelection(entries, ["A1-1.1-PRACTICE"], "A1-1.2");
  assert.deepEqual(added, ["A1-1.1-practice", "A1-1.2"]);
  assert.deepEqual(toggleDictionarySelection(entries, added, "A1-1.1-practice"), ["A1-1.2"]);
});

test("selected entries and grouped topic include every chosen dictionary item", () => {
  const ids = ["A1-1.1-practice", "A1-1.2"];
  assert.deepEqual(dictionaryEntriesForSelection(entries, ids).map((entry) => entry.assignment_id), ids);
  assert.equal(buildDictionarySelectionTopic({
    entries,
    assignmentIds: ids,
    levelId: "A1",
    existingTopic: "Day 3: old title",
  }), "Day 3: Personal Information + Present-Tense Practice");
});

test("all schedulable A1, A2 and B1 assignments are browsable without any session records", () => {
  const expected = [
    ["A1", 24, "A1-Tutorial", 22, "A1-14.1"],
    ["A2", 29, "A2-ORIENTATION", 28, "A2-10.28"],
    ["B1", 29, "B1-ORIENTATION", 28, "B1-10.28"],
  ];
  for (const [level, count, orientation, lastDay, lastAssignment] of expected) {
    const dictionary = getCourseSessionDictionary(resolveCourseDictionaryLevel({ name: `German ${level} Klasse` }));
    assert.equal(dictionary.length, count);
    assert.deepEqual(new Set(dictionary.map(row => row.assignment_id)),
      new Set([orientation, ...Object.values(courseDictionary[level]).filter(row => row.selfStudyOnly !== true).map(row => row.assignment_id)]));
    assert.deepEqual(filterSessionDictionaryEntries(dictionary, "Day 0").map(row => row.assignment_id), [orientation]);
    assert.deepEqual(filterSessionDictionaryEntries(dictionary, `Day ${lastDay}`).map(row => row.assignment_id), [lastAssignment]);
    assert.equal(filterSessionDictionaryEntries(dictionary, "").length, count);
  }
  assert.equal(courseDictionary.A1["A1-5.10"].selfStudyOnly, true);
  assert.ok(!getCourseSessionDictionary("A1").some(row => row.assignment_id === "A1-5.10"));
  assert.deepEqual(filterSessionDictionaryEntries(getCourseSessionDictionary("A1"), "day 1 greetings")
    .map(row => row.assignment_id), ["A1-0.1"]);
});

test("Live Classes and Attendance use the complete course dictionary", () => {
  for (const page of ["LiveClassesPageV2", "CanonicalAttendancePageV3"]) {
    const source = readFileSync(new URL(`../src/pages/${page}.jsx`, import.meta.url), "utf8");
    assert.match(source, /getCourseSessionDictionary\(/);
    assert.match(source, /<SessionDictionaryPicker\s+entries=\{dictionaryEntries\}/);
  }
});

test("live A2 sessions display renamed lessons without rewriting old or custom records", () => {
  const entries = getCourseSessionDictionary("A2");
  for (const [assignment_id, topic] of [
    ["A2-5.14", "Day 14: Beruf und Karriere"],
    ["A2-8.21", "Day 21: Ein Wochenende planen"],
  ]) {
    const session = { assignment_id, topic, status: "scheduled" };
    const canonical = entries.find((entry) => entry.assignment_id === assignment_id);
    assert.equal(currentDictionarySessionTopic(session, entries), topic.replace(/:.+/, `: ${canonical.de}`));
    assert.equal(session.topic, topic);
    assert.equal(currentDictionarySessionTopic({ ...session, status: "completed" }, entries), topic);
    assert.equal(currentDictionarySessionTopic({ ...session, topic: "Teacher's custom review" }, entries), "Teacher's custom review");
    assert.equal(currentDictionarySessionTopic(session, []), topic);
  }
});

test("attendance and live classes use the dictionary-backed display title", () => {
  const attendance = readFileSync(new URL("../src/pages/CanonicalAttendancePageV3.jsx", import.meta.url), "utf8");
  const live = readFileSync(new URL("../src/pages/LiveClassesPageV2.jsx", import.meta.url), "utf8");
  assert.match(attendance, /currentDictionarySessionTopic\(session, visibleDictionary\)/);
  assert.match(attendance, /Object.fromEntries\(sessionDisplayRows.map/);
  assert.match(attendance, /visibleSessions = sessionDisplayRows.filter/);
  assert.match(live, /data-label="Topic"[^>]*>\{currentDictionarySessionTopic\(session, dictionaryEntries\)/);
});
