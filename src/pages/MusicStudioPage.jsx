import { isRetiredAdvancedMusicDraft } from "../utils/supersededAdvancedMusic.js";
import { useEffect, useMemo, useRef, useState } from 'react';
import { musicRequest, musicBlob, loadSavedMusicLyrics, overwriteSavedMusicLyrics } from '../services/musicStudioService';
import { buildFalowenMusicPrompt, buildFalowenShortMusicPrompt, musicLyricLimit } from '../utils/musicGenerationPrompt.js';
import { waitingRoomMusicObjectKey } from '../utils/waitingRoomDayMusic.js';
import './MusicStudioPage.css';
import SwahiliSongDraftWorkspace from '../components/SwahiliSongDraftWorkspace.jsx';
import { getMusicDays, getMusicDayChoices, getMusicDayLabel, musicLessonContext } from '../utils/musicCourseContext.js';
import { matchingMusicEnglishDraft } from '../utils/musicEnglishDrafts.js';
import { STUDIO_COURSE_LEVELS } from '../utils/hoerenCourseCatalog.js';
import { getMusicTopicStyle, suggestLessonMusicDirection } from '../utils/musicTopicStyle.js';
import { MUSIC_PRODUCTION_PROFILES, getMusicProductionProfile } from '../utils/musicProductionProfiles.js';
import { getReusableSongDraft, getReusableSongDrafts } from '../data/reusableMusicSongbook.js';
function isSupersededMusicLyrics(key, text) {
  // Only the exact retired default is replaced; teacher edits remain intact.
  if (key === 'B1-7.22' && text === "[Verse 1]\nMia erzählt von ihrer neuen Beziehung.\nSie sagt, dass beide wenig Zeit haben.\nIhr Freund arbeitet oft am Wochenende,\nund manchmal fühlt sie sich nicht gehört.\n\n[Chorus]\nLiebe braucht mehr als schöne Worte,\nsie braucht Vertrauen und offene Ohren.\nWir sagen ehrlich, was uns wichtig ist.\n\n[Verse 2]\nAm Abend spricht Mia ruhig mit ihm.\nSie erklärt, warum gemeinsame Zeit ihr fehlt.\nEr hört zu und schlägt einen festen Abend vor,\nan dem sie ihre Handys weglegen.\n\n[Chorus]\nLiebe braucht mehr als schöne Worte,\nsie braucht Vertrauen und offene Ohren.\nWir sagen ehrlich, was uns wichtig ist.\n\n[Outro]\nNicht jeder Tag wird leicht sein.\nDoch beide wollen einander verstehen.\nBei Falowen finde ich Worte für Vertrauen und Nähe.") return true;
  if (key === 'B1-1.3' && (text === "[Verse 1]\nAls Sara ihren ersten Kurs begann,\nkonnte sie kaum einen Satz sagen.\nSie machte Fehler und schämte sich,\nobwohl sie jeden Abend fleißig übte.\n\n[Chorus]\nEin kleiner Erfolg verändert viel,\nauch wenn noch nicht alles gelingt.\nIch bleibe dran und glaube an mich.\n\n[Verse 2]\nEines Tages hielt sie einen kurzen Vortrag.\nSie zitterte, doch sie sprach bis zum Schluss.\nDie Gruppe hörte aufmerksam zu.\nDanach sagte jemand: Das hast du gut gemacht.\n\n[Chorus]\nEin kleiner Erfolg verändert viel,\nauch wenn noch nicht alles gelingt.\nIch bleibe dran und glaube an mich.\n\n[Outro]\nSara ging lächelnd nach Hause.\nSie wusste, dass Übung wirklich hilft.\nMit Falowen wachsen meine Sätze und mein Mut." || text === "[Verse 1]\nIch hatte einen großen Traum,\ndoch viele glaubten an mich kaum.\nIch musste oft von vorne anfangen,\ndoch ich ließ den Kopf nicht hängen.\n\n[Chorus]\nWo ein Wille ist, ist auch ein Weg,\nauch wenn mir vieles im Wege steht.\nIch gebe nicht auf, ich glaube an mich,\ndenn meine Träume warten auf mich.\n\n[Verse 2]\nIch ging durch Höhen und Tiefen,\nwährend andere noch schliefen.\nIch biss die Zähne zusammen,\nauch wenn neue Zweifel kamen.\n\nIch sprang über meinen Schatten,\nstatt auf bessere Zeiten zu warten.\nIch nahm mein Leben selbst in die Hand,\nbis ich endlich meinen Weg fand.\n\n[Chorus]\nWo ein Wille ist, ist auch ein Weg,\nauch wenn mir vieles im Wege steht.\nIch gebe nicht auf, ich glaube an mich,\ndenn meine Träume warten auf mich.\n\nMeine Mühe hat sich ausgezahlt,\nich habe nie den Mut verloren.\nHeute bin ich stolz auf mich,\ndas ist meine Erfolgsgeschichte.\n\n[Outro]\nOh, jeder Traum hat seinen Preis,\ndoch wer nicht aufgibt, kommt ans Ziel.")) return true;
  if (key === 'B1-5.14' && text === "[Verse 1]\nIn unserem Kurs gibt es neue Tablets.\nDer Lehrer zeigt uns digitale Übungen.\nBen vermisst die Arbeit am Papier,\nweil er sich damit besser konzentrieren kann.\n\n[Chorus]\nNicht alles Alte muss verschwinden,\nnicht alles Neue ist sofort besser.\nWir lernen, was für uns funktioniert.\n\n[Verse 2]\nWir probieren beide Methoden im Unterricht.\nOnline können wir das Hören oft wiederholen.\nAuf Papier sammeln wir unsere Gedanken.\nAm Ende nutzen wir beides gemeinsam.\n\n[Chorus]\nNicht alles Alte muss verschwinden,\nnicht alles Neue ist sofort besser.\nWir lernen, was für uns funktioniert.\n\n[Outro]\nDer Lehrer lächelt und sagt: Sehr gut.\nDie beste Methode hilft uns beim Lernen.\nBei Falowen probiere ich neue Lernwege aus.") return true;
  if (key === 'B1-6.20' && text === "[Verse 1]\nMein Bruder möchte Krankenpfleger werden.\nEr hat im Krankenhaus ein Praktikum gemacht.\nSeitdem interessiert er sich dafür,\nwelche Ausbildung und Prüfungen notwendig sind.\n\n[Chorus]\nEin Beruf beginnt mit einer Frage,\nund aus der Frage wird ein Plan.\nWir lernen jeden Schritt auf diesem Weg.\n\n[Verse 2]\nEr besucht einen Informationstag in der Schule.\nEine Lehrerin erklärt die Aufnahmebedingungen.\nDann spricht er mit einer jungen Pflegerin,\ndie gerade ihre Ausbildung beendet hat.\n\n[Chorus]\nEin Beruf beginnt mit einer Frage,\nund aus der Frage wird ein Plan.\nWir lernen jeden Schritt auf diesem Weg.\n\n[Outro]\nJetzt sammelt mein Bruder seine Unterlagen.\nIm nächsten Monat will er sich bewerben.\nBei Falowen stelle ich Fragen zu Ausbildung und Beruf.") return true;
  return (key === 'A2-6.15' && (text.includes('Wir spielen Basketball im Park.') || text.includes('Mein Lieblingslied, mein Lieblingsort,'))) || isRetiredAdvancedMusicDraft(key, text) || (key === 'A2-4.10' && (text.includes('Wir besuchen heute eine neue Stadt.') || text.includes('Links ist ein Platz, rechts ein Café'))) ||
    (key === 'A2-3.8' && (text.includes('Im Restaurant ist heute viel los.') || text.includes('Wir haben einen Tisch am Fenster reserviert'))) ||
    (key === 'A1-0.2' && text.includes('Mein Name ist Lena, hallo!') && text.includes('Ich sage: L-E-N-A.')) ||
    (key === 'A1-1.1' && text.includes('Ich bin Ali, du bist Mia.') && text.includes('Ich lerne Deutsch am Morgen.')) ||
    (key === 'A1-1.3' && text.includes('Karim sagt: Das ist Bello.') && text.includes('Hallo, ich heiße Sara.')) ||
    (key === 'A1-2.3' && text.includes('Am Sonntag bin ich zu Hause.') && text.includes('Mein Vater liest ein Buch.')) ||
    (key === 'A1-2' && text.includes('Ich heiße Sam.') && text.includes('Wie ist deine Nummer?')) ||
    (key === 'A2-9.23' && text.includes('Meine Kollegin wartet schon im Büro.') && text.includes('Wie kommst du heute zur Arbeit?')) ||
    (key === 'A2-9.24' && text.includes('Mia sucht ein Zimmer in der Altstadt.') && text.includes('Wir buchen, packen und freuen uns.')) ||
    (key === 'A2-9.25' && text.includes('Früher bin ich sehr spät aufgestanden.') && text.includes('Morgens Zeit, am Abend Ruhe,'));
}

