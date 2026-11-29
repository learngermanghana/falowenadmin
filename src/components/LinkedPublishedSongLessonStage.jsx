import TeachingSongAnimation from './TeachingSongAnimation.jsx';
import { useEffect, useRef, useState } from 'react';
import LessonSongLyrics from './LessonSongLyrics.jsx';
import PublishedSongLessonStage from './PublishedSongLessonStage.jsx';
import { getCuratedMusicByAssignment } from '../data/curatedLessonMusic.js';
import { getReusableSongDraft } from '../data/reusableMusicSongbook.js';
import { recordedEvidenceRange, recordedSongQuestions, selectRecordedLessonTrack, verifiedRecordedLyrics } from '../utils/recordedLessonMusic.js';
import './PublishedSongLessonStage.css';
import './LessonSongStage.css';

// Identical lesson shell and controls to the approved A2 Day 18 player.
// The real public MP3 and its recorded lyrics are resolved by objectKey;
// never embed the music website inside the slide or use draft lyrics.
export default function LinkedPublishedSongLessonStage({ music }) {
  // A1 Day 22 previously bypassed the standard A1 listening question player.
  // Route it through the same no-typing flow while preserving its pinned MP3.
  if (String(music?.level || '').toUpperCase() === 'A1' && music?.assignmentKey === 'A1-14.1') {
    return <PublishedSongLessonStage assignmentKey={music.assignmentKey} courseDay={music.day} compact nextLyricOnly />;
  }
  return <LinkedRecordedSongLessonStage music={music} />;
}
function LinkedRecordedSongLessonStage({ music }) {
  const day = Number(music?.day);
  const level = String(music?.level || '').toUpperCase();
  const supported = (['A2', 'B1'].includes(level) && Number.isInteger(day) && day >= 1 && day <= 28)
    || (level === 'A1' && day === 22 && music?.assignmentKey === 'A1-14.1');
  const [loaded, setLoaded] = useState({loading:true,track:null,pack:null,reference:null,error:''});
  const [view,setView] = useState('listen');
  const [time,setTime] = useState(0);
  const [follow,setFollow] = useState(true);
  const [questionIndex,setQuestionIndex] = useState(0);
  const [selectedOption,setSelectedOption] = useState(-1);
  const [showAnswer,setShowAnswer] = useState(false);
  const [audioError,setAudioError] = useState('');
  const audio = useRef(null);
  const previewStart = useRef(null);
  const previewEnd = useRef(null);
  const previewPlayPending = useRef(false);
  const assignmentKey = music?.assignmentKey || (level === 'A1' && day === 22 ? 'A1-14.1' : level === 'B1'
    ? ({24:'B1-8.24',25:'B1-8.25',26:'B1-9.26',27:'B1-10.27'}[day] || '')
    : day === 23 ? 'A2-9.23' : day === 1 ? 'A2-1.1' : day === 2 ? 'A2-1.2' : day === 21 ? 'A2-8.21' : 'A2-7.'+day);

  useEffect(()=>{
    if (!supported) return undefined;
    const controller=new AbortController();
    setLoaded({loading:true,track:null,pack:null,reference:null,error:''});
    setView('listen');setQuestionIndex(0);setSelectedOption(-1);setShowAnswer(false);setAudioError('');setTime(0);
    (async ()=>{
      try {
        // Existing read-only, same-origin Vercel rewrite. No new function,
        // R2 listing loop, private credentials, or generated audio.
        // A1 Day 22 and A2 Day 27 have pinned, approved published MP3s;
        // do not fetch the entire library to resolve their recording.
        const pinnedRecording = (assignmentKey==='A2-10.27' || assignmentKey==='A1-14.1')
          ? getCuratedMusicByAssignment(assignmentKey) : null;
        let data=null;
        if (!pinnedRecording) {
          const response=await fetch('/api/attendance-music-library', {signal:controller.signal});
          if (!response.ok) throw Error('Die Musikbibliothek ist nicht erreichbar.');
          data=await response.json();
        }
        const track=pinnedRecording?.objectKey && pinnedRecording?.audioUrl
          ? {id:pinnedRecording.trackId,objectKey:pinnedRecording.objectKey,
              src:pinnedRecording.audioUrl,title:pinnedRecording.title,level,day}
          : selectRecordedLessonTrack(data,{level,day,assignmentKey});
        if (!track) throw Error('Keine eindeutige veröffentlichte Aufnahme für '+level+' Tag '+day+' gefunden.');
        if (!controller.signal.aborted) setLoaded({loading:false,track,pack:null,reference:null,error:''});
        // Music lyrics/timings only for this EXACT recording, never the
        // unrelated songbook draft or another Day 19/20 MP3.
        let pack=null;
        try {
          const lyricsResponse=await fetch(
            'https://www.falowen.app/api/music-lyrics?key='+encodeURIComponent(track.objectKey),
            {signal:controller.signal});
          if (lyricsResponse.ok) pack=verifiedRecordedLyrics(await lyricsResponse.json(),track);
        } catch (error) { if (controller.signal.aborted) return; }
        let reference=null;
        if (!pack) {
          try {
            const response=await fetch('https://music.falowen.app/music/timings.json',
              {signal:controller.signal});
            if (response.ok) {
              const collection=await response.json();
              const entries=Array.isArray(collection?.recordings)?collection.recordings:[];
              const entry=entries.find(row=>row.objectKey===track.objectKey);
              pack=verifiedRecordedLyrics(entry,track);
              // The Day 19 recording shown to teachers as "Die richtige Wahl"
              // may have been re-exported with a new filename/duration. The
              // earlier *published* Day 19 manuscript remains useful to read,
              // but its timestamps MUST NOT be applied to the new audio.
              const referenceKeys={
                'A2-19':'music/a2/day-19/lieber-online-oder-im-laden.mp3',
                'A2-20':'music/a2/day-20/Höflich reklamieren.mp3',
                'B1-24':'music/b1/day-24/Weniger kaufen.mp3',
                'B1-25':'music/b1/day-25/Als Kunde habe ich auch Rechte.mp3',
              };
              const referenceKey=referenceKeys[level+'-'+day];
              const title=String(track.title||'').toLocaleLowerCase('de').trim();
              const sameSongIdentity=level==='A2'
                ? (day===19 ? title==='die richtige wahl'
                  : (title==='höflich reklamieren' || title==='die jacke ist zu klein'))
                : (day===24 ? title==='weniger kaufen' || title==='weniger kaufen, mehr erleben'
                  : day===25 ? title==='als kunde habe ich auch rechte' || title==='das paket kam nicht an'
                  : false);
              if (!pack && sameSongIdentity) {
                const original=referenceKey && entries.find(row=>row.objectKey===referenceKey);
                if (typeof original?.lyrics==='string' && original.lyrics.trim())
                  reference={lyrics:original.lyrics,objectKey:referenceKey};
              }
            }
          } catch(error) { if (controller.signal.aborted) return; }
        }
        // No recording-matched lyric cues yet? Keep the Day 26 classroom
        // selection layout as an explicitly unverified text practice only.
        if (!pack && !reference && (
            (assignmentKey==='A1-4' && track.objectKey==='music/a1/day-08/Von Land zu Land.mp3') ||
            (assignmentKey==='A2-10.27' && track.objectKey==='music/a2/day-27/Handy weg.mp3') ||
            (assignmentKey==='A1-14.1' && track.objectKey==='music/a1/day-22/Ich brauche einen Termin.mp3'))) {
          const draft=getReusableSongDraft(assignmentKey);
          if (draft?.lyrics) reference={lyrics:draft.lyrics,objectKey:track.objectKey,draftOnly:true};
        }
        if (!controller.signal.aborted) setLoaded({loading:false,track,pack,reference,error:''});
      } catch(error) {
        if (!controller.signal.aborted) setLoaded({loading:false,track:null,pack:null,reference:null,
          error:error?.message || 'Das Lied konnte nicht geladen werden.'});
      }
    })();
    return ()=>controller.abort();
  },[day,level,assignmentKey,supported]);

  if (!supported) return null;
  const {track,pack,reference,loading,error}=loaded;
  const displayText=pack || reference;
  const questions=recordedSongQuestions(displayText,day,level);
  const question=questions[questionIndex];
  const evidenceRange=pack && question?.evidence
    ? recordedEvidenceRange(pack.lyrics,pack.cues,question.evidence) : null;
  const cancelPreview=()=>{previewStart.current=null;previewEnd.current=null;previewPlayPending.current=false;};
  const playLinePreview=range=>{
    if (!audio.current) return;
    previewStart.current=range.start;
    previewEnd.current=range.end;
    previewPlayPending.current=true;
    audio.current.currentTime=range.start;
    setTime(range.start);
    const playback=audio.current.play();
    if (playback?.then) playback.then(()=>{previewPlayPending.current=false;},cancelPreview);
    else previewPlayPending.current=false;
  };
  const musicLink=track ? 'https://music.falowen.app/?track='+encodeURIComponent(track.id) : music.musicLibraryUrl;
  const song=displayText && track ? {id:track.id,objectKey:track.objectKey,lyrics:displayText.lyrics, englishTranslation:pack?.englishTranslation} : null;
  const verified=Boolean(pack && !pack.referenceOnly);
  const synchronized=Boolean(pack);
  const changeTab=next=>{setView(next);setQuestionIndex(0);setShowAnswer(false);setSelectedOption(-1);};
  return (
    <section className="published-song-lesson published-song-lesson--linked" data-published-song={assignmentKey}
      aria-label={'Falowen Music '+level+' Day '+day}>
      <header className="published-song-lesson__head">
        <div><span>FALOWEN MUSIC · {level} · DAY {day}</span>
          <h2>{track?.title || music.title}</h2><p>Hören · Liedtext verstehen · Sprechen</p></div>
      </header>
      <div className="published-song-lesson__player">
        <div><strong>♫ Lied anhören</strong>
          <small>Das veröffentlichte Lernlied aus Cloudflare R2 · Keine Goethe-Hörprüfung</small></div>
        {loading && <p role="status">Veröffentlichte Aufnahme wird geladen…</p>}
        {track && <audio key={track.objectKey} ref={audio} controls preload="none"
          src={track.src} aria-label={track.title}
          onTimeUpdate={e=>{
            const player=e.currentTarget;
            setTime(player.currentTime);
            if (previewEnd.current!==null && player.currentTime>=previewEnd.current) {
              const end=previewEnd.current;
              player.pause(); player.currentTime=end; cancelPreview();
            }
          }}
          onSeeking={e=>{
            const position=e.currentTarget.currentTime;
            if (previewEnd.current!==null && (position<previewStart.current || position>=previewEnd.current)) cancelPreview();
          }}
          onPlay={()=>{
            if (previewPlayPending.current) previewPlayPending.current=false;
            else cancelPreview();
          }}
          onSeeked={e=>setTime(e.currentTarget.currentTime)}
          onEnded={()=>{cancelPreview();setTime(-1);}}
          onError={()=>setAudioError('Die veröffentlichte MP3-Datei konnte nicht abgespielt werden.')} />}
        <a href={musicLink} target="_blank" rel="noopener noreferrer">In Falowen Music öffnen</a>
        {error && <p className="published-song-lesson__error" role="alert">{error}</p>}
        {audioError && <p className="published-song-lesson__error" role="alert">{audioError}</p>}
      </div>
      {pack?.transcriptionStatus==='automatic'
        ? <p role="status">AUTOMATISCHER TRANSKRIPTENTWURF · Wörter und Zeitmarken sind noch nicht von der Lehrkraft geprüft; Erkennungsfehler sind möglich.</p>
        : pack?.timingStatus==='estimated'
          ? <p role="status">Geschätzte Zeitmarken · Bitte beim Hören prüfen.</p>
          : null}

      <div className="published-song-lesson__tabs" role="group" aria-label="Musik-Lernschritte">
        <button type="button" className={view==='listen'?'is-active':''}
          aria-pressed={view==='listen'} onClick={()=>changeTab('listen')}>1 · Hören</button>
        <button type="button" className={view==='lyrics'?'is-active':''}
          aria-pressed={view==='lyrics'} onClick={()=>changeTab('lyrics')}>2 · Liedtext</button>
        <button type="button" className={view==='questions'?'is-active':''}
          aria-pressed={view==='questions'} onClick={()=>changeTab('questions')}>3 · Fragen</button>
      </div>

      {view==='listen' && <div className="published-song-lesson__section">
        {track && <TeachingSongAnimation audioRef={audio} title={track.title} lyrics={pack?.lyrics || ""} cues={pack?.cues || []} timingStatus={pack?.timingStatus} />}
        <h3>Höre zuerst zu.</h3><p>{music.introQuestion}</p>
        <p>Beim ersten Hören brauchst du den Text nicht. Beim zweiten Hören kannst du mitlesen.</p>
        <button type="button" onClick={()=>changeTab('lyrics')}>Weiter · Liedtext ansehen</button>
      </div>}

      {view==='lyrics' && <div className="published-song-lesson__section">
        <h3>Liedtext · {track?.title || music.title}</h3>
        {song ? <>
          {reference?.draftOnly
            ? <p role="status">Liedtextentwurf · Noch nicht mit der veröffentlichten MP3 geprüft. Nutze den Text zur Leseübung, nicht als bestätigtes Hörtranskript.</p>
            : pack?.referenceOnly
            ? <p>Ungeprüfter Aufnahme-Entwurf · Nutzt den Text zum Mitlesen und prüft die Wörter beim Hören.</p>
            : verified
            ? <p>Lies mit und achte auf die Ausdrücke, die du im Lied hörst.</p>
            : <p role="status"><strong>Referenztext · noch nicht mit dieser MP3 abgeglichen.</strong> Dieser originale Day-{day}-Liedtext ist bereits veröffentlicht, aber die aktuelle Aufnahme hat einen anderen Dateinamen. Deshalb sind die Zeilen hier nicht zeitgesteuert. Bitte den Text beim Hören mit der Aufnahme vergleichen.</p>}
          {synchronized && <label><input type="checkbox" checked={follow} onChange={e=>setFollow(e.target.checked)}/> Mitlesen folgen</label>}
          <LessonSongLyrics key={track?.objectKey} audioRef={audio} song={song} cues={synchronized ? pack.cues : []} time={time}
            onSeek={synchronized ? (seconds=>{if(audio.current){cancelPreview();audio.current.currentTime=seconds;setTime(seconds);}}) : undefined}
            follow={synchronized && follow}/>
        </> : <p role="status">{loading ? 'Der Liedtext wird geladen…' :
          'Für genau diese veröffentlichte MP3 ist noch kein geprüfter Liedtext mit Zeitmarken hinterlegt. Bitte die passende .lyrics.json neben dem MP3 in R2 veröffentlichen; ein anderer Liedtext wird nicht eingeblendet.'}</p>}
        <button type="button" disabled={!song} onClick={()=>changeTab('questions')}>Weiter · Fragen beantworten</button>
      </div>}

      {view==='questions' && <div className="published-song-lesson__section published-song-lesson__quiz">
        {question ? <>
          {!verified && <p role="status"><strong>Fragen zum Liedtextentwurf:</strong> Die Antworten sind nicht gegen die MP3 überprüft. Nutzt sie als Lese-/Sprechübung, bis passende Aufnahme-Zeitmarken veröffentlicht sind.</p>}
          <div className="published-song-lesson__quizmeta">
            <strong>FRAGE {questionIndex+1} / {questions.length}</strong>
            <span>{question.type==='speaking'?'SPRECHEN':verified?'HÖRVERSTEHEN':'LESETEXT-ÜBUNG'}</span>
          </div>
          <h3 lang="de">{question.prompt}</h3>
          {evidenceRange && <button type="button" className="published-song-lesson__line-preview"
            onClick={()=>playLinePreview(evidenceRange)}>▶ Zeile anhören</button>}
          {question.type==='speaking' ? <p>Sprich mit deinem Partner. Antworte in ganzen Sätzen.</p>
            : <p>{verified ? 'Antworte mit Informationen aus der veröffentlichten Aufnahme. Die Lösung wird erst nach der Auswahl gezeigt.' : 'Wähle die passende Liedzeile im Textentwurf. Die Lehrkraft zeigt die Musterlösung danach.'}</p>}
          {Array.isArray(question.options) && <div className="published-song-lesson__options" role="group" aria-label="Antwortmöglichkeiten">
            {question.options.map((option,i)=><button key={i} type="button"
              aria-pressed={selectedOption===i} className={selectedOption===i?'is-selected':''}
              onClick={()=>{setSelectedOption(i);setShowAnswer(false);}}>
              <strong>{String.fromCharCode(65+i)}.</strong> {option}
            </button>)}
          </div>}
          <button type="button" disabled={Array.isArray(question.options)&&selectedOption<0}
            aria-pressed={showAnswer} onClick={()=>setShowAnswer(v=>!v)}>
            {showAnswer?'Musterlösung verbergen':'Musterlösung für Lehrkraft zeigen'}
          </button>
          {showAnswer && <div role="status" className="published-song-lesson__answer">
            <strong>{question.type==='speaking'?'Lehrerhinweis':!verified?'Musterlösung zum Textentwurf':selectedOption===question.correctIndex?'Richtig!':'Noch einmal hören · Richtige Antwort'}</strong>
            <p>{question.answer}</p>
            {question.evidence && <details><summary>Textbeleg</summary><blockquote>{question.evidence}</blockquote></details>}
          </div>}
          <div className="published-song-lesson__quiznav">
            <button type="button" disabled={questionIndex===0}
              onClick={()=>{setQuestionIndex(i=>Math.max(0,i-1));setSelectedOption(-1);setShowAnswer(false);}}>← Vorherige</button>
            <button type="button" onClick={()=>{
              if(questionIndex===questions.length-1) changeTab('listen');
              else {setQuestionIndex(i=>i+1);setSelectedOption(-1);setShowAnswer(false);}
            }}>{questionIndex===questions.length-1?'Wiederholen':'Nächste Frage →'}</button>
          </div>
        </> : <p role="status">{loading ? 'Fragen werden geladen…' :
          'Die Multiple-Choice-Fragen werden aus dem geprüften Liedtext dieser Aufnahme geladen. Bitte die passenden Zeitmarken zur veröffentlichten MP3 hinterlegen.'}</p>}
      </div>}
      <p className="published-song-lesson__note">Musikfragen sind unbewertete Unterrichtsübungen. MP3, Liedtext und Zeitmarken werden nicht verändert. Das separate Hören-Gespräch bleibt auf der nächsten Folie.</p>
    </section>
  );
}
