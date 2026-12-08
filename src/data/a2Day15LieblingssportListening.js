import supplied from './a2Day15LieblingssportQuestions.json' with { type: 'json' };

// Teacher-supplied private R2 recording for the existing classroom exercise.
export const A2_DAY15_LIEBLINGSSPORT_AUDIO_KEY = 'a2/day-15/falowen-a2-hoeren-mein-lieblingssport.mp3';
export const A2_DAY15_LIEBLINGSSPORT_LISTENING = Object.freeze({
  level: 'A2',
  day: 15,
  title: supplied.title,
  audioKey: A2_DAY15_LIEBLINGSSPORT_AUDIO_KEY,
  audioStatus: 'registered',
  suggestedMinutes: 7,
  transcript: Object.freeze([]),
  previewWords: ['die Hallenmannschaft', 'der Teamgeist', 'zusammenarbeiten', 'die Ausrüstung', 'die Sporthalle'],
  playbackNote: 'Lest die fünf Aussagen. Hört die Aufnahme zweimal und entscheidet: richtig oder falsch. Die Lösungen erst danach anzeigen.',
  questions: Object.freeze(supplied.questions.map(item => Object.freeze({
    prompt: item.question,
    options: Object.freeze(['Richtig', 'Falsch']),
    correctIndex: item.answer === 'Richtig' ? 0 : 1,
    answer: item.answer,
    evidence: item.evidence,
    hint: 'Achte auf Lukas’ Lieblingssport, Trainingszeiten, Teamgeist und Ausrüstung.',
    explanation: `Hörbeleg: „${item.evidence}“`,
  }))),
});
