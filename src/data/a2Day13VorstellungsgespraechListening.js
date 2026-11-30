import supplied from './a2Day13VorstellungsgespraechQuestions.json' with { type: 'json' };

// Teacher-supplied classroom recording; the graded workbook stays separate.
// The provided evidence quotations do not constitute a full transcript.
export const A2_DAY13_VORSTELLUNGSGESPRAECH_AUDIO_KEY = 'a2/day-13/falowen-a2-hoeren-ein-vorstellungsgesprach.mp3';
export const A2_DAY13_VORSTELLUNGSGESPRAECH_LISTENING = Object.freeze({
  level: 'A2',
  day: 13,
  title: supplied.title,
  audioKey: A2_DAY13_VORSTELLUNGSGESPRAECH_AUDIO_KEY,
  suggestedMinutes: 7,
  transcript: Object.freeze([]),
  previewWords: ['die Rezeptionistin', 'die Berufserfahrung', 'fließend', 'das Wochenende', 'die Urlaubstage'],
  playbackNote: 'Lest zuerst die fünf Fragen. Hört dann die Aufnahme zweimal und wählt jeweils eine Antwort.',
  questions: Object.freeze(supplied.questions.map(item => Object.freeze({
    prompt: item.question,
    options: Object.freeze([...item.options]),
    correctIndex: item.correctIndex,
    answer: item.options[item.correctIndex],
    evidence: item.evidence,
    hint: 'Achte auf Frau Webers Erfahrung und die Arbeitsbedingungen.',
    explanation: `Hörbeleg: „${item.evidence}“`,
  }))),
});
