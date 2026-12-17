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
  if (lesson.dayNumber === 12) assert.ok(lesson.stages.find(s=>s.id==="listening").listeningWorkbookUrl.endsWith(`day-${lesson.dayNumber}?view=hoeren`));
  else assert.equal(lesson.stages.find(s=>s.id==="listening").type,"classroom-listening");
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
  if (lesson.dayNumber === 12) {
  for(const [section,id] of [["reading","reading"],["listening","listening"]]) {
   const s=lesson.stages.find(s=>s.id===id);
   for(const q of Object.values(ref[section])) assert.ok(s.notes.includes(q.prompt)&&s.notes.includes(q.answer));
  }
  assert.ok(lesson.stages.find(s=>s.id==="listening").notes.includes(lesson.stages.find(s=>s.id==="dialogue").content));
  assert.match(lesson.stages.find(s=>s.id==="listening").kicker,/Recorded listening/);
  }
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
 assert.equal(reading.title,"Ratiba ya Kila Siku ya Yona");
 assert.equal(reading.units.length,20);
 assert.ok(reading.units.every(u=>u.english));
 assert.equal(readingParagraphChunks(reading.units).length,7);
 assert.equal(reading.checks.length,8);
 assert.deepEqual(reading.choices.map((choices,i)=>choices.indexOf(reading.checks[i][1])),[1,2,0,3,1,-1,-1,-1]);
 assert.deepEqual(reading.readingQuestionSections.map(section=>section.start),[0,5]);
 assert.deepEqual(reading.evidence,[2,6,8,13,18,3,14,[17,19]]);
 assert.match(reading.units[6].text,/mkate na kunywa chai/);
 assert.match(reading.units[11].english,/2:30 p.m./);
 assert.match(reading.checks[7][1],/Kwanza, Yona hutazama televisheni au husikiliza muziki. Kisha, hupiga mswaki na kusali. Hatimaye, huenda kulala./);
 assert.equal(listening.listening.audioKey,"swahili/A1/day-13/swahili-a1-day-13-kutaja-saa-na-shughuli-za-kila-siku.mp3");
 assert.ok(listening.listening.questions.every(q=>q.openResponse && !q.options));
 assert.ok(!listening.listening.transcript);
 assert.deepEqual(stages.slice(0,3).map(s=>s.id),["intro","music","listening"]);
 assert.equal(stages.find(s=>s.id==="dialogue").comprehension.length,5);
 assert.notDeepEqual(reading.checks,Object.values(key.reading).map(q=>[q.prompt,q.answer]),"classroom text is separate from grade key");
 assert.equal(stages.find(s=>s.id==="music").type,"music");
 assert.equal(stages.find(s=>s.id==="music").audio.id,"swahili-a1-day-13");
 const warmupIndex = stages.findIndex(s=>s.id==="ruth-asha-reading");
 assert.ok(warmupIndex >= 0 && warmupIndex < stages.findIndex(s=>s.id==="reading"));
 assert.equal(stages.find(s=>s.id==="scenario").situations.length,3);
 assert.equal(stages.find(s=>s.id==="presentation").type,"classroom-presentation");
});

import { classroomRecordingPath } from "../src/utils/classroomRecordingPath.js";
test("Day 13 recording uses authenticated exact-key route",()=>{
 const listening=day13.stages.find(s=>s.id==="listening").listening;
 assert.equal(classroomRecordingPath(listening,true),"https://www.falowen.app/api/course-media/classroom/swahili-a1/13/audio-url");
 assert.equal(classroomRecordingPath(listening,false),"");
 assert.equal(classroomRecordingPath({...listening,audioKey:"other.mp3"},true),"");
});
