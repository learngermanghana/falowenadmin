import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = path => readFileSync(new URL("../"+path, import.meta.url), "utf8");
test("both teaching presenters expose the exact-assignment optional mission launcher", () => {
 for (const file of ["A1GrammarPresenter.jsx","TeachingSlidePresenter.jsx"]) {
  const text=read("src/components/"+file);
  assert.match(text,/import \{ PilotMissionLauncher \} from "\.\/PilotMission\.jsx"/);
  assert.match(text,/<PilotMissionLauncher key=\{slide\.assignmentId\} id=\{slide\.assignmentId\} teacher \/>/);
 }
 const shared=read("src/components/PilotMission.jsx");
 assert.match(shared,/PILOT_IDS = \["A1-12\.1", "A2-3\.8", "B1-2\.4"\]/);
 assert.match(shared,/if\(!PILOT_IDS\.includes\(id\)\)return null/);
 assert.doesNotMatch(shared,/\b(fetch|localStorage|setInterval|firebase)\b/);
});
