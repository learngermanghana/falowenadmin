import test from "node:test";
import assert from "node:assert/strict";
import { SWAHILI_DAY_FIFTEEN_ADMIN_LESSON as lesson } from "../src/data/swahiliDayFifteenTeachingSlides.js";
import { buildSwahiliClassroomStages } from "../src/utils/swahiliClassroomStages.js";
import { readingParagraphChunks } from "../src/utils/swahiliGuidedClassroom.js";
import { classroomRecordingPath } from "../src/utils/classroomRecordingPath.js";

test("Day 15 follows the shared classroom sequence and uses the supplied private recording", () => {
 const stages = buildSwahiliClassroomStages(lesson);
 assert.deepEqual(stages.map(s=>s.id), ["intro","music","listening","reading","vocabulary","vocabulary-daytime","vocabulary-sequence","grammar","practice","dialogue","scenario","presentation","writing","summary"]);
 const audio = stages.find(s=>s.id==="listening").listening;
 assert.equal(audio.audioKey, "swahili/A1/day-15/swahili-a1-day-15-shughuli-za-kila-siku(1).mp3");
 assert.equal(audio.transcript.length,18);
 assert.equal(audio.questions.length,5);
 assert.deepEqual(audio.questions.map(q=>q.correctIndex),[0,1,0,1,0]);
 for(const q of audio.questions) {
   assert.equal(q.options[q.correctIndex],q.answer);
   assert.ok(audio.transcript.some(([,line])=>line===q.evidence));
 }
 assert.equal(classroomRecordingPath(audio,true),"https://www.falowen.app/api/course-media/classroom/swahili-a1/15/audio-url");
 assert.equal(classroomRecordingPath(audio,false),"");
 assert.equal(classroomRecordingPath({...audio,audioKey:"swahili/A1/day-15/day-15.mp3"},true),"");
 assert.equal(stages.find(s=>s.id==="music").audio.id,"swahili-a1-day-13");
 assert.match(stages.find(s=>s.id==="music").kicker,/Revision/);
});

test("Day 15 reading has aligned translations, paragraph sharing, choice answers and evidence", () => {
 const stages=buildSwahiliClassroomStages(lesson);
 const reading=stages.find(s=>s.id==="reading");
 assert.equal(reading.type,"classroom-reading");
 assert.equal(reading.units.length,12);
 assert.equal(readingParagraphChunks(reading.units).length,4);
 assert.ok(reading.units.every(u=>u.english));
 assert.equal(reading.checks.length,5);
 assert.deepEqual(reading.choices.map((c,i)=>c.indexOf(reading.checks[i][1])),[1,2,0,1,2]);
 assert.deepEqual(reading.evidence,[2,4,5,7,11]);
 assert.equal(reading.readingGrammar.exercises.length,3);
 assert.equal(stages.find(s=>s.id==="grammar").details.length,8);
 assert.ok(stages.find(s=>s.id==="grammar").details.every(s=>s.rule&&s.body&&s.english&&s.question&&s.answer));
 assert.equal(stages.find(s=>s.id==="scenario").situations.length,3);
 assert.equal(stages.find(s=>s.id==="presentation").type,"classroom-presentation");
 assert.match(stages.find(s=>s.id==="writing").listeningWorkbookUrl,/day-15\?view=schreiben$/);
});
