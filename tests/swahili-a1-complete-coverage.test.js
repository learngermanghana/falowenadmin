import test from "node:test";
import assert from "node:assert/strict";
import { swahiliSlidePacks } from "../src/data/swahiliSlidePacks.js";
import { A1_COMPLETED_TEACHING_SLIDES } from "../src/data/swahiliA1CompletedTeachingSlides.js";
import { A1_STUDY_SUPPORT } from "../src/data/swahiliA1StudySupport.js";
import { buildSwahiliClassroomStages } from "../src/utils/swahiliClassroomStages.js";
import { gameOnlyLessons,withSwahiliGameFinale } from "../src/utils/swahiliGameFinale.js";

test("all twenty A1 days have real decks, grammar, connected reading, writing and speaking",()=>{
 assert.deepEqual(swahiliSlidePacks.A1.map(l=>l.dayNumber),Array.from({length:20},(_,i)=>i+1));
 assert.equal(gameOnlyLessons(swahiliSlidePacks.A1).length,0);
 for(const lesson of swahiliSlidePacks.A1){
  const stages=buildSwahiliClassroomStages(lesson);
  const reading=stages.find(s=>s.id==="reading");
  assert.ok(reading.units.length>=2 && reading.units.every(s=>s.english),lesson.id);
  assert.ok(stages.some(s=>s.type==="grammar" && s.details?.length>=3),lesson.id);
  for(const id of ["music","scenario","presentation","writing"])assert.ok(stages.some(s=>s.id===id),lesson.id+" "+id);
  assert.ok(stages.some(s=>s.id==="listening" || s.id==="teacher-listening" || s.type==="classroom-listening"),lesson.id);
  assert.equal(withSwahiliGameFinale(lesson,stages).at(-1).type,"classroom-game");
 }
});
test("the eleven newly authored decks use matched lesson content and honestly pending audio",()=>{
 assert.deepEqual(A1_COMPLETED_TEACHING_SLIDES.map(l=>l.dayNumber),[3,4,7,8,9,14,16,17,18,19,20]);
 for(const lesson of A1_COMPLETED_TEACHING_SLIDES){
  const pack=A1_STUDY_SUPPORT[lesson.dayNumber];
  const stages=buildSwahiliClassroomStages(lesson);
  for(const id of ["music","listening"]){
   const stage=stages.find(s=>s.id===id);
   assert.equal(stage.type,"media-pending");
   assert.ok(!stage.audio && !stage.listening);
  }
  const reading=stages.find(s=>s.id==="reading");
  assert.deepEqual(reading.units.map(u=>[u.text,u.english]),pack.reading.paragraphs.flat());
  assert.deepEqual(reading.choices.map((c,i)=>c.includes(reading.checks[i][1])),[true,true,true,true,true]);
  assert.equal(reading.checks.length,5);
  assert.ok(stages.find(s=>s.id==="grammar").details.every(r=>r.rule&&r.body&&r.english&&r.question&&r.answer));
 }
});
