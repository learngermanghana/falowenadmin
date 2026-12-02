import { getClassroomGame } from "../data/classroomGames.js";
import { getA1PresenterMusicStage } from "../data/a1PresenterMusicStage.js";
import { A1_PUBLISHED_WORKBOOK_BY_ASSIGNMENT } from "../data/a1PublishedWorkbookRoutes.js";

const presentationTypes = new Set(["workbook-presentation", "b1-workbook-presentation"]);

// Snapshot of learner web/src/data/a1AssignmentRegistry.js (blob 6882e2a543a4bc020c06066f5c91471c01ed6179).
// Assignment labels and destinations, not questions or marking keys.
const a1WorkbookAssignments = {
  "A1-0.1": {"url":"/campus/course/a1-day-1-greetings-workbook","labels":["Teil 1 · Reading Text","Teil 2 · Multiple-Choice Questions"]},
  "A1-0.2_1.1": {"url":"/campus/course/a1-day-2-foundations-workbook","labels":["Teil 1 · Alphabet und Buchstabieren","Teil 2 · du, ihr oder Sie?","Teil 3 · Personalpronomen","Teil 4 · Verbkonjugation","Teil 5 · Erste Sätze"]},
  "A1-1.2": {"url":"/campus/course/a1-day-3-pronouns-introducing-yourself-workbook","labels":["Teil 1 · Lesen","Teil 2 · Schreiben (Exercise)","Teil 3 · Hören"]},
  "A1-2": {"url":"/campus/course/a1-day-4-numbers-for-beginners-workbook","labels":["Teil 1 · Formular ausfüllen","Teil 2 · Zahlen als Wörter","Teil 3 · Sprechen: Telefonnummer"]},
  "A1-3": {"url":"/campus/course/a1-chapter-3-asking-about-prices-workbook","labels":["Teil 1: Preise und Kosten (Exercise 1)","Teil 2: Sprechen über die Familie (Exercise 2)","Teil 3: gern oder mögen? (Exercise 3)"]},
  "A1-4": {"url":"/campus/course/a1-day-8-countries-and-languages-workbook","labels":["Teil 1 · Countries and Languages Part 1: Translation","Teil 2 · Sprechen: Sich vorstellen","Teil 3 · Germany's Neighbors (Hören)"]},
  "A1-5": {"url":"/campus/course/a1-chapter-5-german-cases-workbook","labels":["Teil 1: Vocabulary Review","Teil 2: Nominative Case","Teil 3: Accusative Case"]},
  "A1-6": {"url":"/campus/course/a1-day-10-objects-colors-possessive-articles-workbook","labels":["Teil 1 · Lesen","Teil 2 · Hören"]},
  "A1-7": {"url":"/campus/course/a1-day-11-understanding-time-workbook","labels":["Teil 1 · Lesen: Schilder und Öffnungszeiten","Teil 2 (Hören): Listening Questions"]},
  "A1-8": {"url":"/campus/course/a1-day-12-24-hour-clock-and-dates-workbook","labels":["Teil 1: Lesen · E-Mails und SMS","Teil 2: Lesen · Schilder und Fahrpläne"]},
  "A1-9": {"url":"/campus/course/a1-day-16-food-and-negation-food-and-daily-life-workbook","labels":["Teil 1 · Lesen","Teil 2 · Hörverstehen","Teil 3 · Schreiben"]},
  "A1-10": {"url":"/campus/course/a1-day-16-food-and-negation-kapitel-10-workbook","labels":["Teil 1 · Lesen / Schreiben","Teil 2 · Hören"]},
  "A1-11": {"url":"/campus/course/a1-day-17-instructions-and-directions-kapitel-11-workbook","labels":["Teil 1 · Sprechen: Bitten und Reagieren","Teil 2 · Hören: Wegbeschreibung zum Bahnhof","Teil 3 · Lesen: Wegbeschreibung"]},
  "A1-12.1": {"url":"/campus/course/two-case-prepositions-wechselpraepositionen-day-18?view=workbook","labels":["Teil 1 · Lesen: Bahn, Auto & Beruf","Teil 3 · Hören"]},
  "A1-5.9": {"url":"/campus/course/verboten-erlaubt-5-9","labels":["Teil 1 · Sich vorstellen","Teil 2 · Fragen und Antworten","Teil 3 · Bitten und Reagieren"]},
  "A1-12.3": {"url":"/campus/course/letter-writing-intro-german-a1-day-12-3","labels":["Teil 1 · Informal letter: Invitation to Julia","Teil 2 · Formal letter: Sprachakademie München"]},
  "A1-13": {"url":"/campus/course/a1-day-21-weather-workbook","labels":["Teil 1 · Anzeigen","Teil 2 · Nachricht","Teil 3 · Schreiben","Teil 4 · Hören"]},
  "A1-14.1": {"url":"/campus/course/a1-day-22-health-and-body-parts-workbook","labels":["Teil 1 · Lesen: Anzeigen und Termine","Teil 2 · Lesen: Ihr Termin","Teil 3 · Hören"]},
};
const isA1Music = stage => ["published-music", "lesson-music"].includes(stage.type) ||
  ["music", "music-reading"].includes(stage.step) ||
  (stage.step === "listening" && stage.hasMusic);

