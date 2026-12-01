import { readFileSync, writeFileSync } from "node:fs";
import { A2_WORKBOOK_PRESENTATIONS } from "../src/data/a2WorkbookPresentations.js";
import { B1_WORKBOOK_PRESENTATIONS } from "../src/data/b1WorkbookPresentations.js";

const mockQuestions = JSON.parse(readFileSync(new URL("../functions/a2MockGuidingQuestions.json", import.meta.url),"utf8"));
export function buildPreparationTasks() {
  return Object.fromEntries(Object.entries({ A2: A2_WORKBOOK_PRESENTATIONS, B1: B1_WORKBOOK_PRESENTATIONS }).map(([level,tasks]) => [level,
    Object.fromEntries(Object.entries(tasks).map(([day,t]) => [day,t.choices?.length
      ? t.choices.map(c => ({ choice:c.id, prompt:c.prompt, points:level==="B1" ? t.structure.map(s=>s.label) : String(c.keywords||"").split(",").map(x=>x.trim()).filter(Boolean), ...(level==="A2" ? {questions:mockQuestions[c.id]} : {}) }))
      : [{ choice:"default", prompt:(t.presentationPractice||t).prompt, points:level==="A2" ? (t.presentationPractice||t).keywords : t.structure.map(s=>s.label), ...(level==="A2" ? {questions:(t.presentationPractice||t).branches.map(b=>b.question)} : {}) }]]))
  ]));
}
const path = new URL("../functions/presentationPreparationTasks.json", import.meta.url);
const output = JSON.stringify(buildPreparationTasks(),null,2)+"\n";
if (process.argv.includes("--check")) {
  if (readFileSync(path,"utf8") !== output) throw new Error("Presentation preparation tasks differ from the classroom snapshots. Run node scripts/syncPresentationPreparationTasks.mjs.");
} else writeFileSync(path,output);
