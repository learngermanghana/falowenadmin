// Source: falowen-b1-hoeren-freunde-furs-leben-questions-key.json. Classroom only.
export const B1_DAY2_AUDIO_KEY = "b1/day-02/falowen-b1-hoeren-freunde-furs-leben.mp3";
const OPTIONS = Object.freeze(["Richtig", "Falsch"]);
const source = [
  [
    "Das Sommerfest findet im Jugendzentrum statt.",
    "Das Fest findet im Stadtpark statt",
    "Falsch"
  ],
  [
    "Das Fest fängt am Samstag um vierzehn Uhr an.",
    "beginnt am Samstag um vierzehn Uhr",
    "Richtig"
  ],
  [
    "Man muss Eintritt bezahlen, um auf das Fest zu kommen.",
    "Der Eintritt ist komplett frei",
    "Falsch"
  ],
  [
    "Man muss sich unbedingt vor dem Fest online anmelden.",
    "Man muss sich auch nicht vorher anmelden",
    "Falsch"
  ],
  [
    "Helfer beim Aufbau bekommen ein kostenloses T-Shirt.",
    "bekommt ein gratis T-Shirt",
    "Richtig"
  ]
];
export const B1_DAY2_LISTENING = Object.freeze({
  level: "B1", day: 2, title: "Freunde fürs Leben", audioKey: B1_DAY2_AUDIO_KEY, suggestedMinutes: 8,
  playbackNote: "Lies zuerst die fünf Aussagen. Höre die Aufnahme und entscheide: richtig oder falsch. Begründe deine Wahl.",
  previewWords: Object.freeze(["das Sommerfest", "der Stadtpark", "der Eintritt", "sich anmelden", "der Aufbau", "kostenlos"]),
  questions: Object.freeze(source.map(([prompt,evidence,answer])=>Object.freeze({prompt,evidence,answer,options:OPTIONS,correctIndex:OPTIONS.indexOf(answer),explanation:"Hörbeleg: „"+evidence+"“",hint:"Achte auf den genauen Wortlaut."}))),
});
