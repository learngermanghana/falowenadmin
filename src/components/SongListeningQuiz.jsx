import { useEffect, useState } from 'react';
import { threeVerifiedHeardLyricQuestions } from '../utils/nextLyricQuestions.js';

const labels = {
  de: {
    title: 'Welche Liedzeile hast du gehört?',
    instructions: 'Hört den Ausschnitt und wählt eine der drei Zeilen.',
    options: 'Antwortmöglichkeiten', question: 'Frage',
    play: '▶ Ausschnitt abspielen', replay: '▶ Ausschnitt erneut abspielen',
    back: '← Vorherige', next: 'Nächste Frage →', restart: 'Von vorn beginnen',
    show: 'Musterlösung für Lehrkraft zeigen', hide: 'Musterlösung verbergen',
    correct: 'Richtig!', answer: 'Richtige Antwort',
    review: 'Die Zeile gemeinsam anhand der Aufnahme prüfen.',
    estimate: 'Zeitmarken oder Liedtext sind automatisch ermittelt.',
    unavailable: 'Für diese Aufnahme fehlen passende Liedzeilen mit Zeitmarken für drei eindeutige Antwortmöglichkeiten.',
    oral: 'Hört den Ausschnitt und sagt, welche Wörter ihr erkannt habt.',
    nextClip: 'Nächster Ausschnitt →',
    missingAudio: 'Die Aufnahme ist nicht verfügbar.',
  },
  sw: {
    title: 'Umesikia mstari gani?',
    instructions: 'Sikiliza kipande cha wimbo, kisha chagua mstari mmoja kati ya mitatu.',
    options: 'Mistari ya kuchagua', question: 'Swali',
    play: '▶ Sikiliza kipande', replay: '▶ Sikiliza kipande tena',
    back: '← Swali lililotangulia', next: 'Swali linalofuata →', restart: 'Anza tena',
    show: 'Onyesha jibu', hide: 'Ficha jibu',
    correct: 'Sahihi!', answer: 'Jibu sahihi',
    review: 'Hakikisheni mstari kwa kusikiliza rekodi.',
    estimate: 'Muda au maneno yametolewa kiotomatiki.',
    unavailable: 'Rekodi hii inahitaji mistari yenye muda unaolingana ili kuonyesha machaguo matatu.',
    oral: 'Sikiliza kipande cha wimbo, kisha taja maneno uliyosikia.',
    nextClip: 'Kipande kinachofuata →',
    missingAudio: 'Rekodi haipatikani.',
  },
};

export default function SongListeningQuiz({ audioRef, recording, pack, language = 'de', loading = false, hasAudio, duration }) {
  const copy = labels[language];
  const suggested = pack?.timingStatus === 'estimated' || pack?.transcriptionStatus === 'automatic';
  const source = suggested ? { ...pack, timingStatus: undefined, transcriptionStatus: undefined } : pack;
  const questions = threeVerifiedHeardLyricQuestions(source, recording, duration);
  const available = questions.length ? questions : threeVerifiedHeardLyricQuestions(source, recording, {
    ...duration, allowFewer: true, ignoreLegacyEndings: true,
  });
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(-1);
  const [revealed, setRevealed] = useState(false);
  const [started, setStarted] = useState(false);
  const question = available[index % available.length];
  const oral = hasAudio && !loading && !question;
  const start = question?.previewRange.start ?? (oral ? index * 12 : undefined);
  const end = question?.previewRange.end ?? (oral ? start + 12 : undefined);

  useEffect(() => {
    const player = audioRef.current;
    if (!player || start === undefined) return;
    let active = true;
    let frame;
    const stopAtEnd = () => {
      if (player.currentTime < end) return;
      player.pause();
      if (player.currentTime > end) player.currentTime = end;
    };
    const tick = () => {
      stopAtEnd();
      if (!player.paused) frame = window.requestAnimationFrame?.(tick);
    };
    const monitor = () => {
      window.cancelAnimationFrame?.(frame);
      frame = window.requestAnimationFrame?.(tick);
    };
    player.addEventListener('timeupdate', stopAtEnd);
    player.addEventListener('playing', monitor);
    player.currentTime = oral && Number.isFinite(player.duration) ? Math.min(start, Math.max(0, player.duration - 3)) : start;
    Promise.resolve(player.play()).then(() => {
      if (active) setStarted(true);
    }, () => {
      if (active) setStarted(false);
    });
    return () => {
      active = false;
      window.cancelAnimationFrame?.(frame);
      player.removeEventListener('timeupdate', stopAtEnd);
      player.removeEventListener('playing', monitor);
      player.pause();
    };
  }, [audioRef, recording?.objectKey, question?.id, start, end, oral]);

  const play = () => {
    const player = audioRef.current;
    if (!player) return;
    player.currentTime = oral && Number.isFinite(player.duration) ? Math.min(start, Math.max(0, player.duration - 3)) : start;
    Promise.resolve(player.play()).then(() => setStarted(true), () => setStarted(false));
  };
  const move = next => {
    setIndex(next);
    setSelected(-1);
    setRevealed(false);
    setStarted(false);
    if (next === index) play();
  };

  return <div className="published-song-lesson__section published-song-lesson__quiz">
    {question && <div className="published-song-lesson__quizmeta">
      <strong>{copy.question} {index % available.length + 1} / {available.length}</strong>
    </div>}
    <h3>{copy.title}</h3>
    {question ? <>
      <p>{copy.instructions}</p>
      {suggested && <small>{copy.estimate} {copy.review}</small>}
      <button type="button" className="published-song-lesson__line-preview" onClick={play}>
        {started ? copy.replay : copy.play}
      </button>
      <div className="published-song-lesson__options" role="group" aria-label={copy.options}>
        {question.options.map((option, i) => <button key={option} type="button"
          aria-pressed={selected === i} className={selected === i ? 'is-selected' : ''}
          onClick={() => { setSelected(i); setRevealed(false); }}>
          <strong>{String.fromCharCode(65 + i)}.</strong> {option}
        </button>)}
      </div>
      <button type="button" disabled={selected < 0} aria-pressed={revealed} onClick={() => setRevealed(value => !value)}>
        {revealed ? copy.hide : copy.show}
      </button>
      {revealed && <div role="status" className="published-song-lesson__answer">
        <strong>{suggested ? copy.review : selected === question.correctIndex ? copy.correct : copy.answer}</strong>
        <p>{question.answer}</p>
      </div>}
      <div className="published-song-lesson__quiznav">
        <button type="button" disabled={index === 0} onClick={() => move(index - 1)}>{copy.back}</button>
        {index + 1 < available.length
          ? <button type="button" onClick={() => move(index + 1)}>{copy.next}</button>
          : <button type="button" onClick={() => move(0)}>{copy.restart}</button>}
      </div>
    </> : oral ? <>
      <p>{copy.oral}</p>
      <small>{copy.unavailable}</small>
      <div className="published-song-lesson__quiznav">
        <button type="button" onClick={play}>{started ? copy.replay : copy.play}</button>
        <button type="button" onClick={() => move((index + 1) % 3)}>{copy.nextClip}</button>
      </div>
    </> : <p role="status">{loading ? (language === 'sw' ? 'Maswali yanapakiwa…' : 'Fragen werden geladen…') : copy.missingAudio}</p>}
  </div>;
}
