import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chooseStoryScene, storyTempo, buildStoryPlan, resolveStoryBeat, storyAction, drawStoryScene, STORY_CHARACTERS } from "../src/utils/musicStoryAnimation.js";
import { actorPose } from "../src/utils/musicCharacterRig.js";
import { lyricScenes, drawMusicVideoFrame } from "../src/utils/musicLyricsVideo.js";

test("active lyrics take precedence over title and topic",()=>{
  assert.equal(chooseStoryScene({line:"Ich warte am Bahnhof",title:"Mein Beruf"}),"station");
  assert.equal(chooseStoryScene({line:"Ninanunua matunda sokoni",title:"Shule"}),"market");
  assert.equal(chooseStoryScene({line:"Ich arbeite im Krankenhaus",topic:"Schule"}),"work");
  assert.equal(chooseStoryScene({line:"Mein Zimmer",topic:"Verkehr"}),"home");
  assert.equal(chooseStoryScene({line:"Kulturelle Identität"}),"world");
});
test("fallback, manual override and genre tempo",()=>{
  assert.equal(chooseStoryScene({line:"Hmm",screen:"Mein Zug"}),"transport");
  assert.equal(chooseStoryScene({line:"Hmm",title:"Sokoni"}),"market");
  assert.equal(chooseStoryScene({line:"Hmm",topic:"Schule"}),"school");
  assert.equal(chooseStoryScene({line:"Hmm"}),"abstract");
  assert.equal(chooseStoryScene({line:"Mein Zug",override:"nature"}),"nature");
  assert.ok(storyTempo("Trap")>storyTempo("Acoustic"));
});
test("second and third line animate at their own recorded start",()=>{
  const scenes=lyricScenes("Hallo\\nGuten Tag\\nTschüss".replaceAll("\\n","\n"),12,[0],[{start:0},{start:4},{start:8}]);
  const moves=[];
  const ctx=new Proxy({canvas:{width:1000,height:1000},measureText:text=>({width:text.length*10}),createLinearGradient:()=>({addColorStop(){}}),translate:(x,y)=>moves.push(y)},{get(target,key){return key in target?target[key]:()=>{};}});
  for(const start of [4,8]){
    moves.length=0;
    drawMusicVideoFrame(ctx,{scenes,time:start+.1,duration:12,motion:"cinematic"});
    assert.ok(moves.some(y=>y>0),"active line must still be entering");
    moves.length=0;
    drawMusicVideoFrame(ctx,{scenes,time:start+.4,duration:12,motion:"cinematic"});
    assert.ok(moves.every(y=>y===0));
  }
  const source=readFileSync(new URL("../src/utils/musicLyricsVideo.js",import.meta.url),"utf8");
  assert.match(source,/scene\.lineCues\?\.\[i\]\?\.start/);
});

test('football story uses a park match scene consistently and respects overrides', async()=>{
  const {buildStoryPlan, drawStoryScene}=await import('../src/utils/musicStoryAnimation.js');
  assert.equal(chooseStoryScene({line:'Chelsea gegen Manchester'}),'football');
  assert.equal(chooseStoryScene({title:'Fußball mit Freunden'}),'football');
  const scenes=[{lines:['Meine Freunde waren schon da'],start:0},{lines:['Chelsea gewann zwei zu eins'],start:10}];
  assert.deepEqual(buildStoryPlan(scenes,{title:'Fußball mit Freunden'}).map(x=>x.key),['family','football']);
  assert.equal(buildStoryPlan(scenes,{title:'Fußball mit Freunden',overrides:{1:'nature'}})[1].key,'nature');
  const ctx=new Proxy({canvas:{width:1000,height:1000},createLinearGradient:()=>({addColorStop(){}})},{get(target,key){return key in target?target[key]:()=>{};},set(target,key,value){target[key]=value;return true;}});
  assert.doesNotThrow(()=>drawStoryScene(ctx,'football',2,'acoustic'));
});

