import TeachingSongAnimation from './TeachingSongAnimation.jsx';
import { hasCompleteSongTiming } from '../utils/songLyrics.js';
import SongListeningQuiz from './SongListeningQuiz.jsx';
import { useEffect, useRef, useState } from 'react';
import { getReusableSongDraft } from '../data/reusableMusicSongbook.js';
import { getCuratedMusicByAssignment } from '../data/curatedLessonMusic.js';
import { getA1PresenterRecording } from '../data/a1PresenterMusicStage.js';
import { waitingRoomDiscoveredMusicTrack } from '../utils/waitingRoomDayMusic.js';
import './PublishedSongLessonStage.css';
import './LessonSongStage.css';
import LessonSongLyrics from './LessonSongLyrics.jsx';
import SongTimingEditor from './SongTimingEditor.jsx';
import useSongTiming from '../hooks/useSongTiming.js';
import classroomSongTiming from '../data/a1ClassroomSongTiming.js';
import day25AlignedTiming from '../data/a2Day25SongTiming.js';
import { resolveTeachingSongEnglishTranslation } from '../utils/musicEnglishDrafts.js';

// This is a teacher-led, unscored song activity. The separately graded
// coursebook/Goethe Hören and private A2 Day 18 bank telephone recording
// remain separate and retain their own source, transcript and answer key.
export default function PublishedSongLessonStage({ assignmentKey, courseDay, onExit = null, compact = false }) {
  const song = getReusableSongDraft(assignmentKey);
  const approvedRecording = getCuratedMusicByAssignment(assignmentKey) || getA1PresenterRecording(assignmentKey, courseDay);
  const resolveByDiscovery = approvedRecording?.discover === true;
  const [publishedTrack, setPublishedTrack] = useState(null);
  const [discoveryError, setDiscoveryError] = useState('');
  useEffect(() => {
    if (!resolveByDiscovery) { setPublishedTrack(null); setDiscoveryError(''); return undefined; }
    const controller = new AbortController();
    setPublishedTrack(null);
    setDiscoveryError('');
    // Resolve the exact published R2 object and reversible ID for any approved
    // discovery-based A1 lesson (including Days 13 and 15). Never guess a filename.
    fetch('/api/attendance-music-library', { signal: controller.signal, cache:'no-store' })
      .then(response => { if (!response.ok) throw new Error('Falowen Music ist nicht erreichbar.'); return response.json(); })
      .then(data => {
        if (controller.signal.aborted) return;
        if (data?.ok !== true || !Array.isArray(data.tracks)) throw new Error('Die Musikbibliothek hat keine gültige Aufnahmeliste zurückgegeben.');
        const track = waitingRoomDiscoveredMusicTrack(data, {
          level:approvedRecording.level, day:approvedRecording.day, assignmentKey,
        });
        if (!track) throw new Error(`Keine eindeutige ${approvedRecording.level}-Day-${approvedRecording.day}-Aufnahme gefunden. Bitte den Musikordner prüfen.`);
        setPublishedTrack(track);
      }).catch(error => { if (!controller.signal.aborted) setDiscoveryError(error?.message || 'Das Lied konnte nicht gefunden werden.'); });
    return () => controller.abort();
  }, [assignmentKey, resolveByDiscovery, approvedRecording?.level, approvedRecording?.day]);
  const recording = resolveByDiscovery
    ? { ...approvedRecording,
        trackId:publishedTrack?.id || '', objectKey:publishedTrack?.objectKey || '',
        audioUrl:publishedTrack?.src || '',
        title:publishedTrack?.title || approvedRecording.title,
      }
    : approvedRecording;
  const audio = useRef(null);
  const [time, setTime] = useState(0);
  const [follow, setFollow] = useState(true);
  const timedSong = song && recording ? {
    ...song, id:recording.trackId, objectKey:recording.objectKey,
    // A replacement recording must never display the previous song's draft lyrics.
    ...(recording.publishedLyricsOnly ? {title:recording.title, lyrics:''} : {}),
  } : null;
  const [cues, saveCues, recordedLyrics, recordingMetadata, loadingLyrics] = useSongTiming(timedSong, {
    alignedTiming: assignmentKey === 'A2-9.25' ? day25AlignedTiming : classroomSongTiming[assignmentKey],
  });
  const englishTranslation = timedSong ? resolveTeachingSongEnglishTranslation({
    assignmentKey, objectKey:recording.objectKey, lyrics:recordedLyrics,
    publishedEnglish:recordingMetadata?.englishTranslation,
  }) : null;
  const displaySong = timedSong ? {...timedSong, lyrics:recordedLyrics, englishTranslation} : null;
  const [view, setView] = useState('listen');
  const [audioError, setAudioError] = useState('');
  useEffect(() => {
    setView('listen');
    setAudioError('');
    setTime(0);
  }, [assignmentKey]);

  if (!song || !recording) return null;
  const bundledTiming = classroomSongTiming[assignmentKey];
  const synchronized=hasCompleteSongTiming(cues,recordedLyrics);
  // The lyric renderer and the listening quiz must consume the SAME current
  // cues, including manually saved synchronization. Never replace them with
  // an old bundled cue array merely to construct the quiz.
  const quizPack = synchronized && recording.objectKey ? {
    ...(recordingMetadata || {}),
    objectKey: recording.objectKey,
    lyrics: recordedLyrics,
    cues,
    ...(bundledTiming?.objectKey === recording.objectKey &&
      bundledTiming.lyrics === recordedLyrics && recordingMetadata?.timingStatus === 'audio-aligned'
      ? {questionEndings: bundledTiming.questionEndings} : {}),
  } : null;
  const heardLyricDuration = ['A1-14.1', 'A1-2.3'].includes(assignmentKey) ? {minSeconds: 10, maxSeconds: 15, targetSeconds: assignmentKey === 'A1-2.3' ? 15 : 12} : undefined;
  const openView = next => {
    if (next === 'questions') audio.current?.pause();
    setView(next);
  };
  const musicLink = recording.trackId
    ? `https://music.falowen.app/?track=${encodeURIComponent(recording.trackId)}`
    : `https://music.falowen.app/?level=${encodeURIComponent(recording.level)}&day=${encodeURIComponent(recording.day)}`;
  const listenPrompt = recording.introQuestion || (recording.level === 'A1'
    ? 'Welche Wörter hörst du? Wer ist im Lied?'
    : 'Worum geht es in der Geschichte? Wer hat ein Problem? Welche Lösung findet die Person?');
  return (
    <section className={`published-song-lesson${compact ? ' published-song-lesson--compact' : ''}`}
      data-published-song={song.assignmentKey} aria-label={`Falowen Music for ${song.title}`}>
      <div className="published-song-lesson__head">
        <div><span>FALOWEN MUSIC · {recording.level} · DAY {recording.day}</span>
          <h2>{recording.title}</h2><p>Hören · Liedtext verstehen · Sprechen</p>
        </div>
        {onExit && <button type="button" onClick={onExit} className="published-song-lesson__exit">← Zurück zu den Folien</button>}
      </div>
      <div className="published-song-lesson__player">
        <div><strong>♫ Lied anhören</strong><small>Das Lernlied aus Cloudflare R2 · Keine Goethe-Hörprüfung</small></div>
        {recording.audioUrl
          ? <audio key={recording.objectKey} ref={audio} onTimeUpdate={e=>setTime(e.currentTarget.currentTime)} onSeeked={e=>setTime(e.currentTarget.currentTime)} onEnded={()=>setTime(-1)} controls={view !== "questions"} preload="none" src={recording.audioUrl} onError={() => setAudioError('Diese Aufnahme konnte nicht geladen werden. Bitte die R2-Datei und den Falowen-Musiklink prüfen.')} aria-label={recording.title}/>
          : <p role="status">{discoveryError || `Die ${recording.level}-Day-${recording.day}-Aufnahme wird in Falowen Music gesucht…`}</p>}
        <a href={musicLink} target="_blank" rel="noopener noreferrer">In Falowen Music öffnen</a>
        {audioError && <p className="published-song-lesson__error" role="alert">{audioError}</p>}
      </div>
      {recordingMetadata?.transcriptionStatus==='automatic'
        ? <p role="status">AUTOMATISCHER TRANSKRIPTENTWURF · Wörter und Zeitmarken stammen aus der Aufnahme. Erkennungsfehler sind möglich; bitte beim Hören prüfen. </p>
        : recordingMetadata?.timingStatus==='audio-aligned'
          ? <p role="status">An die Aufnahme angepasste Zeitmarken · Kurze Gesangsrufe können leicht abweichen.</p>
          : recordingMetadata?.timingStatus==='estimated'
          ? <p role="status">{assignmentKey === 'A2-9.25' && !synchronized
            ? 'Automatisches Mitlesen wartet auf geprüfte Zeitmarken. Die Lehrkraft kann die Zeilen unten markieren.'
            : 'Geschätzte veröffentlichte Zeitmarken · Bitte die Zeilengrenzen beim Hören prüfen.'}</p>
          : null}
      <div className="published-song-lesson__tabs" role="group" aria-label="Musik-Lernschritte">
        <button type="button" aria-pressed={view==='listen'} className={view==='listen'?'is-active':''} onClick={()=>openView('listen')}>1 · Hören</button>
        <button type="button" aria-pressed={view==='lyrics'} className={view==='lyrics'?'is-active':''} onClick={()=>openView('lyrics')}>2 · Liedtext</button>
        <button type="button" aria-pressed={view==='questions'} className={view==='questions'?'is-active':''} onClick={()=>openView('questions')}>3 · Fragen</button>
      </div>
      {view==='listen' && <div className="published-song-lesson__section">
        {recording.audioUrl && <TeachingSongAnimation audioRef={audio} title={recording.title} objectKey={recording.objectKey} lyrics={recordedLyrics} cues={cues} timingStatus={recordingMetadata?.timingStatus} />}
        <h3>Höre zuerst zu.</h3>
        <p>{listenPrompt}</p>
        <p>Beim ersten Hören brauchst du den Text nicht. Beim zweiten Hören kannst du mitlesen.</p>
        <button type="button" onClick={()=>openView('lyrics')}>Weiter · Liedtext ansehen</button>
      </div>}
      {view==='lyrics' && <div className="published-song-lesson__section">
        {recordedLyrics === song.lyrics && !recordingMetadata && <p role="status">KURSENTWURF · Dieser Text und seine Übungsfragen sind noch nicht gegen die ausgewählte Aufnahme geprüft.</p>}
        <h3>Liedtext · {displaySong.title}</h3>
        {recording.publishedLyricsOnly && !recordedLyrics && <p role="status">{loadingLyrics ? "Liedtext wird geladen…" : "Für diese Aufnahme ist noch kein Liedtext verfügbar."}</p>}
        <p>Lies mit und achte auf die wichtigen Ausdrücke aus Kapitel {song.assignmentKey}.</p>
        <label className="published-song-lesson__follow"><input type="checkbox" disabled={!synchronized} checked={synchronized && follow} onChange={e=>setFollow(e.target.checked)}/> Mitlesen folgen</label>
        {!synchronized && recordingMetadata?.timingStatus !== 'estimated' && <p role="status">Zeitmarken fehlen für diese Aufnahme. Mitlesen wird nach der Veröffentlichung der passenden Zeitmarken verfügbar.</p>}
          <LessonSongLyrics key={recording.objectKey} audioRef={audio} song={displaySong} cues={cues} time={time} onSeek={seconds=>{if(audio.current){audio.current.currentTime=seconds;setTime(seconds);}}} follow={follow}/>
        <SongTimingEditor song={displaySong} audio={audio} cues={cues} onSave={saveCues}/>

        <button type="button" onClick={()=>openView('questions')}>Weiter · Fragen beantworten</button>
      </div>}
      {view==='questions' && <SongListeningQuiz key={recording.objectKey} audioRef={audio}
        recording={recording} pack={recording.audioUrl ? quizPack : null}
        loading={loadingLyrics || (!recording.audioUrl && !discoveryError)} duration={heardLyricDuration} hasAudio={Boolean(recording.audioUrl)} />}
    </section>
  );
}
