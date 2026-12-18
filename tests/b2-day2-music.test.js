import test from "node:test";
import assert from "node:assert/strict";
import { getSlidesByCourse } from "../src/data/teachingSlides.js";
import { getCuratedMusicForSession } from "../src/data/curatedLessonMusic.js";
import { getReusableSongDraft } from "../src/data/reusableMusicSongbook.js";
import { buildTeachingPresenterStages } from "../src/utils/teachingPresenter.js";

test("B2 original Day 2 presents Kreislauf des Lebens in a separate stage after warm-up", () => {
 const slide=getSlidesByCourse("B2").find(row=>row.assignmentId==="B2-1.2");
 const stages=buildTeachingPresenterStages(slide,slide.topic);
 const music=stages.find(stage=>stage.id==="course-song");
 assert.equal(music.title,"Kreislauf des Lebens");
 assert.equal(music.musicVideo.objectKey,"music/b2/day-02/Kreislauf des Lebens — Marimba & New Lead.mp3");
 assert.equal(music.musicVideo.usePublishedSong,true);
 assert.equal(music.musicVideo.audioUrl,getCuratedMusicForSession({level:"B2",day:2}).audioUrl);
 const lyrics=getReusableSongDraft(slide.assignmentId).lyrics;
 assert.equal(lyrics.split("\n").filter(line=>line && !line.startsWith("[")).length,48);
 assert.match(lyrics,/Wertstoffe bleiben im Kreislauf/);
 assert.equal(stages[stages.indexOf(music)-1].id,"warmup");
 assert.ok(stages.some(stage=>stage.id==="workbook"));
 assert.ok(stages.some(stage=>stage.id==="grammar"));
});
