import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const keys = require("../functions/swahili-answers.json");

test("B2 pilot key is absent and marking is held until replacement", () => {
  assert.equal(keys["swahili-b2-day-1"], undefined);
  const page = readFileSync(new URL("../src/pages/SwahiliMarkingPage.jsx", import.meta.url), "utf8");
  const service = readFileSync(new URL("../src/services/swahiliMarkingService.js", import.meta.url), "utf8");
  assert.match(page, /B2 marking unavailable/);
  assert.match(service, /if \(day === "b2-day-1"\) throw new Error/);
  assert.ok(keys["swahili-day-1"], "existing A1 reference remains available");
});
