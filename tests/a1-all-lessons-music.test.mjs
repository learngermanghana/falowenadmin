import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { transformWithEsbuild } from 'vite';
import { JSDOM } from 'jsdom';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { A1_DAY2_LESSON_ID } from '../src/data/a1Day2Classroom.js';
import { getSlidesByCourse } from '../src/data/teachingSlides.js';
import { getA1PresenterRecording, getA1PresenterMusicStage } from '../src/data/a1PresenterMusicStage.js';
import { waitingRoomDiscoveredMusicTrack } from '../src/utils/waitingRoomDayMusic.js';

const require=createRequire(import.meta.url);
const presenterUrl=new URL('../src/components/A1GrammarPresenter.jsx',import.meta.url);
async function loadStageBuilder(){
 const {code}=await transformWithEsbuild(readFileSync(presenterUrl,'utf8'),presenterUrl.pathname,{loader:'jsx',format:'cjs',jsx:'automatic'});
 const modules=new Map();
 for(const match of code.matchAll(/require\("([^"]+)"\)/g)){
  const name=match[1];
  modules.set(name,name.endsWith('.css')||name.endsWith('.jsx')?{}:name.startsWith('.')?await import(new URL(name,presenterUrl)):require(name));
 }
 const module={exports:{}};
 new Function('require','module','exports',code)(name=>modules.get(name),module,module.exports);
 return module.exports.stageList;
}

