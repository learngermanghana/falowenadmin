import test from "node:test";
import assert from "node:assert/strict";
import { validateLipSyncPack,mouthShapeAt } from "../src/utils/musicLipSync.js";
import { STORY_CHARACTERS } from "../src/utils/musicStoryAnimation.js";
const hash="a".repeat(64);
const pack={version:1,recordingSha256:hash,mouthCues:[{start:0,end:.2,value:"A"},{start:.2,end:.5,value:"D"},{start:.7,end:1,value:"F"}]};
test("mouth cues follow exact timestamps and silence",()=>{
 const {mouthCues}=validateLipSyncPack(pack,hash,1);
 for(const [t,expected] of [[0,"A"],[.2,"D"],[.5,"X"],[.69,"X"],[.7,"F"],[1,"X"],[-1,"X"]])assert.equal(mouthShapeAt(mouthCues,t),expected);
});
test("rejects another recording, overlapping or invalid shapes, and out-of-range timing",()=>{
 assert.throws(()=>validateLipSyncPack(pack,"b".repeat(64)));
 assert.throws(()=>validateLipSyncPack({...pack,mouthCues:[...pack.mouthCues,{start:.9,end:1.2,value:"A"}]},hash));
 assert.throws(()=>validateLipSyncPack({...pack,mouthCues:[{start:0,end:1,value:"Z"}]},hash));
 assert.throws(()=>validateLipSyncPack(pack,hash,.5));
});
test("four reusable actors and legacy actor IDs remain available",()=>{
 for(const key of ["kwame","ama","lukas","amina","amber","teal","violet"])assert.ok(STORY_CHARACTERS[key]);
});
