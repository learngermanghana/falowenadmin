import test from 'node:test';
import assert from 'node:assert/strict';
import { swahiliB1Day26, SWAHILI_B1_DAY26_AUDIO_KEY } from '../src/data/swahiliB1Day26.js';
import { SWAHILI_MUSIC_TRACKS } from '../src/data/swahiliMusicTracks.js';
test('B1 Day 26 music is independent of classroom listening', () => {
 const music = swahiliB1Day26.stages.find(s => s.id === 'music');
 assert.equal(music.type, 'music');
 assert.equal(music.title, "Tulia, Tafuta Suluhisho");
 assert.equal(music.audio, SWAHILI_MUSIC_TRACKS.find(t => t.id === 'swahili-b1-day-26'));
 assert.equal(music.audio.objectKey, 'swahili/music/B1/day-26/6Tulia, Tafuta Suluhisho.mp3');
 assert.equal(music.questions.length, 5);
 assert.ok(music.questions.some(question => question.answer.includes("kwenye simu")));
 assert.equal(swahiliB1Day26.stages.find(s => s.id === 'knowledge').listening.audioKey, SWAHILI_B1_DAY26_AUDIO_KEY);
 assert.notEqual(music.audio.objectKey, SWAHILI_B1_DAY26_AUDIO_KEY);
});