test('doctor appointment follows lyric locations and allows a manual scene override',async()=>{
 const {buildStoryPlan}=await import('../src/utils/musicStoryAnimation.js');
 const scenes=[{lines:['Ich bin heute krank'],start:0},{lines:['Ich nehme den Bus'],start:10},{lines:['Ich bleibe im Bett'],start:20}];
 assert.deepEqual(buildStoryPlan(scenes,{title:'Ich brauche einen Termin'}).map(x=>x.key),['home','transport','home']);
 assert.equal(buildStoryPlan(scenes,{title:'Ich brauche einen Termin',overrides:{1:'transport'}})[1].key,'transport');
});


test("camera selection respects vocal cues and storyboard overrides",async()=>{
 const {chooseStoryCamera}=await import("../src/utils/musicStoryAnimation.js");
 assert.equal(chooseStoryCamera({}),"wide");
 assert.equal(chooseStoryCamera({hasVocal:true}),"medium");
 assert.equal(chooseStoryCamera({hasVocal:true,hasMouthCue:true}),"close");
 assert.equal(chooseStoryCamera({override:"wide",hasVocal:true,hasMouthCue:true}),"wide");
});


test("story subtitles stay in the lower third and use the active verified cue",()=>{
 const text=[];
 const ctx=new Proxy({canvas:{width:1280,height:720},measureText:s=>({width:s.length*12}),createLinearGradient:()=>({addColorStop(){}}),fillText:(value,x,y)=>text.push({value,y})},{get(target,key){return key in target?target[key]:()=>{};},set(target,key,value){target[key]=value;return true;}});
 const scenes=[{start:0,lines:["First line","Second line"],lineCues:[{start:0,end:2},{start:2,end:4}],englishLines:["One","Two"]}];
 drawMusicVideoFrame(ctx,{scenes,time:2.5,duration:4,motion:"story",subtitleMode:"bilingual"});
 assert.ok(text.some(item=>item.value==="Second line" && item.y>480));
 assert.ok(text.some(item=>item.value==="Two" && item.y>480));
 assert.ok(!text.some(item=>item.value==="First line"));
});


test("wrapped translations and vocabulary stay inside the story caption",()=>{
 const text=[];const boxes=[];
 const ctx=new Proxy({canvas:{width:1280,height:720},measureText:s=>({width:s.length*25}),createLinearGradient:()=>({addColorStop(){}}),fillText:(value,x,y)=>text.push({value,y}),fillRect:(x,y,w,h)=>boxes.push({x,y,w,h})},{get(target,key){return key in target?target[key]:()=>{};},set(target,key,value){target[key]=value;return true;}});
 const scene={start:0,lines:["Der Termin"],lineCues:[{start:0,end:4}],englishLines:["A long English translation that wraps over several lines to remain readable on screen"]};
 drawMusicVideoFrame(ctx,{scenes:[scene],time:1,duration:4,motion:"story",subtitleMode:"bilingual",learningWords:[{word:"Termin",meaning:"appointment"}]});
 assert.ok(text.some(row=>row.value.includes("appointment")));
 assert.ok(text.every(row=>row.y<720));
 const caption=boxes.find(b=>b.x===1280*.04);assert.ok(caption);assert.ok(text.every(row=>row.y>=caption.y && row.y<=caption.y+caption.h));
});


test("all story modes render without inventing mouth cues",()=>{
 const ctx=new Proxy({canvas:{width:1280,height:720},measureText:s=>({width:s.length*10}),createLinearGradient:()=>({addColorStop(){}})},{get(target,key){return key in target?target[key]:()=>{};},set(target,key,value){target[key]=value;return true;}});
 const scenes=[{start:0,lines:["Ich rufe an"],lineCues:[{start:0,end:2}]}];
 for(const motion of ["story","story-only","story-singing","singer"])assert.doesNotThrow(()=>drawMusicVideoFrame(ctx,{scenes,time:1,duration:3,motion}));
});


