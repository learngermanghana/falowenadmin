import test from 'node:test';
import assert from 'node:assert/strict';
import Module from 'node:module';
import {resolve} from 'node:path';
import {buildSync} from 'esbuild';
import {JSDOM} from 'jsdom';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {getCuratedMusicByAssignment} from '../src/data/curatedLessonMusic.js';
import {getInteractiveLessonOpening} from '../src/data/interactiveLessonOpenings.js';
function component(path, name = 'default'){
 const code=buildSync({entryPoints:[path],bundle:true,platform:'node',format:'cjs',packages:'external',jsx:'automatic',loader:{'.css':'empty'},write:false}).outputFiles[0].text;
 const m=new Module(resolve('tests/compiled-music-test.cjs'));m.paths=Module._nodeModulePaths(process.cwd());m._compile(code,resolve('tests/compiled-music-test.cjs'));return m.exports[name];
}
const Published=component('src/components/PublishedSongLessonStage.jsx');
const Linked=component('src/components/LinkedPublishedSongLessonStage.jsx');
const MusicVideoStage=component('src/components/MusicTeachingStages.jsx','MusicVideoStage');
for(const [level,day,assignmentKey] of [['A1',14,'A1-3.6'],['A1',13,'A1-3.5'],['A2',18,'A2-7.18'],['B1',24,'B1-8.24']]){
 test(level+' Day '+day+' German slide explains, replays and resumes a lyric, follows playback and reveals answers',async()=>{
  const dom=new JSDOM('<div id="root"></div>',{url:'https://admin.falowen.app'});const w=dom.window;
  Object.assign(globalThis,{window:w,document:w.document,localStorage:w.localStorage,IS_REACT_ACT_ENVIRONMENT:true});
  w.matchMedia=()=>({matches:true});let scrolls=0;
  w.HTMLElement.prototype.scrollTo=function({top}){scrolls++;this.scrollTop=top;};
  w.HTMLElement.prototype.getBoundingClientRect=function(){return {top:Number(this.dataset.line||0)*120};};
  Object.defineProperty(w.HTMLElement.prototype,'clientHeight',{get(){return 80;}});
  const recording=day===13?{objectKey:'music/a1/day-13/Zwei Tees, vier Euro.mp3'}:level==='B1'?{objectKey:'music/b1/day-24/Weniger kaufen.mp3'}:getCuratedMusicByAssignment(assignmentKey);
  const discoveredId=day===13?'r2-a1-day-13-b64_WndlaSBUZWVzLCB2aWVyIEV1cm8ubXAz':'r2-b1-day-24-weniger-kaufen';
  const requested=[];
  const lyrics=['Heute fahren wir gemeinsam nach Berlin.','Am Bahnhof wartet unser guter Freund.','Heute fahren wir gemeinsam nach Berlin.',
    'Am Nachmittag besuchen wir das Museum.','Am Abend fahren wir nach Hause.'];
  const pack={objectKey:recording.objectKey,lyrics:lyrics.join('\n'),cues:lyrics.map((text,i)=>({start:10+i*5,end:14+i*5,text}))};
  globalThis.fetch=async url=>{requested.push(String(url));return {ok:true,json:async()=>String(url).includes('attendance-music-library')?{ok:true,tracks:[{id:discoveredId,title:day===13?'Zwei Tees, vier Euro':'Weniger kaufen',level,day,objectKey:recording.objectKey,audioUrl:'https://www.falowen.app/api/music?track='+discoveredId,autoDiscovered:true,coursebook:true}]}:pack};};
  pack.englishTranslation={source:'recording',lines:lyrics.map((de,i)=>({de,en:'English line '+i}))};
  const root=createRoot(w.document.getElementById('root'));
  await act(async()=>{root.render(level==='B1'?React.createElement(Linked,{music:{level,day,title:'Weniger kaufen'}}):React.createElement(Published,{assignmentKey}));});
  const buttons=()=>[...w.document.querySelectorAll('button')];
  const click=async text=>{const b=buttons().find(b=>b.textContent.includes(text));assert.ok(b,text);await act(async()=>b.click());return b;};
  if(day===13)assert.ok(requested.some(url=>decodeURIComponent(url).includes(recording.objectKey)),'Day13 lyrics request uses the actual discovered MP3 key');
  await click('2 · Liedtext');const checkbox=w.document.querySelector('input[type=checkbox]');assert.equal(checkbox.disabled,false);
  assert.equal(w.document.querySelectorAll('.lesson-song-english').length,lyrics.length);
  assert.equal(w.document.querySelector('.lesson-song-english').lang,'en');
  const englishToggle=w.document.querySelector('.lesson-song-english-toggle input');
  await act(async()=>englishToggle.click());assert.equal(w.document.querySelector('.lesson-song-english'),null);
  await act(async()=>englishToggle.click());assert.equal(w.document.querySelectorAll('.lesson-song-english').length,lyrics.length);
  const audio=w.document.querySelector('audio');
  const at=async seconds=>act(async()=>{audio.currentTime=seconds;audio.dispatchEvent(new w.Event('timeupdate',{bubbles:true}));});
  await at(10.1);assert.equal(w.document.querySelector('[aria-current="true"]').dataset.line,'0');
  await at(20.1);assert.equal(w.document.querySelector('[aria-current="true"]').dataset.line,'2');assert.ok(scrolls>0);
  await act(async()=>checkbox.click());const before=scrolls;await at(15.1);assert.equal(scrolls,before);
  await act(async()=>checkbox.click());assert.ok(scrolls>before);
  await act(async()=>w.document.querySelector('[data-line="2"]').click());assert.equal(audio.currentTime,20);
  await at(0);assert.equal(w.document.querySelector('[aria-current="true"]'),null);
  await exerciseExplanation(w, {explain:'Diese Zeile erklären', replay:'Zeile wiederholen', resume:'Lied fortsetzen'}, lyrics[2], 'English line 2');
  await click('3 · Fragen');
  assert.equal(w.document.querySelector('.published-song-lesson__options'), null);
  await at(100);
  const reveal=buttons().find(b=>b.textContent.includes('Musterlösung für Lehrkraft'));assert.equal(reveal.disabled,true);
  const option=w.document.querySelector('.published-song-lesson__options button');assert.ok(option);
  await act(async()=>option.click());assert.equal(reveal.disabled,false);await act(async()=>reveal.click());assert.ok(w.document.querySelector('.published-song-lesson__answer'));
  await act(async()=>root.unmount());dom.window.close();
 });
}
test('a slide without complete timings disables Follow and lyric seeking',async()=>{
 const dom=new JSDOM('<div id="root"></div>',{url:'https://admin.falowen.app'});
 Object.assign(globalThis,{window:dom.window,document:dom.window.document,localStorage:dom.window.localStorage,IS_REACT_ACT_ENVIRONMENT:true});
 globalThis.fetch=async()=>({ok:false});
 const root=createRoot(document.getElementById('root'));
 await act(async()=>root.render(React.createElement(Published,{assignmentKey:'A1-3.5'})));
 await act(async()=>[...document.querySelectorAll('button')].find(b=>b.textContent.includes('2 · Liedtext')).click());
 const checkbox=document.querySelector('input[type=checkbox]');assert.equal(checkbox.disabled,true);assert.equal(checkbox.checked,false);
 assert.equal(document.querySelector('.lesson-song-explain'),null);
 assert.ok([...document.querySelectorAll('.lesson-song-lyrics button')].every(b=>b.disabled));
 await act(async()=>root.unmount());dom.window.close();
});

