import test from 'node:test';
import assert from 'node:assert/strict';
import { A1_DAY2_LESSON_ID, A1_DAY2_CLASSROOM_STAGES, A1_DAY2_PRONOUNS, A1_DAY2_QUIZ } from '../src/data/a1Day2Classroom.js';
import { getTeachingSlideById } from '../src/data/teachingSlides.js';
import { buildTeachingPresenterStages } from '../src/utils/teachingPresenter.js';
test('the combined A1 Day 2 curriculum uses eleven unique teaching stages after removing duplicate music page',()=>{
  assert.equal(A1_DAY2_LESSON_ID,'a1-0-2-1-1');
  assert.ok(getTeachingSlideById(A1_DAY2_LESSON_ID));
  assert.equal(A1_DAY2_CLASSROOM_STAGES.length,11);
  assert.deepEqual(A1_DAY2_CLASSROOM_STAGES.map(stage=>stage.step),[
    'welcome','alphabet','special','spell','pronouns','formality','sentences',
    'practice','partners','music','recap',
  ]);
  assert.equal(new Set(A1_DAY2_CLASSROOM_STAGES.map(stage=>stage.id)).size,11);
  assert.ok(buildTeachingPresenterStages(getTeachingSlideById(A1_DAY2_LESSON_ID)).length>0);
});
test('Day 2 teaches singular pronouns, formal Sie and recognition without conjugation',()=>{
  assert.deepEqual(A1_DAY2_PRONOUNS.map(p=>p.de),['ich','du','er','sie','es','Sie']);
  assert.ok(A1_DAY2_PRONOUNS.every(p=>p.example && p.translation && !('heißen' in p)));
  assert.equal(A1_DAY2_QUIZ.length,5);
  assert.deepEqual(A1_DAY2_QUIZ.map(q=>q.options[q.answer]),['ich','er','sie','es','Sie']);
  assert.ok(A1_DAY2_QUIZ.every(q=>q.options.every(option=>A1_DAY2_PRONOUNS.some(p=>p.de===option))));
});
