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
test("real published draft lyrics keep the key hidden until the reveal and preserve pocket state",()=>{
  const data=JSON.parse(readFileSync(new URL("../src/data/musicEnglishDrafts.json",import.meta.url),"utf8"));
  const entries=Array.isArray(data)?data:Object.values(data).find(Array.isArray);
  const song=entries.find(s=>s.assignmentKey==="A1-12.1");
  const lines=song.de;
  const scenes=[];
  for(let i=0;i<lines.length;i+=3)scenes.push({start:i*3,lines:lines.slice(i,i+3),lineCues:lines.slice(i,i+3).map((_,n)=>({start:(i+n)*3,end:(i+n+1)*3}))});
  const plan=buildStoryPlan(scenes,{title:song.title});
  const beats=plan.flatMap(s=>s.beats);
  assert.ok(beats.every(b=>b.key==="homeSearch"));
  const reveal=lines.findIndex(s=>s.includes("da ist er die ganze Zeit"));
  const pocket=lines.findIndex(s=>s.includes("den Schlüssel in der Tasche"));
  assert.ok(reveal>0&&pocket>reveal);
  assert.ok(beats.slice(0,reveal).every(b=>b.search.after.key==="hidden"));
  assert.equal(objectSearchFrame(beats[reveal].search,.2).key,"hidden");
  assert.equal(objectSearchFrame(beats[reveal].search,.8).key,"revealed");
  assert.equal(beats[reveal].search.after.keyLocation,"jacket");
  assert.equal(beats[pocket].search.after.key,"pocketed");
  assert.ok(beats.slice(pocket).every(b=>b.search.after.key==="pocketed"));
  assert.equal(beats.at(-1).search.after.outside,true);
  assert.equal(resolveStoryBeat(plan[Math.floor(reveal/3)],reveal*3).search.before.key,"hidden");
  assert.deepEqual(beats[reveal].search.before,beats[reveal-1].search.after);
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

test("adjacent vocabulary fades in at fixed positions with no intermediate travel",()=>{
  const step=objectSearchStep("Auf dem Tisch oder im Schrank?");
  const first=objectSearchFrame(step,.02), settled=objectSearchFrame(step,.45);
  const next=objectSearchFrame(step,.51), later=objectSearchFrame(step,.9);
  assert.equal(first.focus.target,"table");
  assert.equal(next.focus.target,"wardrobe");
  assert.equal(first.x,settled.x);
  assert.equal(next.x,later.x);
  assert.notEqual(settled.x,later.x);
  assert.ok(first.alpha<settled.alpha);
  assert.ok(next.alpha<later.alpha);
  assert.deepEqual(objectSearchInstruction("Dann greife ich in meine Jacke,").focuses.map(x=>[x.target,x.case]),[["jacket","Akkusativ"]]);
  assert.deepEqual(objectSearchInstruction("Auf dem Sofa liegt mein Handy,").focuses.map(x=>x.target),["sofa","phone"]);
});
