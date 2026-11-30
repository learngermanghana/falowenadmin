import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getCuratedMusicByAssignment} from '../src/data/curatedLessonMusic.js';
import {getReusableSongDraft} from '../src/data/reusableMusicSongbook.js';
import {threeVerifiedHeardLyricQuestions} from '../src/utils/nextLyricQuestions.js';

test('Day 27 uses the Day 26 linked music player and keeps approved Handy weg recording',()=>{
 const stage=readFileSync(new URL('../src/components/MusicTeachingStages.jsx',import.meta.url),'utf8');
 assert.match(stage,/music\?\.assignmentKey === 'A2-10.27'\)\s*\{\s*return <LinkedPublishedSongLessonStage music=\{music\}/);
 const rec=getCuratedMusicByAssignment('A2-10.27');
 const song=getReusableSongDraft('A2-10.27');
 assert.equal(rec.title,'Handy weg');
 assert.equal(song.title,'Handy weg');
 assert.ok(rec.audioUrl.startsWith('https://'));
});
test('Shared quiz omits options when recording-matched timing is unavailable',()=>{
 const ui=readFileSync(new URL('../src/components/SongListeningQuiz.jsx',import.meta.url),'utf8');
 assert.match(ui,/fehlen passende Liedzeilen mit Zeitmarken/);
 assert.doesNotMatch(ui,/type="number"/);
 const wrongPack={objectKey:'wrong-recording.mp3',lyrics:'some lyrics',cues:[]};
 assert.deepEqual(threeVerifiedHeardLyricQuestions(wrongPack,getCuratedMusicByAssignment('A2-10.27')),[]);
});
