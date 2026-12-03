import test from "node:test";
import assert from "node:assert/strict";
import {swahiliSlidePacks} from "../src/data/swahiliSlidePacks.js";
import {gameOnlyLessons,withSwahiliGameFinale} from "../src/utils/swahiliGameFinale.js";
import {readCheckpoint,writeCheckpoint} from "../src/classroomGames/data/swahili/gameCheckpoint.js";
test("all twenty A1 days have matching classroom games",()=>{
 const authored=swahiliSlidePacks.A1;
 const extra=gameOnlyLessons(authored);
 const all=[...authored,...extra];
 assert.deepEqual(all.map(l=>Number(l.dayNumber)).sort((a,b)=>a-b),Array.from({length:20},(_,i)=>i+1));
 assert.equal(new Set(all.map(l=>l.id)).size,20);
 for(const l of all){
  const original=l.stages||l.classroomStages;
  const result=withSwahiliGameFinale(l,original);
  assert.equal(result.at(-1).type,"classroom-game",l.id);
  assert.equal(result.at(-1).day,Number(l.dayNumber),l.id);
  assert.equal(result.filter(s=>s.type==="classroom-game").length,1);
  if(l.gameOnly)assert.equal(result.length,1);
  else assert.deepEqual(result.slice(0,-1),original);
 }
});
test("B1 decks remain unchanged and classroom checkpoints are not persisted",()=>{
 for(const l of swahiliSlidePacks.B1){const s=l.stages||l.classroomStages;assert.equal(withSwahiliGameFinale(l,s),s);}
 assert.equal(writeCheckpoint("student",1,{index:1}),true);
 assert.equal(readCheckpoint("student",1,()=>true),null);
});
