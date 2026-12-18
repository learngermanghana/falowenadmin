import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CURATED_MUSIC_DAYS, getCuratedMusicByAssignment, getCuratedMusicForSession } from '../src/data/curatedLessonMusic.js';
import { getReusableMusicQuestions } from '../src/data/reusableMusicQuestions.js';
import { getReusableSongDraft } from '../src/data/reusableMusicSongbook.js';

test('only selected approved R2 music songs activate in teaching slides and attendance', () => {
  const published=CURATED_MUSIC_DAYS.filter(item=>item.status==='published');
  assert.deepEqual(published.map(x=>x.assignmentKey),['B1-7.22', 'B1-1.3', 'B1-7.21', 'B1-6.18', 'B1-2.6', 'A1-5', 'A1-12.1', 'B1-5.14', 'A1-4', 'B1-4.13', 'A1-0.2', 'A1-1.1', 'B1-4.12', 'B1-4.10', 'B1-6.20', 'B1-6.19', 'A1-2', 'A1-3.5', 'A1-3.6', 'A1-4.7', 'A1-9', 'A1-13', 'A1-14.1', 'A2-3.8', 'A2-4.10', 'A2-4.11', 'A2-9.23', 'A2-9.24', 'A2-10.27', 'A2-9.25', 'C1 6', 'C1 7', 'B2-1.2', 'A2-7.18']);
  for(const item of published){
    if (item.discover) {
      assert.ok(['A1-3.5','A1-4.7'].includes(item.assignmentKey));
      assert.equal(item.audioUrl,undefined);
      assert.equal(item.objectKey,undefined);
    } else {
      assert.ok(item.audioUrl.startsWith('https://www.falowen.app/api/music?track='));
      assert.ok(item.objectKey.startsWith('music/'));
    }
    // Approved teacher music isn't required to mention Falowen in its lyrics.
    // The lesson must still have a real, nonempty songbook transcript.
    assert.ok(getReusableSongDraft(item.assignmentKey)?.lyrics?.trim());
    if (item.assignmentKey === 'B2-1.2') {
      // This optional song stage uses a discussion prompt, not a graded quiz.
      assert.match(item.introQuestion, /getrennt.*repariert/);
      assert.equal(getReusableMusicQuestions(item.assignmentKey), null);
    } else if (item.level !== "C1") {
      assert.equal(getReusableMusicQuestions(item.assignmentKey).questions.length,3);
    }
    assert.equal(getCuratedMusicForSession({level:item.level,day:item.day}),item);
    assert.equal(getCuratedMusicByAssignment(item.assignmentKey),item);
  }
  assert.equal(getCuratedMusicByAssignment('A2-10.26'),null);
  assert.ok(CURATED_MUSIC_DAYS.some(item=>item.status==='planned'));
});

test('attendance uses R2 for curated lessons without waiting on a catalog or falling back to GitHub', () => {
 const source=readFileSync(new URL('../src/pages/CheckinDisplayPage.jsx',import.meta.url),'utf8');
 assert.match(source,/getCuratedMusicForSession/);
 assert.match(source,/if \(curatedDayMusic\)/);
 assert.match(source,/nativePlayback: true/);
 assert.match(source,/src: curatedDayMusic\.audioUrl, objectKey: curatedDayMusic\.objectKey/);
 assert.doesNotMatch(source,/\[publishedDayMusic\.track, \.\.\.pianoPlaylist\]/);
 const player=readFileSync(new URL('../src/utils/pianoAudio.js',import.meta.url),'utf8');
 assert.match(player,/const nativePlayback = tracks\.every\(track => track\.nativePlayback === true\)/);
 assert.match(player,/if \(!nativePlayback\) audio\.crossOrigin/);
 assert.match(player,/onTimeUpdate/);
 assert.match(player,/player\.source\?\.disconnect\(\)/);
});

