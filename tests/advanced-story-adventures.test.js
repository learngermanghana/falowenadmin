import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {getDecisionWorld} from "../src/classroomGames/data/curriculumGameMetadata.js";
test("all 28 B2 and all 28 C1 days have three complete decisions",()=>{
 for(const level of ["B2","C1"])for(let day=1;day<=28;day++){
  const id=level+":"+day,world=getDecisionWorld(id);
  assert.ok(world,id);assert.equal(world.rounds.length,3,id);
  for(const round of world.rounds){assert.ok(round.prompt,id);assert.ok(round.choices.length>=2,id);for(const choice of round.choices){assert.ok(choice[0]&&choice[2],id);assert.equal(choice[1].length,world.labels.length,id);}}
 }
});
test("advanced German classroom games use shared story layout without student persistence",()=>{
 const read=path=>readFileSync(new URL("../src/classroomGames/components/"+path,import.meta.url),"utf8");
 assert.match(read("DecisionWorld.jsx"),/return <C1FocusedGame/);
 const game=read("C1FocusedGame.jsx");
 for(const component of ["AdventureWorld","AdventureEnglishToggle","AdventureProgress","useGameToast"])assert.ok(game.includes(component),component);
 assert.doesNotMatch(game,/localStorage|saveGameStars/);
});
