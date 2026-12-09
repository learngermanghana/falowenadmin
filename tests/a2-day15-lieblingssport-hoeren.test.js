import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import supplied from '../src/data/a2Day15LieblingssportQuestions.json' with { type: 'json' };
import { getTeachingSlideById } from '../src/data/teachingSlides.js';
import { buildTeachingPresenterStages } from '../src/utils/teachingPresenter.js';
import { getInteractiveLessonOpening, isInteractiveOpeningStage } from '../src/data/interactiveLessonOpenings.js';
import { classroomRecordingPath } from '../src/utils/classroomRecordingPath.js';

test('Day 15 uses five original classroom listening questions with the teacher-supplied audio key', () => {
  const slide = getTeachingSlideById('a2-day-15-lieblingssport');
  assert.equal(slide.assignmentId, 'A2-6.15');
  const stages = buildTeachingPresenterStages(slide, slide.topic);
  const listening = getInteractiveLessonOpening(slide.assignmentId).listening;
  const stage = stages.find(item => item.id === 'knowledge');
  assert.equal(stage.variant, 'interactive-listening');
  assert.equal(stage.audioDay, 15);
  assert.equal(stage.audioKey, 'a2/day-15/falowen-a2-hoeren-mein-lieblingssport.mp3');
  assert.equal(stage.audioStatus, 'registered');
  assert.equal(classroomRecordingPath(listening), 'https://www.falowen.app/api/course-media/classroom/a2/15/audio-url');
  assert.equal(classroomRecordingPath({...listening,audioKey:'other.mp3'}), '');
  assert.equal(isInteractiveOpeningStage(slide.assignmentId, 'knowledge'), true);
  assert.equal(listening.transcript.length, 0);
  assert.equal(stage.listeningItems.length, 5);
  assert.deepEqual(listening.questions.map(q => q.correctIndex), [0, 1, 0, 1, 0]);
  for (const [i, original] of supplied.questions.entries()) {
    const q = listening.questions[i];
    assert.equal(q.prompt, original.question);
    assert.deepEqual([...q.options], ['Richtig', 'Falsch']);
    assert.equal(q.answer, original.answer);
    assert.equal(q.evidence, original.evidence);
  }
  assert.match(slide.workbookConnection.parts.find(part => part.label.includes('Hören')).detailEn, /Local sports offers/);
  assert.ok(stages.some(item => item.id === 'reading'));
  assert.ok(stages.some(item => item.id === 'workbook-presentation'));
});

test('unlinked classroom audio has an explicit pending message and Days 14 and 15 use their registered signers', () => {
  const source = readFileSync(new URL('../src/components/InteractiveLessonOpening.jsx', import.meta.url), 'utf8');
  assert.match(source, /!lesson\.listening\.audioKey \? \(/);
  assert.match(source, /Die Aufnahme ist noch nicht verknüpft/);
  assert.match(source, /\[13, 14, 15, 16\]\.includes\(lesson\.listening\.day\)/);
});
