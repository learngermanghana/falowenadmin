import test from "node:test";
import assert from "node:assert/strict";
import { directionInstruction, directionRouteStep, directionPosition, isDirectionsSong } from "../src/utils/musicDirectionsStory.js";
import { buildStoryPlan, resolveStoryBeat, drawStoryScene } from "../src/utils/musicStoryAnimation.js";
test("direction lesson recognizes actual song phrases without confusing landmark positions with turns",()=>{
  assert.ok(isDirectionsSong({title:"Wo ist der Bahnhof?"}));
  assert.ok(!isDirectionsSong({title:"Mein Zug kommt zu spät",objectKey:"music/a1/day-11/Mein Tag.mp3"}));
  for(const [line,kind] of [
    ["Gehen Sie einfach geradeaus,","straight"],["Geradeaus und dann nach rechts,","straight-right"],
    ["An der Ampel bleibe ich kurz stehen.","wait"],["An der Ampel biege ich rechts ab.","right"],
    ["Biegen Sie links ab!","left"],["Überqueren Sie die Straße!","cross"],
    ["Links ist der Park, rechts ist die Bank,","landmarks"],
    ["Dann gehe ich bis zur Bäckerei,","bakery"],["Jetzt stehe ich am Bahnhof,","arrive"]
  ])assert.equal(directionInstruction(line)?.kind,kind,line);
});
test("public signs distinguish prohibition from permission and questions",()=>{
  assert.equal(directionInstruction("Rauchen ist verboten.").label,"Rauchen verboten");
  assert.equal(directionInstruction("Man darf hier kein Handy benutzen.").kind,"forbidden");
  assert.equal(directionInstruction("Bitte fotografieren Sie hier nicht!").sign,"photo");
  assert.equal(directionInstruction("Hunde sind verboten.").sign,"dog");
  assert.equal(directionInstruction("Parken ist erlaubt.").kind,"allowed");
  assert.equal(directionInstruction("Darf ich hier parken?"),null);
});
test("compound turn follows the junction and seeking is deterministic",()=>{
  const step=directionRouteStep("Geradeaus und dann nach rechts");
  assert.deepEqual(directionPosition(step,0),[260,610]);
  assert.deepEqual(directionPosition(step,1),[485,330]);
  assert.deepEqual(directionPosition(step,280/505),[260,330]);
  const lines=["Ich stehe vor dem Rathaus","Gehen Sie geradeaus","An der Ampel biege ich rechts ab","Dann gehe ich bis zur Bäckerei","Jetzt stehe ich am Bahnhof"];
  const cues=lines.map((_,i)=>({start:i*3,end:i*3+3}));
  const plan=buildStoryPlan([{lines:lines.slice(0,3),start:0,lineCues:cues.slice(0,3)},{lines:lines.slice(3),start:9,lineCues:cues.slice(3)}],{title:"Wo ist der Bahnhof?"});
  assert.ok(plan.flatMap(p=>p.beats).every(b=>b.key==="directions"));
  assert.equal(resolveStoryBeat(plan[0],5.99).route.instruction.kind,"straight");
  assert.equal(resolveStoryBeat(plan[0],6).route.instruction.kind,"right");
  assert.deepEqual(plan[0].beats[2].route.to,plan[1].beats[0].route.from);
  assert.equal(plan[1].beats[0].end,12);
});
test("town renderer draws contextual signs and timed instruction in both aspect ratios",()=>{
  for(const [width,height] of [[640,360],[360,640]]){
    const labels=[];
    const ctx=new Proxy({canvas:{width,height},fillText:s=>labels.push(s),createLinearGradient:()=>({addColorStop(){}})},{get:(t,k)=>t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
    const route=directionRouteStep("Fotografieren ist verboten.");
    drawStoryScene(ctx,"directions",1,"",{route,beatStart:0,beatEnd:3});
    for(const label of ["Rathaus","Bahnhof","Parken erlaubt","Rauchen verboten","Fotografieren verboten"])assert.ok(labels.includes(label),label);
  }
});
