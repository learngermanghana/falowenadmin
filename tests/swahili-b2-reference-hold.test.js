import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const keys = require("../functions/swahili-answers.json");

test("B2 pilot key is absent and marking is held until replacement", () => {
  for(let day=1;day<=20;day++) assert.equal(keys["swahili-b2-day-"+day], undefined);
  const page = readFileSync(new URL("../src/pages/SwahiliMarkingPage.jsx", import.meta.url), "utf8");
  const service = readFileSync(new URL("../src/services/swahiliMarkingService.js", import.meta.url), "utf8");
  assert.match(page, /B2 marking unavailable/);
  assert.match(service, /if \(isB2LessonKey\(day\)\) throw new Error/);
  assert.ok(keys["swahili-day-1"], "existing A1 reference remains available");
});
