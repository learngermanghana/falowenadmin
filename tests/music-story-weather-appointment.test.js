import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {isWeatherAppointmentSong,weatherInstruction,weatherAppointmentStep,weatherAppointmentFrame} from "../src/utils/musicWeatherAppointmentStory.js";
import {buildStoryPlan,chooseStoryScene,resolveStoryBeat,drawStoryScene} from "../src/utils/musicStoryAnimation.js";
import {drawMusicVideoFrame} from "../src/utils/musicLyricsVideo.js";

test("Day 21 selects weather story and other songs retain their scene selection",()=>{
  assert.ok(isWeatherAppointmentSong({title:"Bina, tut mir leid"}));
  assert.ok(isWeatherAppointmentSong({objectKey:"music/a1/day-21/Bina, tut mir leid.mp3"}));
  assert.equal(chooseStoryScene({title:"Bina, tut mir leid"}),"weatherAppointment");
  assert.equal(chooseStoryScene({title:"Bina, tut mir leid",override:"home"}),"home");
  assert.equal(chooseStoryScene({title:"Wo ist mein Schlüssel?"}),"homeSearch");
  assert.equal(chooseStoryScene({title:"Wo ist der Bahnhof?"}),"directions");
  assert.ok(!isWeatherAppointmentSong({title:"Ich brauche einen Termin"}));
});
test("weather language and days are recognized without turning a hope into a fact",()=>{
  assert.equal(weatherInstruction("doch der Himmel ist grau.").weather,"cloud");
  assert.equal(weatherInstruction("Hmm, hmm, es regnet,").weather,"rain");
  assert.equal(weatherInstruction("Es schneit.").weather,"snow");
  assert.equal(weatherInstruction("Es ist windig.").weather,"wind");
  assert.equal(weatherInstruction("Die Sonne scheint.").weather,"sun");
  assert.equal(weatherInstruction("Das Wetter ist nicht gut.").weather,null);
  const rainy=weatherAppointmentStep("Der Regen fällt so stark");
  const noSun=weatherAppointmentStep("hmm, kein Sonnenlicht.",rainy.after);
  assert.equal(noSun.after.weather,"rain");
  const hope=weatherAppointmentStep("hoffentlich ist das Wetter gut.",noSun.after);
  assert.equal(hope.instruction.hope,true);
  assert.equal(weatherAppointmentFrame(hope,.5).weather,"rain");
  assert.equal(weatherInstruction("Wir treffen uns am Freitag.").weekday,"Freitag");
});
test("actual A1-13 draft lyrics keep call and appointment continuity across screens",()=>{
  const data=JSON.parse(readFileSync(new URL("../src/data/musicEnglishDrafts.json",import.meta.url),"utf8"));
  const entries=Array.isArray(data)?data:Object.values(data).find(Array.isArray);
  const song=entries.find(s=>s.assignmentKey==="A1-13");
  const lines=song.de,scenes=[];
  for(let i=0;i<lines.length;i+=3)scenes.push({start:i*3,lines:lines.slice(i,i+3),lineCues:lines.slice(i,i+3).map((_,n)=>({start:(i+n)*3,end:(i+n+1)*3}))});
  const plan=buildStoryPlan(scenes,{title:song.title}),beats=plan.flatMap(s=>s.beats);
  assert.ok(beats.every(b=>b.key==="weatherAppointment"));
  const call=lines.findIndex(l=>l.includes("rufe Bina an")),reply=lines.findIndex(l=>l.includes("Bina sagt")),day=lines.findIndex(l=>l.includes("treffen uns am Freitag")),hope=lines.findIndex(l=>l.includes("hoffentlich"));
  assert.ok(call>=0&&reply>call&&day>reply&&hope>day);
  assert.equal(beats[call].weather.after.call,"calling");
  assert.equal(beats[reply].weather.after.call,"answered");
  assert.equal(beats[day].weather.after.call,"ended");
  assert.equal(beats[day].weather.after.weekday,"Freitag");
  assert.equal(beats[hope].weather.after.weather,"rain");
  assert.ok(beats.slice(day).every(b=>b.weather.after.weekday==="Freitag"));
  assert.equal(resolveStoryBeat(plan[Math.floor(call/3)],call*3).weather.after.call,"calling");
  assert.deepEqual(beats[day].weather.before,beats[day-1].weather.after);
});
test("canvas draws both speakers, calendar and hypothetical sun in landscape and portrait",()=>{
  for(const [width,height] of [[640,360],[360,640]]){
    const labels=[];
    const ctx=new Proxy({canvas:{width,height},fillText:s=>labels.push(s),measureText:s=>({width:s.length*9}),createLinearGradient:()=>({addColorStop(){}})},{get:(t,k)=>t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
    const lines=["Es regnet.","Ich rufe Bina an.","Bina sagt: Ist okay!","Wir treffen uns am Freitag.","hoffentlich ist das Wetter gut."];
    const scenes=[{start:0,lines,lineCues:lines.map((_,i)=>({start:i*3,end:(i+1)*3}))}];
    const plan=buildStoryPlan(scenes,{title:"Bina, tut mir leid"});
    const render=i=>{labels.length=0;const b=plan[0].beats[i];drawStoryScene(ctx,b.key,i*3+1,"",{weather:b.weather,beatStart:b.start,beatEnd:b.end});};
    render(1);assert.ok(labels.includes("Bina"));assert.ok(labels.includes("Anruf …"));
    render(2);assert.ok(labels.includes("Ist okay!"));
    render(3);assert.ok(labels.includes("Neuer Termin"));assert.ok(labels.includes("Freitag"));
    render(4);assert.ok(labels.includes("Hoffentlich …"));assert.ok(labels.includes("Sonne"));
    labels.length=0;drawMusicVideoFrame(ctx,{title:"Bina, tut mir leid",scenes,storyPlan:plan,time:10,duration:15,motion:"story"});
    assert.ok(labels.includes("Freitag"));
  }
});
