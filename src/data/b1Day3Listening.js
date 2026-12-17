// Teacher-supplied B1 Day 3 classroom exercise. It is not graded workbook Hören.
export const B1_DAY3_AUDIO_KEY = "b1/day-03/falowen-b1-hoeren-erfolgsgeschichten.mp3";
const OPTIONS = Object.freeze(["Richtig", "Falsch"]);
const source = [
  {
    "question": "Lukas hat einen Onlineshop für faire Mode gestartet.",
    "evidence": "Ich habe endlich den Mut gehabt, meinen eigenen Onlineshop für faire Mode zu starten.",
    "answer": "Richtig"
  },
  {
    "question": "Vor einem Jahr hat Lukas bereits in der Modebranche gearbeitet.",
    "evidence": "Vor einem Jahr habe ich noch in einer Werbeagentur gearbeitet und war total unzufrieden.",
    "answer": "Falsch"
  },
  {
    "question": "Am Anfang war die Gründung für Lukas sehr stressig.",
    "evidence": "Am Anfang war es extrem stressig.",
    "answer": "Richtig"
  },
  {
    "question": "Lukas hat von Anfang an viel finanzielle Unterstützung von seiner Familie bekommen.",
    "evidence": "Niemand hat mich unterstützt.",
    "answer": "Falsch"
  },
  {
    "question": "Lukas plant nun, bald die ersten Mitarbeiter einzustellen.",
    "evidence": "Jetzt kann ich sogar schon die ersten Mitarbeiter einstellen.",
    "answer": "Richtig"
  }
];

export const B1_DAY3_LISTENING = Object.freeze({
  level: "B1",
  day: 3,
  title: "Erfolgsgeschichten · Lukas gründet einen Onlineshop",
  audioKey: B1_DAY3_AUDIO_KEY,
  suggestedMinutes: 8,
  playbackNote: "Lies die fünf Aussagen. Höre die Aufnahme und entscheide: richtig oder falsch. Begründe anschließend deine Antwort.",
  previewWords: Object.freeze(["faire Mode", "die Werbeagentur", "die Gründung", "Unterstützung", "jemanden einstellen"]),
  questions: Object.freeze(source.map(({ question, answer, evidence }) => Object.freeze({
    prompt: question, options: OPTIONS, correctIndex: OPTIONS.indexOf(answer), answer, evidence,
    explanation: `Hörbeleg: „${evidence}“`,
  }))),
});
