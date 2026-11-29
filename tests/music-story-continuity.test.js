import test from "node:test";
import assert from "node:assert/strict";
import { buildStoryPlan, storyAction, storyMood } from "../src/utils/musicStoryAnimation.js";
test("stable screen selection and manual overrides",()=>{
 const scenes=[{lines:["Mein Zug","Ich arbeite"],start:0},{lines:["Mein Zimmer"],start:5},{lines:["Mein Zug","Ich arbeite"],start:10}];
 const plan=buildStoryPlan(scenes);
 assert.equal(plan[0].key,plan[2].key);
 assert.equal(plan[1].key,"home");
 assert.equal(buildStoryPlan(scenes,{overrides:{1:"nature"}})[1].key,"nature");
});
test("German and Kiswahili actions and emotions",()=>{
 assert.equal(storyAction("Ich gehe"),"walk");
 assert.equal(storyAction("Ninasubiri"),"wait");
 assert.equal(storyAction("Ich sitze"),"sit");
 assert.equal(storyAction("Nacheza"),"dance");
 assert.equal(storyMood("Ich bin traurig"),"sad");
 assert.equal(storyMood("Furaha"),"happy");
});
test("scene action override applies to each lyric and invalid values fall back",()=>{
 const scenes=[{lines:["Ich gehe", "Ich trinke Tee"],start:0,lineCues:[{start:0},{start:2}]}];
 assert.deepEqual(buildStoryPlan(scenes,{actions:{0:"dance"}})[0].beats.map(beat=>beat.action),["dance","dance"]);
 assert.deepEqual(buildStoryPlan(scenes,{actions:{0:"invalid"}})[0].beats.map(beat=>beat.action),["walk","drink"]);
});
