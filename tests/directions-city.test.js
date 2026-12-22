import test from "node:test";
import assert from "node:assert/strict";
import {newGame, moveCity, arrived, completeAnswer, MISSIONS} from "../src/classroomGames/data/falowenCity.js";

test("The five classroom routes lead to their destinations and require correct answers",()=>{
  let state=newGame();
  const steps={L:[-1,0],R:[1,0],U:[0,-1],D:[0,1]};
  for(const route of ["LLLUU","RRRRRR","DDDDLLLLLL","RRRRRR","LLLUUUU"]){
    for(const key of route){
      assert.equal(arrived(state),false);
      state=moveCity(state,...steps[key]);
    }
    assert.ok(arrived(state));
    for(const question of MISSIONS[state.mission].questions){
      assert.equal(completeAnswer(state,(question.correct+1)%3),state);
      state=completeAnswer(state,question.correct);
    }
  }
  assert.equal(state.mission,MISSIONS.length);
  assert.equal(state.best,5);
});
