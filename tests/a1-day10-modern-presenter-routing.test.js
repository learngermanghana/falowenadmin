import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { getTeachingSlideById } from "../src/data/teachingSlides.js";
import { buildTeachingPresenterStages, isA1PresenterV2Slide } from "../src/utils/teachingPresenter.js";

const PAGE_PATH = new URL("../src/pages/TeachingSlidesPage.jsx", import.meta.url);

test("A1 Day 10 classroom permalink preserves the dedicated A1 presenter and possessive stages", () => {
  const link = new URL("https://admin.falowen.app/teaching-slides/course/A1/a1-day-10-objects-colors-possessives?present=1&classId=CFEtZ6JkigIpeYyDHHxw&assignmentId=A1-6&curriculumDay=10");
  const slide = getTeachingSlideById(link.pathname.split("/").pop());
  assert.ok(slide, "Day 10 slide must resolve from the classroom permalink");
  assert.equal(slide.assignmentId, link.searchParams.get("assignmentId"));
  assert.equal(slide.dayNumber, Number(link.searchParams.get("curriculumDay")));
  assert.equal(isA1PresenterV2Slide(slide), true);
  const stages = buildTeachingPresenterStages(slide, slide.topic);
  assert.ok(stages.some((stage) => stage.id === "grammar"), "modern grammar stage is available");
  assert.ok(stages.some((stage) => stage.id === "questions"), "modern question stage is available");

  const pageSource = readFileSync(PAGE_PATH, "utf8");
  assert.match(pageSource, /<A1GrammarPresenter/);
  const presenter = readFileSync(new URL("../src/components/A1GrammarPresenter.jsx", import.meta.url), "utf8");
  assert.match(presenter, /assignmentId === "A1-6"/);
  assert.match(presenter, /"owners", "nominativ", "akkusativ"/);
  assert.match(presenter, /stage.type === "a1-day10-possessives"/);
  assert.match(presenter, /ending\("en"\)/);
  assert.match(presenter, /ending\("e"\)/);
});

test("Day 10 possessive stages include bilingual owners and illustrated declension columns", () => {
  const presenter = readFileSync(new URL("../src/components/A1GrammarPresenter.jsx", import.meta.url), "utf8");
  for (const [person, root, meaning] of [
    ["ich", "mein", "my"], ["du", "dein", "your (informal singular)"],
    ["er", "sein", "his"], ["sie", "ihr", "her"], ["es", "sein", "its"],
    ["wir", "unser", "our"], ["ihr", "euer", "your (informal plural)"],
    ["sie", "ihr", "their"], ["Sie", "Ihr", "your (formal)"],
  ]) {
    assert.ok(presenter.includes(JSON.stringify([person, root, meaning]).slice(0,-1).replaceAll('","', '", "')), person + " " + meaning);
  }
  assert.match(presenter, /DAY10_ROOTS\.map/);
  assert.match(presenter, /English meaning/);
  assert.match(presenter, /<Day10Object kind=/);
  assert.match(presenter, /<Day10GrammarVisual stage=\{stage\}/);
});
