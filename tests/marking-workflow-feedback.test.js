import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { stripMarkingWorkflowFeedback } from "../src/utils/markingFeedbackText.js";
import { dedupeRepeatedFeedback, limitFeedbackWords } from "../src/utils/feedbackPolicy.js";
const require=createRequire(import.meta.url);
const server=require("../functions/markingFeedbackText.js");
const placeholders=[
 "AI marking completed. Review the score, corrections, and suggested improvements before sending feedback to the student.",
 "AI marking completed. Please review the result before sending feedback to the student.",
 "AI marking completed.",
 "AI marking completed. Review the score,",
 "AI MARKING COMPLETED. Review the score.",
];
test("server and browser remove internal completion notices with or without review wording",()=>{
 for(const p of placeholders){
   assert.equal(stripMarkingWorkflowFeedback(p),"");
   assert.equal(server.stripMarkingWorkflowFeedback(p),"");
   assert.equal(limitFeedbackWords(p),"");
 }
});
test("preserves learner-specific feedback before or after a legacy placeholder",()=>{
 const feedback='Your example is clear. Review the verb position after "weil".';
 for(const p of placeholders.slice(0,3)){
   assert.equal(dedupeRepeatedFeedback(p+" "+feedback),feedback);
   assert.equal(dedupeRepeatedFeedback(feedback+" "+p),feedback);
 }
 assert.equal(limitFeedbackWords('**AI marking completed.** '+feedback),feedback);
});
test("missing feedback cannot claim marked status or use the placeholder as final comments",()=>{
 for(const [p,fn] of [["../functions/index.js","normalizeAiMarkingResult"],["../src/services/markingServiceBase.js","normalizeAIMarkingResult"]]){
  const s=readFileSync(new URL(p,import.meta.url),"utf8");
  const body=s.slice(s.indexOf("function "+fn),s.indexOf("\n  };",s.indexOf("function "+fn)));
  assert.match(body,/const status = feedback &&/);
  assert.doesNotMatch(body,/AI marking completed/i);
 }
 const save=readFileSync(new URL("../src/services/markingService.js",import.meta.url),"utf8");
 assert.match(save,/const comments = stripMarkingWorkflowFeedback\(original\)/);
 assert.match(save,/if \(original && !comments\) throw new Error/);
});
