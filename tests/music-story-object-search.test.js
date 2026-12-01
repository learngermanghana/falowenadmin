import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isObjectSearchSong, objectSearchInstruction, objectSearchStep, objectSearchFrame } from "../src/utils/musicObjectSearchStory.js";
import { buildStoryPlan, resolveStoryBeat, drawStoryScene, chooseStoryScene } from "../src/utils/musicStoryAnimation.js";
import { actorPose } from "../src/utils/musicCharacterRig.js";
import { drawMusicVideoFrame } from "../src/utils/musicLyricsVideo.js";

test("key-search title chooses the dedicated room without changing other songs",()=>{
  assert.ok(isObjectSearchSong({title:"Wo ist mein Schlüssel?"}));
  assert.equal(chooseStoryScene({title:"Wo ist mein Schlüssel?"}),"homeSearch");
  assert.equal(chooseStoryScene({title:"Wo ist der Bahnhof?"}),"directions");
  assert.ok(!isObjectSearchSong({title:"Ich brauche einen Termin"}));
  assert.equal(chooseStoryScene({title:"Wo ist mein Schlüssel?",override:"home"}),"home");
});
test("preposition phrases retain correct case and multiple locations in lyric order",()=>{
  const focus=line=>objectSearchInstruction(line).focuses.map(f=>[f.target,f.label,f.case]);
  assert.deepEqual(focus("Ich schaue auf den Tisch,"),[["table","auf den Tisch","Akkusativ"]]);
  assert.deepEqual(focus("Unter dem Stuhl oder hinter der Tür?"),[["chair","Unter dem Stuhl","Dativ"],["door","hinter der Tür","Dativ"]]);
  assert.deepEqual(focus("Zwischen den Büchern im Regal."),[["books","Zwischen den Büchern im Regal","Dativ"]]);
  assert.deepEqual(focus("Ich stecke ihn in die Tasche."),[["bag","in die Tasche","Akkusativ"]]);
  assert.deepEqual(focus("Ich schaue neben die Lampe,"),[["lamp","neben die Lampe","Akkusativ"]]);
  assert.deepEqual(focus("Nicht auf dem Sofa, nicht hinter der Tür,"),[["sofa","auf dem Sofa","Dativ"],["door","hinter der Tür","Dativ"]]);
});
test("replacement Day 18 story keeps the key hidden until the jacket reveal",()=>{
  const data=JSON.parse(readFileSync(new URL("../src/data/musicEnglishDrafts.json",import.meta.url),"utf8"));
  const song=data.entries.find(s=>s.assignmentKey==="A1-12.1"),lines=song.de;
  const scenes=[];
  for(let i=0;i<lines.length;i+=3)scenes.push({start:i*3,lines:lines.slice(i,i+3),lineCues:lines.slice(i,i+3).map((_,n)=>({start:(i+n)*3,end:(i+n+1)*3}))});
  const plan=buildStoryPlan(scenes,{title:song.title}),beats=plan.flatMap(s=>s.beats);
  const reach=lines.findIndex(s=>s.includes("greife ich in meine Jacke"));
  const reveal=lines.findIndex(s=>s.includes("da ist er die ganze Zeit"));
  const pocket=lines.findIndex(s=>s.includes("den Schlüssel in der Tasche"));
  assert.ok(reach>0&&reveal>reach&&pocket>reveal);
  assert.ok(beats.every(b=>b.key==="homeSearch"));
  assert.ok(beats.slice(0,reveal).every(b=>b.search.after.key==="hidden"));
  assert.equal(beats[reach].search.after.reachedJacket,true);
  assert.equal(beats[reveal].search.after.key,"held");
  assert.equal(beats[pocket].search.after.key,"pocketed");
  assert.ok(beats.slice(pocket).every(b=>b.search.after.key==="pocketed"));
  assert.ok(beats.slice(0,pocket+1).every(b=>!b.search.after.outside));
  assert.equal(beats.at(-1).search.after.outside,true);
  assert.ok(beats.every(b=>!b.search.after.mia));
  assert.deepEqual(beats[reveal].search.before,beats[reveal-1].search.after);
});
test("new room labels case correctly, and never reveals a key under the book",()=>{
  let step=objectSearchStep("Es ist sieben Uhr am Morgen,");
  const next=line=>{step=objectSearchStep(line,step.after);return step;};
  assert.equal(next("Oder im Schrank?").instruction.focuses[0].case,"Dativ");
  assert.equal(next("Neben der Tür?").instruction.focuses[0].target,"door");
  assert.equal(next("unter dem Tisch liegt ein Buch.").instruction.focuses[0].target,"underTable");
  assert.equal(step.after.key,"hidden");
  assert.equal(next("da ist er die ganze Zeit!").after.key,"hidden");
  assert.equal(next("Dann greife ich in meine Jacke,").instruction.focuses[0].case,"Akkusativ");
  assert.equal(next("da ist er die ganze Zeit!").after.key,"held");
  assert.equal(next("Unter dem Bett? (Oh, oh …)").instruction.kind,"recap");
  assert.equal(step.after.key,"held");
  assert.equal(next("Jetzt kann ich endlich gehen,").after.outside,false);
  next("den Schlüssel in der Tasche.");
  assert.equal(next("Jetzt kann ich endlich gehen,").after.outside,true);
});
test("hypothetical and recap phrases cannot reveal or resurrect the key",()=>{
  let s=objectSearchStep("Vielleicht liegt er unter dem Bett.");
  assert.equal(s.after.key,"hidden");
  s=objectSearchStep("Unter dem Buch liegt mein Schlüssel.",s.after);
  assert.equal(s.after.key,"revealed");
  s=objectSearchStep("Ich nehme meinen Schlüssel,",s.after);
  assert.equal(s.after.key,"held");
  s=objectSearchStep("Und stecke ihn in die Tasche.",s.after);
  assert.equal(s.after.key,"pocketed");
  s=objectSearchStep("Auf dem Tisch, unter dem Buch,",s.after);
  assert.equal(s.after.key,"pocketed");
  assert.equal(objectSearchFrame(s,.2).focus.target,"table");
  assert.equal(objectSearchFrame(s,.8).focus.target,"book");
  assert.equal(objectSearchFrame(s,.2).x,objectSearchFrame(s,.8).x);
  assert.equal(objectSearchStep("Wo ist mein Schlüssel?").after.key,"hidden");
});
test("classroom and video renderer share case labels and fixed furniture in landscape and portrait",()=>{
  for(const [width,height] of [[640,360],[360,640]]){
    const labels=[];
    const ctx=new Proxy({canvas:{width,height},fillText:s=>labels.push(s),measureText:s=>({width:s.length*9}),createLinearGradient:()=>({addColorStop(){}})},{get:(t,k)=>t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
    const lines=["Ich schaue auf den Tisch,","Unter dem Buch liegt mein Schlüssel."];
    const scenes=[{start:0,lines,lineCues:[{start:0,end:3},{start:3,end:6}]}];
    const plan=buildStoryPlan(scenes,{title:"Wo ist mein Schlüssel?"});
    drawStoryScene(ctx,"homeSearch",1,"",{search:plan[0].beats[0].search,beatStart:0,beatEnd:3});
    assert.ok(labels.includes("Tisch"));assert.ok(labels.includes("auf den Tisch"));assert.ok(labels.includes("Wohin? · Akkusativ"));
    labels.length=0;
    drawMusicVideoFrame(ctx,{title:"Wo ist mein Schlüssel?",scenes,storyPlan:plan,time:5,duration:6,motion:"story"});
    assert.ok(labels.includes("unter dem Buch")||labels.includes("Unter dem Buch"));
    assert.ok(labels.includes("Wo? · Dativ"));
  }
  assert.equal(actorPose("kneel").seated,true);
  assert.notDeepEqual(actorPose("search").right,actorPose("idle").right);
});
