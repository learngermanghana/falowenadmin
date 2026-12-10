import test from 'node:test';
import assert from 'node:assert/strict';
import { getCourseSessionGroups } from '../src/data/courseSessionGroups.js';
import { courseDictionary, retiredCourseDictionary } from '../src/data/courseDictionary.js';
import { generateCourseSchedule } from '../src/utils/courseScheduleGenerator.js';
import { enrichSessionsWithStableCurriculum } from '../src/utils/liveClassSessionDedupe.js';
import { learnerLessonLinksForAttendanceSession } from '../src/utils/teacherLessonDashboard.js';

test('A1 active timetable follows learner Day 0–22 and retains historical references separately', () => {
  const groups = getCourseSessionGroups('A1');
  assert.deepEqual(groups.map(g => g.day), Array.from({length:23}, (_, i) => i));
  assert.deepEqual(groups[2].assignmentIds, ['A1-0.2_1.1']);
  assert.deepEqual(groups[3].assignmentIds, ['A1-1.2']);
  assert.deepEqual(groups[22].assignmentIds, ['A1-14.1']);
  assert.match(groups[22].topic, /Health and Body Parts/);
  assert.equal(courseDictionary.A1['A1-5.10'].selfStudyOnly, true);
  assert.equal(groups.some(group => group.assignmentIds.includes('A1-5.10')), false);
  for (const id of ['A1-0.2','A1-1.1','A1-1.1-practice','A1-14.2']) {
    assert.equal(courseDictionary.A1[id], undefined);
    assert.ok(retiredCourseDictionary.A1[id]);
  }
});

test('schedule exports, Live Classes and Attendance resolve the same current A1 days', () => {
  const groups = getCourseSessionGroups('A1');
  const rows = generateCourseSchedule({level:'A1', startDate:'2026-11-09'});
  assert.equal(rows.length,22);
  assert.equal(rows[1].assignmentId,'A1-0.2_1.1');
  assert.match(rows.at(-1).topic,/Day 22: Health and Body Parts/);
  const sessions = groups.map((group, i) => ({id:`s${i}`, status:'scheduled',
    startsAt: new Date(Date.UTC(2026,10,9+i)).toISOString(), topic:'Old dictionary'}));
  const shown = enrichSessionsWithStableCurriculum({}, sessions, groups);
  assert.equal(shown[2].topic,groups[2].topic);
  assert.equal(shown[22].topic,groups[22].topic);
  assert.equal(shown.length,23);
  assert.equal(rows.at(-1).assignmentId,'A1-14.1');
  for (const [day, route] of [[2,'a1-day-2-foundations-workbook']]) {
    assert.ok(learnerLessonLinksForAttendanceSession({session:shown[day]})[0].url.endsWith(route));
    assert.equal(shown[day].startsAt,sessions[day].startsAt);
  }

});

test('an existing 25-slot generated timetable displays the current 23-day sequence without deleting records', () => {
  const stored = Array.from({length:25}, (_, i) => ({ id:`old-${i}`, status:'scheduled',
    curriculumDay:i, assignmentIds:[i === 23 ? 'A1-14.2' : 'A1-5.10'],
    startsAt:new Date(Date.UTC(2026,10,9+i)).toISOString() }));
  const original = structuredClone(stored);
  const shown = enrichSessionsWithStableCurriculum({levelId:'A1'},stored,getCourseSessionGroups('A1'));
  assert.equal(shown.length,23);
  assert.equal(shown.at(-1).curriculumDay,22);
  assert.deepEqual(shown.at(-1).assignmentIds,['A1-14.1']);
  assert.deepEqual(stored,original);
});
