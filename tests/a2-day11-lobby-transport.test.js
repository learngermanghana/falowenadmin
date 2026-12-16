import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getCuratedMusicByAssignment } from "../src/data/curatedLessonMusic.js";
import { isRadZugTrack,transportBeat,illustrativeTransportBeat,drawRadZug,TRANSPORT_LABELS } from "../src/utils/musicRadZugStory.js";
import { buildStoryPlan,resolveStoryBeat,drawStoryScene } from "../src/utils/musicStoryAnimation.js";
import { actorPose } from "../src/utils/musicCharacterRig.js";

test("the exact new A2 Day 11 recording is pinned to its assignment",()=>{
 const track=getCuratedMusicByAssignment("A2-4.11");
 assert.equal(track.title,"Mit dem Rad, mit dem Zug");
 assert.equal(track.objectKey,"music/a2/day-11/Mit dem Rad, mit dem Zug.mp3");
 assert.ok(isRadZugTrack(track));
 assert.ok(!isRadZugTrack({title:"Mein Zug kommt zu spät"}));
 const source=readFileSync(new URL("../src/pages/CheckinDisplayPage.jsx",import.meta.url),"utf8");
 assert.match(source,/getCuratedMusicByAssignment\(effectiveAssignmentId\) \|\| getCuratedMusicForSession/);
 assert.match(source,/nativePlayback: true/);
 assert.match(source,/WaitingRoomTransportAnimation/);
 assert.match(source,/lobbyTransportAvailable/);
 assert.match(source,/time=\{songPosition\}/);
 assert.match(source,/QRCodeCanvas value=\{checkinUrl\} size=\{280\}/);
});
test("untimed recording has an illustrative loop without invented lyric cues",()=>{
 assert.deepEqual([0,13,20,32,36].map(illustrativeTransportBeat),["bike","ticket","train","arrival","bike"]);
 assert.equal(transportBeat("Am Nachmittag nehme ich den Zug,","bike"),"train");
 assert.equal(transportBeat("Ich kaufe mir eine Fahrkarte","train"),"ticket");
 assert.equal(transportBeat("und steige ein, bevor ich starte.","ticket"),"train");
 assert.equal(transportBeat("Am Bahnhof wartest du auf mich,","train"),"arrival");
});
test("actual Day 11 draft retains transport states across timed screens",()=>{
 const data=JSON.parse(readFileSync(new URL("../src/data/musicEnglishDrafts.json",import.meta.url),"utf8"));
 const entries=Array.isArray(data)?data:Object.values(data).find(Array.isArray);
 const song=entries.find(s=>s.assignmentKey==="A2-4.11");
 const lines=song.de,scenes=[];
 for(let i=0;i<lines.length;i+=3)scenes.push({start:i*3,lines:lines.slice(i,i+3),lineCues:lines.slice(i,i+3).map((_,n)=>({start:(i+n)*3,end:(i+n+1)*3}))});
 const plan=buildStoryPlan(scenes,{title:song.title});
 const beats=plan.flatMap(p=>p.beats);
 assert.ok(beats.every(b=>b.key==="radZug"));
 for(const [phrase,mode] of [["Am Morgen","bike"],["Am Nachmittag","train"],["Fahrkarte","ticket"],["steige ein","train"],["Am Bahnhof","arrival"]]){
  const i=lines.findIndex(l=>l.includes(phrase));assert.ok(i>=0);
  assert.equal(resolveStoryBeat(plan[Math.floor(i/3)],i*3).journey,mode);
 }
});
test("all transport scenes render their vocabulary and bicycle pose pedals",()=>{
 for(const [width,height] of [[960,540],[360,640]]){
  const labels=[];
  const ctx=new Proxy({canvas:{width,height},fillText:s=>labels.push(s),createLinearGradient:()=>({addColorStop(){}})},{get:(t,k)=>t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
  for(const mode of Object.keys(TRANSPORT_LABELS)){
   labels.length=0;drawStoryScene(ctx,"radZug",3,"",{journey:mode});
   assert.ok(labels.includes(TRANSPORT_LABELS[mode]));
  }
 }
 assert.equal(actorPose("cycle",0).seated,true);
 assert.notDeepEqual(actorPose("cycle",0).legs,actorPose("cycle",.5).legs);
});
