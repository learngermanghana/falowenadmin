import { getClassroomGame } from "../data/classroomGames.js";
import { getA1PresenterReadingLesson } from "../data/a1PresenterReadingLessons.js";

const presentationTypes = new Set(["workbook-presentation", "b1-workbook-presentation"]);
const isReading = stage => stage.type === "reading" || stage.variant === "lesson-reading" ||
  stage.step === "reading" || stage.step === "timetable" || stage.step === "message" ||
  Boolean(stage.reading);

export function withClassroomGameFinale(slide, stages, { grammarPresenter = false } = {}) {
  const game = getClassroomGame(slide);
  if (!game || !stages.length) return stages;
  const original = stages.filter(stage => stage.id !== "classroom-game");
  const finale = {
    id: "classroom-game", type: "classroom-game", kicker: "Game · Abschluss",
    title: game.title, game, items: [], suggestedMinutes: 5,
    teacherPurpose: { student: "Spielt gemeinsam und begründet eure Antworten.",
      teacher: "Lass die Klasse zuerst antworten. Dann die Lösung zeigen. Freiwillige Übung ohne Bewertung." },
  };
  if (game.level === "A1") {
    const reading = original.findLast(isReading);
    if (reading) return [...original.filter(stage => stage !== reading), reading, finale];
    const source = getA1PresenterReadingLesson(game.id);
    if (source) {
      const stage = grammarPresenter
        ? { id: "final-reading", type: "reading", kicker: "Lesen", title: source.title, reading: source, items: source.checks }
        : { id: "final-reading", type: "knowledge", variant: "lesson-reading", kicker: "Lesen", title: source.title,
          textDe: source.textDe, instruction: source.readingPurpose, items: source.checks, answerItems: source.answers, evidence: source.evidence };
      return [...original, stage, finale];
    }
    // Some specialised decks have no separate published reading passage.
    return [...original, finale];
  }
  const presentation = original.findLast(stage => presentationTypes.has(stage.type)) ||
    (game.id === "B1-5.17" ? original.find(stage => stage.type === "b1-goethe-practice") : null);
  // Keep the existing content, but no summary, quiz, or workbook bridge follows the presentation/game.
  return presentation ? [...original.filter(stage => stage !== presentation), presentation, finale] : [...original, finale];
}