test("camera remains stable while mouth shapes change within a vocal line",()=>{
 const scales=[];
 const ctx=new Proxy({canvas:{width:1280,height:720},measureText:s=>({width:s.length*10}),createLinearGradient:()=>({addColorStop(){}}),scale:(x,y)=>scales.push([x,y])},{get(target,key){return key in target?target[key]:()=>{};},set(target,key,value){target[key]=value;return true;}});
 const scenes=[{start:0,lines:["Hallo"],lineCues:[{start:0,end:3}]}];
 const lipSyncCues=[{start:0,end:1,value:"A"},{start:1,end:2,value:"X"},{start:2,end:3,value:"D"}];
 // First transform maps scene coordinates to pixels; second is the fixed scene zoom introduced by #1839.
 // The third transform frames the lead actor. Its scale must stay constant.
 const shots=[],zooms=[];for(const time of [.5,1.5,2.5]){scales.length=0;drawMusicVideoFrame(ctx,{scenes,time,duration:3,motion:"story",lipSyncCues});assert.ok(scales.length>=3);zooms.push(scales[1][0]);shots.push(scales[2]);}
 assert.equal(new Set(zooms).size,1,"scene zoom must remain fixed during the shot");
 assert.deepEqual(shots[0],shots[1]);assert.deepEqual(shots[1],shots[2]);
 scales.length=0;drawMusicVideoFrame(ctx,{scenes,time:1.5,duration:3,motion:"story",lipSyncCues,cameraOverrides:{0:"wide"}});
 assert.notDeepEqual(scales[2],shots[0],"explicit wide framing must differ from close framing");
});

test("appointment story follows bus, consultation and home beats inside a lyric screen",()=>{
 const scenes=[{start:10,lines:["Ich nehme den Bus","Die Praxis ist nicht weit","Der Arzt untersucht mich"],lineCues:[{start:10,end:12},{start:14,end:16},{start:18,end:20}]},{start:24,lines:["Ich trinke viel Tee","Ich bleibe im Bett"],lineCues:[{start:24,end:26},{start:28,end:30}]}];
 const plan=buildStoryPlan(scenes,{title:"Ich brauche einen Termin"});
 assert.equal(resolveStoryBeat(plan[0],10).key,"transport");
 assert.equal(resolveStoryBeat(plan[0],13).key,"transport");
 assert.equal(resolveStoryBeat(plan[0],14).key,"health");
 assert.equal(resolveStoryBeat(plan[0],19).action,"examine");
 assert.equal(resolveStoryBeat(plan[1],25).key,"home");
 assert.equal(resolveStoryBeat(plan[1],25).action,"drink");
 assert.equal(resolveStoryBeat(plan[1],29).action,"rest");
 assert.equal(resolveStoryBeat(buildStoryPlan(scenes,{overrides:{0:"nature"}})[0],19).key,"nature");
 assert.equal(storyAction("Ich rufe beim Arzt an."),"call");
 assert.equal(storyAction("Ninakunywa chai"),"drink");
});
test("rig poses have distinct joints and reusable props",()=>{
 assert.equal(actorPose("call").prop,"phone");
 assert.equal(actorPose("drink").prop,"cup");
 assert.equal(actorPose("doctor").prop,"stethoscope");
 assert.equal(actorPose("rest").seated,true);
 assert.notDeepEqual(actorPose("headache").left,actorPose("idle").left);
 assert.notDeepEqual(actorPose("walk",0).legs,actorPose("walk",.25).legs);
});
test("rig and scene drawing stays finite across landscape, square and vertical formats",()=>{
 for(const [width,height] of [[1280,720],[720,1280],[720,720]]){
  const ctx=new Proxy({canvas:{width,height},createLinearGradient:()=>({addColorStop(){}})},{get(t,k){return k in t?t[k]:(...args)=>{for(const arg of args)if(typeof arg==="number")assert.ok(Number.isFinite(arg));};},set(t,k,v){t[k]=v;return true;}});
  for(const character of Object.keys(STORY_CHARACTERS)){
   for(const [key,action] of [["home","rest"],["transport","ride"],["health","examine"],["performance","talk"]])
    assert.doesNotThrow(()=>drawStoryScene(ctx,key,2,"",{character,action,camera:"close",mouthShape:"D"}));
  }
 }
});


