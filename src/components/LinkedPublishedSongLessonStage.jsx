import SongListeningQuiz from './SongListeningQuiz.jsx';
import TeachingSongAnimation from './TeachingSongAnimation.jsx';
import { useEffect, useRef, useState } from 'react';
import { activeLyricIndex } from '../utils/songLyrics.js';
import { getA2Day19PulliPhraseCues, getA2Day19PulliQuizPack } from '../data/a2Day19PulliPhraseCues.js';
import { getA2Day19PulliLyricReference } from '../data/a2Day19PulliLyricReference.js';
import LessonSongLyrics from './LessonSongLyrics.jsx';
import PublishedSongLessonStage from './PublishedSongLessonStage.jsx';
import { getCuratedMusicByAssignment } from '../data/curatedLessonMusic.js';
import { getReusableSongDraft } from '../data/reusableMusicSongbook.js';
import { A2_DAY19_RECORDING_KEY, recordedLessonEffectiveView, selectRecordedLessonTrack, verifiedRecordedLyrics } from '../utils/recordedLessonMusic.js';
import './PublishedSongLessonStage.css';
import './LessonSongStage.css';

// Identical lesson shell and controls to the approved A2 Day 18 player.
// The real public MP3 and its recorded lyrics are resolved by objectKey;
// never embed the music website inside the slide or use draft lyrics.
export default function LinkedPublishedSongLessonStage({ music }) {
  // A1 Day 22 uses the curated player to preserve its pinned MP3 and timing.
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
  const [duration,setDuration] = useState(0);
  const [follow,setFollow] = useState(true);
  const [audioError,setAudioError] = useState('');
  const audio = useRef(null);
  const assignmentKey = music?.assignmentKey || (level === 'A1' && day === 22 ? 'A1-14.1' : level === 'B1'
    ? ({3:'B1-1.3',22:'B1-7.22',24:'B1-8.24',25:'B1-8.25',26:'B1-9.26',27:'B1-10.27'}[day] || '')
    : day === 23 ? 'A2-9.23' : day === 1 ? 'A2-1.1' : day === 2 ? 'A2-1.2' : day === 21 ? 'A2-8.21' : 'A2-7.'+day);

  useEffect(()=>{
    if (!supported) return undefined;
    const controller=new AbortController();
    setLoaded({loading:true,track:null,pack:null,reference:null,error:''});
    setView('listen');setAudioError('');setTime(0);setDuration(0);
    (async ()=>{
      try {
        // Existing read-only, same-origin Vercel rewrite. No new function,
        // R2 listing loop, private credentials, or generated audio.
        // Pinned lessons have an exact, approved public MP3;
        // do not fetch the entire library to resolve their recording.
        const pinnedRecording = (assignmentKey==='A2-10.27' || assignmentKey==='A1-14.1' || assignmentKey==='B1-7.22' || assignmentKey==='B1-1.3')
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
        if (controller.signal.aborted) return;
        if (track.objectKey===A2_DAY19_RECORDING_KEY) {
          // Keep the recording-specific reading aid separate from a verified
          // published pack. The quiz below uses only this recording’s cues.
          setLoaded({loading:false,track,pack:null,reference:null,error:''});
          return;
        }
        setLoaded({loading:false,track,pack:null,reference:null,resolvingLyrics:true,error:''});
        // Music lyrics/timings only for this EXACT recording, never the
        // unrelated songbook draft or another Day 19/20 MP3.
        let pack=null;
        let reference=null;
        try {
          const lyricsResponse=await fetch(
            'https://www.falowen.app/api/music-lyrics?key='+encodeURIComponent(track.objectKey),
            {signal:controller.signal});
          if (lyricsResponse.ok) {
            const publishedLyrics=await lyricsResponse.json();
            pack=verifiedRecordedLyrics(publishedLyrics,track);
            if (!pack && level==='B1' && [1,3].includes(day) && publishedLyrics?.objectKey===track.objectKey &&
                publishedLyrics.referenceOnly===true && typeof publishedLyrics.lyrics==='string' &&
                publishedLyrics.lyrics.trim() && publishedLyrics.lyrics.length<=60000) {
              reference={lyrics:publishedLyrics.lyrics,objectKey:track.objectKey,draftOnly:true};
            }
          }
        } catch (error) { if (controller.signal.aborted) return; }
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
        // Keep draft text available in the lyrics tab while timing is unavailable.
        if (!pack && !reference && (
            (assignmentKey==='B1-1.3' && track.objectKey==='music/b1/day-03/Träume warten auf mich.mp3') ||
            (assignmentKey==='A1-4' && track.objectKey==='music/a1/day-08/Von Land zu Land.mp3') ||
            (level==='B1' && day===1 && track.objectKey==='music/b1/day-01/Ein Traum geht nicht verloren.mp3') ||
            (assignmentKey==='A2-10.27' && track.objectKey==='music/a2/day-27/Handy weg.mp3') ||
            (assignmentKey==='A1-14.1' && track.objectKey==='music/a1/day-22/Ich brauche einen Termin.mp3') ||
            (assignmentKey==='B1-7.22' && track.objectKey==='music/b1/day-22/Hand in Hand.mp3'))) {
          // B1 Day 1 has a fixed canonical fallback; other pinned recordings use their own assignment.
          const draft=level==='B1' && day===1
            ? getReusableSongDraft('B1-1.1')
            : getReusableSongDraft(assignmentKey);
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
  const musicLink=track ? 'https://music.falowen.app/?track='+encodeURIComponent(track.id) : music.musicLibraryUrl;
  const song=displayText && track ? {id:track.id,objectKey:track.objectKey,lyrics:displayText.lyrics, englishTranslation:pack?.englishTranslation} : null;
  const verified=Boolean(pack && !pack.referenceOnly);
  const synchronized=Boolean(pack);
  const bilingualReference=getA2Day19PulliLyricReference(track?.objectKey);
  const audioOnly=track?.objectKey===A2_DAY19_RECORDING_KEY && !displayText && !bilingualReference;
  const effectiveView=recordedLessonEffectiveView(view,audioOnly);
  const pulliQuizPack=getA2Day19PulliQuizPack(track?.objectKey, duration);
  const phraseCues=getA2Day19PulliPhraseCues(track?.objectKey, duration);
  const activePhrase=phraseCues?.[activeLyricIndex(phraseCues, time)];
  const changeTab = next => {
    if (next === 'questions') audio.current?.pause();
    setView(next);
  };
  return (
    <section className="published-song-lesson published-song-lesson--linked" data-published-song={assignmentKey}
      aria-label={'Falowen Music '+level+' Day '+day}>
      <header className="published-song-lesson__head">
        <div><span>FALOWEN MUSIC · {level} · DAY {day}</span>
          <h2>{track?.title || music.title}</h2><p>{audioOnly ? 'Hören' : 'Hören · Liedtext verstehen · Sprechen'}</p></div>
      </header>
      <div className="published-song-lesson__player">
        <div><strong>♫ Lied anhören</strong>
          <small>Das veröffentlichte Lernlied aus Cloudflare R2 · Keine Goethe-Hörprüfung</small></div>
        {loading && <p role="status">Veröffentlichte Aufnahme wird geladen…</p>}
        {track && <audio key={track.objectKey} ref={audio} controls={effectiveView !== "questions" || Boolean(bilingualReference && !duration)}
          preload={bilingualReference ? "metadata" : "none"}
          src={track.src} aria-label={track.title}
          onLoadedMetadata={e=>setDuration(e.currentTarget.duration)}
          onDurationChange={e=>setDuration(e.currentTarget.duration)}
          onTimeUpdate={e=>setTime(e.currentTarget.currentTime)}
          onSeeked={e=>setTime(e.currentTarget.currentTime)}
          onEnded={()=>setTime(-1)}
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

      {!audioOnly && <div className="published-song-lesson__tabs" role="group" aria-label="Musik-Lernschritte">
        <button type="button" className={effectiveView==='listen'?'is-active':''}
          aria-pressed={effectiveView==='listen'} onClick={()=>changeTab('listen')}>1 · Hören</button>
        <button type="button" className={effectiveView==='lyrics'?'is-active':''}
          aria-pressed={effectiveView==='lyrics'} onClick={()=>changeTab('lyrics')}>2 · Liedtext</button>
        <button type="button" className={effectiveView==='questions'?'is-active':''}
          aria-pressed={effectiveView==='questions'} onClick={()=>changeTab('questions')}>3 · Fragen</button>
      </div>}

      {effectiveView==='listen' && <div className="published-song-lesson__section">
        {track && <TeachingSongAnimation audioRef={audio} title={track.title} objectKey={track.objectKey} lyrics={pack?.lyrics || ""} cues={pack?.cues || []} timingStatus={pack?.timingStatus} />}
        {bilingualReference && <div className="published-song-lesson__phrase" aria-label="Mitlesen beim Abspielen">
          <small>Ungefähre Zeitmarken · Nur erkannte Liedphrasen</small>
          {activePhrase && <div aria-current="true">
            <strong lang="de">{activePhrase.de}</strong>
            <span className="lesson-song-english" lang="en">{activePhrase.en}</span>
          </div>}
        </div>}
        <h3>Höre zuerst zu.</h3>
        {audioOnly ? <p role="status">Für diese Aufnahme ist noch kein geprüfter Liedtext verfügbar.</p> : <>
          <p>{music.introQuestion}</p>
          <p>Beim ersten Hören brauchst du den Text nicht. Beim zweiten Hören kannst du mitlesen.</p>
          <button type="button" onClick={()=>changeTab('lyrics')}>Weiter · Liedtext ansehen</button>
        </>}
      </div>}

      {effectiveView==='lyrics' && <div className="published-song-lesson__section">
        <h3>Liedtext · {track?.title || music.title}</h3>
        {bilingualReference ? <>
          <p>Lesehilfe auf Deutsch und Englisch. Die Tabelle hat keine eigenen Zeitmarken.</p>
          <div className="published-song-lesson__lyrics">
            <table className="published-song-lesson__bilingual" aria-label="Liedtext auf Deutsch und Englisch">
              <thead><tr><th scope="col" lang="de">Deutsch</th><th scope="col" lang="en">English</th></tr></thead>
              <tbody>{bilingualReference.map(({de,en}, index)=><tr key={index}>
                <td lang="de">{de}</td><td lang="en">{en}</td>
              </tr>)}</tbody>
            </table>
          </div>
        </> : song ? <>
          {reference?.draftOnly
            ? <p role="status">Liedtextentwurf · Noch nicht mit der veröffentlichten MP3 geprüft. Nutze den Text zur Leseübung, nicht als bestätigtes Hörtranskript.</p>
            : pack?.referenceOnly
            ? <p>Ungeprüfter Aufnahme-Entwurf · Nutzt den Text zum Mitlesen und prüft die Wörter beim Hören.</p>
            : verified
            ? <p>Lies mit und achte auf die Ausdrücke, die du im Lied hörst.</p>
            : <p role="status"><strong>Referenztext · noch nicht mit dieser MP3 abgeglichen.</strong> Dieser originale Day-{day}-Liedtext ist bereits veröffentlicht, aber die aktuelle Aufnahme hat einen anderen Dateinamen. Deshalb sind die Zeilen hier nicht zeitgesteuert. Bitte den Text beim Hören mit der Aufnahme vergleichen.</p>}
          {synchronized && <label><input type="checkbox" checked={follow} onChange={e=>setFollow(e.target.checked)}/> Mitlesen folgen</label>}
          <LessonSongLyrics key={track?.objectKey} audioRef={audio} song={song} cues={synchronized ? pack.cues : []} time={time}
            onSeek={synchronized ? (seconds=>{if(audio.current){audio.current.currentTime=seconds;setTime(seconds);}}) : undefined}
            follow={synchronized && follow}/>
        </> : <p role="status">{loading ? 'Der Liedtext wird geladen…' :
          'Für genau diese veröffentlichte MP3 ist noch kein geprüfter Liedtext mit Zeitmarken hinterlegt. Bitte die passende .lyrics.json neben dem MP3 in R2 veröffentlichen; ein anderer Liedtext wird nicht eingeblendet.'}</p>}
        <button type="button" onClick={()=>changeTab('questions')}>Weiter · Fragen beantworten</button>
      </div>}

      {effectiveView==='questions' && <>
        {bilingualReference && <p className="published-song-lesson__note">
          {pulliQuizPack ? 'Die Ausschnitte verwenden geschätzte Zeitmarken dieser Aufnahme.'
            : !duration ? 'Falls nötig, starte die Aufnahme kurz, damit die Länge geladen wird.'
            : 'Die Aufnahmelänge passt nicht zu den Zeitmarken. Hört den Ausschnitt frei.'}
        </p>}
        <SongListeningQuiz key={track?.objectKey} audioRef={audio} recording={track}
          pack={bilingualReference ? pulliQuizPack : pack}
          loading={loading || loaded.resolvingLyrics || Boolean(bilingualReference && !duration)}
          hasAudio={Boolean(track?.src)} />
      </>}
      {level === 'A2' && [19, 20].includes(day) && <p className="published-song-lesson__note">
        Das separate Hören-Gespräch bleibt auf der nächsten Folie.
      </p>}
    </section>
  );
}
