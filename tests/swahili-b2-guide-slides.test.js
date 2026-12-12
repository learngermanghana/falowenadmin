import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { swahiliSlidePacks } from "../src/data/swahiliSlidePacks.js";
const data=JSON.parse(readFileSync(new URL("../src/data/swahiliB2GuidePreview.json",import.meta.url),"utf8"));
test("twenty guide slide packs use isolated B2 identity and practice only",()=>{
 const packs=swahiliSlidePacks.B2;
 assert.equal(packs.length,20);
 assert.equal(new Set(packs.map(p=>p.id)).size,20);
 for(const p of packs){
   const row=data[p.dayNumber-1];
   assert.equal(p.id,"swahili-b2-day-"+p.dayNumber);
   assert.equal(p.level,"B2");
   assert.equal(p.previewOnly,true);
   assert.equal(p.title,row.title);
   assert.ok(p.workbookConnection.workbookUrl.endsWith("/b2/day-"+p.dayNumber));
   assert.equal(p.stages.filter(x=>x.id.startsWith("vocabulary-")).length,5);
   assert.equal(p.stages.filter(x=>/^(reading|listening)-question-/.test(x.id)).length,row.questions.length);
   assert.ok(p.stages.every(s=>!s.teacherScript&&!s.answer&&!s.audio));
   if(row.skill==="Kusikiliza"){assert.equal(row.stimulus.text,undefined);assert.equal(p.stages.find(x=>x.id==="listening").type,"media-pending");}
 }
 assert.equal(data.reduce((sum,r)=>sum+r.vocab.length,0),500);
 assert.equal(data.reduce((sum,r)=>sum+r.questions.length,0),50);
});
test("B2 preview cannot create attendance or participation records through presenter",()=>{
 const source=readFileSync(new URL("../src/components/SwahiliTeachingSlides.jsx",import.meta.url),"utf8");
 assert.match(source,/!lesson\.gameOnly && !lesson\.previewOnly && <PresenterSessionTimer/);
 assert.match(source,/!lesson\.gameOnly && !lesson\.previewOnly && <PresenterStudentPicker/);
});