import test from "node:test";
import assert from "node:assert/strict";
import { swahiliSlidePacks } from "../src/data/swahiliSlidePacks.js";
import { buildSwahiliClassroomStages } from "../src/utils/swahiliClassroomStages.js";
import { readingParagraphChunks, presentationPresets } from "../src/utils/swahiliGuidedClassroom.js";
import { buildFairReadingAssignments } from "../src/utils/presenterReadingShare.js";
test("all published packs have aligned translations, question-matched evidence references, three scenarios and a presentation",()=>{
 for(const [level,lessons] of Object.entries(swahiliSlidePacks))for(const lesson of lessons.filter(lesson=>!lesson.previewOnly)){
  const stages=buildSwahiliClassroomStages(lesson);
  const reading=stages.find(s=>s.type==="classroom-reading");
  assert.equal(reading.readingLevel,level,lesson.id);
  assert.ok(reading.units.length,lesson.id);
  assert.ok(reading.units.every((u,i)=>u.number===i+1&&u.english),lesson.id+" translations");
  assert.equal(reading.evidence.length,reading.checks.length,lesson.id);
  for(const entry of reading.evidence)for(const i of [entry].flat())assert.ok(reading.units[i],lesson.id+" evidence");
  const chunks=readingParagraphChunks(reading.units);
  assert.deepEqual(chunks.flatMap(c=>c.numbers),reading.units.map(u=>u.number));
  const assignments=buildFairReadingAssignments({chunks,roster:[{key:"a",name:"A"},{key:"b",name:"B"}],level});
  assert.equal(assignments.length,chunks.length);
  const role=stages.find(s=>s.type==="classroom-roleplay");
  assert.equal(role.situations.length,3,lesson.id);
  assert.equal(new Set(role.situations.map(s=>s.title)).size,3);
  for(const s of role.situations){assert.ok(s.roleA&&s.roleB);assert.equal(s.steps.length,3);assert.ok(s.steps.every(q=>q.question&&q.answer));}
  const presentation=stages.find(s=>s.type==="classroom-presentation");
  assert.ok(presentation.starters.length>=3&&presentation.keywords.length,lesson.id);
  assert.equal(presentation.level,level);
  assert.deepEqual(presentationPresets(level),level==="B1"?[1.5,2]:[0.5,1]);
 }
 assert.deepEqual(presentationPresets("A2"),[1,1.5]);
});

test("A1 and B1 reading passages are complete numbered sentences, not isolated vocabulary rows",()=>{
 for(const level of ["A1","B1"])for(const lesson of swahiliSlidePacks[level]){
  const reading=buildSwahiliClassroomStages(lesson).find(s=>s.id==="reading");
  assert.equal(reading.type,"classroom-reading",lesson.id);
  assert.ok(reading.units.length>=2,lesson.id);
  assert.ok(reading.units.every(u=>/[.!?][”"]?$/.test(u.text.trim())&&u.text.trim().split(/\s+/).length>=2),lesson.id);
  assert.equal(reading.units.map(u=>u.text).join(" "),reading.content.trim().replace(/\s+/g," "),lesson.id);
  assert.equal(reading.checks.length,lesson.id==="swahili-day-11"?6:5,lesson.id);
  assert.ok(reading.units.every(u=>u.english),lesson.id);
 }
 const reading=buildSwahiliClassroomStages(swahiliSlidePacks.A1.find(l=>l.dayNumber===11)).find(s=>s.id==="reading");
 assert.equal(reading.title,"Tabasamu alienda dukani");
 assert.match(reading.content,/Wikendi iliyopita, Tabasamu alienda dukani/);
 assert.match(reading.content,/vikombe vikubwa vinne, vijiko vidogo vitano na visu vidogo viwili/);
 assert.match(reading.content,/shilingi elfu hamsini/);
 assert.match(reading.content,/chenji ya shilingi elfu kumi/);
 assert.equal(readingParagraphChunks(reading.units).length,5);
 assert.equal(reading.units.length,16);
 assert.match(reading.referenceText,/sahani tatu\nsaa moja/);
 assert.match(reading.readingSource,/Teacher-supplied reading/);
 assert.deepEqual(reading.evidence,[0,[2,3,6,8,9],4,6,11,13]);
 assert.equal(reading.checks.length,6);
 assert.equal(reading.readingGrammar.exercises.length,8);
 assert.deepEqual(reading.readingGrammar.exercises.map(x=>x[1]),["Vikombe vikubwa","Vijiko vidogo","Visu viwili","Kikombe cheupe","Vitabu vipya","Vikapu vizuri","Viazi vitamu","Vitunguu vikubwa vitatu"]);
});

test("Dukani English remains aligned with the complete teacher-supplied passage",()=>{
 const stage=buildSwahiliClassroomStages(swahiliSlidePacks.A1.find(l=>l.dayNumber===11)).find(s=>s.id==="reading");
 assert.equal(stage.units.length,16);
 assert.equal(stage.units[0].english,"Last weekend, Tabasamu went to the shop to buy various things.");
 assert.match(stage.units[13].english,/ten thousand shillings in change/);
 assert.match(stage.units[15].english,/come again another day/);
 assert.equal(stage.checks.length,6);
 assert.equal(stage.readingGrammar.exercises.length,8);
});