test('new exact recording lyrics replace an older draft even before timestamps exist',async()=>{
 const dom=new JSDOM('<div id="root"></div>',{url:'https://admin.falowen.app'});
 Object.assign(globalThis,{window:dom.window,document:dom.window.document,localStorage:dom.window.localStorage,IS_REACT_ACT_ENVIRONMENT:true});
 const id='r2-a1-day-05-new-lyrics';
 const objectKey='music/a1/day-05/Schön, dich kennenzulernen.mp3';
 globalThis.fetch=async url=>({ok:true,json:async()=>String(url).includes('attendance-music-library')
  ?{ok:true,tracks:[{id,objectKey,title:'Schön, dich kennenzulernen',level:'A1',day:5,autoDiscovered:true,coursebook:true,audioUrl:'https://www.falowen.app/api/music?track='+id}]}
  :{objectKey,lyrics:'Diese Aufnahme hat einen neuen Text.\nWir lernen heute zusammen.',cues:[]}});
 const root=createRoot(document.getElementById('root'));
 try{
  await act(async()=>root.render(React.createElement(Published,{assignmentKey:'A1-1.3',courseDay:5})));
  await act(async()=>[...document.querySelectorAll('button')].find(b=>b.textContent.includes('2 · Liedtext')).click());
  assert.match(document.querySelector('.lesson-song-lyrics').textContent,/Diese Aufnahme hat einen neuen Text/);
  assert.equal(document.querySelector('input[type=checkbox]').disabled,true);
  assert.ok([...document.querySelectorAll('.lesson-song-lyrics button')].every(b=>b.disabled));
 }finally{await act(async()=>root.unmount());dom.window.close();}
});

