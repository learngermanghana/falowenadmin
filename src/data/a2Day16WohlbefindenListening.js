import supplied from './a2Day16WohlbefindenQuestions.json' with { type: 'json' };

// Separate teacher-led classroom recording; do not replace the graded workbook dialogue.
export const A2_DAY16_WOHLBEFINDEN_AUDIO_KEY = 'a2/day-16/falowen-a2-hoeren-wohlbefinden-und-entspannung.mp3';
export const A2_DAY16_WOHLBEFINDEN_LISTENING = Object.freeze({
  level: 'A2', day: 16, title: supplied.title,
  audioKey: A2_DAY16_WOHLBEFINDEN_AUDIO_KEY, audioStatus: 'registered', suggestedMinutes: 7,
  transcript: Object.freeze([]),
  previewWords: ['gestresst', 'die Ruhe', 'der Yoga-Kurs', 'der Konferenzraum', 'die Matte'],
  playbackNote: 'Lest die fünf Aussagen. Hört die Aufnahme zweimal und entscheidet: richtig oder falsch. Die Lösungen erst danach anzeigen.',
  questions: Object.freeze(supplied.questions.map(item => Object.freeze({
    prompt: item.question, options: Object.freeze(['Richtig', 'Falsch']),
    correctIndex: item.answer === 'Richtig' ? 0 : 1, answer: item.answer,
    evidence: item.evidence, hint: 'Achte auf Kursort, Wochentag, Uhrzeit und Ausrüstung.',
    explanation: `Hörbeleg: „${item.evidence}“`,
  }))),
});
