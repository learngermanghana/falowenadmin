import test from 'node:test';
import assert from 'node:assert/strict';
import { classroomRecordingPath } from '../src/utils/classroomRecordingPath.js';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import supplied from '../src/data/a2Day13VorstellungsgespraechQuestions.json' with { type: 'json' };
import { getTeachingSlideById } from '../src/data/teachingSlides.js';
import { buildTeachingPresenterStages } from '../src/utils/teachingPresenter.js';
import { getInteractiveLessonOpening, isInteractiveOpeningStage } from '../src/data/interactiveLessonOpenings.js';
import { A2_DAY13_VORSTELLUNGSGESPRAECH_AUDIO_KEY } from '../src/data/a2Day13VorstellungsgespraechListening.js';

const slide = getTeachingSlideById('a2-day-13-vorstellungsgespraech');
const stages = buildTeachingPresenterStages(slide, slide.topic);
const listening = getInteractiveLessonOpening('A2-5.13').listening;

test('A2 Day 13 keeps lesson music and adds ungraded interview Hören as slide 3', () => {
  assert.equal(slide.assignmentId, 'A2-5.13');
  assert.equal(slide.dayNumber, 13);
  assert.equal(stages[1].id, 'warmup');
  assert.equal(stages[1].variant, 'interactive-music-video');
  assert.equal(stages[2].id, 'knowledge');
  assert.equal(stages[2].variant, 'interactive-listening');
  assert.equal(stages[2].audioKey, A2_DAY13_VORSTELLUNGSGESPRAECH_AUDIO_KEY);
  assert.equal(stages[2].audioLevel, 'A2');
  assert.equal(stages[2].audioDay, 13);
  assert.equal(stages[2].listeningItems.length, 5);
  assert.equal(isInteractiveOpeningStage('A2-5.13', 'knowledge'), true);
  assert.ok(stages.some(stage => stage.id === 'reading'));
  assert.ok(stages.some(stage => stage.id === 'workbook-presentation'));
  assert.ok(stages.some(stage => stage.id === 'workbook'));
  assert.ok(slide.workbookConnection.parts.some(part => part.label.includes('Schreiben')));
  assert.match(slide.workbookConnection.parts.find(part => part.label.includes('Hören')).detailEn, /Interview preparation/i);
});

test('five original multiple-choice questions, correct choices and evidence remain unchanged', () => {
  assert.equal(supplied.mode, 'course');
  assert.equal(supplied.level, 'A2');
  assert.equal(supplied.kind, 'multiple-choice');
  assert.equal(listening.audioKey, 'a2/day-13/falowen-a2-hoeren-ein-vorstellungsgesprach.mp3');
  assert.deepEqual(listening.questions.map(q => q.correctIndex), [0, 1, 2, 0, 1]);
  assert.equal(listening.transcript.length, 0, 'Do not invent a full transcript');
  assert.equal(supplied.questions.length, 5);
  for (const [i, original] of supplied.questions.entries()) {
    const q = listening.questions[i];
    assert.equal(q.prompt, original.question);
    assert.deepEqual([...q.options], original.options);
    assert.equal(q.correctIndex, original.correctIndex);
    assert.equal(q.answer, original.options[original.correctIndex]);
    assert.equal(q.evidence, original.evidence);
    assert.ok(q.explanation.includes(original.evidence));
  }
});

test('Audio laden calls authenticated Day 13 signer rather than exposing the private R2 object', async () => {
  const source = readFileSync(new URL('../src/components/InteractiveLessonOpening.jsx', import.meta.url), 'utf8');
  const start = source.indexOf('  async function prepareAudio() {');
  const end = source.indexOf('\n\n  return <section', start);
  assert.ok(start >= 0 && end > start);
  const handler = source.slice(start, end);
  let request = null;
  const state = {busy: null, error: null, url: null};
  await runInNewContext(`(async () => { ${handler}; await prepareAudio(); })()`, {
    listening: true,
    swahili: false,
    classroomRecordingPath,
    lesson: getInteractiveLessonOpening('A2-5.13'),
    requestCounter: {current: 0},
    auth: {currentUser: {getIdToken: async () => 'staff-token'}},
    AUDIO_API: 'https://cloud-run.example',
    URLSearchParams,
    setAudioBusy: value => { state.busy = value; },
    setAudioError: value => { state.error = value; },
    setAudioUrl: value => { state.url = value; },
    fetch: async (url, options) => {
      request = {url: String(url), options};
      return {ok: true, status: 200, json: async () => ({url: 'https://private-signed.example/audio.mp3'})};
    },
  });
  assert.ok(request);
  const uri = new URL(request.url);
  assert.equal(uri.origin, 'https://www.falowen.app');
  assert.equal(uri.pathname, '/api/course-media/classroom/a2/13/audio-url');
  assert.equal(uri.search, '');
  assert.equal(request.options.headers.Authorization, 'Bearer staff-token');
  assert.equal(request.options.cache, 'no-store');
  assert.equal(state.url, 'https://private-signed.example/audio.mp3');
  assert.equal(state.error, '');
  assert.equal(state.busy, false);
});
