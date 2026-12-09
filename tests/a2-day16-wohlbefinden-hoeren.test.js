import test from 'node:test';
import assert from 'node:assert/strict';
import supplied from '../src/data/a2Day16WohlbefindenQuestions.json' with { type: 'json' };
import { getTeachingSlideById } from '../src/data/teachingSlides.js';
import { buildTeachingPresenterStages } from '../src/utils/teachingPresenter.js';
import { getInteractiveLessonOpening } from '../src/data/interactiveLessonOpenings.js';
import { classroomRecordingPath } from '../src/utils/classroomRecordingPath.js';

test('Day 16 presents the exact teacher-supplied recording and five original classroom questions',()=>{
 const slide=getTeachingSlideById('a2-day-16-wohlbefinden-entspannung');
 assert.equal(slide.assignmentId,'A2-6.16');
 const listening=getInteractiveLessonOpening(slide.assignmentId).listening;
 const stage=buildTeachingPresenterStages(slide,slide.topic).find(s=>s.id==='knowledge');
 assert.equal(stage.variant,'interactive-listening');
 assert.equal(stage.audioDay,16);
 assert.equal(stage.audioKey,'a2/day-16/falowen-a2-hoeren-wohlbefinden-und-entspannung.mp3');
 assert.equal(stage.listeningItems.length,5);
 assert.equal(classroomRecordingPath(listening),'https://www.falowen.app/api/course-media/classroom/a2/16/audio-url');
 assert.equal(classroomRecordingPath({...listening,audioKey:'other.mp3'}),'');
 assert.deepEqual(listening.questions.map(q=>q.correctIndex),[0,1,0,1,0]);
 for(const [i,q] of supplied.questions.entries()){
  assert.equal(listening.questions[i].prompt,q.question);
  assert.equal(listening.questions[i].answer,q.answer);
  assert.equal(listening.questions[i].evidence,q.evidence);
 }
 assert.equal(listening.transcript.length,0);
 assert.match(slide.workbookConnection.parts.find(p=>p.label.includes('Hören')).detailEn,/Lena and Max/);
});
