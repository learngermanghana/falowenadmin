import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { buildA1Day10Stages, DAY10_VOCABULARY, DAY10_QUIZ, DAY10_DETERMINER_EXAMPLES } from "../src/data/a1Day10ApprovedStages.js";
import { getA1PresenterReadingLesson } from "../src/data/a1PresenterReadingLessons.js";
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
  assert.match(presenter, /return buildA1Day10Stages\(slide\)/);
  assert.match(presenter, /isDay10 \? teachingStages : appendVideoExportStage/);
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
  assert.match(presenter, /<Day10RoomLesson key=\{stage.id\} stage=\{stage\}/);
  assert.doesNotMatch(presenter, /function Day10GrammarVisual/);
});

test("approved Day 10 sequence is exactly eleven pages, no duplicate teaching or export stage", () => {
  const slide = getTeachingSlideById("a1-day-10-objects-colors-possessives");
  const stages = buildA1Day10Stages(slide);
  assert.deepEqual(stages.map(s=>s.id), [
    "a1-day10-room","a1-day10-colors","a1-day10-owners","a1-day10-nominativ",
    "a1-day10-akkusativ","a1-day10-room-ownership","grammar-check","reading",
    "a1-day10-room-scene","music-lesson","classroom-game",
  ]);
  assert.equal(new Set(stages.map(s=>s.id)).size,11);
  assert.equal(DAY10_VOCABULARY.length,9);
  assert.equal(DAY10_QUIZ.length,8);
  assert.deepEqual(stages[6].items,DAY10_QUIZ);
  assert.deepEqual(stages[7].reading,getA1PresenterReadingLesson("A1-6"));
  assert.equal(stages[9].type,"published-music");
  assert.equal(stages[10].game.id,"A1-6");
  assert.equal(stages[10].day10FinalChallenge,true);
  const presenter = readFileSync(new URL("../src/components/A1GrammarPresenter.jsx", import.meta.url), "utf8");
  assert.match(presenter,/isDay10 \? stageList\(slide, topicLabel\) : withClassroomGameFinale/);
  assert.match(presenter,/day10ExportOpen && <section role="dialog"/);
  assert.match(presenter,/questions=\{participationCheckMode \? stage.items : \[\]\}/);
  assert.match(presenter,/beforeGame=\{stage.day10FinalChallenge/);
});

test("Day 10 page six uses named determiner fields, never paint codes", () => {
  const stages = buildA1Day10Stages(getTeachingSlideById("a1-day-10-objects-colors-possessives"));
  assert.equal(stages.length, 11);
  assert.equal(stages[5].title, "Welcher Possessivartikel passt?");
  assert.deepEqual(stages[5].items, ["Ich suche meinen Stuhl.", "Das ist ihre Tasche.", "Ist das Ihr Buch?", "Ich sehe euren Tisch."]);
  assert.deepEqual(DAY10_DETERMINER_EXAMPLES.map(row=>row.determiner), ["meinen","ihre","Ihr","euren"]);
  assert.doesNotMatch(JSON.stringify(DAY10_DETERMINER_EXAMPLES), /#[0-9a-f]{6}/i);
  const presenter = readFileSync(new URL("../src/components/A1GrammarPresenter.jsx", import.meta.url), "utf8");
  assert.match(presenter, /DAY10_DETERMINER_EXAMPLES\.map/);
  assert.match(presenter, /\{row\.determiner\}/);
  assert.doesNotMatch(presenter, /DAY10_ROOM_OBJECTS/);
});
