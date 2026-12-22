import { waitingRoomDiscoveredMusicTrack } from '../src/utils/waitingRoomDayMusic.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { getA2Day19PulliLyricReference } from '../src/data/a2Day19PulliLyricReference.js';
import { recordedLessonEffectiveView, verifiedRecordedLyrics, recordedSongQuestions, selectRecordedLessonTrack } from '../src/utils/recordedLessonMusic.js';
const key='music/a2/day-19/lieber-online-oder-im-laden.mp3';
const id='r2-a2-day-19-lieber-online-oder-im-laden';
const track={id,title:'Lieber online oder im Laden',src:'https://www.falowen.app/api/music?track='+id,
  objectKey:key,nativePlayback:true};
const lyrics=['Mia braucht neue Schuhe für den Winter.','Doch sie kennt ihre Größe nicht genau.',
  'Das zweite sitzt viel bequemer.','Mia kauft es gleich und ist zufrieden.'].join('\n');
const cues=lyrics.split('\n').map((text,i)=>({start:i*6+1,text}));
test('exact matching recording text produces synchronized in-slide lyrics and two reviewed MCQs',()=>{
 const pack=verifiedRecordedLyrics({objectKey:key,lyrics,cues},track);
 assert.ok(pack);
 const questions=recordedSongQuestions(pack,19);
 assert.equal(questions.length,3);
 assert.ok(questions[0].options.length===3);
 assert.equal(questions[0].evidence,'Doch sie kennt ihre Größe nicht genau.');
 assert.equal(questions[1].correctIndex,1);
 assert.equal(questions[2].type,'speaking');
 assert.equal(verifiedRecordedLyrics({...pack,objectKey:'music/a2/day-19/different.mp3'},track),null);
 assert.equal(verifiedRecordedLyrics({...pack,cues:[...cues].reverse()},track),null);
});
test('a new recording uses actual neighboring lines and distinct options from the same song',()=>{
 const newPack={lyrics:['Heute gehe ich in das Geschäft und suche eine Tasche.','Der Verkäufer möchte mir ein anderes Modell zeigen.',
 'Am Ende kaufe ich einen guten Koffer für meine Reise.','Morgen treffen wir uns an der Haltestelle.'].join('\n')};
 const questions=recordedSongQuestions(newPack,19);
 assert.equal(questions.length,3);
 assert.ok(questions.slice(0,2).every(q=>q.evidence.includes(q.answer)));
 assert.ok(questions.slice(0,2).every(q=>q.options[q.correctIndex]===q.answer));
 assert.ok(questions.slice(0,2).every(q=>new Set(q.options).size===3 && q.options.every(line=>newPack.lyrics.split('\n').includes(line))));
});

test('Zwei Städte asks about the Berlin stay and travel to Hamburg only for the exact recording',()=>{
 const lines=['Letzten Sommer war ich in Berlin,','ich blieb dort eine ganze Woche.',
   'Danach fuhr ich mit dem Zug nach Hamburg,','Berlin ist größer und lebhafter,'];
 const pack={objectKey:'music/a2/day-03/Zwei Städte.mp3',lyrics:lines.join('\n')};
 const questions=recordedSongQuestions(pack,3);
 assert.deepEqual(questions.slice(0,2).map(q=>q.options[q.correctIndex]),['Eine ganze Woche.','Mit dem Zug.']);
 assert.match(questions[2].prompt,/Vergleiche die Städte/);
 for (const other of [{...pack,objectKey:'music/a2/day-03/Andere Stadt.mp3'},{...pack,lyrics:lines.slice(0,2).join('\n')}]) {
  const fallback=recordedSongQuestions(other,3);
  assert.ok(fallback.every(q=>!q.id.startsWith('heard-')));
  assert.doesNotMatch(fallback.at(-1).prompt,/Vergleiche die Städte/);
 }
});

test('fallback skips ambiguous refrains and avoids inventing options for short lyrics',()=>{
 const refrain='Wir sehen uns am nächsten Morgen.';
 const lines=[refrain,'Wir fahren zusammen nach Berlin.',refrain.toUpperCase(),
   'Ich bleibe heute lieber hier.','Dann gehen wir beide nach Hause.'];
 const questions=recordedSongQuestions({lyrics:lines.join('\n')},4);
 const checks=questions.filter(q=>q.type==='listening');
 assert.ok(checks.length);
 assert.ok(checks.every(q=>!q.prompt.toLowerCase().includes(refrain.toLowerCase())));
 assert.deepEqual(recordedSongQuestions({lyrics:[refrain,refrain].join('\n')},4).map(q=>q.type),['speaking']);
});
test('Day 19 chooses only the exact Mein blauer Pulli recording',()=>{
 const row={id:'r2-a2-day-19-b64_TWVpbiBibGF1ZXIgUHVsbGkubXAz',title:'Mein blauer Pulli',level:'A2',day:19,
  objectKey:'music/a2/day-19/Mein blauer Pulli.mp3',
  audioUrl:'https://www.falowen.app/api/music?track=r2-a2-day-19-b64_TWVpbiBibGF1ZXIgUHVsbGkubXAz',
  autoDiscovered:true,coursebook:true};
 const other={...row,id:'r2-a2-day-19-die-richtige-wahl',title:'Die richtige Wahl',objectKey:'music/a2/day-19/die-richtige-wahl.mp3',
 audioUrl:'https://www.falowen.app/api/music?track=r2-a2-day-19-die-richtige-wahl'};
 const lesson = {level:'A2',day:19,assignmentKey:'A2-7.19'};
 assert.equal(waitingRoomDiscoveredMusicTrack({tracks:[other,row]},lesson).src,row.audioUrl);
 assert.equal(waitingRoomDiscoveredMusicTrack({tracks:[row,row]},lesson),null);
 assert.equal(waitingRoomDiscoveredMusicTrack({tracks:[other]},lesson),null);
 const selected=selectRecordedLessonTrack({tracks:[other,row]},{day:19,assignmentKey:'A2-7.19'});
 assert.equal(selected.objectKey,row.objectKey);
 assert.equal(selected.repeat,true);
 assert.equal(selectRecordedLessonTrack({tracks:[other]},{day:19,assignmentKey:'A2-7.19'}),null);
});

