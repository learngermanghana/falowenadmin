import { evaluateWritingTaskEvidence } from "../src/utils/writingTaskEvidence.js";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getSlidesByCourse } from "../src/data/teachingSlides.js";
import { buildTeachingPresenterStages } from "../src/utils/teachingPresenter.js";

test("each A2 writing day teaches one three-point task with a model within its word range", () => {
  const { writingTasks } = JSON.parse(readFileSync(new URL("../src/data/courseMarkingSnapshot.json", import.meta.url)));
  const slides = getSlidesByCourse("A2");
  assert.equal(slides.length, 28);
  for (const slide of slides) {
    const id = slide.assignmentId;
    const day = Number(id.split(".").at(-1));
    const sms = [4, 9, 15, 21, 26, 27].includes(day);
    const formal = [7, 12, 13, 14, 18, 20].includes(day);
    const informal = [1, 3, 6, 10, 16, 24, 28].includes(day);
    const lessons = buildTeachingPresenterStages(slide).map(stage => stage.writingLesson).filter(Boolean);
    assert.equal(lessons.length, sms || formal || informal ? 1 : 0, id);
    if (!lessons.length) continue;
    const [lesson] = lessons;
    assert.equal(lesson.textType, sms ? "message" : formal ? "formal_email" : "informal_email", id);
    assert.equal(lesson.taskPointsDe.length, 3);
    assert.deepEqual(lesson.taskPointsDe, writingTasks[id].points, id);
    assert.equal(lesson.taskSituationDe, writingTasks[id].situation, id);
    assert.ok(lesson.starter && lesson.hint && lesson.english, id);
    const missing = evaluateWritingTaskEvidence(lesson, lesson.model).filter(point => point.status === "missing");
    assert.deepEqual(missing, [], id);
    const count = lesson.model.trim().split(/\s+/).length;
    assert.ok(sms ? count >= 20 && count <= 30 : count >= 30 && count <= 40, id);
  }
});
