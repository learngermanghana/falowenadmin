import test from "node:test";
import assert from "node:assert/strict";
import {musicLead,musicPartner,STORY_CHARACTERS,buildStoryPlan,resolveStoryBeat} from "../src/utils/musicStoryAnimation.js";
import {actorPose} from "../src/utils/musicCharacterRig.js";

test("recurring leads and partners are distinct registered actors",()=>{
  assert.equal(musicLead("Die Bank anrufen"),"emma");
  assert.equal(musicLead("Freunde fürs Leben"),"lukas");
  assert.equal(musicLead("Sokoni","sw"),"kwame");
  assert.equal(musicPartner("emma"),"lukas");
  assert.equal(musicPartner("lukas"),"emma");
  for(const id of Object.keys(STORY_CHARACTERS)){
    assert.ok(STORY_CHARACTERS[musicPartner(id)]);
    assert.notEqual(id,musicPartner(id));
  }
});
test("duet follows timed lines and honors explicit storyboard actions",()=>{
  const scenes=[{start:0,lines:["Ich lese ein Buch","Wir tanzen zusammen","Tunacheza pamoja"],lineCues:[{start:0},{start:2},{start:4}]}];
  const [entry]=buildStoryPlan(scenes);
  assert.equal(resolveStoryBeat(entry,1).action,"read");
  for(const time of [2,4]){
    assert.equal(resolveStoryBeat(entry,time).key,"stage");
    assert.equal(resolveStoryBeat(entry,time).action,"duet");
  }
  assert.ok(buildStoryPlan(scenes,{actions:{0:"duet"}})[0].beats.every(b=>b.action==="duet"));
  assert.ok(buildStoryPlan(scenes,{actions:{0:"read"}})[0].beats.every(b=>b.action==="read"));
});
test("dance alternates feet and arms and survives seeking",()=>{
  const a=actorPose("dance",.3), b=actorPose("dance",.9);
  assert.notDeepEqual(a.left,b.left);
  assert.ok(a.legs[0][3]<a.legs[1][3] && b.legs[0][3]>b.legs[1][3]);
  assert.deepEqual(actorPose("dance",.3),a);
});