function workbookSummary(slide, stages, grammarPresenter) {
  const id = String(slide.assignmentId || "").trim().toUpperCase();
  const assignment = a1WorkbookAssignments[id];
  const connection = slide.workbookConnection || {};
  const authored = stages.findLast(stage => stage.type === "workbook" && stage.id !== "a1-workbook-summary");
  const url = assignment?.url || connection.workbookUrl || A1_PUBLISHED_WORKBOOK_BY_ASSIGNMENT[id] ||
    authored?.workbookUrl || stages.findLast(stage => stage.workbookUrl)?.workbookUrl || "";
  // Prefer current learner labels for assessed tasks, since older Admin
  // teaching notes can describe a different set of workbook exercises.
  const items = assignment
    ? assignment.labels.map(label => ({ label, detail: id === "A1-5"
        ? (connection.parts || []).find(part => part.label.replace(/\s*[·:]\s*/g, " ") === label.replace(/\s*[·:]\s*/g, " "))?.detailEn || ""
        : "" }))
    : (connection.parts || authored?.items || []).filter(part => part.label !== "Grammar")
      .map(part => ({ label: part.label, detail: part.detailEn || part.detail || "" }));
  const instruction = assignment
    ? "Complete the listed workbook sections and follow the submission instructions in Falowen."
    : "Continue with the activities in your workbook. Follow the instructions on the learner page.";
  if (grammarPresenter) return {
    id: "a1-workbook-summary", type: "workbook", kicker: "Summary · Workbook",
    title: "Workbook · Was ist zu tun?", items, workbookUrl: url,
    activityInstruction: instruction, activityKind: assignment ? undefined : "self-practice", actionLabel: "Open workbook",
    suggestedMinutes: 2,
  };
  return {
    id: "a1-workbook-summary", type: "summary", kicker: "Summary · Workbook",
    title: "Workbook · Was ist zu tun?", items, subtitle: instruction,
    nextSteps: url ? [{ label: "Open workbook", url }] : [], suggestedMinutes: 2,
  };
}

export function withClassroomGameFinale(slide, stages, { grammarPresenter = false } = {}) {
  const game = getClassroomGame(slide);
  if (!game || !stages.length) return stages;
  const original = stages.filter(stage => stage.id !== "classroom-game" &&
    (game.level !== "A1" || stage.id !== "a1-workbook-summary"));
  const finale = {
    id: "classroom-game", type: "classroom-game", kicker: game.level === "A1" ? "Game · Übung" : "Game · Abschluss",
    title: game.title, game, items: [], suggestedMinutes: 5,
    teacherPurpose: { student: "Spielt gemeinsam und begründet eure Antworten.",
      teacher: "Lass die Klasse zuerst antworten. Dann die Lösung zeigen. Freiwillige Übung ohne Bewertung." },
  };
  if (game.level === "A1") {
    const musicIndex = original.findIndex(isA1Music);
    let teaching = musicIndex < 0 ? original : original.slice(0, musicIndex);
    let music = musicIndex < 0 ? null : original[musicIndex];
    // Some special decks embed the song in a workbook or exit-check page.
    // Pull out the existing published music stage, not the redundant quiz.
    if (!music) {
      const embedded = teaching.findIndex(stage => stage.hasMusic);
      if (embedded >= 0) teaching = teaching.slice(0, embedded);
      if (grammarPresenter) music = getA1PresenterMusicStage(slide.assignmentId, slide.dayNumber);
    }
    // Day 5/7 and Day 16 combined media pages used to include an additional
    // reading exercise. Retain the song but not the reading activity.
    if (grammarPresenter && (music?.day5CombinedReading || music?.day6CombinedReading ||
        music?.day7CombinedReading || music?.step === "music-reading")) {
      music = getA1PresenterMusicStage(slide.assignmentId, slide.dayNumber) || music;
    }
    // With no available recording, retain teaching stages rather than invent
    // an audio source. Remove old workbook bridges so the summary is unique.
    teaching = teaching.filter(stage => stage.type !== "workbook" &&
      stage.type !== "summary" && stage.step !== "workbook" && stage.step !== "recap");
    return [...teaching, ...(music ? [music] : []), finale, workbookSummary(slide, stages, grammarPresenter)];
  }
  const presentation = original.findLast(stage => presentationTypes.has(stage.type)) ||
    (game.id === "B1-5.17" ? original.find(stage => stage.type === "b1-goethe-practice") : null);
  return presentation ? [...original.filter(stage => stage !== presentation), presentation, finale] : [...original, finale];
}
