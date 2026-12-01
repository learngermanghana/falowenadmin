import test from "node:test";
import assert from "node:assert/strict";
import { isDogCasesSong, dogCasesStep, dogCasesFrame } from "../src/utils/musicDogCasesStory.js";
import { buildStoryPlan, chooseStoryScene, drawStoryScene, resolveStoryBeat } from "../src/utils/musicStoryAnimation.js";

const title="Ich sehe den Hund";
const lines=["Im Garten steht ein Hund.","Der Hund ist klein und braun.","Ich sehe den Hund dort.","Er läuft schnell zu mir.","Wer ist da? Der Hund ist da.","Wen sehe ich? Den kleinen Hund.","Er möchte mit mir spielen.","Eine Frau kommt aus dem Haus.","Sie hat einen roten Ball.","Ich nehme den Ball in die Hand.","Ich werfe den Ball ins Gras.","Wer ist da? Der Hund ist da.","Wen sehe ich? Den kleinen Hund.","Er möchte mit mir spielen.","Der Hund läuft glücklich nach Hause.","Ich winke ihm noch nach.","Bei Falowen übe ich neue Sätze."];
const cues=lines.map((_,i)=>({start:i*4,end:i*4+4}));
test("Day 9 uses its own scene and does not capture unrelated tracks",()=>{
  assert.equal(chooseStoryScene({title}),"dogCases");
  assert.equal(isDogCasesSong({title:"Mein Hund"}),false);
  assert.equal(isDogCasesSong({objectKey:"music/a1/day-09/Ich sehe den Hund.mp3"}),true);
  assert.equal(isDogCasesSong({objectKey:"music/a1/day-17/Ich gehe zum Bahnhof.mp3"}),false);
});
test("lyric beats maintain dog and ball continuity across chorus, scenes and seeks",()=>{
  const plan=buildStoryPlan([{lines:lines.slice(0,11),start:0,lineCues:cues.slice(0,11)},{lines:lines.slice(11),start:44,lineCues:cues.slice(11)}],{title});
  const beats=plan.flatMap(p=>p.beats);
  assert.ok(beats.every(b=>b.key==="dogCases"));
  assert.equal(beats[0].dog.label,"ein Hund · Nominativ");
  assert.equal(beats[5].dog.label,"den kleinen Hund · Akkusativ");
  assert.equal(beats[3].dog.after.dogX,420);
  assert.equal(beats[8].dog.after.ball,"woman");
  assert.equal(beats[9].dog.before.ball,"woman");
  assert.equal(beats[9].dog.after.ball,"lead");
  assert.equal(beats[10].dog.after.ball,"grass");
  assert.equal(beats[11].dog.before.ball,"grass");
  assert.equal(beats[14].dog.after.dogX,790);
  assert.equal(resolveStoryBeat(plan[0],39.99).dog.action,"take");
  assert.equal(resolveStoryBeat(plan[0],40).dog.action,"throw");
  assert.deepEqual(dogCasesFrame(beats[10].dog,0).ball,[342,615]);
  assert.deepEqual(dogCasesFrame(beats[10].dog,1).ball,[615,790]);
  assert.ok(dogCasesFrame(beats[10].dog,.5).ball[1]<615);
  assert.equal(dogCasesStep(lines[0],beats[14].dog.after).after.ball,"hidden");
});
test("vector garden renderer supports both aspect ratios and displays the grammatical phrase",()=>{
  for(const [width,height] of [[640,360],[360,640]]){
    const labels=[];
    const ctx=new Proxy({canvas:{width,height},fillText:s=>labels.push(s),createLinearGradient:()=>({addColorStop(){}})},{get:(t,k)=>t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
    drawStoryScene(ctx,"dogCases",1,"",{dog:dogCasesStep("Ich sehe den Hund dort."),beatStart:0,beatEnd:4});
    assert.ok(labels.includes("den Hund · Akkusativ"));
  }
});
