import test from "node:test";
import assert from "node:assert/strict";
import { swahiliSlidePacks } from "../src/data/swahiliSlidePacks.js";
import { A1_GRAMMAR_NOTES } from "../src/data/swahiliA1GrammarNotes.js";
import { buildSwahiliClassroomStages } from "../src/utils/swahiliClassroomStages.js";

test("every one of the twenty actual A1 presenter grammar stages uses the shared workbook notes", ()=>{
 const days = Array.from({length:20},(_,i)=>i+1);
 assert.deepEqual(Object.keys(A1_GRAMMAR_NOTES).map(Number),days);
 assert.deepEqual(swahiliSlidePacks.A1.map(l=>l.dayNumber),days);
 for(const lesson of swahiliSlidePacks.A1){
  const grammar=buildSwahiliClassroomStages(lesson).find(s=>s.id==="grammar");
  assert.equal(grammar.type,"grammar",lesson.id);
  assert.deepEqual(grammar.details,A1_GRAMMAR_NOTES[lesson.dayNumber],lesson.id);
  assert.ok(grammar.details.length>=3);
  assert.ok(grammar.details.every(n=>n.title&&n.rule&&n.body&&n.english&&n.question&&n.answer));
 }
 // Day 11 now includes both noun classes and the shop/payment rules.
 const titles=A1_GRAMMAR_NOTES[11].map(n=>n.title).join(" ");
 assert.match(titles,/Ki-\/Vi-/);
 assert.match(titles,/Choosing and paying/);
 assert.ok(A1_GRAMMAR_NOTES[6].every(n=>n.reference?.explanation&&n.reference.rows?.length));
});
