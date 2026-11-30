import { b1Day17PublicOffice as day17 } from "../data/b1Day17PublicOffice.js";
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

  const opening = stages.filter(stage => stage.id === "intro");
  if (day === 17) {
    const page = (id, title, items, options = {}) => ({...practiceStage, id, title, items, focus:null, ...options});
    const questions = source => source.questions.map(({id, stem, options}) => ({
      label: id.toUpperCase(), prompt: [stem, ...options.map((option,index) => `${"ABC"[index]}. ${option}`)].join("\n"),
    }));
    return [
      ...opening,
      page("b1-day17-grammar", "Grammatik und Wortschatz", [
        ...day17.grammar.examples.map((prompt,index)=>({label:`Beispiel ${index+1}`,prompt})),
        ...day17.vocabulary.map(word=>({label:word.expression,prompt:word.example})),
      ]),
      page("b1-day17-reading", day17.reading.title, [
        ...questions(day17.reading), {label:"Formular",prompt:day17.form.scenario},
      ], {focus:day17.reading.paragraphs.join("\n\n")}),
      page("b1-day17-listening", day17.listening.title, questions(day17.listening),
        {audioUrl:"https://www.falowen.app"+day17.listening.audioUrl}),
      page("b1-goethe-practice", practice.title, [
        {label:day17.speaking.type,prompt:day17.speaking.prompt},
        {label:day17.writing.type,prompt:day17.writing.prompt},
      ]),
      {id:"b1-goethe-workbook",type:"workbook",kicker:"Falowen",title:day17.title,
        items:[{label:"Kapitel 5.17",detail:"Öffnen Sie die aktuelle Selbstübung. Der Link zum früheren Workbook befindet sich dort."}],
        workbookUrl:day17.workbookUrl},
    ];
  }
  if (day === 23) {
    return [...opening, practiceStage, {
      id: "b1-goethe-workbook", type: "workbook", kicker: "Falowen",
      title: "Digitalen Sprechmock öffnen",
      items: [{label:"Goethe B1 Speaking Mock",detail:"Starten Sie den digitalen Sprechmock im Course Book."}],
      workbookUrl: "/campus/course/lesson/B1/23?view=workbook",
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
