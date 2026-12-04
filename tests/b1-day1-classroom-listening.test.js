import test from "node:test";
import assert from "node:assert/strict";
import { B1_DAY1_AUDIO_KEY,B1_DAY1_LISTENING } from "../src/data/b1Day1Listening.js";
import { getInteractiveLessonOpening,isInteractiveOpeningStage } from "../src/data/interactiveLessonOpenings.js";
import { classroomRecordingPath } from "../src/utils/classroomRecordingPath.js";
test("Traumwelten uses teacher supplied classroom audio and five exact answers",()=>{
 assert.equal(getInteractiveLessonOpening("B1-1.1").listening,B1_DAY1_LISTENING);
 assert.equal(isInteractiveOpeningStage("B1-1.1","knowledge"),true);
 assert.equal(isInteractiveOpeningStage("B1-1.1","warmup"),false);
 assert.equal(B1_DAY1_AUDIO_KEY,"b1/day-01/falowen-b1-hoeren-traumwelten.mp3");
 assert.equal(classroomRecordingPath(B1_DAY1_LISTENING),"https://www.falowen.app/api/course-media/classroom/b1/1/audio-url");
 assert.deepEqual(B1_DAY1_LISTENING.questions.map(q=>q.correctIndex),[1,0,2,0,1]);
 assert.deepEqual(B1_DAY1_LISTENING.questions.map(q=>q.answer),["Nachdenklich","Aus Schokolade","Nach Erdbeere","Von ihrer Arbeit","Sie zeigen unsere geheimen Wünsche."]);
 assert.ok(B1_DAY1_LISTENING.questions.every(q=>q.options.length===3&&q.evidence));
});
