import { expect, test } from "@playwright/test";
import { instrumentAudio, playAndMeasure, signal } from "./sound-evidence.js";

test.beforeEach(async ({ context, page }) => {
  await instrumentAudio(context);
  await context.route("**/*", route =>
    new URL(route.request().url()).hostname === "127.0.0.1" ? route.continue() : route.abort());
  await page.goto("/browser-tests/sound.html");
});

test("classroom game plays object, correct, incorrect and completion cues through one context", async ({ page }, info) => {
  await playAndMeasure(page, info, "Pick an object", 2);
  await playAndMeasure(page, info, "Correct answer", 2);
  await playAndMeasure(page, info, "Incorrect answer", 1);
  await playAndMeasure(page, info, "Finish mission", 4);
  expect((await signal(page)).contexts).toBe(1);
});

test("classroom mute persists and keeps visual completion feedback", async ({ page }) => {
  await page.getByRole("button", { name: "Spielton" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Spielton" })).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: "Finish mission" }).click();
  await expect(page.locator(".game-reaction-complete")).toHaveCount(1);
  expect(await signal(page)).toMatchObject({ starts: 0, peak: 0 });
});
