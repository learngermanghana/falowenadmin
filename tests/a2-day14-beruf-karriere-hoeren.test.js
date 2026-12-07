import test from 'node:test';
import assert from 'node:assert/strict';
import supplied from '../src/data/a2Day14BerufKarriereQuestions.json' with { type: 'json' };
import { getTeachingSlideById } from '../src/data/teachingSlides.js';
import { buildTeachingPresenterStages } from '../src/utils/teachingPresenter.js';
import { getInteractiveLessonOpening, isInteractiveOpeningStage } from '../src/data/interactiveLessonOpenings.js';
import { classroomRecordingPath } from '../src/utils/classroomRecordingPath.js';

test('A2 Day 14 presents the supplied classroom Hören, distinct from graded workbook', () => {
  const slide = getTeachingSlideById('a2-day-14-beruf-karriere');
  assert.equal(slide.assignmentId, 'A2-5.14');
  const stages = buildTeachingPresenterStages(slide, slide.topic);
  const listening = getInteractiveLessonOpening(slide.assignmentId).listening;
  const stage = stages.find(item => item.id === 'knowledge');
  assert.equal(stage.variant, 'interactive-listening');
  assert.equal(stage.audioLevel, 'A2');
  assert.equal(stage.audioDay, 14);
  assert.equal(stage.audioKey, 'a2/day-14/falowen-a2-hoeren-beruf-und-karriere.mp3');
  assert.equal(isInteractiveOpeningStage(slide.assignmentId, 'knowledge'), true);
  assert.equal(classroomRecordingPath(listening), 'https://www.falowen.app/api/course-media/classroom/a2/14/audio-url');
  assert.equal(listening.transcript.length, 0);
  assert.equal(stage.listeningItems.length, 5);
  assert.deepEqual(listening.questions.map(q => q.correctIndex), [0, 1, 1, 0, 0]);
  for (const [i, original] of supplied.questions.entries()) {
    const q = listening.questions[i];
    assert.equal(q.prompt, original.question);
    assert.deepEqual([...q.options], ['Richtig', 'Falsch']);
    assert.equal(q.answer, original.answer);
    assert.equal(q.evidence, original.evidence);
  }
  assert.match(slide.workbookConnection.parts.find(part => part.label.includes('Hören')).detailEn, /No Teil 4 Hören assignment/);
  assert.ok(stages.some(item => item.id === 'reading'));
  assert.ok(stages.some(item => item.id === 'workbook-presentation'));
});