test("storyboard thumbnails render incoming scenery at exact screen start without changing playback fades",()=>{
 const scenes=[{start:0,lines:["Ich nehme den Bus"],lineCues:[{start:0,end:1}]},{start:2,lines:["Der Arzt untersucht mich"],lineCues:[{start:2,end:2.1}]}];
 const plan=buildStoryPlan(scenes,{title:"Ich brauche einen Termin",overrides:{1:"health"}});
 const paints=[];
 const ctx=new Proxy({canvas:{width:240,height:135},measureText:s=>({width:s.length*5}),createLinearGradient:()=>({addColorStop(){}}),fillRect:function(x,y,w,h){paints.push({x,y,w,h,color:this.fillStyle});}},{get(t,k){return k in t?t[k]:()=>{};},set(t,k,v){t[k]=v;return true;}});
 const options={scenes,storyPlan:plan,title:"Ich brauche einen Termin",time:2,duration:2.1};
 for(const motion of ["story","story-singing","story-only"]){
  paints.length=0;drawMusicVideoFrame(ctx,{...options,motion});
  assert.ok(paints.some(p=>p.color==="#dce5e1"),"normal playback still draws outgoing bus interior");
  paints.length=0;drawMusicVideoFrame(ctx,{...options,motion,skipStoryTransition:true});
  assert.ok(!paints.some(p=>p.color==="#dce5e1"),"thumbnail must not render outgoing bus");
  assert.ok(paints.some(p=>p.color==="#f6f8f3"),"thumbnail must render incoming consultation room");
 }
});


 test("illustrated background library covers every scene and dedicated resting and riding variants",async()=>{
 const {ANIMATION_BACKGROUNDS,backgroundId,illustratedBackgroundSvg,animationAssetUrl,animationBackgroundIds}=await import("../src/utils/musicAnimationBackgrounds.js");
 for(const id of Object.keys(ANIMATION_BACKGROUNDS)){assert.match(illustratedBackgroundSvg(id),/^<svg /);assert.match(ANIMATION_BACKGROUNDS[id].objectKey,/^animation\/backgrounds\/v1\/[a-z]+\.webp$/);}
 assert.equal(backgroundId("home","rest"),"bedroom");assert.equal(backgroundId("transport","ride"),"bus");
 assert.equal(illustratedBackgroundSvg("__proto__"),null);
 assert.equal(animationAssetUrl("home","http://example.test"),null);
 assert.equal(animationAssetUrl("home","https://assets.example.test"),"https://assets.example.test/animation/backgrounds/v1/home.webp");
 const plan=buildStoryPlan([{start:0,lines:["Ich nehme den Bus","Ich bleibe im Bett"],lineCues:[{start:0},{start:2}]}],{title:"Ich brauche einen Termin"});
 const ids=animationBackgroundIds(plan);assert.ok(ids.includes("bus"));assert.ok(ids.includes("bedroom"));assert.ok(ids.includes("abstract"));
 });
 test("decoded scene artwork is drawn before articulated actors and fallback remains available",()=>{
 const background={id:"home"},drawn=[];
 const ctx=new Proxy({canvas:{width:1280,height:720},createLinearGradient:()=>({addColorStop(){}}),drawImage:image=>drawn.push(image)},{get(t,k){return k in t?t[k]:()=>{};},set(t,k,v){t[k]=v;return true;}});
 drawStoryScene(ctx,"home",2,"",{backgrounds:{home:background},character:"kwame",action:"drink"});assert.deepEqual(drawn,[background]);
 drawn.length=0;drawStoryScene(ctx,"home",2,"",{backgrounds:{},character:"kwame",action:"drink"});assert.deepEqual(drawn,[]);
 });

test("chorus word highlights follow the media clock through the held note and stop at the cue end", () => {
  const gold = [];
  const captions = [];
  const canvas = {
    canvas: { width: 1280, height: 720 },
    measureText: text => ({ width: text.length * 12 }),
    createLinearGradient: () => ({ addColorStop() {} }),
    rect: (...args) => gold.push(args),
    fillText: text => captions.push(text),
  };
  const ctx = new Proxy(canvas, { get: (target, key) => target[key] ?? (() => {}) });
  const scenes = lyricScenes("Komm mit!", 6, [2], [{ start: 2, end: 4, text: "Komm mit!" }]);
  const performance = { words: { 0: [2, 2.6] } };
  function render(time) {
    gold.length = 0;
    captions.length = 0;
    drawMusicVideoFrame(ctx, { scenes, time, duration: 6, motion: "singer", performance });
  }
  render(1.9);
  assert.deepEqual(captions, ["Komm mit!"]);
  assert.equal(gold.length, 0);
  render(2.3);
  const first = gold[0][0];
  render(3.9);
  assert.ok(gold[0][0] > first);
  render(4);
  assert.equal(captions.length, 0);
  render(2.3);
  assert.equal(gold[0][0], first);
  performance.words[0] = [2.6, 2.2];
  render(3);
  assert.equal(gold.length, 0);
});

