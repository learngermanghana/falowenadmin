import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getStudioCourseCatalog } from "../src/utils/hoerenCourseCatalog.js";
import { getReusableSongDrafts, getReusableSongDraft, countReusableSongDrafts } from "../src/data/reusableMusicSongbook.js";
import { musicSongTeachingPackText, getReusableMusicQuestions } from "../src/data/reusableMusicQuestions.js";
import { musicLessonContext } from "../src/utils/musicCourseContext.js";

test("every canonical B2, C1 and C2 lesson has its own drafted song", () => {
  assert.equal(countReusableSongDrafts(), 168);
  const titles = new Set();
  const endings = new Set();
  for (const level of ["B2", "C1", "C2"]) {
    const lessons = getStudioCourseCatalog(level);
    const drafts = getReusableSongDrafts(level);
    assert.equal(lessons.length, 28, level + " course missing lessons");
    assert.equal(drafts.length, 28, level + " has missing song lyrics");
    assert.deepEqual(new Set(drafts.map(x => x.assignmentKey)), new Set(lessons.map(x => x.assignmentKey)), level + " assignment mismatch");
    assert.ok(new Set(drafts.map(x => x.genre)).size >= 17, level + " music genres lack range");
    for (const song of drafts) {
      assert.equal(getReusableSongDraft(song.assignmentKey), song);
      assert.ok(song.title.length > 6);
      assert.ok(song.musicStyle.startsWith(song.genre + ", "), song.assignmentKey);
      if (song.assignmentKey === "C1 1") {
        assert.equal(song.title, "Lernen mit Verstand");
        assert.match(song.lyrics, /^\[Intro\][\s\S]*\[Strophe 1\][\s\S]*\[Refrain\][\s\S]*\[Strophe 2\][\s\S]*\[Outro\]/);
      } else {
        assert.match(song.lyrics, /^\[Verse 1\][\s\S]*\[Chorus\][\s\S]*\[Verse 2\][\s\S]*\[Outro\][\s\S]+\S$/);
      }
      assert.doesNotMatch(song.lyrics, /falowen|\[\[.*\]\]/i, song.assignmentKey);
      assert.doesNotMatch(song.genre, /jazz|reggae/i);
      const words = song.lyrics.trim().split(/\s+/);
      // The existing teacher-selected extended C1 Day 4 song intentionally
      // has a bridge and final chorus, unlike the standard two-minute drafts.
      if (song.assignmentKey === "C1 4") {
        assert.equal(song.title, "Gemeinsam heißt nicht immer einig");
        assert.equal(words.length, 248);
        assert.match(song.lyrics, /\[Bridge\][\s\S]*\[Final Chorus\][\s\S]*\[Outro\]/);
        assert.equal(song.lyrics.split("\n").filter(line => line && !line.startsWith("[")).length, 46);
      } else if (song.assignmentKey === "C1 5") {
        assert.equal(song.title, "Was morgen zählt");
        assert.equal(words.length, 141);
        assert.equal(song.lyrics.split("\n").filter(line => line && !line.startsWith("[")).length, 26);
      } else if (song.assignmentKey === "C1 7") {
        // Keep the teacher's recorded arrangement rather than shortening it
        // to fit the word-count budget for generated drafts.
        assert.equal(song.title, "Reis mit Maß");
        assert.equal(words.length, 172);
        const sections = song.lyrics.split(/\n\n(?=\[)/)
          .map(section => section.split("\n").filter(line => line && !line.startsWith("[")));
        assert.deepEqual(sections.map(lines => lines.length), [4, 4, 4, 4, 2]);
        assert.deepEqual(sections[1], sections[3]);
      } else if (song.assignmentKey === "B2-1.2") {
        // This is a full recorded performance, not a two-minute draft.
        assert.equal(song.title, "Kreislauf des Lebens");
        const sections = song.lyrics.split(/\n\n(?=\[)/)
          .map(section => section.split("\n").filter(line => line && !line.startsWith("[")));
        assert.deepEqual(sections.map(lines => lines.length), [8, 4, 6, 12, 6, 4, 6, 2]);
        assert.deepEqual(sections[2], sections[4]);
        assert.deepEqual(sections[2], sections[6]);
      } else if (song.assignmentKey !== "C1 1") {
        assert.ok(words.length >= 80 && words.length <= 130, song.assignmentKey + " should sing in 2-minute mode");
      }
      const lastLine = song.lyrics.trim().split("\n").at(-1);
      assert.ok(lastLine.length >= (song.assignmentKey === "C1 1" ? 10 : 15) && lastLine.length <= 100);
      assert.ok(!endings.has(lastLine), "reused generic outro: " + lastLine);
      endings.add(lastLine);
      assert.ok(!titles.has(song.title), "reused title: " + song.title);
      titles.add(song.title);
    }
  }
  assert.equal(titles.size, 84);
});
test("advanced song packs have complete words and style but no fictitious answer key", () => {
  const lesson = getStudioCourseCatalog("C2").find(row => row.assignmentKey === "C2-1.4");
  const song = getReusableSongDraft(lesson.assignmentKey);
  assert.equal(getReusableMusicQuestions(lesson.assignmentKey), null);
  const pack = musicSongTeachingPackText(song, lesson);
  assert.match(pack, /Der Rand der Nachricht/);
  assert.ok(pack.includes(song.lyrics));
  assert.ok(pack.includes(song.musicStyle));
  assert.doesNotMatch(pack, /Answer key above|Erwartete Antwort/);
});
test("advanced story prompting does not force a happy-ending A1 structure or insert the brand", () => {
  const c2 = getStudioCourseCatalog("C2")[0];
  const context = musicLessonContext(c2, "german", "", { songStyle:"story", teacherLyricsProvided:false });
  assert.match(context, /ADVANCED ARTISTIC SONG/);
  assert.match(context, /Do not insert the brand name/);
  assert.match(context, /bittersweet ending/);
  assert.ok(!context.includes("a small practical problem and natural dialogue"));
});
test("Music Studio exposes all six levels and advanced standalone songbook downloads", () => {
  const page = readFileSync(new URL("../src/pages/MusicStudioPage.jsx", import.meta.url), "utf8");
  assert.match(page, /STUDIO_COURSE_LEVELS\.includes\(level\)/);
  assert.match(page, /falowen-a1-to-c2-168-song-lyrics-and-music-styles\.txt/);
  assert.match(page, /Download complete A1–C2 songbook/);
  const book = readFileSync(new URL("../src/data/reusableMusicSongbook.js", import.meta.url), "utf8");
  for (const level of ["B2", "C1", "C2"]) assert.match(book, new RegExp(level + ": Object"));
});