test('A1 presenter adds exactly a selected-day music stage and A2 uses approved R2 music', () => {
 const a1=readFileSync(new URL('../src/components/A1GrammarPresenter.jsx',import.meta.url),'utf8');
 const a2=readFileSync(new URL('../src/data/a2Day18BankMusic.js',import.meta.url),'utf8');
 const music=readFileSync(new URL('../src/components/PublishedSongLessonStage.jsx',import.meta.url),'utf8');
 assert.match(a1,/getCuratedMusicByAssignment\(slide\.assignmentId\)/);
 assert.match(a1,/stage\.type === "published-music"/);
 assert.match(a2,/A2_DAY_18_MUSIC_RECORDING/);
 assert.doesNotMatch(a2,/getReusableSongDraft|getReusableMusicQuestions/);
 assert.match(music,/publishedLyricsOnly[^\n]*lyrics:/);
 assert.doesNotMatch(a2,/youtubeId:\s*"/);
 assert.match(music,/Hören · Liedtext verstehen · Sprechen/);
 assert.match(music,/view==='lyrics'/);
 assert.match(music,/view==='questions'/);
 assert.match(music,/<SongListeningQuiz/);
 assert.match(music,/onError/);
});

test('attendance dynamically matches existing R2 uploads while retaining curated A2 Day 18 and unchanged lyrics', () => {
 const page = readFileSync(new URL('../src/pages/CheckinDisplayPage.jsx', import.meta.url),'utf8');
 assert.match(page,/if \(curatedDayMusic\) return/);
 assert.match(page,/waitingRoomDiscoveredMusicTrack\(data/);
 assert.match(page,/src: curatedDayMusic\.audioUrl, objectKey: curatedDayMusic\.objectKey/);
 assert.match(page,/could not be identified uniquely/);
 assert.doesNotMatch(page,/getReusableSongDraft\('A2-7\.19'\).*lyrics\s*=/);
});

test("curated Day 21 and Day 22 songs use the new uploaded R2 audio instead of obsolete health music",()=>{
  const day21=getCuratedMusicForSession({level:"A1",day:21});
  const day22=getCuratedMusicForSession({level:"A1",day:22});
  assert.equal(day21.assignmentKey,"A1-13");
  assert.equal(day21.title,"Bina, tut mir leid");
  assert.equal(day21.objectKey,"music/a1/day-21/Bina, tut mir leid.mp3");
  assert.equal(day22.assignmentKey,"A1-14.1");
  assert.equal(day22.title,"Ich brauche einen Termin");
  assert.equal(day22.objectKey,"music/a1/day-22/Ich brauche einen Termin.mp3");
  assert.notEqual(day22.trackId,"a1-day-22-health");
  for(const song of [day21,day22]){
    const match=song.trackId.match(/^r2-a1-day-(\d+)-b64_([A-Za-z0-9_-]+)$/);
    assert.ok(match,song.trackId);
    assert.equal(Number(match[1]),song.day);
    assert.equal(Buffer.from(match[2],"base64url").toString("utf8"),song.objectKey.split("/").at(-1));
    assert.equal(song.audioUrl,"https://www.falowen.app/api/music?track="+song.trackId);
  }
});


test('A2 Day 23 school cycling song is linked to the exact uploaded recording with no invented timing', () => {
  const track = getCuratedMusicByAssignment('A2-9.23');
  const song = getReusableSongDraft('A2-9.23');
  assert.equal(track?.day, 23);
  assert.equal(track?.objectKey, 'music/a2/day-23/Fahrrad zur Schule.mp3');
  assert.equal(track?.title, 'Fahrrad zur Schule');
  assert.equal(track?.trackId, 'r2-a2-day-23-b64_RmFocnJhZCB6dXIgU2NodWxlLm1wMw');
  assert.equal(Buffer.from(track.trackId.split('b64_')[1], 'base64url').toString('utf8'), 'Fahrrad zur Schule.mp3');
  assert.match(song.lyrics, /Weil ich die Umwelt schützen will/);
  assert.match(song.lyrics, /Wenn es regnet, nehme ich den Bus/);
  assert.doesNotMatch(song.lyrics, /Meine Kollegin wartet schon im Büro/);
  const sung = song.lyrics.split(String.fromCharCode(10)).filter(line => line.trim() && !(line.startsWith('[') && line.endsWith(']')));
  assert.equal(sung.length, 36);
  assert.equal(getReusableMusicQuestions('A2-9.23').questions[0].answer, 'Weil sie die Umwelt schützen will.');
  assert.equal(getReusableMusicQuestions('A2-9.23').questions[1].answer, 'Den Bus.');
  assert.equal(track.cues, undefined, 'Never publish guessed vocal timings');
});


test('B1 Day 18 uses the teacher-uploaded recording and matching lyrics, not Day 17', () => {
  const track = getCuratedMusicByAssignment('B1-6.18');
  const song = getReusableSongDraft('B1-6.18');
  assert.equal(track.day, 18);
  assert.equal(track.objectKey, "music/b1/day-18/Fällt durch andere Türen Licht.mp3");
  assert.equal(Buffer.from(track.trackId.split('b64_')[1], 'base64url').toString('utf8'), "Fällt durch andere Türen Licht.mp3");
  assert.equal(track.audioUrl, 'https://www.falowen.app/api/music?track=' + track.trackId);
  assert.equal(getCuratedMusicForSession({level:'B1',day:18}), track);
  assert.equal(getCuratedMusicByAssignment('B1-5.17'), null);
  assert.equal(song.title, track.title);
  assert.match(song.lyrics, /Nicht jeder Traum wird wahr/);
  assert.equal(song.lyrics.split('\n').filter(line=>line.trim()&&!line.startsWith('[')).length,26);
  assert.equal(track.cues,undefined);
});


test('B1 Day 21 uses the exact uploaded Lovers Rock recording and final songbook lyrics', () => {
  const track = getCuratedMusicByAssignment('B1-7.21');
  const song = getReusableSongDraft('B1-7.21');
  assert.equal(track.day,21);
  assert.equal(track.title,'Das ist meine Zeit');
  assert.equal(track.objectKey,'music/b1/day-21/Das ist meine Zeit.mp3');
  assert.equal(Buffer.from(track.trackId.split('b64_')[1],'base64url').toString('utf8'),'Das ist meine Zeit.mp3');
  assert.equal(track.audioUrl,'https://www.falowen.app/api/music?track='+track.trackId);
  assert.equal(getCuratedMusicForSession({level:'B1',day:21}),track);
  assert.equal(song.title,track.title);
  const sections=song.lyrics.split(/\n\n(?=\[)/).map(section=>section.split('\n').filter(line=>line.trim()&&!line.startsWith('[')));
  assert.deepEqual(sections.map(lines=>lines.length),[4,4,8,8,2]);
  assert.deepEqual(sections[1],sections[3].slice(0,4));
  assert.deepEqual(sections[1].slice(0,3),sections[3].slice(4,7));
  assert.match(song.lyrics,/Mit zwei Freunden zog ich in eine WG/);
  assert.equal(track.cues,undefined);
});


test('B1 Day 3 uses the replacement success-story recording and exact songbook', () => {
  const track = getCuratedMusicByAssignment('B1-1.3');
  const song = getReusableSongDraft('B1-1.3');
  assert.equal(track.objectKey, 'music/b1/day-03/Träume warten auf mich.mp3');
  assert.equal(track.trackId, 'r2-b1-day-03-b64_VHLDpHVtZSB3YXJ0ZW4gYXVmIG1pY2gubXAz');
  assert.equal(Buffer.from(track.trackId.split('b64_')[1], 'base64url').toString('utf8'), 'Träume warten auf mich.mp3');
  assert.equal(getCuratedMusicForSession({level:'B1',day:3}),track);
  assert.equal(song.title,track.title);
  const sections=song.lyrics.split(/\n\n(?=\[)/).map(section=>section.split('\n').filter(line=>line.trim()&&!line.startsWith('[')));
  assert.deepEqual(sections.map(section=>section.length),[4,8,8,8,2]);
  assert.deepEqual(sections[1],sections[3]);
  assert.deepEqual(sections[1].slice(0,4),sections[1].slice(4));
  assert.doesNotMatch(song.lyrics,/Meine Mühe/);
  assert.match(song.lyrics,/Ich biss die Zähne zusammen/);
  assert.equal(getReusableMusicQuestions('B1-1.3').questions.length,3);
  assert.equal(track.cues,undefined);
});

test('B1 Day 22 pins Hand in Hand and keeps the teacher’s exact arrangement', () => {
  const song=getReusableSongDraft('B1-7.22');
  const track=getCuratedMusicForSession({level:'B1',day:22});
  assert.equal(track.trackId,'r2-b1-day-22-b64_SGFuZCBpbiBIYW5kLm1wMw');
  assert.equal(track.objectKey,'music/b1/day-22/Hand in Hand.mp3');
  assert.equal(track.title,song.title);
  const sections=song.lyrics.split(/\n\n(?=\[)/).map(section=>section.split('\n').filter(line=>line.trim()&&!line.startsWith('[')));
  assert.deepEqual(sections.map(section=>section.length),[8,4,8,8,2]);
  assert.deepEqual(sections[3],[...sections[1],...sections[1]]);
  assert.equal(getReusableMusicQuestions('B1-7.22').questions.length,3);
  const player=readFileSync('src/components/LinkedPublishedSongLessonStage.jsx','utf8');
  assert.match(player,/assignmentKey==='B1-7\.22'[^\n]*\)\s*\? getCuratedMusicByAssignment/);
});