test("beat motion and word gestures use the same absolute time at any clip start", async () => {
  const { performancePose } = await import("../src/utils/musicPerformance.js");
  const settings = { bpm: 120, firstBeat: 1, accents: { 0: { 1: "beckon" } } };
  assert.equal(performancePose(settings, 0, [1, 2], 0, .9).lift, 0);
  assert.ok(performancePose(settings, 0, [1, 2], 0, 1.25).lift >
    performancePose(settings, 0, [1, 2], 0, 1.75).lift);
  assert.equal(performancePose(settings, 0, [1, 2], 1, 2).gesture, "beckon");
  assert.equal(performancePose(settings, 0, [1, 2], 1, 2.6).gesture, null);
});

test("automatic pacing uses existing line cues and leaves instrumental gaps alone", async () => {
  const { estimateWordStarts, automaticAccents, performancePose, wordAtTime } = await import("../src/utils/musicPerformance.js");
  const cue = { start: 8, end: 10 };
  const line = "Komm mit!";
  const starts = estimateWordStarts(line, cue, 12, 15);
  assert.equal(starts[0], 8);
  assert.ok(starts[1] > 9 && starts[1] < 10);
  assert.equal(estimateWordStarts(line, null, 12, 15), null);
  assert.equal(estimateWordStarts(line, { start: 8 }, undefined, 0), null);
  const renderPose = time => performancePose({ automatic: true }, 0, starts, wordAtTime(starts, time), time, cue, 12, 15, automaticAccents(line));
  assert.equal(renderPose(starts[1]).gesture, "beckon");
  assert.ok(renderPose(9).lift > 0);
  assert.equal(renderPose(8).lift, 0);
  assert.ok(renderPose(10).lift < 1e-10);
});

test("common German vocabulary selects specific scenes and props at lyric boundaries", async () => {
  const {animationBackgroundIds} = await import("../src/utils/musicAnimationBackgrounds.js");
  const lines = [
    "Ich esse einen Apfel und kaufe Gemüse.",
    "Am Strand steht ein Sonnenschirm.",
    "Im Urlaub packe ich meinen Koffer.",
    "Wir gehen ins Museum.",
    "Wir trinken Kaffee und essen Brot.",
  ];
  const scene = {start: 0, lines, lineCues: lines.map((_, i) => ({start: i * 4}))};
  const [plan] = buildStoryPlan([scene]);
  assert.equal(resolveStoryBeat(plan, 3.99).key, "market");
  assert.deepEqual(resolveStoryBeat(plan, 0).props, ["apple", "vegetables"]);
  assert.equal(resolveStoryBeat(plan, 4).key, "beach");
  assert.equal(resolveStoryBeat(plan, 8).key, "holiday");
  assert.deepEqual(resolveStoryBeat(plan, 8).props, ["suitcase"]);
  assert.equal(resolveStoryBeat(plan, 12).key, "museum");
  assert.deepEqual(resolveStoryBeat(plan, 16).props, ["bread", "coffee"]);
  for (const key of ["market", "beach", "holiday", "museum"]) {
    assert.ok(animationBackgroundIds([plan]).includes(key));
  }
  assert.equal(chooseStoryScene({line: "Wir besuchen zwei Museen."}), "museum");
  assert.equal(chooseStoryScene({line: "Äpfel und Möhren"}), "market");
  assert.equal(chooseStoryScene({line: "Strandbad", override: "home"}), "home");
  assert.deepEqual(buildStoryPlan([{start: 0, lines: ["Apfelbaum"]}])[0].beats[0].props, []);
});

