import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {B2_CANONICAL_MUSIC_LESSONS} from '../src/data/b2CanonicalMusicCurriculum.js';
import {C1_CANONICAL_TITLES} from '../src/data/c1CanonicalCurriculum.js';
import {B2_CORE_TEACHING} from '../src/data/b2CoreTeaching.js';
import {courseDictionary} from '../src/data/courseDictionary.js';
const learner=process.argv[2];
if(!learner)throw Error('Usage: node scripts/checkAdvancedMusicCurriculum.mjs /path/to/falowenexamtrainer');
const source=async path=>import(pathToFileURL(resolve(learner,path)));
const b2=await source('web/src/data/b2LessonContentAlignment.js');
const c1=await source('web/src/data/c1ContentRefresh.js');
assert.deepEqual(B2_CANONICAL_MUSIC_LESSONS.map(({day,chapter,title})=>({day,chapter,title})),
 Object.values(b2.B2_LESSON_CONTENT_ALIGNMENT).map(({day,chapter,title})=>({day,chapter,title})));
assert.deepEqual(C1_CANONICAL_TITLES,c1.C1_CANONICAL_TITLES);
const core=await source('web/src/data/b2CoreCurriculum.js');
assert.deepEqual(B2_CORE_TEACHING.map(({number,topic,coreDay,sourceDays})=>({number,topic,coreDay,sourceDays})),
 core.B2_CORE_CHAPTERS.map(({number,topic,coreDay,sourceDays})=>({number,topic,coreDay,sourceDays})));
assert.deepEqual(Object.values(courseDictionary.B2).filter(entry=>entry.required).map(entry=>entry.day),core.B2_REQUIRED_SOURCE_DAYS);
console.log('All 56 source lesson topics and 20 B2 core chapter mappings match the learner Course Book.');
