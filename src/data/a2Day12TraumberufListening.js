import supplied from './a2Day12TraumberufQuestions.json' with { type: 'json' };

// Teacher-supplied classroom recording, separate from graded workbook Hören.
// Evidence snippets are not a full transcript.
export const A2_DAY12_TRAUMBERUF_AUDIO_KEY = 'a2/day-12/falowen-a2-hoeren-mein-traumberuf.mp3';
export const A2_DAY12_TRAUMBERUF_LISTENING = Object.freeze({
  level: 'A2',
  day: 12,
  title: supplied.title,
  audioKey: A2_DAY12_TRAUMBERUF_AUDIO_KEY,
  suggestedMinutes: 7,
  transcript: Object.freeze([]),
  previewWords: ['der Tierarzt', 'das Haustier', 'der Bauernhof', 'auf dem Land', 'Veterinärmedizin studieren'],
  playbackNote: 'Lest zuerst die fünf Fragen. Hört dann die Aufnahme zweimal und wählt jeweils eine Antwort.',
  questions: Object.freeze(supplied.questions.map(item => Object.freeze({
    prompt: item.question,
    options: Object.freeze([...item.options]),
    correctIndex: item.correctIndex,
    answer: item.options[item.correctIndex],
    evidence: item.evidence,
    hint: 'Achte auf Leons Berufswunsch und seine Gründe.',
    explanation: `Hörbeleg: „${item.evidence}“`,
  }))),
});