for(const [level,day,assignmentKey,Component] of [['A1',6,'A1-2.3',Published],['A2',4,'A2-2.4',Linked],['B1',2,'B1-1.2',Linked],['B1',25,'B1-8.25',Linked]]){
 test(`${level} Day ${day} automatic transcript keeps draft warnings while its real cues highlight lines`,async()=>{
  const dom=new JSDOM('<div id="root"></div>',{url:'https://admin.falowen.app'});
  Object.assign(globalThis,{window:dom.window,document:dom.window.document,localStorage:dom.window.localStorage,IS_REACT_ACT_ENVIRONMENT:true});
  dom.window.matchMedia=()=>({matches:true});dom.window.HTMLElement.prototype.scrollTo=function(){};
  const id=`r2-${level.toLowerCase()}-day-${String(day).padStart(2,'0')}-estimated`;
  const objectKey=`music/${level.toLowerCase()}/day-${String(day).padStart(2,'0')}/Test.mp3`;
  const lyrics='Wir lernen zusammen.\nEin neuer Tag beginnt.';
  const pack={objectKey,lyrics,referenceOnly:true,transcriptionStatus:'automatic',timingStatus:'estimated',
    cues:[{text:'Wir lernen zusammen.',start:4,end:6},{text:'Ein neuer Tag beginnt.',start:9,end:12}]};
  globalThis.fetch=async url=>({ok:true,json:async()=>String(url).includes('attendance-music-library')
    ?{ok:true,tracks:[{id,objectKey,title:'Test',level,day,autoDiscovered:true,coursebook:true,audioUrl:'https://www.falowen.app/api/music?track='+id}]}
    :pack});
  const root=createRoot(document.getElementById('root'));
  try{
   await act(async()=>root.render(React.createElement(Component,Component===Published
    ?{assignmentKey,courseDay:day}:{music:{level,day,assignmentKey,title:'Test',musicLibraryUrl:`https://music.falowen.app/?level=${level}&day=${day}`}})));
   if (Component === Linked) assert.equal(document.querySelector('[data-published-song]').dataset.publishedSong, assignmentKey);
   assert.match(document.body.textContent,/AUTOMATISCHER TRANSKRIPTENTWURF/);
   await act(async()=>[...document.querySelectorAll('button')].find(b=>b.textContent.includes('2 · Liedtext')).click());
   assert.equal(document.querySelector('input[type=checkbox]').disabled,false);
   const audio=document.querySelector('audio');
   assert.equal(audio.getAttribute('src'), 'https://www.falowen.app/api/music?track='+id);
   await act(async()=>{audio.currentTime=10;audio.dispatchEvent(new dom.window.Event('timeupdate',{bubbles:true}));});
   assert.equal(document.querySelector('[aria-current="true"]')?.dataset.line,'1');
  }finally{await act(async()=>root.unmount());dom.window.close();}
 });
}

