import test from "node:test";
import assert from "node:assert/strict";
import { getSlidesByCourse } from "../src/data/teachingSlides.js";
import { getCuratedMusicForSession } from "../src/data/curatedLessonMusic.js";
import { getReusableSongDraft } from "../src/data/reusableMusicSongbook.js";
import { buildTeachingPresenterStages } from "../src/utils/teachingPresenter.js";

test("C1 Day 7 presents Reis mit Maß in a separate stage after warm-up", () => {
 const slide=getSlidesByCourse("C1").find(row=>row.assignmentId==="C1 7");
 const stages=buildTeachingPresenterStages(slide,slide.topic);
 const music=stages.find(stage=>stage.id==="course-song");
 assert.equal(music.title,"Reis mit Maß");
 assert.equal(music.musicVideo.objectKey,"music/c1/day-07/Reis mit Maß.mp3");
 assert.equal(music.musicVideo.usePublishedSong,true);
 assert.equal(music.musicVideo.audioUrl,getCuratedMusicForSession({level:"C1",day:7}).audioUrl);
 const lyrics=getReusableSongDraft(slide.assignmentId).lyrics;
 assert.equal(lyrics.split("\n").filter(line=>line && !line.startsWith("[")).length,18);
 assert.match(lyrics,/Am Hafen zählt man Betten/);
 assert.equal(stages[stages.indexOf(music)-1].id,"warmup");
 assert.ok(stages.some(stage=>stage.id==="academic-practice"));
 assert.ok(stages.some(stage=>stage.id==="writing"));
});
