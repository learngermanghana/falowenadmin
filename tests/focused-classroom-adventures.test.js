import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {getFocusedA1Story} from "../src/classroomGames/components/A1DayOneAdventure/focusedStories.js";
import {B1_STORIES} from "../src/classroomGames/data/b1StoryCatalog.js";
import {B1_FOCUSED_HELP} from "../src/classroomGames/data/b1FocusedHelp.js";
import {getSlidesByCourse} from "../src/data/teachingSlides.js";
import {getClassroomGame} from "../src/data/classroomGames.js";
test("every supported A1 classroom chapter has three bilingual focused scenes",()=>{
 const games=getSlidesByCourse("A1").map(getClassroomGame).filter(Boolean);
 assert.equal(games.length,23);
 for(const game of games){
  const story=getFocusedA1Story(game.identity);
  assert.ok(story,game.identity);
  assert.equal(story.scenes.length,3,game.identity);
  assert.equal(story.recap.length,3);
  assert.ok(story.scenes.every(s=>s.choices[s.answer]?.text&&s.choices.every(c=>c.en)));
 }
});
test("27 B1 classroom adventures have English help; mock is not converted",()=>{
 const games=getSlidesByCourse("B1").map(getClassroomGame).filter(Boolean);
 assert.equal(games.length,27);
 for(const game of games){
  const episode=B1_STORIES.find(e=>e.id===game.identity);
  const help=B1_FOCUSED_HELP[episode.day];
  assert.ok(help,game.identity);
  assert.equal(help.clues.length,3);
  assert.equal(help.replies.length,episode.choices.length);
  assert.ok(help.plans.length>=3);
 }
 assert.ok(!B1_FOCUSED_HELP[23]);
});
test("focused classroom components never persist learner progress or award grades",()=>{
 for(const name of ["A1DayOneAdventure/A1DayOneAdventure.jsx","B1FocusedAdventure/B1FocusedAdventure.jsx"]){
  const source=readFileSync(new URL("../src/classroomGames/components/"+name,import.meta.url),"utf8");
  assert.doesNotMatch(source,/localStorage|sessionStorage|GameCompletion|useAuth|useGameCheckpoint/);
  assert.doesNotMatch(source,/Vertiefung spielen|onPractice/);
 }
});
