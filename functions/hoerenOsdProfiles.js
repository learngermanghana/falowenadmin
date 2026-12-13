"use strict";

// Adult standard ÖSD sample formats. The tasks, scripts and voices produced by
// Falowen are original practice, not official ÖSD recordings or scoring.
const REFERENCE = {
  A1: ["osd-zertifikat-a1-za1", 10],
  A2: ["osd-zertifikat-a2-za2", 15],
  B1: ["osd-zertifikat-b1-zb1", 40],
  B2: ["osd-zertifikat-b2-zb2", 30],
  C1: ["osd-zertifikat-c1-zc1", 40],
};
const TASKS = {
  A1: [
    ["Fünf Hörtexte · Bildzuordnung", "announcement", "multiple-choice", 5, 1, 30, 125, "Alltag in der Stadt", "Fünf kurze, klar unterscheidbare Einzeltexte, je einmal. Im Original werden fünf Texte sechs Fotos zugeordnet. Für diese Audioübung verwende pro Hörtext drei kurze Bildbeschreibungen als Textoptionen; behaupte nicht, dass Fotos angezeigt werden.", "Bildzuordnung als Textauswahl"],
    ["Telefonische Nachricht · Notizen", "telephone", "short-answer", 5, 2, 30, 100, "Eine Nachricht zur Wohnungsbesichtigung", "Eine zusammenhängende Nachricht mit fünf eindeutig hörbaren Notizfeldern, etwa Tag, Uhrzeit, Ort oder Nummer. Verwende kurze Freitextlücken."],
    ["Fünf Personen · eine Antwort je Person", "interview", "multiple-choice", 5, 1, 10, 145, "Lieblingsorte", "Fünf kurze Antworten auf dieselbe Frage. Je Person genau eine passende Kategorie. Das Original hat ein gemeinsames Raster; hier drei feste Kategorien als Textauswahl.", "Gemeinsames Raster als Dreierauswahl"],
  ],
  A2: [
    ["Zwei Meldungen · vier richtige Angaben", "radio", "multi-select", 1, 1, 30, 155, "Freizeitprogramm am Wochenende", "Zwei unterschiedlich formulierte Meldungen mit demselben Sachinhalt, jeweils einmal. Eine gemeinsame Auswahlliste mit genau acht Angaben, darunter genau vier richtige. Beide Meldungen müssen jede richtige Angabe stützen."],
    ["Nachricht · fünf Notizen", "telephone", "short-answer", 5, 2, 30, 130, "Ein gemeinsamer Ausflug", "Eine durchgehende Nachricht; fünf offene, kurze Notizfelder mit Uhrzeit, Menge, Ort oder anderen überprüfbaren Details."],
    ["Straßenumfrage · mehrere Antworten", "interview", "multi-select", 5, 1, 30, 210, "Freizeit in der Nachbarschaft", "Eine Umfrage mit fünf Personen zur gleichen Frage; jeweils eine Frage pro Person mit derselben Liste von fünf Optionen. In mehreren Fragen sind mehrere Antworten richtig."],
  ],
  B1: [
    ["Fünf Kurztexte · R/F und a–c", "radio", "paired", 10, 2, 0, 235, "Alltag, Arbeit und Freizeit", "Fünf voneinander unabhängige Kurztexte. Unmittelbar je Text zwei Aufgaben in dieser Reihenfolge: eine Richtig/Falsch-Aussage, dann eine a–c-Frage. Wiederhole jeden Text einzeln, nicht die Gesamtaufgabe.", null, true],
    ["Eine Durchsage oder Führung · a–c", "announcement", "multiple-choice", 5, 1, 60, 275, "Ein Rundgang im Kulturzentrum", "Ein zusammenhängender Hörtext mit fünf a–c-Fragen in der Reihenfolge der gehörten Informationen."],
    ["Ein Gespräch · Richtig/Falsch", "dialogue", "richtig-falsch", 7, 1, 60, 320, "Eine Veranstaltung vorbereiten", "Ein natürliches Gespräch zwischen zwei Personen und sieben Richtig/Falsch-Aussagen."],
    ["Radiodiskussion · Sprecher zuordnen", "discussion", "multiple-choice", 8, 2, 60, 385, "Wohnen ohne Auto", "Eine moderierte Radiodiskussion mit drei klar unterscheidbaren Sprechern. Dieselben drei Sprecheroptionen für alle acht Zuordnungsfragen."],
  ],
  B2: [
    ["Radiosendung · Richtig/Falsch", "radio", "richtig-falsch", 10, 2, 90, 505, "Reparatur statt Neukauf", "Eine zusammenhängende Radiosendung mit zehn Richtig/Falsch-Aussagen zu Details und Zusammenhängen."],
    ["Zwei Personen · Informationen in einer Tabelle", "dialogue", "short-answer", 10, 1, 90, 470, "Drei regionale Lernzentren vergleichen", "Informationsgespräch zwischen zwei Personen zu drei vergleichbaren Angeboten. Das Original kombiniert Lücken und Auswahlkästchen in einer Tabelle. Verwende zehn klar beschriftete offene Tabellenfelder als kompakte Übung, geordnet nach Angebot und Merkmal.", "Tabelle und Kästchen als kompakte Kurzantworten"],
  ],
  C1: [
    ["Radiosendung · a–c", "radio", "multiple-choice", 10, 2, 120, 575, "Stadtbäume und Mikroklima", "Eine anspruchsvolle Radiosendung mit klaren thematischen Abschnitten und zehn chronologisch geordneten a–c-Fragen zu Aussagen, Details und Schlussfolgerungen."],
    ["Vortrag · Notizen ergänzen", "lecture", "short-answer", 10, 2, 90, 560, "Bürgerforschung in der Stadt", "Ein zusammenhängender, gut strukturierter Vortrag mit zehn kurzen, chronologisch geordneten Notizlücken. Vor dem Hören Thema sichtbar machen, die richtigen Lösungen nicht in Anweisungen verraten."],
  ],
};

