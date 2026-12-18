import test from "node:test";
import assert from "node:assert/strict";
import { B1_DAY4_LISTENING } from "../src/data/b1Day4Listening.js";
import { getInteractiveLessonOpening, isInteractiveOpeningStage } from "../src/data/interactiveLessonOpenings.js";
import { classroomRecordingPath } from "../src/utils/classroomRecordingPath.js";
import { getSlidesByCourse } from "../src/data/teachingSlides.js";
import { buildTeachingPresenterStages } from "../src/utils/teachingPresenter.js";

test("B1 Day 4 keeps Music separate from the five-question private classroom Hören", () => {
  const slide = getSlidesByCourse("B1").find(s => s.assignmentId === "B1-2.4");
  const stages = buildTeachingPresenterStages(slide, slide.topic);
  const listening = stages.find(s => s.id === "knowledge");
  assert.ok(stages.find(s => s.id === "warmup"));
  assert.equal(listening.variant, "interactive-listening");
  assert.equal(listening.audioKey, "b1/day-04/falowen-b1-hoeren-wohnung-suchen.mp3");
  assert.equal(isInteractiveOpeningStage(slide.assignmentId, listening.id), true);
  assert.equal(getInteractiveLessonOpening(slide.assignmentId).listening, B1_DAY4_LISTENING);
  assert.deepEqual(listening.listeningItems.map(item => item.correctIndex), [1, 0, 1, 0, 1]);
  assert.ok(listening.listeningItems.every(item => item.evidence && item.options[item.correctIndex] === item.answer));
  assert.equal(classroomRecordingPath(B1_DAY4_LISTENING), "https://www.falowen.app/api/course-media/classroom/b1/4/audio-url");
  assert.equal(classroomRecordingPath({ ...B1_DAY4_LISTENING, audioKey: "music/b1/day-04/not-the-dialogue.mp3" }), "");
});