// The approved dedicated projector layouts have their own stage IDs and media
// placements. Do not mistake their embedded listening/reading/exit pages for
// missing generic published-music stages.
function assertDedicatedRoute(slide,stages){
 const key=slide.assignmentId;
 const song=Boolean(getA1PresenterMusicStage(key,slide.dayNumber));
 if(key==='A1-1.2'){
  const day3Song=Boolean(getA1PresenterMusicStage('A1-1.1',slide.dayNumber));
  assert.equal(stages.length,10+Number(day3Song),key);
  assert.deepEqual(stages.slice(0,10).map(s=>s.step),['intro','pronouns','endings','lernen','sie-sie','corrections','arbeiten','heissen','practice','recap']);
  if(day3Song){assert.equal(stages[10].type,'published-music');assert.equal(stages[10].musicAssignmentKey,'A1-1.1');}
  return true;
 }
 if(key==='A1-2'){
  assert.equal(stages.length,11+Number(song),key);
  assert.equal(stages[0].type,'a1-day4');
  assert.equal(stages[8].id,'grammar-check');
  if(song)assert.equal(stages[9].type,'published-music');
  assert.equal(stages.at(-2).type,'reading');assert.equal(stages.at(-1).activityKind,'tutor-marked');
  return true;
 }
 if(slide.id==='a1-day-8-countries-languages'){
  assert.deepEqual(stages.map(stage=>stage.id),[
   'intro','countries','places','prepositions','places-drill','languages','language-drill','quick-check','travel-dialogue','grammar-check',
   ...(song?['music-lesson']:[]),'reading','exit-check','a1-day8-workbook',
  ]);
  assert.equal(stages[0].type,'a1-day8');
  assert.equal(stages.find(stage=>stage.id==='travel-dialogue').step,'dialogue');
  assert.ok(stages.find(stage=>stage.id==='grammar-check').items.length>1);
  assert.equal(stages.find(stage=>stage.id==='places-drill').step,'places-drill');
  assert.equal(stages.find(stage=>stage.id==='language-drill').step,'language-drill');
  assert.equal(stages.at(-1).activityKind,'tutor-marked');
  assert.equal(stages.at(-1).workbookUrl,slide.workbookConnection.workbookUrl);
  return true;
 }
 if(key==='A1-5'){
  assert.deepEqual(stages.slice(0,11).map(s=>s.step),['intro','plural','articles','cases','nominative','sein-werden','accusative','compare','verbs','identify','article-quiz']);
  assert.ok(stages.slice(0,11).every(s=>s.type==='a1-day9' && s.grammarUrl===slide.workbookConnection.grammarUrl));
  assert.equal(stages.filter(s=>s.type==='published-music').length,Number(song));
  assert.equal(stages.find(s=>s.id==='grammar-check').items.length,10);
  assert.ok(stages.find(s=>s.id==='reading').reading.textDe);
  assert.ok(stages.find(s=>s.id==='exit-check').exitCheck);
  assert.equal(stages.at(-1).activityKind,'tutor-marked');
  assert.equal(stages.at(-1).workbookUrl,slide.workbookConnection.workbookUrl);
  assert.equal(stages.at(-1).items.filter(p=>/^Teil\s/.test(p.label)).length,3);
  return true;
 }
 if(key==='A1-6'){
  assert.deepEqual(stages.map(s=>s.id),['a1-day10-room','a1-day10-colors','a1-day10-owners','a1-day10-nominativ','a1-day10-akkusativ','a1-day10-room-ownership','grammar-check','reading','a1-day10-room-scene','music-lesson','classroom-game']);
  assert.equal(stages[6].items.length,8);
  assert.equal(stages[7].reading.checks.length,3);
  assert.equal(stages[9].type,'published-music');
  assert.equal(song,true);
  assert.equal(stages[10].day10FinalChallenge,true);
  return true;
 }
 if(key==='A1-12.3'){
  assert.equal(stages.length,13,key);
  assert.equal(new Set(stages.map(s=>s.id)).size,13,key);
  assert.equal(stages[0].type,'a1-day20');
  assert.equal(stages[10].id,'grammar-check');
  assert.equal(stages[11].step,'mock');
  assert.equal(stages[11].suggestedMinutes,10);
  assert.equal(stages[12].step,'workbook');
  assert.equal(stages[12].hasMusic,song);
  assert.equal(stages.filter(s=>s.type==='published-music').length,0,key);
  return true;
 }
 if(key==='A1-13'){
  assert.equal(stages.length,13,key);
  assert.equal(new Set(stages.map(s=>s.id)).size,13,key);
  assert.deepEqual(stages.slice(0,10).map(s=>s.step),['intro','vocab','forms','seasons','forecast','connectors','reasons','cancel','times','reading']);
  assert.equal(stages[0].type,'a1-day21');
  assert.equal(stages[10].step,'music');
  assert.equal(stages[10].hasMusic,song);
  assert.equal(stages.filter(s=>s.step==='music').length,1,key);
  assert.equal(stages.filter(s=>s.type==='published-music').length,0,key);
  assert.equal(stages[11].id,'grammar-check');
  assert.equal(stages[11].items.length,10);
  assert.equal(stages[12].step,'writing');
  assert.equal(stages[12].workbookUrl,slide.workbookConnection.workbookUrl);
  assert.equal(stages.reduce((sum,s)=>sum+s.suggestedMinutes,0),60);
  return true;
 }
 const layouts={
  'A1-3.5':['a1-day13',10,'music',null],
  'A1-3.6':['a1-day14',10,null,'published-music'],
  'A1-4.7':['a1-day15',10,null,'published-music'],
  'A1-9':['a1-day16-negation',10,'music-reading',null],
  'A1-11':['a1-day17',10,'listening',null],
  'A1-12.1':['a1-day18',11,'exit',null],
  'A1-5.9':['a1-day19',11,'workbook',null],
  'A1-14.1':['a1-day22',10,'music',null],
 };
 if(!Object.hasOwn(layouts,key))return false;
 const [type,index,step,mediaType]=layouts[key];
 assert.equal(stages.length,12,key);
 assert.equal(stages[0].type,type,key);
 if(step)assert.equal(stages[index].step,step,key);
 if(mediaType)assert.equal(stages[index].type,mediaType,key);
 assert.equal(stages.filter(s=>s.type==='published-music').length,mediaType==='published-music'?1:0,key);
 if(['A1-9','A1-11','A1-12.1','A1-5.9'].includes(key))assert.equal(stages[index].hasMusic,song,key);
 return true;
}

test('A1 presenter uses one music stage for each lesson with complete authored song activity',async()=>{
 const stagesFor=await loadStageBuilder();
 const slides=getSlidesByCourse('A1').filter(s=>s.dayNumber>0);
 assert.equal(slides.length,28);
 assert.equal(new Set(slides.map(s=>s.dayNumber)).size,23);
 for(const slide of slides){
  const stages=stagesFor(slide,slide.topic);
  if (slide.id === A1_DAY2_LESSON_ID || slide.assignmentId === 'A1-8') {
   assert.equal(stages.filter(stage => stage.step === 'music').length, 1, slide.assignmentId);
   assert.ok(!stages.some(stage => stage.step === 'music-challenge'), slide.assignmentId);
   continue;
  }
  if(assertDedicatedRoute(slide,stages))continue;
  assert.equal(stages[0].type,'intro',slide.assignmentId);
  // Do not create empty music slides for A1 lessons with no complete
  // authored lyrics and question pack. Day 22 owns a separate music finale.
  const music=getA1PresenterMusicStage(slide.assignmentId,slide.dayNumber);
  const expected=music || slide.assignmentId==='A1-14.1' ? 1 : 0;
  assert.equal(stages.filter(s=>s.type==='published-music').length,expected,slide.assignmentId);
  const recording=getA1PresenterRecording(slide.assignmentId,slide.dayNumber);
  if (!recording) {
   assert.equal(expected,0,slide.assignmentId);
   continue;
  }
  assert.equal(recording.level,'A1');
  if(recording.status==='discovery'){
   assert.equal(recording.day,slide.dayNumber);
   assert.equal(recording.audioUrl,undefined,'drafts must not manufacture playable audio');
   assert.equal(recording.objectKey,undefined);
  }
 }
 const day5=slides.find(s=>s.id==='a1-day-5-introducing-yourself-articles');
 const day5Stages=stagesFor(day5,day5.topic);
 assert.equal(day5Stages.length,10,'Day 5 uses eight teaching pages plus combined music/reading and the workbook');
 assert.equal(day5Stages[8].type,'published-music');
 assert.equal(day5Stages[8].day5CombinedReading,true);
 assert.equal(day5Stages[8].reading?.title,'Sich vorstellen');
 assert.equal(day5Stages[9].activityKind,'self-practice');
 assert.equal(getA1PresenterMusicStage('A1-Tutorial',0),null);
});

