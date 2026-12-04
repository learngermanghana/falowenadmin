import test from "node:test";
import assert from "node:assert/strict";
import { isGreetingSong,greetingBeat } from "../src/utils/musicGreetingStory.js";
import { buildStoryPlan,resolveStoryBeat,chooseStoryScene } from "../src/utils/musicStoryAnimation.js";
const title="Hallo, wie geht's?";
test("specific Day 1 song has its own scene and teaches exact line vocabulary",()=>{
 assert.ok(isGreetingSong({title}));
 assert.equal(chooseStoryScene({title}),"greetings");
 assert.ok(!isGreetingSong({title:"Ein Abend zu zweit"}));
 assert.equal(greetingBeat("Ich sage: Guten Morgen, Mia!").labels[0].de,"Guten Morgen!");
 assert.equal(greetingBeat("Und wie geht es heute dir?").labels[0].de,"Wie geht es dir?");
 assert.equal(greetingBeat("Mir geht es gut, danke dir!").labels.length,2);
 assert.equal(greetingBeat("Er sagt: Mir geht es nicht gut.").mood,"sad");
 assert.equal(greetingBeat("Wir sagen: Gute Besserung!").labels[0].de,"Gute Besserung!");
 assert.equal(greetingBeat("Bis morgen, macht es gut!").goodbye,true);
});
test("story follows recorded cue starts and retains Ben across scenes",()=>{
 const lines=["Ich sage: Guten Morgen, Mia!","Mein Freund Ben kommt auch dazu.","Er sagt: Mir geht es nicht gut."];
 const plan=buildStoryPlan([{lines:lines.slice(0,2),start:0,lineCues:[{start:0,end:2},{start:2,end:4}]},{lines:lines.slice(2),start:4,lineCues:[{start:4,end:6}]}],{title});
 assert.equal(resolveStoryBeat(plan[0],1).greeting.labels[0].de,"Guten Morgen!");
 assert.equal(resolveStoryBeat(plan[0],3).greeting.ben,true);
 assert.equal(resolveStoryBeat(plan[1],5).greeting.ben,true);
 assert.equal(resolveStoryBeat(plan[1],5).greeting.actor,"ben");
});
