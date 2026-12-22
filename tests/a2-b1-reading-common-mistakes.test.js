import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getSlidesByCourse } from '../src/data/teachingSlides.js';
import { getPresenterReadingLesson } from '../src/data/presenterReadingLessons.js';
import { A2_B1_COMMON_MISTAKES } from '../src/data/a2B1CommonMistakes.js';
import { getInteractiveLessonOpening } from '../src/data/interactiveLessonOpenings.js';
import { buildTeachingPresenterStages } from '../src/utils/teachingPresenter.js';

test('all 56 lessons have one existing reading and a distinct topic correction page', () => {
  const slides = ['A2', 'B1'].flatMap(getSlidesByCourse);
  assert.equal(slides.length, 56);
  assert.deepEqual(Object.keys(A2_B1_COMMON_MISTAKES).sort(), slides.map(s => s.assignmentId).sort());
  const errors = new Set();
  for (const slide of slides) {
    const stages = buildTeachingPresenterStages(slide, slide.topic);
    const ids = stages.map(s => s.id);
    assert.equal(new Set(ids).size, ids.length, slide.assignmentId);
    const reading = stages.find(s => s.id === 'reading');
    const original = getPresenterReadingLesson(slide.assignmentId);
    assert.equal(reading.textDe, original.textDe);
    assert.deepEqual(reading.items, original.checks);
    assert.deepEqual(reading.answerItems, original.answers);
    assert.equal(stages.filter(s => s.textDe === original.textDe && !s.variant?.startsWith('interactive-')).length, 1);
    assert.equal(ids.includes('phrases'), false);
    assert.equal(stages.filter(s => s.type === 'vocabulary').length, 0);
    const mistakes = stages.find(s => s.id === 'common-mistakes');
    assert.ok(mistakes.items.length >= 2 && mistakes.items.length <= 3);
    assert.equal(ids.indexOf('common-mistakes') + 1, ids.indexOf('reading'));
    // Some A2 lessons now include additional speaking and application stages between
    // the authored reading and the grammar diagnostic. Retain their order without
    // assuming that the two stages must be adjacent.
    assert.ok(ids.indexOf('grammar-check') > ids.indexOf('reading'), slide.assignmentId);
    for (const item of mistakes.items) {
      assert.notEqual(item.prompt, item.answer);
      assert.ok(item.note.length > 20);
      assert.ok(!errors.has(item.prompt), `Reused placeholder: ${item.prompt}`);
      errors.add(item.prompt);
    }
    assert.ok(stages.find(s => s.id === 'questions'));
    assert.ok(stages.find(s => s.id === 'workbook'));
    const media = stages.find(s => s.id === 'knowledge');
    const opening = getInteractiveLessonOpening(slide.assignmentId);
    assert.equal(Boolean(media), Boolean(opening?.listening), slide.assignmentId);
    if (media) assert.ok(media.variant.startsWith('interactive-'));
  }
});

test('bank music, conversation, mistakes and original Ama reading remain separate', () => {
  const slide = getSlidesByCourse('A2').find(s => s.assignmentId === 'A2-7.18');
  const stages = buildTeachingPresenterStages(slide, slide.topic);
  assert.deepEqual(stages.slice(0, 7).map(s => s.id), ['intro', 'warmup', 'knowledge', 'workbook-grammar', 'common-mistakes', 'reading', 'grammar-check']);
  assert.equal(stages[1].musicVideo.trackId, 'r2-a2-day-18-b64_RWluIG5ldWVzIExlYmVuLm1wMw');
  assert.equal(stages[2].audioKey, 'a2/day-18/bank-telefonat.mp3');
  assert.match(stages[5].textDe, /Ama.*Bankkarte/);
  assert.equal(stages[5].listeningItems, undefined);
  assert.equal(stages[4].items.length, 3);
});