test('A2 Day 25 follows the audio-aligned cues instead of the old estimates', async () => {
  const dom = new JSDOM('<div id="root"></div>', {url: 'https://admin.falowen.app'});
  const w = dom.window;
  Object.assign(globalThis, {window:w, document:w.document, localStorage:w.localStorage, IS_REACT_ACT_ENVIRONMENT:true});
  w.matchMedia = () => ({matches:true});
  const {getReusableSongDraft} = await import('../src/data/reusableMusicSongbook.js');
  const lyrics = getReusableSongDraft('A2-9.25').lyrics;
  const recording = getCuratedMusicByAssignment('A2-9.25');
  const lines = lyrics.split('\n').filter(line => line && !line.startsWith('['));
  globalThis.fetch = async () => ({ok:true, json:async () => ({
    objectKey: recording.objectKey, lyrics, timingStatus:'estimated',
    cues: lines.map((text, i) => ({text, start:25 + i * 3})),
  })});
  const root = createRoot(document.getElementById('root'));
  try {
    await act(async () => root.render(React.createElement(Published, {assignmentKey:'A2-9.25'})));
    await act(async () => [...document.querySelectorAll('button')].find(button => button.textContent.includes('2 · Liedtext')).click());
    assert.equal(document.querySelector('.published-song-lesson__follow input').checked, true);
    const audio = document.querySelector('audio');
    const at = seconds => act(async () => {
      audio.currentTime = seconds;
      audio.dispatchEvent(new w.Event('timeupdate', {bubbles:true}));
    });
    await at(41);
    assert.equal(document.querySelector('[aria-current="true"]')?.dataset.line, '10');
    await at(105);
    assert.equal(document.querySelector('[aria-current="true"]')?.dataset.line, '30');
    await at(157);
    assert.equal(document.querySelector('[aria-current="true"]'), null);
    await act(async () => document.querySelector('[data-line="10"]').click());
    assert.equal(audio.currentTime, 40.04);
  } finally {
    await act(async () => root.unmount());
    w.close();
  }
});

for (const [assignmentKey, courseDay, firstAnswer, cutoff] of [
  ['A1-0.2', 2, 'Die Frau sagt freundlich: „Guten Tag!', 34.7],
  ['A1-8', 12, 'Am Samstag habe ich Zeit,', 10.94],
]) {
  test(`A1 Day ${courseDay} uses bilingual cues and plays the correct lyric before students answer`, async () => {
    const dom = new JSDOM('<div id="root"></div>', {url: 'https://admin.falowen.app'});
    const {window: w} = dom;
    Object.assign(globalThis, {window: w, document: w.document, localStorage: w.localStorage, IS_REACT_ACT_ENVIRONMENT: true});
    w.matchMedia = () => ({matches: true});
    w.HTMLElement.prototype.scrollTo = () => {};
    let clipPlays = 0;
    w.HTMLMediaElement.prototype.play = async () => { clipPlays++; };
    w.HTMLMediaElement.prototype.pause = () => {};
    const {default: packs} = await import('../src/data/a1ClassroomSongTiming.js');
    const pack = packs[assignmentKey];
    globalThis.fetch = async () => courseDay === 12 ? {ok: false} : {ok: true, json: async () => ({
      objectKey: pack.objectKey, recordingSha256: pack.recordingSha256,
      lyrics: 'Older automatic draft.', transcriptionStatus: 'automatic',
      timingStatus: 'estimated', referenceOnly: true,
    })};
    const root = createRoot(document.getElementById('root'));
    const click = async text => {
      const button = [...document.querySelectorAll('button')].find(item => item.textContent.includes(text));
      assert.ok(button, text);
      await act(async () => button.click());
    };
    try {
      await act(async () => root.render(React.createElement(Published, {assignmentKey, courseDay, nextLyricOnly: true})));
      await click('2 · Liedtext');
      assert.equal(document.querySelectorAll('.lesson-song-english').length, pack.cues.length);
      const audio = document.querySelector('audio');
      await act(async () => {
        audio.currentTime = pack.cues[0].start;
        audio.dispatchEvent(new w.Event('timeupdate'));
      });
      assert.equal(document.querySelector('[aria-current="true"]')?.dataset.line, '0');
      await click('3 · Fragen');
      assert.equal(document.querySelector('.published-song-lesson__answer'), null);
      assert.equal(clipPlays, 1, 'opening Fragen starts the current clip');
      assert.equal(document.querySelector('.published-song-lesson__options'), null);
      assert.ok(audio.currentTime > 0);
      await click('Ausschnitt erneut abspielen');
      assert.equal(clipPlays, 2);
      await act(async () => audio.dispatchEvent(new w.Event('play')));
      await act(async () => {
        audio.currentTime = pack.cues.at(-1).end;
        audio.dispatchEvent(new w.Event('timeupdate'));
      });
      const previewEnd = audio.currentTime;
      assert.ok(previewEnd < pack.cues.at(-1).end);
      assert.equal(previewEnd, cutoff);
      await click(firstAnswer);
      await click('Musterlösung für Lehrkraft zeigen');
      assert.match(document.querySelector('.published-song-lesson__answer').textContent, /Richtig!/);
      const answerCue = pack.cues.find(cue => cue.text === firstAnswer);
      assert.ok(answerCue && answerCue.end === previewEnd,'The excerpt includes the complete correct lyric.');
      assert.match(document.querySelector('.published-song-lesson__options .is-correct').textContent, new RegExp(firstAnswer));
      await click('Richtige Zeile anhören');
      assert.equal(audio.currentTime, answerCue.start);
      await act(async () => {
        audio.currentTime = pack.cues.at(-1).end;
        audio.dispatchEvent(new w.Event('timeupdate'));
      });
      assert.equal(audio.currentTime, answerCue.end);
      assert.ok(![...document.querySelectorAll('button')].some(button=>button.textContent.includes('Weiterhören')),'Heard-lyric activity must not offer an unheard-answer continuation.');
    } finally {
      await act(async () => root.unmount());
      w.close();
    }
  });
}