test('Every A1 route that used the text layout opts into the classroom design', async () => {
 const stagesFor = await loadStageBuilder();
 const updated = getSlidesByCourse('A1').filter(slide =>
  slide.dayNumber && stagesFor(slide, slide.topic)[0].classroomLayout);
 assert.deepEqual(updated.map(slide => slide.assignmentId), [
  'A1-0.1', 'A1-0.2', 'A1-1.1', 'A1-1.1-practice',
  'A1-6', 'A1-7', 'A1-10', 'A1-5.10', 'A1-14.2',
 ]);
 for (const slide of updated) {
  const stages = stagesFor(slide, slide.topic);
  assert.ok(stages.some(stage => stage.grammarTeaching));
  assert.ok(stages.some(stage => stage.id === 'grammar-check' && stage.items.length));
  assert.ok(stages.some(stage => stage.type === 'reading'));
  assert.equal(stages.at(-1).id, slide.assignmentId==='A1-6'?'classroom-game':'exit-check');
 }
});

test('Day 5 discovery accepts only its exact public day and fails closed for missing or ambiguous audio',()=>{
 const recording=getA1PresenterRecording('A1-1.3',5);
 assert.equal(recording.discover,true);
 const id='r2-a1-day-05-example';
 const row={id,level:'A1',day:5,title:'Schön, dich kennenzulernen',objectKey:'music/a1/day-05/Schön, dich kennenzulernen.mp3',audioUrl:`https://www.falowen.app/api/music?track=${id}`,autoDiscovered:true,coursebook:true};
 const context={level:recording.level,day:recording.day,assignmentKey:'A1-1.3'};
 assert.equal(waitingRoomDiscoveredMusicTrack({tracks:[row]},context).objectKey,row.objectKey);
 for(const tracks of [[],[row,row],[{...row,day:6}],[{...row,objectKey:'private/audio.mp3'}]])assert.equal(waitingRoomDiscoveredMusicTrack({tracks},context),null);
});

test('Day 5 player loads discovered audio once; unavailable days retain a visible music stage',async()=>{
 const componentUrl=new URL('../src/components/PublishedSongLessonStage.jsx',import.meta.url);
 const {code}=await transformWithEsbuild(readFileSync(componentUrl,'utf8'),componentUrl.pathname,{loader:'jsx',format:'cjs',jsx:'automatic'});
 const modules=new Map();
 for(const match of code.matchAll(/require\("([^"]+)"\)/g)){
  const name=match[1];
  modules.set(name,name.includes('useSongTiming')?{__esModule:true,default:song=>[[],()=>{},song?.lyrics||'']}:name.endsWith('.css')?{}:name.endsWith('.jsx')?{__esModule:true,default:()=>null}:name.startsWith('.')?await import(new URL(name,componentUrl)):require(name));
 }
 const module={exports:{}};
 new Function('require','module','exports',code)(name=>modules.get(name),module,module.exports);
 const Player=module.exports.default;
 const dom=new JSDOM('<div id="root"></div>',{url:'https://admin.falowen.app'});
 const prior={window:globalThis.window,document:globalThis.document,fetch:globalThis.fetch,act:globalThis.IS_REACT_ACT_ENVIRONMENT};
 Object.assign(globalThis,{window:dom.window,document:dom.window.document,IS_REACT_ACT_ENVIRONMENT:true});
 const id='r2-a1-day-05-example';
 const track={id,level:'A1',day:5,title:'Schön, dich kennenzulernen',objectKey:'music/a1/day-05/Schön, dich kennenzulernen.mp3',audioUrl:`https://www.falowen.app/api/music?track=${id}`,autoDiscovered:true,coursebook:true};
 let calls=0;
 globalThis.fetch=async()=>{calls++;return {ok:true,json:async()=>({ok:true,tracks:[track]})};};
 const root=createRoot(document.getElementById('root'));
 try{
  await act(async()=>root.render(React.createElement(Player,{assignmentKey:'A1-1.3',courseDay:5})));
  assert.equal(document.querySelector('audio')?.getAttribute('src'),track.audioUrl);
  assert.equal(calls,1,'discovery must not repeat on state updates');
  assert.equal(document.querySelector('h2').textContent,track.title);
  await act(async()=>root.render(React.createElement(Player,{assignmentKey:'A1-5.10',courseDay:24})));
  assert.equal(document.querySelector('audio'),null,'do not play another day when no recording exists');
  assert.match(document.body.textContent,/Keine eindeutige A1-Day-24-Aufnahme/);
 }finally{
  await act(async()=>root.unmount());dom.window.close();
  Object.assign(globalThis,{window:prior.window,document:prior.document,fetch:prior.fetch,IS_REACT_ACT_ENVIRONMENT:prior.act});
 }
});

