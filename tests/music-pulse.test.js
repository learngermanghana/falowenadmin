import test from "node:test";
import assert from "node:assert/strict";
import {detectPulse,beatPosition} from "../src/utils/musicPulse.js";
import {actorPose} from "../src/utils/musicCharacterRig.js";
import {musicPartner,STORY_CHARACTERS} from "../src/utils/musicStoryAnimation.js";

function recording(tempo){
  const sampleRate=22050;
  const data=new Float32Array(sampleRate*16);
  if(tempo)for(let t=.15;t<16;t+=60/tempo){
    const start=Math.round(t*sampleRate);
    for(let j=0;j<800 && start+j<data.length;j++)data[start+j]=Math.exp(-j/150)*Math.sin(j*.09);
  }
  return {duration:16,sampleRate,numberOfChannels:2,getChannelData:i=>i?data:new Float32Array(data.length)};
}
for(const tempo of [86,100,117,132]){
  test("pulse survives stereo silence and seeks at "+tempo+" BPM",()=>{
    const grid=detectPulse(recording(tempo));
    assert.ok(Math.abs(grid.bpm-tempo)<=1);
    for(const i of [8,2,11,1])assert.ok(Math.abs(beatPosition(grid,.15+i*60/tempo)-i)<.04);
  });
}
test("no timing is invented for silent or short recordings",()=>{
  assert.equal(detectPulse(recording(0)),null);
  assert.equal(detectPulse({duration:2}),null);
  assert.equal(beatPosition(null,5),null);
});
test("performers use different arm patterns and reach the phone",()=>{
  assert.notDeepEqual(actorPose("dance",1,"happy","X","highlife").left,actorPose("dance",1,"happy","X","afro").left);
  assert.ok(actorPose("call",1,"neutral","X","pop",0).right[3]>actorPose("call",1).right[3]);
  assert.equal(STORY_CHARACTERS[musicPartner("leila")].name,"Jonas Müller");
});