async function exerciseExplanation(w, labels, expectedLine, expectedEnglish) {
 const audio = w.document.querySelector('audio');
 const button = label => [...w.document.querySelectorAll('button')].find(b => b.textContent === label);
 let paused = false;
 audio.pause = () => { paused = true; };
 audio.play = async () => { paused = false; audio.dispatchEvent(new w.Event('play')); };
 const at = async seconds => act(async () => {
   audio.currentTime = seconds;
   audio.dispatchEvent(new w.Event('timeupdate', {bubbles:true}));
 });
 await at(0);
 assert.equal(button(labels.explain).disabled, true);
 await at(20.1);
 await act(async () => button(labels.explain).click());
 assert.equal(paused, true);
 const panel = w.document.querySelector('.lesson-song-focused');
 assert.equal(panel.querySelector('.lesson-song-focused-line').textContent, expectedLine);
 assert.equal(panel.querySelector('[lang="en"]').textContent, expectedEnglish);
 assert.equal(w.document.querySelector('.lesson-song-lyrics'), null);
 await act(async () => button(labels.replay).click());
 assert.equal(audio.currentTime, 20);
 assert.equal(paused, false);
 await at(24.2);
 assert.equal(paused, true);
 assert.equal(audio.currentTime, 24);
 assert.equal(panel.querySelector('.lesson-song-focused-line').textContent, expectedLine);
 await act(async () => button(labels.resume).click());
 assert.equal(audio.currentTime, 24);
 assert.equal(paused, false);
 await at(25.1);
 assert.equal(w.document.querySelector('.lesson-song-focused'), null);
 assert.equal(w.document.querySelector('[aria-current="true"]').dataset.line, '3');
}
const Swahili = component('src/components/SwahiliSlideMusic.jsx');
for (const level of ['A1','A2','B1']) {
 test('Swahili '+level+' timed music slide can explain, replay and continue', async () => {
  const dom = new JSDOM('<div id="root"></div>');
  const w = dom.window;
  Object.assign(globalThis, {window:w, document:w.document, IS_REACT_ACT_ENVIRONMENT:true});
  const track = {level, day:level === 'A1' ? 12 : 1, id:level === 'A1' ? 'swahili-a1-day-12' : 'test-'+level, objectKey:level+'/song.mp3', audioUrl:'/song.mp3', title:'Wimbo'};
  const words = ['Karibu nyumbani.', 'Habari yako?', 'Nzuri, asante.', 'Karibu tena.'];
  const pack = {objectKey:track.objectKey, referenceOnly:true, timingStatus:'estimated', lyrics:words.join('\n'),
    cues:words.map((text,i)=>({text,start:10+5*i,end:14+5*i})),
    englishTranslation:{lines:words.map((de,i)=>({de,en:['Welcome home.','How are you?','Fine, thank you.','Come again.'][i]}))}};
  globalThis.fetch = async () => ({ok:true,json:async()=>pack});
  const root = createRoot(w.document.getElementById('root'));
  try {
    await act(async () => root.render(React.createElement(Swahili,{track})));
    assert.equal(w.document.querySelector('button[aria-pressed=true]').textContent, '1 · Sikiliza');
    assert.ok(w.document.querySelector('.teaching-song-animation canvas'));
    await act(async () => [...w.document.querySelectorAll('button')].find(b=>b.textContent.includes('2 · Maneno')).click());
    await exerciseExplanation(w, {explain:'Eleza mstari huu', replay:'Rudia mstari', resume:'Endelea na wimbo'}, words[2], 'Fine, thank you.');
    const audio = w.document.querySelector('audio');
    const attempts = [];
    audio.play = async () => {
      attempts.push(audio.currentTime);
      if (attempts.length === 1) throw new Error('Autoplay blocked');
    };
    const click = async text => {
      const button = [...w.document.querySelectorAll('button')].find(item => item.textContent.includes(text));
      assert.ok(button, text);
      await act(async () => button.click());
    };
    await click('3 · Maswali');
    assert.equal(attempts.length, 1);
    assert.equal(w.document.querySelector('[type="number"]'), null);
    assert.equal(w.document.querySelector('.published-song-lesson__options'), null);
    await click('Sikiliza kipande');
    assert.equal(attempts[0], attempts[1], 'manual playback repeats the clip after autoplay is blocked');
    await act(async () => {
      audio.currentTime = 60;
      audio.dispatchEvent(new w.Event('timeupdate', {bubbles:true}));
    });
    assert.equal(w.document.querySelectorAll('.published-song-lesson__options button').length, 3);
    await click('Swali linalofuata');
    assert.equal(attempts.length, 3);
    assert.notEqual(attempts[2], attempts[1], 'the next question plays a new clip automatically');
    assert.equal(w.document.querySelector('.published-song-lesson__options'), null);
  } finally { await act(async () => root.unmount()); w.close(); }
 });
}

