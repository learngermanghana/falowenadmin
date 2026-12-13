import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { swahiliSlidePacks } from "../src/data/swahiliSlidePacks.js";
import { SWAHILI_DAY_ELEVEN_ADMIN_LESSON as day11 } from "../src/data/swahiliDayElevenTeachingSlides.js";
import { SWAHILI_DAY_TWELVE_ADMIN_LESSON as day12, SWAHILI_DAY_THIRTEEN_ADMIN_LESSON as day13 } from "../src/data/swahiliDayTwelveThirteenTeachingSlides.js";
const keys=JSON.parse(readFileSync(new URL("../functions/swahili-answers.json",import.meta.url),"utf8"));
const presenter=readFileSync(new URL("../src/components/SwahiliTeachingSlides.jsx",import.meta.url),"utf8");
for (const lesson of [day12,day13]) {
 test(`A1 Day ${lesson.dayNumber} uses the existing classroom flow and its own workbook`,()=>{
  assert.ok(swahiliSlidePacks.A1.includes(lesson));
  const expectedIds = day11.stages.map(s=>s.id);
  if (lesson.dayNumber === 13) expectedIds.splice(expectedIds.indexOf("reading"), 0, "ruth-asha-reading");
  assert.deepEqual(lesson.stages.map(s=>s.id),expectedIds);
  assert.equal(lesson.stages.find(s=>s.id==="grammar").details.length,lesson.dayNumber === 13 ? 9 : 6);
  assert.ok(lesson.stages.find(s=>s.id==="grammar").details.every(s=>s.rule&&s.body&&s.question&&s.answer));
  assert.match(presenter,/calendarRoutinePresenters\[slideId\]/);
  assert.ok(lesson.stages.find(s=>s.id==="listening").listeningWorkbookUrl.endsWith(`day-${lesson.dayNumber}?view=hoeren`));
 });
 test(`Day ${lesson.dayNumber} uses the correct media slots and tutor references`,()=>{
  const music = lesson.stages.find(s => s.id === "music");
  if (lesson.dayNumber === 12) {
   const lecture = lesson.stages.find(s => s.id === "ai-video");
   assert.equal(lecture.type, "teacher-lecture");
   assert.equal(lecture.videoId, "xYwrJxRhVn8");
   assert.equal(music.type, "music");
   assert.equal(music.audio.id, "swahili-a1-day-12");
   const radio = lesson.stages.find(s => s.id === "radio");
   assert.equal(radio.type, "radio-questions");
   assert.equal(radio.radioVideoId, "QdpRliUlbMA");
   assert.deepEqual(radio.radioActivities.map(group => group.activities.length), [2, 2, 1]);
   assert.ok(radio.radioActivities.flatMap(group => group.activities).every(activity => activity.answer));
   assert.equal(music.audio.objectKey, "swahili/music/A1/day-12/Angalia Kalenda.mp3.mpeg");
  }
  for(const id of lesson.dayNumber === 12 ? [] : ["ai-video","radio"]) {
   const s=lesson.stages.find(s=>s.id===id);
   assert.equal(s.type,"media-pending");
   assert.equal(s.status,"pending-media");
   assert.ok(!s.audio&&!s.videoId&&!s.radioVideoId);
  }
  if (lesson.dayNumber === 13) {
   assert.equal(music.type, "music");
   assert.equal(music.audio.id, "swahili-a1-day-13");
   assert.equal(music.audio.objectKey, "swahili/music/A1/day-13/Tunasoma Saa Pamoja.mp3.mpeg");
   assert.equal(music.questions.length, 4);
   const warmup = lesson.stages.find(s => s.id === "ruth-asha-reading");
   assert.match(warmup.content, /Asha anaamka/);
   assert.match(warmup.english, /6 a.m./);
   assert.ok(warmup.prompt && warmup.answer);
   assert.ok(lesson.stages.find(s=>s.id==="grammar").details.some(s=>s.body.includes("kasoro dakika ishirini")));
  }
  const ref=keys[lesson.id];
  for(const [section,id] of [["reading","reading"],["listening","listening"]]) {
   const s=lesson.stages.find(s=>s.id===id);
   for(const q of Object.values(ref[section])) assert.ok(s.notes.includes(q.prompt)&&s.notes.includes(q.answer));
  }
  assert.ok(lesson.stages.find(s=>s.id==="listening").notes.includes(lesson.stages.find(s=>s.id==="dialogue").content));
  assert.match(lesson.stages.find(s=>s.id==="listening").kicker,/Recorded listening/);
  assert.equal(lesson.stages.find(s=>s.id==="writing").answer,ref.writing.Kuandika);
 });
}

import { buildSwahiliClassroomStages } from "../src/utils/swahiliClassroomStages.js";
import { readingParagraphChunks } from "../src/utils/swahiliGuidedClassroom.js";
test("Day 13 guided routine reading has translations, distributable paragraphs, choices and matching evidence",()=>{
 const stages=buildSwahiliClassroomStages(day13);
 const reading=stages.find(s=>s.id==="reading");
 const listening=stages.find(s=>s.id==="listening");
 const key=keys[day13.id];
 assert.equal(reading.type,"classroom-reading");
 assert.equal(reading.units.length,12);
 assert.ok(reading.units.every(u=>u.english));
 assert.equal(readingParagraphChunks(reading.units).length,3);
 assert.deepEqual(reading.checks,Object.values(key.reading).map(q=>[q.prompt,q.answer]));
 assert.deepEqual(reading.choices.map((choices,i)=>choices.indexOf(reading.checks[i][1])),[1,2,0,1,2]);
 assert.deepEqual(reading.evidence,[0,4,5,7,10]);
 assert.ok(reading.units[4].text.includes("mkate na kunywa chai"));
 assert.ok(reading.units[7].english.includes("2:30 p.m."));
 assert.deepEqual(listening.comprehension.map(q=>[q.prompt,q.answer]),Object.values(key.listening).map(q=>[q.prompt,q.answer]));
 assert.ok(listening.comprehension.every(q=>q.choices.includes(q.answer)));
 assert.equal(stages.find(s=>s.id==="music").type,"music");
 assert.equal(stages.find(s=>s.id==="music").audio.id,"swahili-a1-day-13");
 const warmupIndex = stages.findIndex(s=>s.id==="ruth-asha-reading");
 assert.ok(warmupIndex >= 0 && warmupIndex < stages.findIndex(s=>s.id==="reading"));
 assert.equal(stages.find(s=>s.id==="scenario").situations.length,3);
 assert.equal(stages.find(s=>s.id==="presentation").type,"classroom-presentation");
});
