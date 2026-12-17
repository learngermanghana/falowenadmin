import test from "node:test";
import assert from "node:assert/strict";
import { getSlidesByCourse } from "../src/data/teachingSlides.js";
import { getCuratedMusicForSession } from "../src/data/curatedLessonMusic.js";
import { getReusableSongDraft } from "../src/data/reusableMusicSongbook.js";
import { buildTeachingPresenterStages } from "../src/utils/teachingPresenter.js";

test("C1 Day 6 adds the health song without replacing the warmup or lesson tasks", () => {
 const slides=getSlidesByCourse("C1");
 const lesson=slides.find(slide=>slide.assignmentId==="C1 6");
 const stages=buildTeachingPresenterStages(lesson,lesson.topic);
 const songStage=stages.find(stage=>stage.id==="course-song");
 const recording=getCuratedMusicForSession({level:"C1",day:6});
 const lyrics=getReusableSongDraft(lesson.assignmentId);
 assert.ok(songStage);
 assert.equal(songStage.musicVideo.usePublishedSong,true);
 assert.equal(songStage.musicVideo.objectKey,"music/c1/day-06/Gesundheit zählt auch morgen.mp3");
 assert.equal(recording.audioUrl,songStage.musicVideo.audioUrl);
 assert.equal(lyrics.title,songStage.title);
 assert.equal(lyrics.lyrics.split("\n").filter(line=>line && !line.startsWith("[")).length,21);
 assert.match(lyrics.lyrics,/\(Genau da\.\)/);
 assert.equal(stages[stages.indexOf(songStage)-1].id,"warmup");
 assert.ok(stages.some(stage=>stage.id==="academic-practice" && stage.title==="Gesundheitspolitik und Prävention"));
 assert.ok(stages.some(stage=>stage.id==="writing"));
 assert.ok(!buildTeachingPresenterStages(slides[0],slides[0].topic).some(stage=>stage.id==="course-song"));
});