test('reference lyrics without complete timing trigger oral clips without invented answer choices', async () => {
  const dom = new JSDOM('<div id="root"></div>', { url: 'https://admin.falowen.app' });
  const w = dom.window;
  Object.assign(globalThis, { window: w, document: w.document, IS_REACT_ACT_ENVIRONMENT: true });
  const track = { level: 'A1', day: 6, id: 'test', objectKey: 'test.mp3', audioUrl: '/test.mp3', title: 'Wimbo' };
  const words = ['Mstari wa kwanza', 'Mstari wa pili', 'Mstari wa tatu', 'Mstari wa nne'];
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => ({
      objectKey: track.objectKey, referenceOnly: true, lyrics: words.join('\n'),
      cues: words.slice(0, 2).map((text, index) => ({ text, start: (index + 1) * 6, end: (index + 1) * 6 + 4 })),
    }),
  });
  const root = createRoot(w.document.getElementById('root'));
  const click = text => act(async () => [...w.document.querySelectorAll('button')].find(button => button.textContent.includes(text)).click());
  try {
    await act(async () => root.render(React.createElement(Swahili, { track })));
    const audio = w.document.querySelector('audio');
    const starts = [];
    audio.play = async () => { starts.push(audio.currentTime); };
    audio.pause = () => {};
    await click('3 · Maswali');
    assert.deepEqual(starts, [0]);
    assert.equal(w.document.querySelector('.published-song-lesson__options'), null);
    await click('Kipande kinachofuata');
    assert.deepEqual(starts, [0, 12]);
    await click('1 · Sikiliza');
    assert.equal(w.document.querySelector('.published-song-lesson__quiz'), null);
  } finally {
    await act(async () => root.unmount());
    w.close();
  }
});

