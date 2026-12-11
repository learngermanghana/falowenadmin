import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {A2_FOCUSED_DAYS,getFocusedA2Story} from "../src/classroomGames/data/a2FocusedStories.js";
import {getSlidesByCourse} from "../src/data/teachingSlides.js";
import {getClassroomGame} from "../src/data/classroomGames.js";
test("every supported A2 classroom day has three bilingual decisions and the mock is excluded",()=>{
 const games=getSlidesByCourse("A2").map(getClassroomGame).filter(Boolean);
 assert.deepEqual([...new Set(games.map(g=>g.topic.day))].sort((a,b)=>a-b),A2_FOCUSED_DAYS);
 assert.equal(A2_FOCUSED_DAYS.length,27);
 assert.equal(getFocusedA2Story("A2:22"),null);
 for(const game of games){
  const story=getFocusedA2Story(game.identity);
  assert.equal(story.scenes.length,3);
  assert.equal(game.title,story.episode.title);
  assert.ok(story.scenes.every(scene=>scene.choices[scene.answer]?.text&&scene.choices.every(choice=>choice.en)&&scene.replyEn));
 }
});
test("A2 classroom game has no storage, reward or practice link",()=>{
 const source=readFileSync(new URL("../src/classroomGames/components/A2FocusedAdventure/A2FocusedAdventure.jsx",import.meta.url),"utf8");
 assert.doesNotMatch(source,/localStorage|sessionStorage|GameCompletion|Vertiefung spielen/);
});
