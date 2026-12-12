import test from "node:test";
import assert from "node:assert/strict";
import { drawInterviewStory,interviewSongKey,isInterviewSong,interviewStep } from "../src/utils/musicInterviewStory.js";
import { buildStoryPlan,chooseStoryScene,resolveStoryBeat,drawStoryScene } from "../src/utils/musicStoryAnimation.js";

const title="Am Montag fange ich an";
test("Day 13 scene is recording-specific",()=>{
  assert.equal(isInterviewSong({objectKey:interviewSongKey}),true);
  assert.equal(chooseStoryScene({title}),"interview");
  assert.equal(isInterviewSong({title,objectKey:"music/a2/day-14/Other.mp3"}),false);
  assert.notEqual(chooseStoryScene({title,objectKey:"music/a2/day-14/Other.mp3"}),"interview");
  assert.notEqual(chooseStoryScene({title:"Mein Traumberuf"}),"interview");
});
test("verified evidence and representative vocabulary resolve deterministically at the line cues",()=>{
  const lines=["Mein Lebenslauf","Mit dem Bus fuhr ich zur Firma,","Dann war ich dort.","Das Vorstellungsgespräch begann.","Ich konnte Kunden beraten.","Ich musste Aufgaben erledigen.","Der Arbeitsvertrag lag auf dem Tisch.","am Montag fange ich an."];
  const lineCues=lines.map((_,i)=>({start:i*4,end:(i+1)*4}));
  const plan=buildStoryPlan([{lines,start:0,lineCues}],{title,objectKey:interviewSongKey});
  assert.ok(plan[0].beats.every(b=>b.key==="interview"));
  assert.deepEqual(plan[0].beats.map(b=>b.interview.stage),["prepare","bus","bus","interview","experience","duties","offer","monday"]);
  assert.equal(resolveStoryBeat(plan[0],3.99).interview.stage,"prepare");
  assert.equal(resolveStoryBeat(plan[0],4).interview.stage,"bus");
  assert.equal(resolveStoryBeat(plan[0],20).interview.modal,"musste");
  assert.deepEqual(resolveStoryBeat(plan[0],8).interview.labels,[]);
  assert.equal(resolveStoryBeat(plan[0],28).interview.stage,"monday");
  assert.equal(resolveStoryBeat(plan[0],4).interview.stage,"bus");
  assert.equal(buildStoryPlan([{lines,start:0,lineCues}],{title,objectKey:interviewSongKey,overrides:{0:"home"}})[0].beats[0].key,"home");
});
test("interview drawings render in landscape and portrait with vocabulary labels",()=>{
  for(const [width,height] of [[640,360],[360,640]]){
    const labels=[];
    const ctx=new Proxy({canvas:{width,height},fillText:s=>labels.push(s),createLinearGradient:()=>({addColorStop(){}})},{get:(t,k)=>t[k]??((...args)=>{for(const a of args)if(typeof a==="number")assert.ok(Number.isFinite(a));}),set:(t,k,v)=>(t[k]=v,true)});
    for(const line of ["Lebenslauf","Mit dem Bus fuhr ich zur Firma,","Firma","Vorstellungsgespräch","Ich konnte Kunden beraten.","Ich musste Aufgaben erledigen.","Arbeitsvertrag","am Montag fange ich an.","zu Hause"]){
      const interview=interviewStep(line);
      assert.doesNotThrow(()=>drawStoryScene(ctx,"interview",5,"",{interview,beatStart:4,beatEnd:8}));
      assert.ok(labels.includes(interview.labels.join(" · ")));
    }
    assert.doesNotThrow(()=>drawStoryScene(ctx,"interview",0));
  }
});
test("the conversation leaves the bus and switches seated speakers",()=>{
  assert.equal(interviewStep("wo das Gespräch begann.", "bus").stage,"interview");
  const ctx=new Proxy({},{get:()=>()=>{}});
  for(const question of [true,false]){
    const poses=[];
    drawInterviewStory(ctx,{stage:"interview",labels:question?["fragten"]:[]},2,16/9,
      (x,y,pose,mirror=false)=>poses.push([pose,mirror]));
    assert.deepEqual(poses,[[question?"seated-listen":"seated-talk",false],[question?"seated-talk":"seated-listen",true]]);
  }
});