test('A2 Day 19 keeps the standard music tabs, exact-recording quiz and estimated bilingual highlighting', async () => {
  const dom = new JSDOM('<div id="root"></div>', {url: 'https://admin.falowen.app'});
  const w = dom.window;
  Object.assign(globalThis, {window:w, document:w.document, localStorage:w.localStorage, IS_REACT_ACT_ENVIRONMENT:true});
  w.HTMLCanvasElement.prototype.getContext = () => null;
  const {getA2Day19PulliPhraseCues} = await import('../src/data/a2Day19PulliPhraseCues.js');
  const exact = 'music/a2/day-19/Mein blauer Pulli.mp3';
  const previous = 'music/a2/day-19/lieber-online-oder-im-laden.mp3';
  assert.equal(getA2Day19PulliPhraseCues(previous, 116.376), null);
  assert.equal(getA2Day19PulliPhraseCues(exact, 115), null);
  const cues = getA2Day19PulliPhraseCues(exact, 116.376);
  assert.equal(cues.length, 28);
  assert.ok(cues.every(({start,end,de,en}, i) =>
    start >= (cues[i-1]?.end ?? 0) && end > start && end < 116.376 && de && en));
  const id = 'r2-a2-day-19-b64_TWVpbiBibGF1ZXIgUHVsbGkubXAz';
  const track = {id,objectKey:exact,title:'Mein blauer Pulli',level:'A2',day:19,autoDiscovered:true,coursebook:true,
    audioUrl:'https://www.falowen.app/api/music?track='+id};
  const requests = [];
  globalThis.fetch = async url => {
    requests.push(url);
    return {ok:true,json:async()=>({tracks:[track]})};
  };
  const root = createRoot(w.document.getElementById('root'));
  try {
    const assignmentKey='A2-7.19';
    const music={...getInteractiveLessonOpening(assignmentKey).musicIntro,assignmentKey};
    await act(async()=>root.render(React.createElement(MusicVideoStage,{music})));
    assert.deepEqual(requests, ['/api/attendance-music-library']);
    const audio = w.document.querySelector('audio');
    assert.equal(audio.src, track.audioUrl);
    assert.equal(audio.controls, true);
    const tabs=[...w.document.querySelectorAll('.published-song-lesson__tabs button')];
    assert.deepEqual(tabs.map(button=>button.textContent), ['1 · Hören','2 · Liedtext','3 · Fragen']);
    assert.equal(tabs[0].getAttribute('aria-pressed'), 'true');
    assert.equal(tabs[2].disabled, false);
    assert.equal(w.document.querySelector('.published-song-lesson__bilingual'), null);
    await act(async()=>tabs[1].click());
    assert.equal(tabs[1].getAttribute('aria-pressed'), 'true');
    assert.equal(w.document.querySelectorAll('.published-song-lesson__bilingual tbody tr').length, 25);
    assert.match(w.document.querySelector('.published-song-lesson__bilingual [lang="en"]').textContent, /English/);
    assert.equal(w.document.querySelector('audio'), audio);
    assert.equal(audio.controls, true);
    await act(async()=>tabs[0].click());
    assert.equal(w.document.querySelector('.published-song-lesson__bilingual'), null);
    let plays = 0;
    audio.play = async () => { plays++; };
    audio.pause = () => {};
    await act(async()=>tabs[2].click());
    assert.equal(audio.controls, true, 'iPad can start playback to load metadata');
    assert.equal(plays, 0, 'no clip before metadata identifies the recording length');
    assert.equal(w.document.querySelector('.published-song-lesson__quizmeta'), null);
    await act(async()=>tabs[0].click());
    const active = () => w.document.querySelector('.published-song-lesson__phrase [aria-current="true"]');
    const at = (seconds, event='timeupdate') => act(async()=>{
      audio.currentTime=seconds;
      audio.dispatchEvent(new w.Event(event));
    });
    await at(10);
    assert.equal(active(), null, 'no highlighting before recording metadata');
    Object.defineProperty(audio,'duration',{value:116.34});
    await act(async()=>audio.dispatchEvent(new w.Event('loadedmetadata')));
    assert.match(active().querySelector('[lang=de]').textContent, /Ich wollte einen neuen Pulli/);
    assert.match(active().querySelector('[lang=en]').textContent, /I wanted a new sweater/);
    await at(37.3);
    assert.match(active().textContent, /Der grüne war mir zu groß/);
    for (const gap of [0,75.38,84,107,116.34]) {
      await at(gap,'seeked');
      assert.equal(active(), null, 'no highlighting at '+gap);
    }
    await at(95.4,'seeked');
    assert.match(active().textContent, /denn der blaue Pulli stand mir gut/);
    await act(async()=>audio.dispatchEvent(new w.Event('ended')));
    assert.equal(active(), null);
    await act(async()=>tabs[2].click());
    assert.equal(audio.controls, false);
    assert.match(w.document.querySelector('.published-song-lesson__quizmeta').textContent, /1 \/ 3/);
    assert.equal(plays, 1);
    assert.ok(audio.currentTime >= 9.64);
    await at(22);
    const options = [...w.document.querySelectorAll('.published-song-lesson__options button')];
    assert.equal(options.length, 3);
    assert.ok(options.some(button => button.textContent.includes('Ich ging lieber in den Laden')));
    assert.ok(options.every(button => !button.textContent.includes('Mia')));
  } finally {
    await act(async()=>root.unmount());
    dom.window.close();
  }
});
