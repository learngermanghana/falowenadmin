import { getClassroomGame } from "../data/classroomGames.js";
import { getA1PresenterReadingLesson } from "../data/a1PresenterReadingLessons.js";
import { getA1PresenterMusicStage } from "../data/a1PresenterMusicStage.js";

const presentationTypes = new Set(["workbook-presentation", "b1-workbook-presentation"]);
const isReading = stage => stage.type === "reading" || stage.variant === "lesson-reading" ||
  stage.step === "reading" || stage.step === "timetable" || stage.step === "message" ||
  Boolean(stage.reading);

const isMusic = stage => ["published-music", "lesson-music"].includes(stage.type) ||
  ["music", "music-reading"].includes(stage.step) ||
  (stage.step === "listening" && stage.hasMusic);
const isCombinedMusicReading = stage => stage.day5CombinedReading || stage.day6CombinedReading ||
  stage.day7CombinedReading || stage.step === "music-reading";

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
    const musicIndex = original.findIndex(isMusic);
    // A few specialised decks embed music on their old exit/workbook page.
    const embeddedIndex = musicIndex < 0 ? original.findIndex(stage => stage.hasMusic) : -1;
    const boundary = musicIndex >= 0 ? musicIndex : embeddedIndex;
    const reading = original.findLast(stage => isReading(stage) && !isMusic(stage));
    const teaching = (boundary < 0 ? original : original.slice(0, boundary))
      .filter(stage => stage !== reading && stage.type !== "workbook" &&
        stage.type !== "summary" && !["workbook", "recap"].includes(stage.step) &&
        !stage.exitCheck);
    let music = original.filter(isMusic);
    if (grammarPresenter) {
      // Split combined music/reading slides: use the existing published song
      // and the same assignment's reading passage on its own slide.
      music = music.map(stage => isCombinedMusicReading(stage)
        ? getA1PresenterMusicStage(slide.assignmentId, slide.dayNumber) || stage : stage);
      if (!music.length) {
        const published = getA1PresenterMusicStage(slide.assignmentId, slide.dayNumber);
        if (published) music = [published];
      }
    }
    const source = getA1PresenterReadingLesson(game.id);
    const readingStage = reading || (source && (grammarPresenter
      ? { id: "final-reading", type: "reading", kicker: "Lesen", title: source.title, reading: source, items: source.checks }
      : { id: "final-reading", type: "knowledge", variant: "lesson-reading", kicker: "Lesen", title: source.title,
        textDe: source.textDe, instruction: source.readingPurpose, items: source.checks, answerItems: source.answers, evidence: source.evidence }));
    // Music → reading → game. Nothing follows the game.
    return [...teaching, ...music, ...(readingStage ? [readingStage] : []), finale];
  }
  const presentation = original.findLast(stage => presentationTypes.has(stage.type)) ||
    (game.id === "B1-5.17" ? original.find(stage => stage.type === "b1-goethe-practice") : null);
  // Keep the existing content, but no summary, quiz, or workbook bridge follows the presentation/game.
  return presentation ? [...original.filter(stage => stage !== presentation), presentation, finale] : [...original, finale];
}
