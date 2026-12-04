import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { orientationWelcomeTrack } from "../src/utils/orientationWelcomeMusic.js";

test("Day 0 uses the uploaded welcome song on repeat", () => {
  const track = orientationWelcomeTrack("A1-Tutorial");
  assert.equal(track.title, "Welcome to Falowen");
  assert.equal(track.repeat, true);
  assert.equal(track.src, "/Welcome%20to%20Falowen.mp3");
  assert.ok(fs.existsSync(new URL("../public/Welcome%20to%20Falowen.mp3", import.meta.url)));
  assert.equal(orientationWelcomeTrack(" a1-tutorial "), track);
  assert.equal(orientationWelcomeTrack(" a2-orientation "), track);
  assert.equal(orientationWelcomeTrack("B1-ORIENTATION"), track);
});

test("unknown and regular lesson IDs never select the orientation song", () => {
  for (const id of [undefined, "", "A1-0.1", "A1-0.2", "A2-1", "B1-1", "C1-1"]) {
    assert.equal(orientationWelcomeTrack(id), null);
  }
});
