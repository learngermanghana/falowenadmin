import test from "node:test";
import assert from "node:assert/strict";
import { getTeachingSlideById } from "../src/data/teachingSlides.js";
import { buildTeachingPresenterStages } from "../src/utils/teachingPresenter.js";

test("B1 Day 2 presents the approved teacher lecture separately from music and Hören", () => {
  const slide = getTeachingSlideById("b1-day-2-freunde-fuers-leben");
  assert.equal(slide.teacherLectureVideoId, "7iDWajwOj6M");
  const stages = buildTeachingPresenterStages(slide, slide.topic);
  const idx = stages.findIndex(stage => stage.id === "teacher-lecture");
  assert.ok(idx > 0);
  assert.equal(stages[idx - 1].id, "intro");
  assert.equal(stages[idx].videoId, "7iDWajwOj6M");
  assert.ok(stages.some(stage => stage.variant === "interactive-music-video"));
  assert.ok(stages.some(stage => stage.variant === "interactive-listening"));
});
