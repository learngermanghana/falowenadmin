import test from "node:test";
import assert from "node:assert/strict";
import { SWAHILI_DAY_TEN_ADMIN_LESSON as lesson } from "../src/data/swahiliDayTenTeachingSlides.js";
import { buildSwahiliClassroomStages } from "../src/utils/swahiliClassroomStages.js";
test("Sokoni classroom has a teacher script, five listening and dialogue checks, a guided passage and English speaking prompts",()=>{
 const stages=buildSwahiliClassroomStages(lesson);
 const listen=stages.find(s=>s.id==="listening"), dialogue=stages.find(s=>s.id==="dialogue"),reading=stages.find(s=>s.id==="reading"),role=stages.find(s=>s.id==="scenario");
 assert.ok(listen.teacherScript && listen.notes.includes("Muuzaji:"));
 for(const stage of [listen,dialogue]){assert.equal(stage.comprehension.length,5);assert.ok(stage.comprehension.every(q=>q.prompt&&q.answer));}
 assert.match(reading.content,/Siku ya Jumamosi, Amina na dada yake Zawadi walikwenda sokoni/);assert.equal(reading.checks.length,5);assert.match(reading.checks[4][1],/mia tisa.*mia moja/);assert.equal(reading.readingInstruction,"Jibu maswali yafuatayo kwa sentensi kamili.");
 assert.equal(reading.units.length,19);assert.ok(reading.units.every(u=>u.english));assert.match(reading.priceList,/150 TSh/);
 assert.equal(role.situations.length,3);assert.match(role.situations[2].steps[0].question,/Request two avocados/);
});
