// Source: falowen-b1-hoeren-traumwelten-questions-key.json. Classroom only.
export const B1_DAY1_AUDIO_KEY = "b1/day-01/falowen-b1-hoeren-traumwelten.mp3";
const source = [
  [
    "Wie sieht Leon laut Sophie aus?",
    "Du siehst so nachdenklich aus.",
    [
      "Sehr müde",
      "Nachdenklich",
      "Glücklich"
    ],
    1
  ],
  [
    "Woraus bestanden die Häuser in Leons Traum?",
    "Ich war in einer Stadt, in der alle Häuser aus Schokolade waren.",
    [
      "Aus Schokolade",
      "Aus Kuchen",
      "Aus Zucker"
    ],
    0
  ],
  [
    "Wonach hat das Stück von der Hauswand geschmeckt?",
    "Es hat nach Erdbeere geschmeckt.",
    [
      "Nach Vanille",
      "Nach Schokolade",
      "Nach Erdbeere"
    ],
    2
  ],
  [
    "Wovon träumt Sophie meistens?",
    "Ich träume meistens ganz langweilige Sachen, zum Beispiel von der Arbeit.",
    [
      "Von ihrer Arbeit",
      "Von ihrem Urlaub",
      "Von ihrer Familie"
    ],
    0
  ],
  [
    "Was machen Träume laut Leon neben der Verarbeitung von Tageserlebnissen?",
    "Manchmal zeigen sie auch unsere geheimen Wünsche.",
    [
      "Sie zeigen unsere Zukunftsängste.",
      "Sie zeigen unsere geheimen Wünsche.",
      "Sie zeigen vergangene Fehler."
    ],
    1
  ]
];
export const B1_DAY1_LISTENING=Object.freeze({
 level:"B1",day:1,title:"Traumwelten · Leon und Sophie",audioKey:B1_DAY1_AUDIO_KEY,suggestedMinutes:8,
 playbackNote:"Lies zuerst die fünf Fragen. Höre die Aufnahme und wähle jeweils die richtige Antwort. Begründe deine Wahl.",
 previewWords:Object.freeze(["nachdenklich","der Traum","die Hauswand","nach etwas schmecken","die Tageserlebnisse","geheime Wünsche"]),
 questions:Object.freeze(source.map(([prompt,evidence,options,correctIndex])=>Object.freeze({prompt,evidence,options:Object.freeze(options),correctIndex,answer:options[correctIndex],explanation:"Hörbeleg: „"+evidence+"“",hint:"Achte auf den genauen Wortlaut."}))),
});
