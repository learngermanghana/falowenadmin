import supplied from './a2Day15LieblingssportQuestions.json' with { type: 'json' };

// The teacher supplied the question key, not an audio object path.
// Leave audio unlinked until the exact private R2 object is supplied.
export const A2_DAY15_LIEBLINGSSPORT_LISTENING = Object.freeze({
  level: 'A2',
  day: 15,
  title: supplied.title,
  audioKey: '',
  audioStatus: 'pending',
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