test("Day 7 stays at the market through the apple, price and euro beats", async () => {
  const { vocabularyHighlight } = await import("../src/utils/musicVocabularyProps.js");
  const objectKey = "music/a1/day-07/Was kostet das_.mp3";
  const lines = ["Heute gehe ich auf den Markt, ich sehe", "Äpfel, rot und grün.",
    "Ich frage freundlich: „Was kostet das?“", "Der Verkäufer sagt: „Zwei Euro.“ Ich nehme mir"];
  const lineCues = [{start:0,end:3.22},{start:3.22,end:5.12},{start:6.12,end:9.08},{start:9.2,end:12.88}];
  const plan = buildStoryPlan([{lines:lines.slice(0,3),start:0,lineCues:lineCues.slice(0,3)},
    {lines:lines.slice(3),start:9.2,lineCues:lineCues.slice(3)}], {objectKey});
  assert.deepEqual(plan.flatMap(entry=>entry.beats.map(beat=>[beat.key,beat.shopping])),
    [["market",""],["market","basket"],["market","price"],["market","coins"]]);
  const input = {objectKey,line:lines[1],cue:lineCues[1]};
  assert.deepEqual(vocabularyHighlight({...input,time:3.5}),["apple"]);
  assert.deepEqual(vocabularyHighlight({...input,time:4.1}),[]);
  assert.deepEqual(vocabularyHighlight({...input,objectKey:"another recording",time:4.1}),["apple"]);
  assert.deepEqual(vocabularyHighlight({...input,time:5.12}),[]);
  const bread = {objectKey, line:"ein Stück Brot. Ich sage: „Danke, schönen Tag!“", cue:{start:16.74,end:20.56}};
  assert.deepEqual(vocabularyHighlight({...bread,time:17}),[]);
  assert.deepEqual(vocabularyHighlight({...bread,time:17.3}),["bread"]);
  assert.deepEqual(vocabularyHighlight({...bread,time:18}),[]);
});

test("manual word timings highlight produce in order and named places override a shop", async () => {
  const { vocabularyHighlight } = await import("../src/utils/musicVocabularyProps.js");
  const input = {line:"Apfel und Gemüse",cue:{start:10,end:13},marked:[10,11,12]};
  assert.deepEqual(vocabularyHighlight({...input,time:10.5}),["apple"]);
  assert.deepEqual(vocabularyHighlight({...input,time:12.5}),["vegetables"]);
  const lines = ["Ich gehe in die Bäckerei", "Was kostet das Brot?", "Ich kaufe ein.",
    "Am Bahnhof kaufe ich eine Fahrkarte", "Im Supermarkt brauche ich einen Korb", "In der Apotheke gibt es Medikamente"];
  const [plan] = buildStoryPlan([{start:0,lines,lineCues:lines.map((_,i)=>({start:i}))}]);
  assert.deepEqual(plan.beats.map(beat=>beat.key),["bakery","bakery","bakery","station","supermarket","pharmacy"]);
  assert.deepEqual(plan.beats.slice(3).map(beat=>beat.props),[["ticket"],["basket"],["medicine"]]);
});

test("new B1 Day 1 recording follows its travel story at the lyric cues", () => {
  const lines = ["Im Keller finde ich einen alten Koffer.", "Darin liegt mein Reisebuch von damals.",
    "Wir suchen gemeinsam nach günstigen Tickets,", "Ich lege jeden Monat Geld zurück,",
    "Ich würde gern nach Wien reisen,", "vielleicht auch irgendwann ans Meer.",
    "Am Abend liegt ein Plan auf dem Tisch."];
  const plan = buildStoryPlan([{start:0,lines,lineCues:lines.map((_,i)=>({start:i*4}))}],
    {objectKey:"music/b1/day-01/Ein Traum geht nicht verloren.mp3"});
  assert.deepEqual(plan[0].beats.map(beat=>beat.key),["home","home","station","home","holiday","beach","home"]);
  assert.equal(resolveStoryBeat(plan[0],7.99).key,"home");
  assert.equal(resolveStoryBeat(plan[0],8).key,"station");
  assert.deepEqual(plan[0].beats[0].props,["suitcase"]);
});
