import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getTeachingSlideById } from "../src/data/teachingSlides.js";

const source = readFileSync(new URL("../src/components/A1Day11TeachingStage.jsx", import.meta.url), "utf8");
const presenter = readFileSync(new URL("../src/components/A1GrammarPresenter.jsx", import.meta.url), "utf8");

test("A1-7 retains the five approved grammar topics and two-part workbook", () => {
  const slide = getTeachingSlideById("a1-7");
  assert.equal(slide.assignmentId, "A1-7");
  assert.equal(slide.grammarTeachingSections.length, 5);
  assert.equal(slide.workbookConnection.parts.length, 2);
  assert.match(presenter, /slide\.assignmentId === "A1-7" && stage\.grammarTeaching/);
  assert.match(presenter, /<A1Day11TeachingStage key=\{stage\.id\} stage=\{stage\}/);
});

test("clock uses the next hour for halb and advances the hour hand with minutes", () => {
  assert.match(source, /\[6, 30, "halb sieben", "half past six"/);
  assert.match(source, /\[7, 30, "halb acht", "half past seven"/);
  assert.match(source, /\(hour%12\)\*30\+minute\/2/);
  assert.match(source, /minute\*6/);
});

test("visual grammar covers schedule, dayparts, separable verbs and independent practice", () => {
  for (const word of ["um", "ab", "von … bis", "bis", "vor", "nach", "vormittags", "nachmittags", "morgens"]) {
    assert.ok(source.includes('"' + word + '"'), word);
  }
  assert.match(source, /aria-pressed/);
  assert.match(source, /Reveal answer/);
  assert.match(source, /<Practice key=\{stage\.id\} index=\{index\}/);
});
