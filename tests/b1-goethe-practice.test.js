import test from "node:test";
import assert from "node:assert/strict";
import { getB1GoethePractice } from "../src/data/b1GoethePractice.js";
import { getSlidesByCourse } from "../src/data/teachingSlides.js";
import { applyB1GoethePractice } from "../src/utils/b1GoethePresenter.js";
import { getB1WritingTaskSpec } from "../src/data/b1WritingTaskSpecs.js";

test("all 28 B1 lessons expose practice on the presenter entry point", () => {
  const slides = getSlidesByCourse("B1");
  assert.equal(slides.length, 28);
  for (const slide of slides) {
    const source = [{id:"intro"}, {id:"grammar"}, {id:"workbook"}];
    const stages = applyB1GoethePractice(slide, source);
    assert.equal(stages.filter(stage => stage.type === "b1-goethe-practice").length, 1);
    if ([17, 23].includes(slide.dayNumber)) {
      assert.equal(stages.length, 3);
      assert.equal(stages[0].id, "intro");
      assert.equal(stages[2].workbookUrl, slide.workbookConnection.workbookUrl);
    } else {
      assert.equal(stages.at(-1), source.at(-1));
    }
  }
});

test("practice labels use Goethe formats and the speaking mock contains all three parts", () => {
  assert.match(getB1GoethePractice(8).tasks[0].label, /Teil 1.*Persönliche E-Mail/);
  assert.match(getB1GoethePractice(1).tasks[0].label, /Teil 2.*Forumsbeitrag/);
  assert.match(getB1GoethePractice(25).tasks[0].label, /Teil 3.*40 Wörter/);
  assert.match(getB1GoethePractice(17).focus, /Wegen des Umbaus/);
  assert.deepEqual(getB1GoethePractice(23).tasks.map(task=>task.label.match(/Teil (\d)/)[1]), ["1","2","3"]);
  assert.equal(getB1WritingTaskSpec("B1-3.9").assignmentKey, "B1-3.9");
  assert.equal(getB1WritingTaskSpec("B1-4.9"), getB1WritingTaskSpec("B1-3.9"));
});


test("Day 17 offers an actual reading, vocabulary, grammar and partner listening exercise without a graded audio claim", () => {
  const tasks = getB1GoethePractice(17).tasks;
  for (const prefix of ["Wortschatz", "Grammatik", "Lesen", "Hören", "Selbstkontrolle"]) {
    assert.ok(tasks.some(task => task.label.startsWith(prefix)), prefix);
  }
  assert.match(tasks.find(task => task.label.startsWith("Hören")).label, /keine Aufnahme/);
});
