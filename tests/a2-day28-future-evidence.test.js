import test from "node:test";
import assert from "node:assert/strict";
import { evaluateWritingTaskEvidence } from "../src/utils/writingTaskEvidence.js";
const task = { assignmentKey: "A2-10.28", taskPoints: ["Describe future career, study or training plans", "Describe another important future goal", "Ask the friend about their future plans"] };
test("future plans recognize compound course nouns, personal wishes and natural questions", () => {
  const text = "Nächstes Jahr möchte ich einen Deutschkurs für B1 beginnen. Ich möchte später im Krankenhaus arbeiten. Ich möchte ein gutes Leben haben. Kannst du auch über deine Zukunftspläne schreiben?";
  assert.deepEqual(evaluateWritingTaskEvidence(task, text).map(p => p.status), ["met", "met", "met"]);
});
test("future plans recognize training and direct questions", () => {
  const text = "Ich möchte eine Krankenpflegeausbildung beginnen. Ich wünsche mir ein gutes Erlebnis. Was möchtest du in Zukunft machen?";
  assert.deepEqual(evaluateWritingTaskEvidence(task, text).map(p => p.status), ["met", "met", "met"]);
});
test("a thank-you and joint outing do not by themselves return a favour", () => {
  const points = evaluateWritingTaskEvidence({ assignmentKey: "A2-10.26", taskPoints: ["Offer to return the favour or give something back"] }, "Vielen Dank für deine Hilfe. Wir können am Wochenende das Stadtzentrum besuchen.");
  assert.equal(points[0].status, "missing");
});
