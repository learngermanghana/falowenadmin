// Classroom practice only. This separate private recording does not change the graded workbook.
export const B1_DAY4_AUDIO_KEY = "b1/day-04/falowen-b1-hoeren-wohnung-suchen.mp3";
const OPTIONS = Object.freeze(["Richtig", "Falsch"]);
const source = [
  {
    "question": "Jonas hat bei seiner Suche nur Online-Portale genutzt.",
    "evidence": "Ich habe sowohl im Internet auf Portalen gesucht als auch Freunde gefragt.",
    "answer": "Falsch"
  },
  {
    "question": "Auf Online-Portalen gibt es laut Jonas viele Angebote, aber manche Anzeigen sind schon alt.",
    "evidence": "Online findet man zwar sehr viele Angebote, aber oft sind die Anzeigen schon alt oder man bekommt keine Antwort.",
    "answer": "Richtig"
  },
  {
    "question": "Ein Kollege hat Jonas gestern eine Anzeige gezeigt, die bereits online stand.",
    "evidence": "Ein Kollege hat mir gestern eine Anzeige gezeigt, die noch gar nicht online war.",
    "answer": "Falsch"
  },
  {
    "question": "Die Warmmiete für die Wohnung liegt bei achthundert Euro inklusive Nebenkosten und Heizung.",
    "evidence": "Die Warmmiete beträgt achthundert Euro inklusive Nebenkosten und Heizung.",
    "answer": "Richtig"
  },
  {
    "question": "Jonas trifft sich am Sonntag mit dem Vermieter zur Besichtigung.",
    "evidence": "Am kommenden Samstag um vierzehn Uhr treffe ich mich mit dem Vermieter.",
    "answer": "Falsch"
  }
];

export const B1_DAY4_LISTENING = Object.freeze({
  level: "B1",
  day: 4,
  title: "Wohnung suchen · Jonas findet eine Anzeige",
  audioKey: B1_DAY4_AUDIO_KEY,
  suggestedMinutes: 8,
  playbackNote: "Lest zuerst die fünf Aussagen. Ihr hört das Gespräch zweimal. Entscheidet: richtig oder falsch?",
  previewWords: Object.freeze(["das Wohnungsportal", "die Anzeige", "die Warmmiete", "die Nebenkosten", "die Besichtigung"]),
  questions: Object.freeze(source.map(({ question, answer, evidence }) => Object.freeze({
    prompt: question, options: OPTIONS, correctIndex: OPTIONS.indexOf(answer), answer, evidence,
    explanation: `Hörbeleg: „${evidence}“`,
  }))),
});
