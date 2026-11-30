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
    const intro = stages.find(stage => stage.id === "intro");
    const summary = stages.find(stage => stage.id === "lesson-summary");
    const closing = summary ? {
      ...summary,
      items: day === 23 ? [
        {label: "Gemeinsam planen", detail: "You can negotiate a plan and agree on responsibilities."},
        {label: "Präsentation und Rückfragen", detail: "You can present a topic, give feedback and respond to questions."},
      ] : [
        {label: "Behörden", detail: "You can arrange an appointment, ask politely about documents and understand an official notice."},
        {label: "Formulare", detail: "You can complete a sample form and write a short formal inquiry."},
      ],
      nextSteps: [{label: "Workbook", detail: day === 23 ? "Start the digital speaking mock." : "Open the new ungraded study workbook; historical assignments remain accessible.", url: `/campus/course/lesson/B1/${day}?view=workbook`}],
    } : null;
    return [...(intro ? [intro] : []), practiceStage, {
      id: "b1-goethe-workbook",
      type: "workbook",
      kicker: "Falowen",
      title: day === 23 ? "Digitalen Sprechmock öffnen" : "Workbook · Behörden und Formulare",
      items: [{label: day === 23 ? "Goethe B1 Speaking Mock" : "Kapitel 5.17", detail: day === 23
        ? "Starten Sie den digitalen Sprechmock im Course Book."
        : "Neues unbewertetes Workbook. Frühere Aufgaben zu Lernstrategien sind über den gekennzeichneten Link im Course Book verfügbar."}],
      workbookUrl: `/campus/course/lesson/B1/${day}?view=workbook`,
    }, ...(closing ? [closing] : [])];
  }

  // Replace the main grammar teaching on these days. Keep existing
  // assessment materials reachable through their original workbook links.
  if ([7, 15].includes(day) && stages.some(stage => stage.id === "grammar" || stage.id.startsWith("workbook-grammar"))) {
    const first = stages.findIndex(stage => stage.id === "grammar" || stage.id.startsWith("workbook-grammar"));
    return stages.flatMap((stage, index) => {
      if (index === first) return [{ ...practiceStage, id: stage.id }];
      return stage.id === "grammar" || stage.id.startsWith("workbook-grammar") ? [] : [stage];
    });
  }
  const destination = stages.findIndex(stage => ["lesson-summary", "workbook"].includes(stage.id));
  const index = destination < 0 ? stages.length : destination;
  return [...stages.slice(0, index), practiceStage, ...stages.slice(index)];
}
