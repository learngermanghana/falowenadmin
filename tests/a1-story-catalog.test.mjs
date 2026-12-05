import assert from "node:assert/strict";
import test from "node:test";
import catalog from "../src/classroomGames/data/a1StoryCatalog.js";
test("A1 story has exactly 22 unique chronological episodes and valid character references",()=>{
 assert.equal(catalog.episodes.length,22);
 assert.equal(Object.keys(catalog.characters).length,10);
 assert.equal(new Set(catalog.episodes.map(e=>e.lessonId)).size,22);
 catalog.episodes.forEach((e,i)=>{
  assert.equal(e.day,i+1);
  assert.equal(e.next,i===21?null:catalog.episodes[i+1].id);
  assert.ok(e.characters.includes("lukas"));
  assert.ok(e.characters.every(id=>catalog.characters[id]));
  assert.ok(catalog.characters[e.dialogue.speaker]);
  assert.ok(e.vocabulary.length>=3&&e.vocabulary.length<=5);
  assert.ok(e.missionEn&&e.intro&&e.closing);
 });
 assert.deepEqual(catalog.episodes[15].aliases,["A1-10"]);
 assert.match(catalog.episodes[21].closing,/A2/);
});

test("each A1 story has a playable contextual decision before the existing mission",()=>{
 for(const episode of catalog.episodes){
  const scene=episode.scenes.find(s=>s.id==="story-decision");
  assert.ok(scene,episode.title);
  assert.ok(episode.scenes.indexOf(scene)<episode.scenes.findIndex(s=>s.id==="mission"));
  assert.ok(episode.characters.includes(scene.dialogue.speaker));
  assert.ok(scene.dialogue.text&&scene.prompt&&scene.outcome);
  assert.equal(new Set(scene.options).size,3);
  assert.ok(Number.isInteger(scene.correct)&&scene.correct>=0&&scene.correct<scene.options.length);
  assert.ok(["walk","wave","pickup","deliver","talk"].includes(scene.action));
 }
 assert.match(catalog.episodes[0].intro,/wacht auf/);
 assert.match(catalog.episodes[3].title,/Hausnummern/);
});