test('correction page uses existing reveal controls without a writing form', () => {
  const source = readFileSync(new URL('../src/components/TeachingSlidePresenter.jsx', import.meta.url), 'utf8');
  const branch = source.split('stage.type === "grammar-check" ||')[1].split('stage.type === "b2-grammar"')[0];
  assert.match(branch, /<details>/);
  assert.match(branch, /Lösung zeigen/);
  assert.match(branch, /item.answer/);
  assert.doesNotMatch(branch, /<textarea|<input|<form|submit|fetch\(/);
});

test('A2 days 18-20 retain music, separate Hören, Lesen, Common Mistakes and approved page count', () => {
  const audio = {
    'A2-7.18': 'a2/day-18/bank-telefonat.mp3',
    'A2-7.19': 'a2/day-19/einkaufen-wo-und-wie.mp3',
    'A2-7.20': 'a2/day-20/reklamation-falsches-hemd.mp3',
  };
  const slides = getSlidesByCourse('A2');
  for (const [assignmentId, audioKey] of Object.entries(audio)) {
    const slide = slides.find(row => row.assignmentId === assignmentId);
    assert.ok(slide, assignmentId);
    const stages = buildTeachingPresenterStages(slide, slide.topic);
    assert.equal(stages.length, assignmentId === "A2-7.20" ? 12 : 13, assignmentId);
    assert.deepEqual(stages.slice(0, 7).map(s => s.id),
      ['intro', 'warmup', 'knowledge', 'workbook-grammar', 'common-mistakes', 'reading', 'grammar-check'], assignmentId);
    assert.equal(stages[1].variant, 'interactive-music-video', assignmentId);
    assert.equal(stages[1].musicVideo.mediaType, 'music', assignmentId);
    assert.equal(stages[2].variant, 'interactive-listening', assignmentId);
    assert.equal(stages[2].audioKey, audioKey, assignmentId);
    assert.equal(stages[2].listeningItems.length, 5, assignmentId);
    assert.equal(stages[5].textDe, getPresenterReadingLesson(assignmentId).textDe);
    assert.ok(stages[4].items.length >= 2, assignmentId);
  }
  assert.equal(getInteractiveLessonOpening('A2-7.19').musicIntro.audioUrl, undefined);
  assert.equal(getInteractiveLessonOpening('A2-7.20').musicIntro.youtubeId, undefined);
});

test('A2 Day 19 and Day 20 use the real Day 18 player design, lyrics and MCQs', () => {
  const musicStages = readFileSync(new URL('../src/components/MusicTeachingStages.jsx', import.meta.url), 'utf8');
  const player = readFileSync(new URL('../src/components/LinkedPublishedSongLessonStage.jsx', import.meta.url), 'utf8');
  const day18 = readFileSync(new URL('../src/components/PublishedSongLessonStage.jsx', import.meta.url), 'utf8');
  assert.match(musicStages, /<LinkedPublishedSongLessonStage music=\{music\}/);
  for (const selector of ['published-song-lesson__head','published-song-lesson__player',
    'published-song-lesson__tabs','published-song-lesson__section','SongListeningQuiz']) {
    assert.ok(player.includes(selector), selector);
    assert.ok(day18.includes(selector), selector);
  }
  assert.match(player, /<audio key=\{track\.objectKey\}/);
  assert.match(player, /<LessonSongLyrics key=\{track\?\.objectKey\} audioRef=\{audio\} song=\{song\} cues=\{synchronized \? pack\.cues : \[\]\}/);
  assert.match(player, /recording=\{track\}\s+pack=\{bilingualReference \? pulliQuizPack : pack\}/);
  assert.match(player, /music-lyrics\?key=/);
  assert.match(player, /Referenztext · noch nicht mit dieser MP3 abgeglichen/);
  // A local songbook fallback is shown as an *unverified* text, never timed to audio.
  assert.match(player, /getReusableSongDraft\(assignmentKey\)/);
  assert.match(player, /getReusableSongDraft\('B1-1\.1'\)/);
  assert.match(player, /!pack && !reference && \(/);
  assert.match(player, /assignmentKey==='A2-10\.27' && track\.objectKey==='music\/a2\/day-27\/Handy weg\.mp3'/);
  assert.match(player, /assignmentKey==='A1-14\.1' && track\.objectKey==='music\/a1\/day-22\/Ich brauche einen Termin\.mp3'/);
  assert.match(player, /reference=\{lyrics:draft\.lyrics,objectKey:track\.objectKey,draftOnly:true\}/);
  assert.match(player, /Liedtextentwurf · Noch nicht mit der veröffentlichten MP3 geprüft/);
  assert.match(player, /referenceKey=referenceKeys\[level\+'-'\+day\]/);
  assert.doesNotMatch(player, /<iframe|&embedded=1|SongTimingEditor/);
  assert.match(player, /Das separate Hören-Gespräch bleibt auf der nächsten Folie/);
});

test('all 56 A2/B1 presenters use the standard music and reading layout',()=>{
  const courses=['A2','B1'];
  const slides=courses.flatMap(getSlidesByCourse);
  assert.equal(slides.length,56);
  for(const slide of slides){
    const stages=buildTeachingPresenterStages(slide,slide.topic);
    const ids=stages.map(x=>x.id);
    assert.equal(ids[0],'intro',slide.assignmentId);
    const hasTeacherLecture = /^[A-Za-z0-9_-]{11}$/.test(String(slide.teacherLectureVideoId || '').trim());
    // Approved lecture videos precede the normal music warm-up without replacing it.
    assert.equal(ids[1], hasTeacherLecture ? 'teacher-lecture' : 'warmup', slide.assignmentId);
    assert.equal(ids.indexOf('warmup'), hasTeacherLecture ? 2 : 1, slide.assignmentId);
    assert.equal(ids.indexOf('reading'),ids.indexOf('common-mistakes')+1,slide.assignmentId);
    assert.ok(ids.indexOf('grammar-check') > ids.indexOf('reading'),slide.assignmentId);
    assert.deepEqual(ids.slice(-4),["workbook-presentation", "questions", "workbook", "lesson-summary"],slide.assignmentId);
    assert.equal(stages.filter(x=>x.id==='reading').length,1,slide.assignmentId);
    assert.equal(stages.filter(x=>x.id==='common-mistakes').length,1,slide.assignmentId);
    const expected=getInteractiveLessonOpening(slide.assignmentId)?.musicIntro;
    const musicStage=stages.find(x=>x.id==='warmup');
    if(expected){
      assert.equal(musicStage?.variant,'interactive-music-video',slide.assignmentId);
      assert.equal(musicStage.musicVideo.day,expected.day,slide.assignmentId);
      if(expected.musicLibraryUrl) {
        assert.equal(musicStage.musicVideo.musicLibraryUrl,
          'https://music.falowen.app/?level='+slide.course+'&day='+expected.day,slide.assignmentId);
        assert.equal(musicStage.musicVideo.youtubeId,undefined,slide.assignmentId);
      }
    }else{
      assert.equal(musicStage.variant,'interactive-music-video',slide.assignmentId);
    }
  }
  // Both days retain their separately supplied classroom conversations.
  const b1=getSlidesByCourse('B1');
  const day25=buildTeachingPresenterStages(b1.find(s=>s.assignmentId==='B1-8.25'));
  const day26=buildTeachingPresenterStages(b1.find(s=>s.assignmentId==='B1-9.26'));
  assert.equal(day25.find(s=>s.id==='knowledge')?.audioKey,'b1/day-25/online-shopping-verbraucherservice.mp3');
  assert.equal(day26.find(s=>s.id==='knowledge')?.audioKey,'a2/day-26/reiseprobleme-und-losungen.mp3');
  assert.equal(day25.length,12);
  assert.equal(day26.length,13);
});
