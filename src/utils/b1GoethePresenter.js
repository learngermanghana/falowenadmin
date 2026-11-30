import { getB1GoethePractice } from "../data/b1GoethePractice.js";

export function applyB1GoethePractice(slide, stages) {
  if (slide.course !== "B1") return stages;
  const day = Number(slide.dayNumber);
  const practice = getB1GoethePractice(day);
  if (!practice) return stages;
  const practiceStage = {
    id: "b1-goethe-practice",
    type: "b1-goethe-practice",
    kicker: "Goethe B1 · Übung",
    title: practice.title,
    items: practice.tasks,
    focus: practice.focus,
  };

  if (day === 17 || day === 23) {
    return [practiceStage, {
      id: "b1-goethe-workbook",
      type: "workbook",
      kicker: "Falowen",
      title: day === 23 ? "Digitalen Sprechmock öffnen" : "Bestehendes Workbook · Lernstrategien",
      items: [{label: day === 23 ? "Goethe B1 Speaking Mock" : "Kapitel 5.17", detail: day === 23
        ? "Starten Sie den digitalen Sprechmock im Course Book."
        : "Bereits zugewiesene Aufgaben zu Lernstrategien bleiben verfügbar."}],
      workbookUrl: `/campus/course/lesson/B1/${day}?view=workbook`,
    }];
  }

  // Replace the main grammar teaching on these days. Keep existing
  // assessment materials reachable through their original workbook links.
  if ([7, 15].includes(day) && stages.some(stage => stage.id === "grammar")) {
    return stages.map(stage => stage.id === "grammar" ? { ...practiceStage, id: stage.id } : stage);
  }
  const destination = stages.findIndex(stage => ["lesson-summary", "workbook"].includes(stage.id));
  const index = destination < 0 ? stages.length : destination;
  return [...stages.slice(0, index), practiceStage, ...stages.slice(index)];
}