const OSD_PROFILES = Object.freeze(Object.fromEntries(Object.entries(TASKS).map(([level, tasks]) => {
  const [slug, moduleMinutes] = REFERENCE[level];
  return [level, Object.freeze(Object.fromEntries(tasks.map((task, i) => {
    const [label, type, kind, questionCount, repeats, prepSeconds, wordTarget, topic, structure, adaptation, repeatEachText] = task;
    const part = String(i + 1);
    return [part, Object.freeze({
      provider: "osd", level, part, examLabel: level === "B1" ? "Teil" : "Aufgabe",
      label, type, kind, questionCount, repeats, prepSeconds, wordTarget, topic, structure,
      adaptation: adaptation || "", repeatEachText: Boolean(repeatEachText), moduleMinutes,
      sourceUrl: "https://osd.at/portfolio-item/" + slug + "/",
      // Do not preload an incomplete script that could be mistaken for a task.
      preview: "",
    })];
  })))];
})));

function buildOsdPrompt(profile, topic, questionSpec) {
  return [
    "Create an original, independent Falowen practice activity in German. Never copy or recreate an official ÖSD sample, its passage, questions, audio, or branding.",
    "Format reference: standard adult ÖSD Zertifikat " + profile.level + ", Hören " + profile.examLabel + " " + profile.part + ".",
    "Topic: " + topic + ". Target " + profile.wordTarget + " original spoken words. Match CEFR " + profile.level + ".",
    profile.structure,
    "Begin with one short instruction in voice A: only. Announce the real question type shown in the worksheet. For audio use new-line B:, C: and/or D: for the actual content, separated from A. Use distinct task speakers for dialogue or multiple respondents.",
    profile.repeatEachText
      ? "Separate the five texts with exactly four standalone [PAUSE 8] markers. Do not use this marker elsewhere. Write each text once; the audio mixer repeats each separately."
      : "Use [PAUSE 3] only when a short break is needed between texts. Write each passage only once; Falowen handles the replay.",
    "The app adds preparation time. Do not add a reading-time pause, read questions or answers aloud, or add a closing narrator turn. The transcript must fit within 7,500 characters.",
    "Natural standard German from Austria, Germany or German-speaking Switzerland is suitable. Never imitate a real voice or promise regional pronunciation; these are synthetic studio voices.",
    questionSpec,
  ].join("\n");
}

module.exports = { OSD_PROFILES, buildOsdPrompt };
