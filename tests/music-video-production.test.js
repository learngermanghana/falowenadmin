import test from "node:test";
import assert from "node:assert/strict";
import {musicClipRange,parseLearningWords,learningWordForLine,musicVideoChecks} from "../src/utils/musicVideoProduction.js";
test("clip range stays inside audio",()=>{
 assert.deepEqual(musicClipRange(100,20,30),{start:20,length:30});
 assert.deepEqual(musicClipRange(100,90,30),{start:90,length:10});
 assert.deepEqual(musicClipRange(100,20,0),{start:0,length:100});
});
test("approved vocabulary matches complete phrases",()=>{
 const words=parseLearningWords("zu spät = too late\nZug = train");
 assert.equal(learningWordForLine("Mein Zug kommt zu spät.",words).meaning,"too late");
 assert.equal(learningWordForLine("Zugfahrt",words),undefined);
});
test("missing timing blocks, optional translation warns",()=>{
 const checks=musicVideoChecks({audio:true,lyrics:true,cuesComplete:false,duration:120,format:{extension:"mp4"},showEnglish:true,englishComplete:false});
 assert.ok(checks.some(c=>!c.ok&&c.blocking&&c.label.includes("timings")));
 assert.ok(checks.some(c=>!c.ok&&!c.blocking&&c.label.includes("English")));
});
