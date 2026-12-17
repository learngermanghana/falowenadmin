import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { B1_DAY3_AUDIO_KEY, B1_DAY3_LISTENING } from "../src/data/b1Day3Listening.js";
import { getInteractiveLessonOpening, isInteractiveOpeningStage } from "../src/data/interactiveLessonOpenings.js";
import { classroomRecordingPath } from "../src/utils/classroomRecordingPath.js";
import { getCuratedMusicByAssignment } from "../src/data/curatedLessonMusic.js";
import { getSlidesByCourse } from "../src/data/teachingSlides.js";
import { buildTeachingPresenterStages } from "../src/utils/teachingPresenter.js";
import { verifiedRecordedLyrics } from "../src/utils/recordedLessonMusic.js";

test("B1 Day 3 gives the exact public song and separate staff Hören their own presenter stages", () => {
 const slide = getSlidesByCourse("B1").find(s => s.id === "b1-day-3-erfolgsgeschichten");
 const stages = buildTeachingPresenterStages(slide, slide.topic);
 const song = stages.find(s => s.id === "warmup");
 const listening = stages.find(s => s.id === "knowledge");
 assert.equal(song.musicVideo.assignmentKey, "B1-1.3");
 assert.equal(getCuratedMusicByAssignment(song.musicVideo.assignmentKey).objectKey, "music/b1/day-03/Träume warten auf mich.mp3");
 assert.equal(isInteractiveOpeningStage(slide.assignmentId, song.id), false);
 assert.equal(listening.variant, "interactive-listening");
 assert.equal(isInteractiveOpeningStage(slide.assignmentId, listening.id), true);
 assert.equal(getInteractiveLessonOpening(slide.assignmentId).listening, B1_DAY3_LISTENING);
 assert.equal(B1_DAY3_AUDIO_KEY, "b1/day-03/falowen-b1-hoeren-erfolgsgeschichten.mp3");
 assert.deepEqual(B1_DAY3_LISTENING.questions.map(q => q.correctIndex), [0,1,0,1,0]);
 assert.ok(B1_DAY3_LISTENING.questions.every(q => q.evidence && q.options[q.correctIndex] === q.answer));
 assert.equal(classroomRecordingPath(B1_DAY3_LISTENING), "https://www.falowen.app/api/course-media/classroom/b1/3/audio-url");
 assert.equal(classroomRecordingPath({...B1_DAY3_LISTENING,audioKey:"not-approved.mp3"}),"");
});

test("linked presenter reads the Day 3 timed pack, but rejects cues for a different MP3", () => {
 const track = getCuratedMusicByAssignment("B1-1.3");
 const player = readFileSync(new URL("../src/components/LinkedPublishedSongLessonStage.jsx", import.meta.url), "utf8");
 assert.match(player,/assignmentKey==='B1-1\.3'\)\s*\?/);
 const lyrics = "Ich hatte einen großen Traum,\ndoch viele glaubten an mich kaum.";
 const cues = lyrics.split("\n").map((text,i) => ({text,start:i*4+1,end:i*4+3}));
 const pack = {objectKey:track.objectKey,lyrics,cues,referenceOnly:true,timingStatus:"estimated"};
 assert.deepEqual(verifiedRecordedLyrics(pack, track)?.cues, cues);
 assert.equal(verifiedRecordedLyrics({...pack,cues:[]}, track), null);
 assert.equal(verifiedRecordedLyrics({...pack,objectKey:"music/b1/day-03/old.mp3"}, track), null);
});
