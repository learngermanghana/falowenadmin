import SongListeningQuiz from "./SongListeningQuiz.jsx";
import TeachingSongAnimation from "./TeachingSongAnimation.jsx";
import { useEffect, useRef, useState } from "react";
import LessonSongLyrics from "./LessonSongLyrics.jsx";
import { hasCompleteSongTiming } from "../utils/songLyrics.js";
import "./PublishedSongLessonStage.css";
import "./LessonSongStage.css";

export default function SwahiliSlideMusic({ track }) {
  if (!track?.objectKey) return <p role="status">Hakuna rekodi iliyochapishwa kwa somo hili.</p>;
  return <RecordingLyrics key={track.objectKey} track={track} />;
}

function RecordingLyrics({ track }) {
  const audioRef = useRef(null);
  const [pack, setPack] = useState(null);
  const [loading, setLoading] = useState(true);
  const [time, setTime] = useState(0);
  const [view, setView] = useState("listen");
  const [follow, setFollow] = useState(true);
  const [audioError, setAudioError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    fetch("https://www.falowen.app/api/music-lyrics?key=" + encodeURIComponent(track.objectKey),
      { signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(result => {
        if (!controller.signal.aborted && result?.objectKey === track.objectKey
          && typeof result.lyrics === "string") setPack(result);
      })
      .catch(() => {})
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [track.objectKey]);

  const matched = hasCompleteSongTiming(pack?.cues, pack?.lyrics);
  const isB1Day28 = track.id === "swahili-b1-day-28";
  const openView = next => {
    if (next === "questions") audioRef.current?.pause();
    setView(next);
  };
  const updateTime = event => setTime(event.currentTarget.currentTime);

  return <section className="published-song-lesson" lang="sw"
    aria-label={`Falowen Music · Kiswahili ${track.level} · Day ${track.day}`}>
    <header className="published-song-lesson__head">
      <div><span>FALOWEN MUSIC · KISWAHILI {track.level} · SOMO LA {track.day}</span>
        <h2>{track.title}</h2>
        <p>Kusikiliza · Maneno ya wimbo · Maswali</p>
      </div>
    </header>
    <div className="published-song-lesson__player">
      <div><strong>♫ Sikiliza wimbo</strong>
        <small>Wimbo uliochapishwa katika Falowen Music · Si zoezi la Kusikiliza la mtihani</small>
      </div>
      <audio ref={audioRef} controls={view !== "questions"} preload="metadata" src={track.audioUrl}
        aria-label={track.title} onTimeUpdate={updateTime} onSeeked={updateTime}
        onEnded={() => setTime(-1)}
        onError={() => setAudioError("Rekodi haipatikani. Angalia kiungo cha MP3 katika Falowen Music.")}/>
      {audioError && <p role="alert">{audioError}</p>}
      <a href={`https://music.falowen.app/song/${encodeURIComponent(track.id)}`}
        target="_blank" rel="noopener noreferrer">Fungua katika Falowen Music</a>
    </div>

    <div className="published-song-lesson__tabs" role="group" aria-label="Hatua za mazoezi ya wimbo">
      <button type="button" className={view === "listen" ? "is-active" : ""}
        aria-pressed={view === "listen"} onClick={() => openView("listen")}>1 · Sikiliza</button>
      <button type="button" className={view === "lyrics" ? "is-active" : ""}
        aria-pressed={view === "lyrics"} onClick={() => openView("lyrics")}>2 · Maneno</button>
      <button type="button" className={view === "questions" ? "is-active" : ""}
        aria-pressed={view === "questions"} onClick={() => openView("questions")}>3 · Maswali</button>
    </div>

    {view === "listen" && <div className="published-song-lesson__section">
      {track.audioUrl && <TeachingSongAnimation audioRef={audioRef} title={track.title} lyrics={pack?.lyrics || ""} cues={pack?.cues || []} timingStatus={pack?.timingStatus} language="sw" />}
      {pack?.story && <details>
        <summary>Kuhusu wimbo · <span lang="en">Behind the Song</span></summary>
        <p>{pack.story.sw}</p>
        <p lang="en">{pack.story.en}</p>
        <h4>Utakachojifunza · <span lang="en">What you’ll practise</span></h4>
        <p>{pack.story.focusSw}</p>
        <p lang="en">{pack.story.focusEn}</p>
      </details>}
      <h3>Sikiliza kwanza.</h3>
      <p>{isB1Day28 ? "Wimbo unataja njia gani za kutunza mazingira?" :
        "Sikiliza wimbo. Ni maneno gani unayosikia?"}</p>
      <p>Sikiliza mara ya kwanza bila kusoma maneno. Kisha sikiliza tena na ufuatilie maneno.</p>
      <button type="button" onClick={() => openView("lyrics")}>Endelea · Maneno ya wimbo</button>
    </div>}

    {view === "lyrics" && <div className="published-song-lesson__section">
      <h3>Maneno ya wimbo · {track.title}</h3>
      {loading && <p role="status">Maneno ya wimbo yanapakiwa…</p>}
      {!loading && !pack?.lyrics && <p role="status">
        Hakuna maneno yaliyothibitishwa kwa rekodi hii bado. Hakuna maneno kutoka kwa rasimu nyingine yatakayoonyeshwa.
      </p>}
      {pack?.lyrics && <>
        {pack.transcriptionStatus === "automatic" && <p role="status">
          Rasimu ya maneno ya wimbo imetolewa kiotomatiki; mwalimu ahakikishe usahihi wake.
        </p>}
        {!matched && <p role="status">
          Alama za muda zilizokaguliwa kwa rekodi hii hazijakamilika. Maneno yanaonyeshwa bila kuangaziwa kiotomatiki.
        </p>}
        <label><input type="checkbox" checked={follow} disabled={!matched}
          onChange={event => setFollow(event.target.checked)}/> Fuata maneno yanayoimbwa</label>
        {matched && pack.timingStatus === "estimated" && <small>Muda wa kila mstari ni wa kukadiria.</small>}
        <LessonSongLyrics audioRef={audioRef} song={pack} cues={pack.cues} time={time} follow={follow}
          language="sw" label="Maneno yanayoimbwa"
          onSeek={start => { if (audioRef.current) audioRef.current.currentTime = start; }} />
      </>}
      <button type="button" onClick={() => openView("questions")}>Endelea · Maswali</button>
    </div>}

    {view === "questions" && <SongListeningQuiz audioRef={audioRef}
      recording={track} pack={track.audioUrl ? pack : null} language="sw" loading={loading} hasAudio={Boolean(track.audioUrl)} />}
  </section>;
}
