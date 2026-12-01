import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const page = readFileSync(new URL('../src/pages/MusicStudioPage.jsx', import.meta.url), 'utf8');
const guard = page.match(/function isSupersededMusicLyrics\(key, text\) \{[\s\S]*?\n\}/)?.[0];
test('B1 Day 14 retires only the original saved draft, preserving custom edits', () => {
  assert.ok(guard);
  const check = new Function('key', 'text', 'isRetiredAdvancedMusicDraft', guard + '\nreturn isSupersededMusicLyrics(key, text);');
  const old = "[Verse 1]\nIn unserem Kurs gibt es neue Tablets.\nDer Lehrer zeigt uns digitale Übungen.\nBen vermisst die Arbeit am Papier,\nweil er sich damit besser konzentrieren kann.\n\n[Chorus]\nNicht alles Alte muss verschwinden,\nnicht alles Neue ist sofort besser.\nWir lernen, was für uns funktioniert.\n\n[Verse 2]\nWir probieren beide Methoden im Unterricht.\nOnline können wir das Hören oft wiederholen.\nAuf Papier sammeln wir unsere Gedanken.\nAm Ende nutzen wir beides gemeinsam.\n\n[Chorus]\nNicht alles Alte muss verschwinden,\nnicht alles Neue ist sofort besser.\nWir lernen, was für uns funktioniert.\n\n[Outro]\nDer Lehrer lächelt und sagt: Sehr gut.\nDie beste Methode hilft uns beim Lernen.\nBei Falowen probiere ich neue Lernwege aus.";
  assert.equal(check('B1-5.14', old, () => false), true);
  assert.equal(check('B1-5.14', old + '\\nTeacher edit', () => false), false);
  assert.equal(check('B1-5.15', old, () => false), false);
});