test('B1 published song selection is specific to level/day, never another Hören/audio key',()=>{
  const b1={
    id:'r2-b1-day-25-als-kunde-habe-ich-auch-rechte',title:'Als Kunde habe ich auch Rechte',
    level:'B1',day:25,objectKey:'music/b1/day-25/Als Kunde habe ich auch Rechte.mp3',
    audioUrl:'https://www.falowen.app/api/music?track=r2-b1-day-25-als-kunde-habe-ich-auch-rechte',
    autoDiscovered:true,coursebook:true,
  };
  const a2={...b1,id:'r2-a2-day-25-other',level:'A2',
    audioUrl:'https://www.falowen.app/api/music?track=r2-a2-day-25-other',
    objectKey:'music/a2/day-25/other.mp3'};
  const selected=selectRecordedLessonTrack({tracks:[a2,b1]},{level:'B1',day:25,assignmentKey:'B1-8.25'});
  assert.equal(selected.objectKey,b1.objectKey);
  assert.equal(selected.repeat,true);
  assert.equal(selectRecordedLessonTrack({tracks:[a2,b1]},{level:'B1',day:26,assignmentKey:'B1-9.26'}),null);
  assert.equal(selectRecordedLessonTrack({tracks:[{...b1,objectKey:'b1/day-25/hoeren.mp3'}]},
    {level:'B1',day:25,assignmentKey:'B1-8.25'}),null);
  const textLines=['Meins funktioniert eigentlich noch gut.','Er zeigt mir, wie ich den Akku schonen kann.'];
  const questions=recordedSongQuestions({lyrics:textLines.join('\\n')},24,'B1');
  assert.equal(questions.length,3);
  assert.ok(questions[0].options.length===3);
  assert.equal(questions[0].options[questions[0].correctIndex],questions[0].options[0]);
  assert.equal(questions[2].type,'speaking');
  assert.match(questions[2].prompt,/konsumieren|bewusst/i);
});

test('B1 Day 27 selects only the teacher-confirmed Vor unserer Tür recording',()=>{
 const row={id:'r2-b1-day-27-vor-unserer-tur',title:'Vor unserer Tür',level:'B1',day:27,
  objectKey:'music/b1/day-27/Vor unserer Tür.mp3',
  audioUrl:'https://www.falowen.app/api/music?track=r2-b1-day-27-vor-unserer-tur',
  autoDiscovered:true,coursebook:true};
 const other={...row,id:'r2-b1-day-27-other',title:'Other',objectKey:'music/b1/day-27/other.mp3'};
 assert.equal(selectRecordedLessonTrack({tracks:[other,row]},{level:'B1',day:27,assignmentKey:'B1-10.27'}).objectKey,row.objectKey);
 assert.equal(selectRecordedLessonTrack({tracks:[other]},{level:'B1',day:27,assignmentKey:'B1-10.27'}),null);
});

test('B1 Day 1 selects the replacement even if the catalog still lists the old recording', () => {
 const current = 'music/b1/day-01/Ein Traum geht nicht verloren.mp3';
 const old = current.replace('.mp3','(1).mp3');
 const row = objectKey => {
   const id = 'r2-b1-day-01-b64_' + Buffer.from(objectKey.split('/').at(-1)).toString('base64url');
   return {level:'B1',day:1,id,objectKey,title:'Ein Traum geht nicht verloren',
     autoDiscovered:true,coursebook:true,audioUrl:'https://www.falowen.app/api/music?track='+id};
 };
 const options={level:'B1',day:1,assignmentKey:'B1-1.1'};
 assert.equal(selectRecordedLessonTrack({tracks:[row(old),row(current)]},options)?.objectKey,current);
 assert.equal(selectRecordedLessonTrack({tracks:[row(old)]},options),null);
});

test('late audio-only resolution restores playable Listen from either pending tab',()=>{
 for(const preceding of ['lyrics','questions']) {
  assert.equal(recordedLessonEffectiveView(preceding,false),preceding);
  assert.equal(recordedLessonEffectiveView(preceding,true),'listen');
 }
 assert.equal(recordedLessonEffectiveView('listen',true),'listen');
 assert.equal(recordedLessonEffectiveView('lyrics',true,true),'lyrics');
 assert.equal(recordedLessonEffectiveView('questions',true,true),'listen');
});

test('only the exact Pulli recording gets the 25-line untimed DE/EN reading aid',()=>{
 const exact='music/a2/day-19/Mein blauer Pulli.mp3';
 const reference=getA2Day19PulliLyricReference(exact);
 assert.equal(reference.length,25);
 assert.deepEqual(reference[0],{"de":"Ich wollte einen neuen Pulli.","en":"I wanted a new sweater."});
 assert.deepEqual(reference.at(-1),{"de":"Mein blauer Pulli, uh yoo.","en":"My blue sweater, uh yoo."});
 assert.ok(reference.every(line=>line.de && line.en && Object.keys(line).length===2));
 assert.equal(getA2Day19PulliLyricReference(undefined),null);
 assert.equal(getA2Day19PulliLyricReference('music/a2/day-19/die-richtige-wahl.mp3'),null);
 assert.equal(getA2Day19PulliLyricReference('a2/day-19/einkaufen-wo-und-wie.mp3'),null);
});
