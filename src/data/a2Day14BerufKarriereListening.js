import supplied from './a2Day14BerufKarriereQuestions.json' with { type: 'json' };

// Teacher-supplied recording for ungraded classroom practice, not workbook Teil 4.
export const A2_DAY14_BERUF_KARRIERE_AUDIO_KEY = 'a2/day-14/falowen-a2-hoeren-beruf-und-karriere.mp3';
export const A2_DAY14_BERUF_KARRIERE_LISTENING = Object.freeze({
  level: 'A2',
  day: 14,
  title: supplied.title,
  audioKey: A2_DAY14_BERUF_KARRIERE_AUDIO_KEY,
  suggestedMinutes: 7,
  transcript: Object.freeze([]),
  previewWords: ['der Grafiker', 'die Werbeagentur', 'gestalten', 'die Überstunden', 'hilfsbereit'],
  playbackNote: 'Lest die fünf Aussagen. Hört die Aufnahme zweimal und entscheidet: richtig oder falsch. Die Lösungen erst danach anzeigen.',
  questions: Object.freeze(supplied.questions.map(item => Object.freeze({
    prompt: item.question,
    options: Object.freeze(['Richtig', 'Falsch']),
    correctIndex: item.answer === 'Richtig' ? 0 : 1,
    answer: item.answer,
    evidence: item.evidence,
    hint: 'Achte auf Lukas’ Beruf, Aufgaben, Arbeitszeiten und Kollegen.',
    explanation: `Hörbeleg: „${item.evidence}“`,
  }))),
});
