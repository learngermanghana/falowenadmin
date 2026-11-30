import test from "node:test";
import assert from "node:assert/strict";
import { getSlidesByCourse } from "../src/data/teachingSlides.js";
import { buildTeachingPresenterStages } from "../src/utils/teachingPresenter.js";

test("targeted optional activities appear in the A2 presenter", () => {
  const practiceDays = [];
  for (const slide of getSlidesByCourse("A2")) {
    const stage = buildTeachingPresenterStages(slide).find(item => item.id === "a2-curriculum-practice");
    if (!stage) continue;
    practiceDays.push(slide.dayNumber);
    assert.ok(stage.items.every(item => item.label && item.prompt));
    if ([14, 23, 25].includes(slide.dayNumber)) {
      assert.ok(stage.listening.script);
      assert.equal(stage.listening.questions.length, stage.listening.answers.length);
    }
    if (slide.dayNumber === 28) {
      assert.deepEqual(stage.items.slice(0, 4).map(item => item.label), [
        "Lesen · 4 Teile · 30 Minuten",
        "Hören · 4 Teile · ca. 30 Minuten",
        "Schreiben · 2 Teile · 30 Minuten",
        "Sprechen · 3 Teile · ca. 15 Minuten pro Paar",
      ]);
    }
  }
  assert.deepEqual(practiceDays, [8, 11, 14, 18, 19, 23, 25, 28]);
});