import { musicSongTeachingPackText } from '../data/reusableMusicQuestions.js';
import ReusableMusicQuestions from '../components/ReusableMusicQuestions.jsx';
import MusicLyricsVideoStudio from '../components/MusicLyricsVideoStudio.jsx';
import { falowenMusicFileName } from '../utils/musicExportNames.js';
const PRESETS = {
  welcome: 'A gentle Falowen welcome song for German learners before their Zoom class. Encourage learners not to give up: Gemeinsam schaffen wir das / Together we can. Bilingual German and English. Acoustic guitar only, one smooth warm male voice, relaxed Afro-soul feel, quiet and reassuring, no backing singers.',
  vocabulary: 'An original, emotionally believable contemporary song for adult German learners, with a real scene, natural conversation and an expressive melodic chorus rather than a rhyme drill. Preserve simple CEFR German, but make the songwriting and production mature. Warm acoustic guitar, smooth male lead voice and an uncluttered arrangement.',
  instrumental: 'An original intimate fingerstyle acoustic guitar instrumental for adult listeners, with a flowing Dadd9 – A/C# – Bm7 – Gmaj7 chord progression, beautiful natural acoustic tone, expressive melody, evolving dynamics and a resolved outro. Warm, calm, unhurried. No vocals, lyrics or drums.',
  acoustic: 'An original emotional singer-songwriter pop song with warm acoustic guitar, expressive piano chords, one rich adult lead voice, natural storytelling and a moving chorus. Clear German with musical phrasing rather than childish rhymes.',
};
function MusicDayOptions({ level, days, includeTopic = false }) {
  const options = (groups) => groups.map(group => (
    <option key={group.day} value={group.day}>{getMusicDayLabel(group, level, includeTopic)}</option>
  ));
  return getMusicDayChoices(level, days).map(group => group.label
    ? <optgroup key={group.label} label={group.label}>{options(group.days)}</optgroup>
    : options(group.days));
}
function GermanMusicStudio({ allowSwahili }) {
  const [studioTab, setStudioTab] = useState('generator');
  const [animationLanguage,setAnimationLanguage]=useState('german');
  const [swahiliAnimationDraft,setSwahiliAnimationDraft]=useState(null);
  function openSwahiliAnimation(draft){setSwahiliAnimationDraft(draft);setAnimationLanguage('swahili');setStudioTab('video');}
  const [composerTab, setComposerTab] = useState('prompt');
  const [courseMode, setCourseMode] = useState('course');
  const [level, setLevel] = useState('A1');
  const [day, setDay] = useState('1');
  const [assignment, setAssignment] = useState('');
  const [language, setLanguage] = useState('bilingual');
  const [focus, setFocus] = useState('');
  const days = useMemo(() => getMusicDays(level), [level]);
  const selectedDay = days.find(group => String(group.day) === day) || days[0];
  const lesson = selectedDay?.lessons.find(entry => entry.assignmentKey === assignment) || selectedDay?.lessons[0];
  const [brief, setBrief] = useState(PRESETS.vocabulary);
  const [promptMode, setPromptMode] = useState('short');
  const [shortPrompt, setShortPrompt] = useState(() => {
    try { return localStorage.getItem('falowen-music-short-prompt') || 'Create a hip-hop song with an Afrobeats feel.'; }
    catch { return 'Create a hip-hop song with an Afrobeats feel.'; }
  });
  const [directionOverride, setDirectionOverride] = useState(null);
  const [advancedSavedPromptOverride, setAdvancedSavedPromptOverride] = useState("");
  useEffect(() => {
    try { localStorage.setItem('falowen-music-short-prompt', shortPrompt); } catch { /* Optional device-only draft. */ }
  }, [shortPrompt]);
  const [styleMode, setStyleMode] = useState('auto');
  const [productionProfile, setProductionProfile] = useState('auto');
  // Prewritten A1–C2 lyrics are selected from the local dictionary; edits are
  // scoped by assignment so changing lessons never reuses the wrong lyrics.
  const [lyricsOverrides, setLyricsOverrides] = useState({});
  const [savedLyrics, setSavedLyrics] = useState({});
  const [loadingLyrics, setLoadingLyrics] = useState(false);
  const [savingLyrics, setSavingLyrics] = useState(false);
  const [lyricsNotice, setLyricsNotice] = useState('');
  const [customLyrics, setCustomLyrics] = useState('');
  const [copyStatus, setCopyStatus] = useState('');
  const draft = courseMode === 'course' ? getReusableSongDraft(lesson?.assignmentKey) : null;
  const assignmentKey = lesson?.assignmentKey || '';
  const isAdvancedSavedSong = courseMode === 'course' && ['B2','C1','C2'].includes(level) && !!draft;
  const simpleSavedPrompt = isAdvancedSavedSong
    ? (advancedSavedPromptOverride || draft.musicStyle)
    : shortPrompt;
  // A previous saved short Day 7 draft must not mask the newly approved recording lyrics.
  // Preserve other saved teacher edits; the owner can permanently overwrite the stale draft.
  const obsoleteDay7Draft = assignmentKey === 'A1-3' &&
    (savedLyrics[assignmentKey] || '').includes('Auf dem Markt sehe ich Äpfel.');
  const obsoleteDay9Draft = assignmentKey === 'A1-5' &&
    (savedLyrics[assignmentKey] || '').includes('Im Garten steht ein Hund.');
  const obsoleteDay8Draft = assignmentKey === 'A1-4' &&
    (/Im Kurs sitzt mein Freund Sam\.|Vielleicht sprichst du es auch|Ich wohne jetzt in Berlin\./.test(savedLyrics[assignmentKey] || ''));
  const supersededWeekendLyrics = assignmentKey === 'A2-8.21' && (savedLyrics[assignmentKey] || '').startsWith('[Verse 1]\nAm Freitag fragen wir');
  const supersededA2Day22Draft = assignmentKey === 'A2-8.22' &&
    (savedLyrics[assignmentKey] || '').includes('Am Montag habe ich einen Deutschkurs.');
  const obsoleteA1Day10Draft = assignmentKey === 'A1-6' &&
    (savedLyrics[assignmentKey] || '').includes('Im Bus liegt eine Tasche.');
  const obsoleteA1Day11Draft = assignmentKey === 'A1-7' &&
    (savedLyrics[assignmentKey] || '').includes('Um sieben stehe ich auf.');
  const obsoleteA1Day12Draft = assignmentKey === 'A1-8' &&
    (savedLyrics[assignmentKey] || '').includes('Mein Handy zeigt sechzehn Uhr.');
  const obsoleteA1Day16Draft = assignmentKey === "A1-9" && savedLyrics[assignmentKey] === "[Verse 1]\nIm Restaurant sehe ich die Karte.\nDer Kellner fragt: Was möchten Sie?\nIch sage: Eine Suppe, bitte.\nAber kein Fleisch für mich.\n\n[Chorus]\nIch möchte Suppe, keinen Fisch.\nIch trinke Wasser, keinen Saft.\nSo bestelle ich mein Essen.\n\n[Verse 2]\nMia isst gern Reis und Gemüse.\nSie mag heute keinen Kuchen.\nDer Kellner bringt uns alles.\nWir sagen: Vielen Dank!\n\n[Chorus]\nIch möchte Suppe, keinen Fisch.\nIch trinke Wasser, keinen Saft.\nSo bestelle ich mein Essen.\n\n[Outro]\nDas Essen schmeckt uns sehr.\nWir kommen morgen wieder.\nMit Falowen kann ich Essen bestellen.";
  const obsoleteA1Day17Draft = assignmentKey === 'A1-11' &&
    (savedLyrics[assignmentKey] || '').includes('Ich suche den Bahnhof.');
  const obsoleteA1Day18Draft = assignmentKey === 'A1-12.1' &&
    (['Er liegt nicht auf dem Tisch.', 'Ich möchte heute einkaufen gehen'].some(line => (savedLyrics[assignmentKey] || '').includes(line)));
  const obsoleteA1Day21Draft = assignmentKey === 'A1-13' &&
    (savedLyrics[assignmentKey] || '').includes('Ich schaue aus dem Fenster.');
  const obsoleteA1Day22Draft = assignmentKey === 'A1-14.1' &&
    ((savedLyrics[assignmentKey] || '').includes('Am Morgen rufe ich Mia an.') || (savedLyrics[assignmentKey] || '').includes('Mein Kopf tut weh, mein Hals ist rot.'));
  const lyrics = courseMode === 'course'
    ? Object.prototype.hasOwnProperty.call(lyricsOverrides, assignmentKey)
      ? lyricsOverrides[assignmentKey]
      : Object.prototype.hasOwnProperty.call(savedLyrics, assignmentKey) && savedLyrics[assignmentKey] && !obsoleteDay7Draft && !obsoleteDay9Draft && !obsoleteDay8Draft && !supersededWeekendLyrics && !supersededA2Day22Draft && !obsoleteA1Day10Draft && !obsoleteA1Day11Draft && !obsoleteA1Day12Draft && !obsoleteA1Day16Draft && !obsoleteA1Day17Draft && !obsoleteA1Day18Draft && !obsoleteA1Day21Draft && !obsoleteA1Day22Draft && !isSupersededMusicLyrics(assignmentKey, savedLyrics[assignmentKey] || '')
        ? savedLyrics[assignmentKey] : draft?.lyrics || ''
    : customLyrics;
  const setLyrics = next => {
    if (courseMode === 'course' && assignmentKey) {
      setLyricsOverrides(previous => ({ ...previous, [assignmentKey]: next }));
    } else setCustomLyrics(next);
  };
  const savedText = Object.prototype.hasOwnProperty.call(savedLyrics, assignmentKey)
    ? savedLyrics[assignmentKey] || draft?.lyrics || '' : draft?.lyrics || '';
  const dirtyLyrics = courseMode === 'course' && !!assignmentKey && lyrics !== savedText;
  const trackTitle = draft?.title || lesson?.germanTitle || 'Falowen Music';
  const englishDraft = courseMode === 'course' ? matchingMusicEnglishDraft(assignmentKey, lyrics) : null;
  const [mode, setMode] = useState('song');
  const [durationSeconds, setDurationSeconds] = useState(150);
  const [vocalMode, setVocalMode] = useState('voice');
  const [backingLevel, setBackingLevel] = useState('very-soft');
  const [songStyle, setSongStyle] = useState('story');
  const [storyIdea, setStoryIdea] = useState('');
  const [lyricTreatment, setLyricTreatment] = useState('exact');
  const rewriteFromLyrics = courseMode === 'course' && vocalMode === 'voice' && songStyle === 'story' && lyricTreatment === 'story-source';
  const selectedProduction = getMusicProductionProfile(productionProfile);
  const effectiveBrief = styleMode === 'auto' && courseMode === 'course'
    ? suggestLessonMusicDirection(lesson, {
        instrumental: vocalMode === 'instrumental',
        preferredStyle: draft?.musicStyle || '',
      })
    : brief;
  const productionBrief = directionOverride ?? (productionProfile === 'auto' ? effectiveBrief : selectedProduction.direction);
  const context = courseMode === 'course' ? musicLessonContext(lesson, language, focus, {
    songStyle: vocalMode === 'voice' ? songStyle : 'vocabulary',
    storyIdea,
    teacherLyricsProvided: vocalMode === 'voice' && Boolean(lyrics.trim()),
    rewriteFromLyrics,
    instrumentalOnly: vocalMode === 'instrumental',
  }) : '';
  const [status, setStatus] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const lock = useRef(false), audioUrl = useRef(null);
  useEffect(() => {
    if (courseMode !== 'course' || !assignmentKey) return undefined;
    let active = true;
    setLoadingLyrics(true);
    setLyricsNotice('');
    loadSavedMusicLyrics(assignmentKey).then(async data => {
      if (!active) return;
      setSavedLyrics(previous => ({ ...previous, [assignmentKey]: data.found ? data.lyrics : '' }));
      const superseded = data.found && isSupersededMusicLyrics(assignmentKey, data.lyrics);
      // The owner explicitly requested overwriting A2 Day 10 with the complete
      // approved Traveller text. Only this key is migrated; all other keys
      // continue to preserve custom cloud edits.
      const approvedDay10 = assignmentKey === 'A2-4.10' ? getReusableSongDraft(assignmentKey)?.lyrics : '';
      if (approvedDay10 && data.lyrics !== approvedDay10) {
        setLyricsOverrides(previous => ({ ...previous, [assignmentKey]: approvedDay10 }));
        try {
          const saved = await overwriteSavedMusicLyrics(assignmentKey, approvedDay10);
          if (!active) return;
          setSavedLyrics(previous => ({ ...previous, [assignmentKey]: saved.lyrics }));
          setLyricsNotice('A2 Day 10 Traveller lyrics overwritten with the approved recording text and saved to the cloud.');
          return;
        } catch (error) {
          if (!active) return;
          setLyricsNotice('Approved Traveller lyrics are loaded, but the cloud overwrite failed: ' + error.message + '. Click Overwrite Lyrics as the Music Studio owner to retry.');
          return;
        }
      }
      if (superseded) {
        const updated = getReusableSongDraft(assignmentKey)?.lyrics;
        if (updated) {
          setLyricsOverrides(previous => Object.prototype.hasOwnProperty.call(previous, assignmentKey)
            ? previous : { ...previous, [assignmentKey]: updated });
          setLyricsNotice('New approved course lyrics are loaded. The cloud still holds the older draft. Click Overwrite Lyrics to save this new version permanently.');
        }
      }
    }).catch(error => {
      if (active) setLyricsNotice('Could not check the saved lyrics: ' + error.message);
    }).finally(() => { if (active) setLoadingLyrics(false); });
    return () => { active = false; };
  }, [assignmentKey, courseMode]);
  async function overwriteLyrics(replacementLyrics = null) {
    const text = typeof replacementLyrics === 'string' ? replacementLyrics : lyrics;
    if (courseMode !== 'course' || !assignmentKey || savingLyrics || loadingLyrics || !text.trim()) return;
    const key = assignmentKey;
    setSavingLyrics(true);
    setLyricsNotice('');
    try {
      const data = await overwriteSavedMusicLyrics(key, text);
      setSavedLyrics(previous => ({ ...previous, [key]: data.lyrics }));
      setLyricsOverrides(previous => ({ ...previous, [key]: data.lyrics }));
      setLyricsNotice('Lyrics overwritten and saved for ' + key + '. They will be reused after refresh and appear as a course draft on Falowen Music.');
    } catch (error) {
      setLyricsNotice('Lyrics were NOT saved: ' + error.message);
    } finally {
      setSavingLyrics(false);
    }
  }
  useEffect(() => {
    // New dictionary topics must not accidentally inherit "rewrite from source"
    // from the previous song: prewritten lyrics default to exact playback.
    setLyricTreatment('exact');
    setAdvancedSavedPromptOverride("");
    setCopyStatus('');
    setDirectionOverride(null);
  }, [assignmentKey, level, courseMode]);
  useEffect(() => { let active = true;
    musicRequest().then(s => { if (active) setStatus(s); }).catch(e => { if (active) setError(e.message); });
    return () => { active = false; if (audioUrl.current) URL.revokeObjectURL(audioUrl.current); };
  }, []);
  useEffect(() => {
    const warn = event => { if (busy || result) { event.preventDefault(); event.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [busy, result]);
  function downloadLyricsText(content, filename) {
    const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function saveCurrentLyrics() {
    const text = draft
      ? musicSongTeachingPackText({ ...draft, lyrics, musicStyle: productionBrief }, lesson)
      : `FALOWEN MUSIC\nTitle: ${trackTitle}\n\nMUSIC STYLE\n${productionBrief}\n\nLYRICS\n${lyrics}`;
    downloadLyricsText(text, falowenMusicFileName(lesson, trackTitle, 'txt'));
  }
  function exportCompleteSongbook() {
    const text = STUDIO_COURSE_LEVELS.map(songLevel => {
      const entries = getMusicDays(songLevel).flatMap(group => group.lessons);
      const songs = getReusableSongDrafts(songLevel);
      const content = songs.map(song => musicSongTeachingPackText(song,
        entries.find(entry => entry.assignmentKey === song.assignmentKey)))
        .join('\n\n' + '='.repeat(70) + '\n\n');
      return `FALOWEN MUSIC · ${songLevel} · ${songs.length} ORIGINAL SONGS\n\n${content}`;
    }).join('\n\n' + '#'.repeat(70) + '\n\n');
    downloadLyricsText(text, 'falowen-a1-to-c2-168-song-lyrics-and-music-styles.txt');
  }
  function exportLevelSongbook() {
    if (!STUDIO_COURSE_LEVELS.includes(level)) return;
    const entries = days.flatMap(group => group.lessons);
    const contents = getReusableSongDrafts(level).map(song => {
      const lessonEntry = entries.find(entry => entry.assignmentKey === song.assignmentKey);
      return musicSongTeachingPackText(song, lessonEntry);
    }).join('\n\n' + '='.repeat(70) + '\n\n');
    downloadLyricsText(contents, `falowen-${level.toLowerCase()}-complete-songbook-lyrics-and-styles.txt`);
  }
  async function copyDraftStyle() {
    try {
      await navigator.clipboard.writeText(productionBrief);
      setCopyStatus('Music style copied.');
    } catch {
      setCopyStatus('Copy unavailable in this browser; download the song text instead.');
    }
  }
  async function copyDraftLyrics() {
    try {
      await navigator.clipboard.writeText(lyrics);
      setCopyStatus('Lyrics copied.');
    } catch {
      setCopyStatus('Copy unavailable in this browser; download the lyrics text instead.');
    }
  }
  async function generate(event, source = 'advanced') {
    event.preventDefault();
    if (lock.current) return;
    lock.current = true; setBusy(true); setError('');
    try {
      const simple = source === 'simple';
      const usingLessonLyrics = simple ? composerTab === 'saved' : courseMode === 'course';
      const generationMode = simple ? 'song' : mode;
      // Simple generation sends only the prompt plus explicitly selected lyrics.
      const prompt = simple
        ? buildFalowenShortMusicPrompt({
            brief: usingLessonLyrics ? simpleSavedPrompt : shortPrompt, lyrics: usingLessonLyrics ? lyrics : '',
            mode: 'song', durationSeconds: 150, vocalMode: 'voice', lyricTreatment: 'exact',
          })
        : promptMode === 'short'
          ? buildFalowenShortMusicPrompt({ brief: shortPrompt, lyrics: vocalMode === 'instrumental' ? '' : lyrics,
              mode, durationSeconds, vocalMode, lyricTreatment: rewriteFromLyrics ? 'story-source' : 'exact' })
          : buildFalowenMusicPrompt({ brief: productionBrief, context, lyrics: vocalMode === 'instrumental' ? '' : lyrics, mode, durationSeconds, vocalMode, backingLevel,
              lyricTreatment: rewriteFromLyrics ? 'story-source' : 'exact', productionProfile });
      const data = await musicRequest({ mode: generationMode, requestId: crypto.randomUUID(), prompt });
      const url = URL.createObjectURL(musicBlob(data));
      if (audioUrl.current) URL.revokeObjectURL(audioUrl.current);
      audioUrl.current = url;
      const generatedTitle = simple && !usingLessonLyrics ? 'Falowen Music' : trackTitle;
      setResult({ url, title: generatedTitle, isFreeform: simple && !usingLessonLyrics, level: usingLessonLyrics ? level : '',
        day: usingLessonLyrics ? lesson?.day : undefined, lyrics: data.lyrics,
        filename: usingLessonLyrics && lesson
          ? falowenMusicFileName(lesson, generatedTitle, 'mp3') : 'falowen-custom-music.mp3' });
      setStatus(s => ({ ...s, ...data, audio: undefined, lyrics: undefined }));
    } catch (e) { setError(e.message); }
    finally { lock.current = false; setBusy(false); musicRequest().then(setStatus).catch(() => {}); }
  }
  const cents = mode === 'clip' ? 4 : 8;
  const capped = status && (status.dailyCents + cents > status.limits.dailyCents || status.monthlyCents + cents > status.limits.monthlyCents);
  const simpleCapped = status && (status.dailyCents + 8 > status.limits.dailyCents || status.monthlyCents + 8 > status.limits.monthlyCents);
  const simpleReady = Boolean(status?.ready) && !simpleCapped && !busy && Boolean((composerTab === 'saved' ? simpleSavedPrompt : shortPrompt).trim()) &&
    (composerTab === 'prompt' || Boolean(lyrics.trim()));
  return <main className="music-studio music-studio-simple">
    <header className="music-simple-header">
      <p className="music-eyebrow">FALOWEN · MUSIC STUDIO</p>
      <h1>{studioTab==='video'?'Animation Studio':studioTab==='swahili'?'Kiswahili lyrics library':'Create music'}</h1>
      <p>{studioTab==='video'?'Select a language and song, then animate and export locally.':studioTab==='swahili'?'Prepare lesson songs and open them in Animation Studio.':'Write a prompt or choose saved lesson lyrics.'}</p>
    </header>
    <div className="music-studio-tabs" role="tablist" aria-label="Falowen Music workspaces">
      <button id="music-generator-tab" type="button" role="tab" aria-controls="music-generator-panel"
        aria-selected={studioTab === 'generator'} className={studioTab === 'generator' ? 'is-active' : ''}
        onClick={() => setStudioTab('generator')}>Music Generator</button>
      <button id="music-video-tab" type="button" role="tab" aria-controls="music-video-panel"
        aria-selected={studioTab === 'video'} className={studioTab === 'video' ? 'is-active' : ''}
        onClick={() => setStudioTab('video')}>Animation Studio</button>
      {allowSwahili && <button id="music-swahili-tab" type="button" role="tab" aria-controls="music-swahili-panel"
        aria-selected={studioTab === "swahili"} className={studioTab === "swahili" ? "is-active" : ""}
        onClick={() => setStudioTab("swahili")}>Kiswahili Lyrics</button>}
    </div>
    {/* Keep both workspaces mounted so drafts and generated audio survive tab changes. */}
    <div id="music-generator-panel" role="tabpanel" aria-labelledby="music-generator-tab"
      style={{ display: studioTab === 'generator' ? undefined : 'none' }}>
    <section className="music-simple-shell" aria-label="Create your song">
      <form onSubmit={event => generate(event, 'simple')} className="music-simple-form">
        <div className="music-create-tabs" role="tablist" aria-label="Music creation modes">
          <button id="music-prompt-tab" type="button" role="tab" aria-controls="music-simple-compose"
            aria-selected={composerTab === 'prompt'} className={composerTab === 'prompt' ? 'is-active' : ''}
            disabled={busy} onClick={() => setComposerTab('prompt')}>Prompt</button>
          <button id="music-saved-tab" type="button" role="tab" aria-controls="music-simple-compose"
            aria-selected={composerTab === 'saved'} className={composerTab === 'saved' ? 'is-active' : ''}
            disabled={busy} onClick={() => { setCourseMode('course'); setComposerTab('saved'); }}>Saved Lyrics</button>
        </div>
        <div id="music-simple-compose" role="tabpanel" aria-labelledby={composerTab === 'saved' ? 'music-saved-tab' : 'music-prompt-tab'}>
          {composerTab === 'saved' && <div className="music-simple-library">
            <div className="music-simple-selects">
              <div><label htmlFor="music-saved-level">Level</label>
                <select id="music-saved-level" value={level} disabled={busy} onChange={e => { setLevel(e.target.value); setDay('1'); setAssignment(''); setFocus(''); }}>
                  {STUDIO_COURSE_LEVELS.map(value => <option key={value}>{value}</option>)}
                </select>
              </div>
              <div><label htmlFor="music-saved-day">Day</label>
                <select id="music-saved-day" value={selectedDay?.day ?? ''} disabled={busy} onChange={e => { setDay(e.target.value); setAssignment(''); setFocus(''); }}>
                  <MusicDayOptions level={level} days={days} />
                </select>
              </div>
            </div>
            <label htmlFor="music-saved-lesson">Saved song / lesson</label>
            <select id="music-saved-lesson" value={lesson?.assignmentKey ?? ''} disabled={busy} onChange={e => { setAssignment(e.target.value); setFocus(''); }}>
              {(selectedDay?.lessons || []).map(entry => <option key={entry.assignmentKey} value={entry.assignmentKey}>{entry.label}</option>)}
            </select>
            {draft && <p className="music-simple-track-name">{draft.title} · {draft?.genre || getMusicTopicStyle(lesson).label}</p>}
          </div>}
          <label htmlFor="music-create-prompt">{composerTab === 'saved' ? 'Music style prompt' : 'Describe your song'}</label>
          <textarea id="music-create-prompt" rows={composerTab === 'saved' ? 3 : 6}
            maxLength={1500} required disabled={busy}
            value={composerTab === 'saved' ? simpleSavedPrompt : shortPrompt}
            onChange={e => (composerTab === 'saved' && isAdvancedSavedSong ? setAdvancedSavedPromptOverride(e.target.value) : setShortPrompt(e.target.value))}
            placeholder="A heartfelt Afro-soul song, clear German vocals, a memorable chorus and warm piano…" />
          {composerTab === 'saved' && isAdvancedSavedSong && <p className="music-note">The curated {level} arrangement is selected for this song. Edit the music style above if you want another sound. It will reset to the next lesson's arrangement when you change songs.</p>}
          {composerTab === 'saved' && <div className="music-simple-saved-editor">
            <label htmlFor="music-create-lyrics">Lyrics</label>
            <textarea id="music-create-lyrics" rows={11} maxLength={5500} disabled={busy || loadingLyrics}
              value={lyrics} onChange={e => { setLyrics(e.target.value); setCopyStatus(''); }}
              placeholder="Choose a lesson with saved lyrics or write your own." />
            <div className="music-simple-save-row">
              <span>{loadingLyrics ? 'Loading saved lyrics…' : dirtyLyrics ? 'Unsaved changes' : 'Lyrics ready'}</span>
              <button type="button" className="music-simple-save" onClick={() => overwriteLyrics()}
                disabled={busy || savingLyrics || loadingLyrics || !lyrics.trim() || !dirtyLyrics}>
                {savingLyrics ? 'Saving…' : 'Save lyrics'}
              </button>
            </div>
            {lyricsNotice && <p role="status" className="music-note">{lyricsNotice}</p>}
            {englishDraft ? <details className="music-english-translation">
              <summary>English translation · {englishDraft.count} lines</summary>
              <p>{englishDraft.source === 'machine-draft'
                ? 'Machine-assisted English draft. Review meaning before publishing or using in public videos.'
                : 'English translation of the exact German lyrics above.'}</p>
              <pre lang="en">{englishDraft.text}</pre>
            </details> : draft && lyrics.trim() && <p className="music-note">English subtitles are hidden because these German lyrics differ from the reviewed songbook text. This prevents mismatched translations.</p>}
          </div>}
        </div>
        <div className="music-simple-action">
          <button className="music-generate" disabled={!simpleReady} type="submit">
            {busy ? 'Generating your song…' : '✦ Generate music'}
          </button>
          <span>Full song · about 2½ minutes · estimated $0.08</span>
        </div>
        {busy && <p role="status" className="music-simple-message">Creating music with Google Lyria. Keep this page open; attempts do not retry automatically.</p>}
        {error && <p role="alert" className="music-error">{error}</p>}
        {simpleCapped && <p role="status" className="music-simple-message">Music budget reached for this generation. Try after the budget resets.</p>}
        {status && !status.ready && <p role="status" className="music-simple-message">Google music generation is not configured yet.</p>}
      </form>
    </section>
    <section className="music-simple-listen" aria-label="Your generated song">
      <div className="music-simple-result-head"><h2>Your music</h2><span>{result ? 'Ready to listen' : 'Your song will appear here'}</span></div>
      {result ? <>
        <p className="music-simple-result-title">{result.title}{result.day != null ? ' · ' + result.level + ' Day ' + result.day : ''}</p>
        <audio controls src={result.url} preload="metadata" />
        <a className="music-download" href={result.url} download={result.filename}>Download MP3</a>
        {result.lyrics && <details className="music-simple-generated-lyrics"><summary>Generated lyrics</summary><pre>{result.lyrics}</pre></details>}
      </> : <p className="music-simple-placeholder">Start with a prompt or choose a saved lesson song.</p>}
      <p className="music-simple-footnote">Download before leaving; generated audio is not automatically stored.</p>
      {status && <p className="music-simple-footnote">
        {'Budget: $' + (status.dailyCents / 100).toFixed(2) + ' / $0.80 today · $' +
          (status.monthlyCents / 100).toFixed(2) + ' / $5.00 this month'}
      </p>}
    </section>
    <div className="music-simple-extras">
      <details className="music-simple-extra">
        <summary>Advanced music controls</summary>
        <p className="music-simple-extra-note">Optional previews, instrumental music, lesson packs and detailed arrangements.</p>
    <div className="music-layout"><form onSubmit={event => generate(event, 'advanced')} className="music-card">
      <fieldset disabled={busy}><legend>1. Choose your lesson</legend>
        <label htmlFor="music-source">Song purpose</label><select id="music-source" value={courseMode} onChange={e => setCourseMode(e.target.value)}><option value="course">Course lesson from dictionary</option><option value="custom">Custom / class welcome</option></select>
        {courseMode === 'course' && <>
          <label htmlFor="music-level">Level</label><select id="music-level" value={level} onChange={e => { setLevel(e.target.value); setDay('1'); setAssignment(''); setFocus(''); }}>{STUDIO_COURSE_LEVELS.map(value => <option key={value}>{value}</option>)}</select>
          <label htmlFor="music-day">{level === 'B2' ? 'Core chapter / optional lesson' : 'Course day'}</label><select id="music-day" value={selectedDay?.day ?? ''} onChange={e => { setDay(e.target.value); setAssignment(''); setFocus(''); }}><MusicDayOptions level={level} days={days} includeTopic /></select>
          <label htmlFor="music-lesson">Dictionary lesson</label><select id="music-lesson" value={lesson?.assignmentKey ?? ''} onChange={e => { setAssignment(e.target.value); setFocus(''); }}>{(selectedDay?.lessons || []).map(entry => <option key={entry.assignmentKey} value={entry.assignmentKey}>{entry.label}</option>)}</select>
          {lesson && <p className="music-lesson-summary"><strong>{lesson.coreTopic || lesson.germanTitle}</strong><br />{level === 'B2' ? lesson.germanTitle : lesson.englishTitle}<br />{level === 'B2' && lesson.coreGrammar && <><small>Grammatik: {lesson.coreGrammar}</small><br /></>}<small>{lesson.level} · {level === 'B2' ? 'Original Day' : 'Day'} {lesson.day} · {lesson.assignmentKey}{level === 'B2' ? (lesson.required ? ' · Required core chapter' : ' · Optional practice') : ''}</small></p>}
          <label htmlFor="music-language">Song language</label><select id="music-language" value={language} onChange={e => setLanguage(e.target.value)}><option value="bilingual">German + English support</option><option value="german">German only</option></select>
          <label htmlFor="music-focus">Words or grammar to practise (optional)</label><textarea id="music-focus" rows={2} maxLength={400} value={focus} onChange={e => setFocus(e.target.value)} placeholder="Add specific words or structures from your lesson" />
          <p className="music-note">The selected level, day and dictionary topic guide the song automatically. Changing lessons loads the matching prewritten lyrics and style when available. Your edits stay with that lesson while the page is open. Choosing or copying lyrics is free.</p>
        </>}
        {courseMode === 'course' && STUDIO_COURSE_LEVELS.includes(level) && <div className="music-songbook-actions" style={{ padding: 12, border: '1px solid #bfdfc3', borderRadius: 12, background: '#f0f9f0', display: 'grid', gap: 8 }}>
          <strong>Ready-to-use songbook · {getReusableSongDrafts(level).length} original songs</strong>
          <p style={{ margin: 0, fontSize: 13 }}>Select a lesson to load its original storytelling lyrics and matching music style. Reuse the text free of charge, then generate audio only when ready.</p>
          {draft && <p style={{ margin: 0, fontSize: 13 }}><strong>Selected song:</strong> {draft.title}</p>}
          <button type="button" onClick={exportLevelSongbook}>Download all {level} lyrics & music styles (.txt)</button>
          <button type="button" onClick={exportCompleteSongbook}>Download complete A1–C2 songbook · 168 songs (.txt)</button>
        </div>}
        <h2>2. Shape your song</h2>
        <label htmlFor="music-prompt-mode">Music prompt mode</label>
        <select id="music-prompt-mode" value={promptMode} onChange={e => setPromptMode(e.target.value)}>
          <option value="short">Short & editable — recommended</option>
          <option value="detailed">Detailed arrangement & production</option>
        </select>
        {promptMode === 'short' && <div className="music-short-prompt">
          <label htmlFor="music-short-prompt">Your music prompt (edit freely)</label>
          <textarea id="music-short-prompt" required rows={3} maxLength={1500} value={shortPrompt}
            onChange={e => setShortPrompt(e.target.value)}
            placeholder="Create a hip-hop song with an Afrobeats feel." />
          <p className="music-note">Your exact direction is sent with only a short duration hint and any lyrics below. No hidden chords, genre overrides, long mixing instructions or automatic lesson story are added. Your edited direction is kept on this device.</p>
        </div>}
        {promptMode === 'detailed' && <>
        <div className="music-presets">{Object.entries(PRESETS).map(([id, text]) => <button type="button" key={id} onClick={() => { setBrief(text); setStyleMode('custom'); setProductionProfile(id === 'instrumental' ? 'fingerstyle-guitar' : id === 'acoustic' ? 'guitar-piano-duet' : 'auto'); setVocalMode(id === 'instrumental' ? 'instrumental' : 'voice'); }}>{id === 'welcome' ? 'Class welcome' : id === 'vocabulary' ? 'Lesson story song' : id === 'acoustic' ? 'Acoustic guitar song' : 'Guitar instrumental'}</button>)}</div>
        {courseMode === 'course' && vocalMode === 'voice' && <>
          <label htmlFor="music-story-style">Songwriting approach</label>
          <select id="music-story-style" value={songStyle} onChange={e => setSongStyle(e.target.value)}>
            <option value="story">Natural adult storytelling — recommended</option>
            <option value="vocabulary">Vocabulary review / repetition</option>
          </select>
          {songStyle === 'story' && <>
            <label htmlFor="music-story-idea">Story situation <span>(optional)</span></label>
            <textarea id="music-story-idea" rows={2} maxLength={240} value={storyIdea} onChange={e => setStoryIdea(e.target.value)} placeholder={lesson?.assignmentKey === 'A1-14.1'
              ? 'A learner says "Mein Kopf tut weh", asks a friend for help, rests and feels better.'
              : 'For example: Two classmates solve an everyday problem using the lesson vocabulary.'} />
            <p className="music-note">Make an actual contemporary song—not a nursery rhyme or vocabulary chant. A1 still uses simple German; the emotions, melodic development, guitar and piano harmony should feel grown-up.</p>
          </>}
        </>}
        {courseMode === 'course' && <>
          <label htmlFor="music-style-mode">Music style</label>
          <select id="music-style-mode" value={styleMode} onChange={e => {
            if (e.target.value === 'custom' && styleMode === 'auto') setBrief(effectiveBrief);
            setStyleMode(e.target.value);
            setDirectionOverride(null);
          }}>
            <option value="auto">Automatically match the lesson topic — recommended</option>
            <option value="custom">Choose my own music direction</option>
          </select>
          {styleMode === 'auto' && <p className="music-note">Music genre for this lesson: <strong>{draft?.genre || getMusicTopicStyle(lesson).label}</strong>. Every lesson has a different arrangement; change the lesson to update it. Switch to custom to edit the direction.</p>}
        </>}
        <label htmlFor="music-production">Musical production & chord progression</label>
        <select id="music-production" value={productionProfile} onChange={e => { setProductionProfile(e.target.value); setDirectionOverride(null); }}>
          {MUSIC_PRODUCTION_PROFILES.map(profile => <option key={profile.id} value={profile.id}>{profile.label}</option>)}
        </select>
        <p className="music-note">{selectedProduction.description || 'Choose a production palette with its own chords, tempo, rhythm and instrumental layering.'} {productionProfile !== 'auto' ? 'This arrangement guides the model even when a lesson has an automatic genre; it does not alter your lyrics.' : 'Choose a richer arrangement without replacing the original lesson lyrics.'}</p>
        {productionProfile !== 'auto' && <details className="music-production-preview"><summary>Show chord, rhythm & instrument direction</summary><p>{selectedProduction.direction}</p></details>}
        <label htmlFor="music-brief">Music direction (fully editable)</label>
        <textarea id="music-brief" required maxLength={2000} rows={6} value={productionBrief}
          onChange={e => setDirectionOverride(e.target.value)} />
        <button type="button" className="music-reset-direction" onClick={() => setDirectionOverride(null)}
          disabled={directionOverride === null}>Reset to suggested direction</button>
        </>}
        <label htmlFor="music-voice">Vocals and instrumental balance</label><select id="music-voice" value={vocalMode} onChange={e => setVocalMode(e.target.value)}><option value="voice">Clear lead vocals (recommended)</option><option value="instrumental">Instrumental only — no singer</option></select>
        {promptMode === 'detailed' && vocalMode === 'voice' && <><label htmlFor="music-backing">Accompaniment behind the singer</label><select id="music-backing" value={backingLevel} onChange={e => setBackingLevel(e.target.value)}><option value="very-soft">Very quiet — voice upfront (recommended)</option><option value="soft">Soft — moderate accompaniment</option></select><p className="music-note">These settings guide Google’s mix; they cannot separately turn down instruments in an already-generated MP3.</p></>}
        <label htmlFor="music-lyrics">{draft ? `Prewritten lyrics · ${draft.title}` : 'Your lyrics or vocabulary draft'} <span>(editable)</span></label>
        <textarea id="music-lyrics" maxLength={5500} rows={10} value={lyrics} onChange={e => { setLyrics(e.target.value); setCopyStatus(''); }} placeholder={'[Verse 1]\\nWrite your German and English lyrics here…\\n\\n[Chorus]'} />
        {draft && <div className="music-songbook-actions" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" onClick={copyDraftLyrics}>Copy lyrics</button>
          <button type="button" onClick={copyDraftStyle}>Copy music style</button>
          <button type="button" onClick={saveCurrentLyrics}>Download lyrics + music style (.txt)</button>
          <button type="button" onClick={() => { setLyrics(draft.lyrics); setLyricTreatment('exact'); setCopyStatus('Original lyrics restored in the editor. Click Overwrite Lyrics to save this version.'); }}>Restore original in editor</button>
        </div>}
        {courseMode === 'course' && assignmentKey && <div className="music-songbook-actions" style={{display:'flex',gap:10,alignItems:'center',flexWrap:'wrap',marginTop:8}}>
          <button type="button" onClick={() => overwriteLyrics()} disabled={savingLyrics || loadingLyrics || !lyrics.trim() || lyrics.length > 5500 || !dirtyLyrics}>
            {savingLyrics ? 'Saving lyrics…' : 'Overwrite Lyrics · Save permanently'}
          </button>
          <small>{loadingLyrics ? 'Checking saved lyrics…' : dirtyLyrics ? 'Unsaved lyrics for this lesson' : 'Lyrics saved or unchanged'}</small>
        </div>}
        {lyricsNotice && courseMode === 'course' && <p role="status" className="music-note">{lyricsNotice}</p>}
        {!draft && lyrics.trim() && <button type="button" onClick={saveCurrentLyrics}>Download lyrics + music style (.txt)</button>}
        {copyStatus && <p role="status" className="music-note">{copyStatus}</p>}
        {draft && <p className="music-note">Original Falowen lyrics appear by default. Overwrite Lyrics saves the selected lesson’s edited text in the owner's private database and updates its public course-draft reference; no GitHub editing is required. For a finished MP3, always verify the recording matches these words before publishing them as verified lyrics. You can also choose <strong>Source vocabulary — rewrite into a story</strong> when generating new music.</p>}
        {courseMode === 'course' && vocalMode === 'voice' && songStyle === 'story' && lyrics.trim() && <>
          <label htmlFor="music-lyric-treatment">Use the text above as</label>
          <select id="music-lyric-treatment" value={lyricTreatment} onChange={e => setLyricTreatment(e.target.value)}>
            <option value="exact">Exact lyrics — keep my words</option>
            <option value="story-source">Source vocabulary — rewrite into a story</option>
          </select>
          <p className="music-note">{rewriteFromLyrics
            ? 'The draft lines are references; AI will write natural, adult-oriented story lyrics at the selected German level. Your original text remains available under Restore original.'
            : 'Your exact lyrics are kept. For a more mature song if these lines feel like a nursery rhyme, select Source vocabulary to rewrite them into a natural story.'}</p>
        </>}
        <p className="music-note">{vocalMode === 'instrumental' ? 'Instrumental mode will ignore the lyrics above and send no sung words to the music generator.' : `${lyrics.trim().split(/\s+/).filter(Boolean).length} / ${musicLyricLimit(mode, durationSeconds)} suggested words for this length. Leave the text empty for an AI-written level-appropriate story when storytelling is selected. Too many lines can lead to a cut-off ending.`}</p>
        <label htmlFor="music-mode">3. Choose generation</label><select id="music-mode" value={mode} onChange={e => setMode(e.target.value)}><option value="clip">30-second preview only (not a complete song) · estimated $0.04</option><option value="song">Full song · estimated $0.08</option></select>
        {mode === 'song' && <><label htmlFor="music-duration">Target song length</label><select id="music-duration" value={durationSeconds} onChange={e => setDurationSeconds(Number(e.target.value))}><option value={120}>About 2 minutes</option><option value={150}>About 2½ minutes — recommended</option><option value={180}>About 3 minutes</option></select></>}
        <p className="music-note">The preview always ends after 30 seconds; a full song is generated separately. Duration is approximate. {promptMode === 'short' ? 'Short mode sends your direction without the detailed arrangement essay.' : 'Detailed mode requests a complete outro and fade, but the provider does not guarantee exact song length or mix.'}</p>
        {courseMode === 'course' && selectedDay && <p className="music-note">After listening and approving, publish your MP3 to the Falowen Music library as a public track for this level and day. For GitHub-hosted day music, use <code>{waitingRoomMusicObjectKey(level, Number(selectedDay.day)) || 'choose a numbered day'}</code> under the student repository’s <code>web/public/music/</code> folder and add it to the public music catalog. A dedicated public R2 music URL can also be listed there.</p>}
        <p className="music-note">The downloadable song teaching pack also contains listening questions, a speaking activity and the teacher answer key. Copy the student-only questions below for presentation slides.</p>
        <button className="music-generate" disabled={!status?.ready || capped || !(promptMode === 'short' ? shortPrompt : productionBrief).trim()} type="submit">{busy ? 'Creating your music…' : `Generate ${mode === 'clip' ? 'preview' : 'full song'} · ~$${(cents / 100).toFixed(2)}`}</button>
      </fieldset>
      {busy && <p role="status">This may take a few minutes. Keep this page open. Your request will not retry automatically.</p>}
      {error && <p role="alert" className="music-error">{error}</p>}
    </form><aside className="music-card"><h2>Your listening room</h2>
      {result ? <><p><strong>Generated audio:</strong> {result.title} {result.day != null ? `· ${result.level} Day ${result.day}` : ''}</p><audio controls src={result.url} preload="metadata" /><a className="music-download" href={result.url} download={result.filename}>Download MP3</a>{result.lyrics && <details><summary>Generated lyrics & structure</summary><pre>{result.lyrics}</pre></details>}</> : <p>Your generated song will appear here.</p>}
      <p>Download before leaving. Audio stays in this page and is not saved in Falowen.</p>
      <hr /><h3>Budget controls</h3><p>Preview first. One generation at a time, with no automatic retries.</p>
      {status && <p>Today: ${(status.dailyCents / 100).toFixed(2)} / $0.80<br />This month: ${(status.monthlyCents / 100).toFixed(2)} / $5.00</p>}
      {capped && <p role="status">Budget reached for this generation. Try after the budget resets.</p>}
      {status && !status.ready && <p>Google API configuration is required before generating.</p>}
      <p className="music-note">Estimates use Google’s listed music prices, excluding backend usage. Failed or timed-out attempts remain counted because they may be billed. Limits reset at midnight UTC / the start of each month.</p>
    </aside></div>
    {courseMode === 'course' && draft && <ReusableMusicQuestions assignmentKey={assignmentKey} lyricsChanged={lyrics !== draft.lyrics} />}

      </details>
    </div>
    </div>
    <section id="music-video-panel" role="tabpanel" aria-labelledby="music-video-tab"
      style={{ display: studioTab === 'video' ? undefined : 'none' }}>
      <div className="music-video-main">
        {allowSwahili && <label className="animation-language-filter">Language <select aria-label="Animation language" value={animationLanguage} onChange={event=>setAnimationLanguage(event.target.value)}><option value="german">German</option><option value="swahili">Kiswahili</option></select></label>}
        <div hidden={allowSwahili && animationLanguage!=='german'}>
    <MusicLyricsVideoStudio active={studioTab === 'video' && (!allowSwahili || animationLanguage==='german')} assignmentKey={result?.isFreeform ? '' : assignmentKey}
      generated={result?.isFreeform ? result : result && result.title === trackTitle && (courseMode === 'custom' || (result.level === level && result.day === lesson?.day)) ? result : null}
      title={result?.isFreeform ? result.title : trackTitle}
      level={result?.isFreeform ? '' : courseMode === 'course' ? level : ''}
      day={result?.isFreeform ? '' : courseMode === 'course' ? lesson?.day : ''}
      lyrics={result?.isFreeform ? result.lyrics || '' : lyrics}
      onOverwriteLyrics={!result?.isFreeform && courseMode === 'course' && assignmentKey ? overwriteLyrics : null}
      savingLyrics={savingLyrics} loadingLyrics={loadingLyrics}
      lyricsSaveNotice={lyricsNotice} />
        </div>
        {allowSwahili && <div hidden={animationLanguage!=='swahili'}><MusicLyricsVideoStudio key={swahiliAnimationDraft?.id||"swahili-catalog"} active={studioTab==='video'&&animationLanguage==='swahili'} swahili title={swahiliAnimationDraft?.title||"Falowen Music"} level={swahiliAnimationDraft?.level||""} day={swahiliAnimationDraft?.day||""} lyrics={swahiliAnimationDraft?.lyrics||""}/></div>}
      </div>
    </section>
    {allowSwahili && <section id="music-swahili-panel" role="tabpanel" aria-labelledby="music-swahili-tab" hidden={studioTab !== "swahili"}>
      <SwahiliSongDraftWorkspace active={studioTab === "swahili"} onOpenAnimation={openSwahiliAnimation} />
    </section>}
  </main>;
}


export default function MusicStudioPage({ languages = ["german", "swahili"] }) {
  if (languages.includes("german")) return <GermanMusicStudio allowSwahili={languages.includes("swahili")} />;
  if (!languages.includes("swahili")) return null;
  return <SwahiliOnlyMusicStudio />;
}

function SwahiliOnlyMusicStudio(){
  const [workspace,setWorkspace]=useState("library");
  const [draft,setDraft]=useState(null);
  return <main className="music-studio music-studio-simple">
    <header className="music-simple-header"><h1>Kiswahili Music Studio</h1></header>
    <div className="music-studio-tabs" role="tablist" aria-label="Kiswahili music workspaces">
      <button type="button" role="tab" aria-selected={workspace==="library"} className={workspace==="library"?"is-active":""} onClick={()=>setWorkspace("library")}>Kiswahili Lyrics</button>
      <button type="button" role="tab" aria-selected={workspace==="video"} className={workspace==="video"?"is-active":""} onClick={()=>setWorkspace("video")}>Animation Studio</button>
    </div>
    <div hidden={workspace!=="library"}><SwahiliSongDraftWorkspace active={workspace==="library"} onOpenAnimation={next=>{setDraft(next);setWorkspace("video");}}/></div>
    <div hidden={workspace!=="video"}><MusicLyricsVideoStudio key={draft?.id||"swahili-catalog"} active={workspace==="video"} swahili title={draft?.title||"Falowen Music"} level={draft?.level||""} day={draft?.day||""} lyrics={draft?.lyrics||""}/></div>
  </main>;
}
