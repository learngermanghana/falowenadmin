import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { A1_DAY1_PAGES, A1_DAY1_QUIZ } from "../src/data/a1Day1Classroom.js";
test("Day 1 visual deck covers greetings, farewells, register and speaking",()=>{
 assert.deepEqual(A1_DAY1_PAGES.map(p=>p[0]),["intro","greetings","farewells","register","feelings","dialogue","practice"]);
 for(const [prompt,options,answer,reason] of A1_DAY1_QUIZ){
  assert.ok(prompt && reason && options[answer]);
 }
 const source=readFileSync(new URL("../src/components/A1GrammarPresenter.jsx",import.meta.url),"utf8");
 assert.match(source,/A1_DAY1_PAGES\.map/);
 assert.match(source,/<A1Day1TeachingStage key=\{stage.id\}/);
 assert.match(source,/withClassroomGameFinale\(slide, stageList/);
});
