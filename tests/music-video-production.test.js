import test from "node:test";
import assert from "node:assert/strict";
import {musicClipRange,parseLearningWords,learningWordForLine,musicVideoChecks,musicVideoQuality,subtitleSrt,verifyRecordedVideo,MUSIC_PRODUCTION_PRESETS} from "../src/utils/musicVideoProduction.js";
test("clip range stays inside audio",()=>{
 assert.deepEqual(musicClipRange(100,20,30),{start:20,length:30});
 assert.deepEqual(musicClipRange(100,90,30),{start:90,length:10});
 assert.deepEqual(musicClipRange(100,20,0),{start:0,length:100});
 assert.deepEqual(musicClipRange(100,20,15),{start:20,length:15});
 assert.deepEqual(musicClipRange(9,0,15),{start:0,length:9});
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

test("production presets and quality retain aspect",()=>{
 assert.equal(MUSIC_PRODUCTION_PRESETS.social.clip,30);
 assert.deepEqual([musicVideoQuality({width:1280,height:720},"high").width,musicVideoQuality({width:1280,height:720},"high").height],[1920,1080]);
 assert.equal(musicVideoQuality({width:720,height:1280},"low").fps,15);
});
test("clip subtitles use relative timestamps",()=>{
 const s=subtitleSrt([{start:0},{start:10},{start:20}],["a","b","c"],[],{start:12,length:10});
 assert.match(s,/00:00:00,000 --> 00:00:08,000\nb/);
 assert.match(s,/00:00:08,000 --> 00:00:10,000\nc/);
});

test("export metadata rejects incorrect dimensions or truncated clips",()=>{
 const expected={width:1280,height:720,length:15};
 assert.deepEqual(verifyRecordedVideo({width:1280,height:720,duration:15.3},expected),{ok:true,durationVerified:true});
 assert.equal(verifyRecordedVideo({width:1280,height:720,duration:4},expected).ok,false);
 assert.equal(verifyRecordedVideo({width:720,height:1280,duration:15},expected).ok,false);
 assert.deepEqual(verifyRecordedVideo({width:1280,height:720,duration:Infinity},expected),{ok:true,durationVerified:false});
});
