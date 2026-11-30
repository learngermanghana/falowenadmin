import supplied from './a2Day11VerkehrsmittelQuestions.json' with { type: 'json' };

// Teacher-supplied classroom recording, separate from graded workbook Hören.
// Evidence snippets are not a full transcript.
export const A2_DAY11_VERKEHRSMITTEL_AUDIO_KEY = 'a2/day-11/falowen-a2-hoeren-verkehrsmittel-vergleichen.mp3';
export const A2_DAY11_VERKEHRSMITTEL_LISTENING = Object.freeze({
  level: 'A2',
  day: 11,
  title: supplied.title,
  audioKey: A2_DAY11_VERKEHRSMITTEL_AUDIO_KEY,
  suggestedMinutes: 7,
  transcript: Object.freeze([]),
  previewWords: ['das Verkehrsmittel', 'der Stau', 'die Autobahn', 'früh buchen', 'stressfreier'],
  playbackNote: 'Lest zuerst die fünf Fragen. Hört dann die Aufnahme zweimal und wählt jeweils eine Antwort.',
  questions: Object.freeze(supplied.questions.map(item => Object.freeze({
    prompt: item.question,
    options: Object.freeze([...item.options]),
    correctIndex: item.correctIndex,
    answer: item.options[item.correctIndex],
    evidence: item.evidence,
    hint: 'Achte darauf, wie Lukas Zug und Auto vergleicht.',
    explanation: `Hörbeleg: „${item.evidence}“`,
  }))),
});