test('actual A1 presenter orders workbook grammar, Lesen and speaking for every visible teaching block', async () => {
 const stagesFor = await loadStageBuilder();
 for (const slide of getSlidesByCourse('A1').filter(slide => slide.dayNumber > 0)) {
  const stages = stagesFor(slide, slide.topic);
  if (slide.id === A1_DAY2_LESSON_ID || slide.assignmentId === 'A1-8') {
   const grammar = stages.findIndex(stage => ['pronouns', 'compare'].includes(stage.step));
   const music = stages.findIndex(stage => stage.step === 'music');
   assert.ok(grammar > 0 && music > grammar, slide.assignmentId);
   assert.ok(!stages.some(stage => stage.step === 'warmup'), slide.assignmentId);
   continue;
  }
  if (slide.assignmentId === 'A1-1.3') {
   assert.equal(stages.length,10);
   assert.equal(stages[7].step,'word-order');
   assert.equal(stages[8].type,'published-music');
   assert.equal(stages[8].reading?.checks.length,3);
   assert.equal(stages[9].activityKind,'self-practice');
   continue;
  }
  if (slide.assignmentId === 'A1-2.3') {
   const song=Boolean(getA1PresenterMusicStage('A1-2.3',6));
   assert.equal(stages.length,11+Number(song));
   assert.equal(stages[8].step,'hobbies');
   if(song)assert.equal(stages[9].type,'published-music');
   assert.equal(stages.at(-2).id,'a1-day6-reading');
   assert.equal(stages.at(-2).reading?.checks.length,3);
   assert.equal(stages.at(-1).activityKind,'self-practice');
   assert.equal(stages.at(-1).items.length,5);
   continue;
  }
  if (slide.assignmentId === 'A1-3') {
   assert.equal(stages.length,12);
   assert.equal(stages[9].id,'grammar-check');
   assert.equal(stages[10].day7CombinedReading,true);
   assert.equal(stages[10].reading?.checks.length,3);
   assert.equal(stages[10].hasMusic,Boolean(getA1PresenterMusicStage('A1-3',7)));
   assert.equal(stages[11].activityKind,'tutor-marked');
   assert.equal(stages[11].items.filter(p=>/^Teil\s/.test(p.label)).length,3);
   continue;
  }
  if(assertDedicatedRoute(slide,stages))continue;
  assert.equal(stages[0].id, 'intro', slide.assignmentId);
  assert.equal(stages[1].grammarTeaching, true, slide.assignmentId);
  const grammar = stages.filter(stage => stage.grammarTeaching);
  assert.ok(grammar.length >= 2, slide.assignmentId);
  assert.ok(grammar.every(stage => stage.items.length >= 2), slide.assignmentId);
  const readingIndex = stages.findIndex(stage => stage.type === 'reading');
  assert.ok(readingIndex > grammar.length, slide.assignmentId);
  const reading = stages[readingIndex];
  assert.ok(reading.reading.textDe && reading.items.length === 3, slide.assignmentId);
  assert.equal(reading.reading.answers.length, reading.items.length, slide.assignmentId);
  const speakingIndex = stages.findIndex(stage => stage.kind === 'mission' || stage.id === 'teil-1');
  assert.ok(speakingIndex > readingIndex, slide.assignmentId);
  assert.ok(!stages.some(stage => ['presentation', 'warmup'].includes(stage.id)), slide.assignmentId);
 }
});
