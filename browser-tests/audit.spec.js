import { expect, test } from "@playwright/test";
import { enterGame } from "./enter-game.js";

test.use({ video: "off", trace: "off" });

const engines = [
  ["A1 focused", "[data-focused-a1]"],
  ["A2 focused", "[data-focused-a2]"],
  ["B1 focused", "[data-focused-b1]"],
  ["supermarket", ".city-shop .a1-market-world"],
  ["station", ".city-shop .a1-station-world"],
  ["directions", ".chapter-directions"],
  ["parcel", ".a1-scene--street"],
  ["detective", ".a1-scene--room"],
  ["café", ".a1-scene--cafe"],
  ["park", ".kasus-park"],
  ["A1 starter", ".a1-starter-world"],
  ["A1 visual", ".a1-visual-game"],
  ["A1 speaking", ".a1-speaking-studio"],
  ["A1 challenge", ".a1-active-mission"],
  ["A2 visual", ".a2-visual-mission"],
  ["A2 planning", ".planning-mission"],
  ["railway", ".rail-journey"],
  ["interview", ".interview-game"],
  ["restaurant", ".restaurant-service"],
  ["B1 story", ".b1-story-adventure"],
  ["decision", ".decision-world"],
  ["C1 focused", "[data-c1-focused]"],
  ["B2 focused", "[data-b2-focused]"],
  ["topic", ".topic-game"],
  ["Kiswahili classroom market", ".sw-immersive:has(.sw-market-products)"],
  ["Kiswahili classroom mission", ".sw-immersive"],
  ["world mission", ".world-mission"],
];
const engineSelector = engines.map(([, selector]) => selector).join(",");
const inputs = [
  "[data-focused-a2] .command",
  "[data-focused-a1]:visible .command", "[data-focused-b1]:visible .command",
  ".b1-story-controls button.story-primary", ".city-dialogue .city-option", ".city-controls button", ".sw-market-products button", ".a1-state button", ".a1-scene button:not([data-game-silent])",
  ".kasus-bank button", ".starter-tile-bank button", ".starter-clock-controls button",
  ".visual-mission-grid button", ".decision-options button", ".topic-game-options button", ".world-options button", ".rail-board button",
  ".interview-documents button", ".restaurant-menu button:not(:disabled)",
  "[data-c1-focused] [role=group] button", "[data-b2-focused] [role=group] button",
  ".a1-word-bank button", ".a1-challenge .city-option", ".a1-number-pad button", ".a1-visual-game button[aria-pressed]", ".a1-visual-game button[aria-label^=Select]", ".a1-speaking-studio .city-mode-picker button:last-child", ".sw-calendar button", ".sw-immersive-layout button",
].map(selector => selector + ":enabled").join(",");

test("each registered game renders and accepts an initial interaction", async ({ context, page }, info) => {
  test.setTimeout(480_000);
  await context.route("**/*", route => new URL(route.request().url()).origin === new URL(info.project.use.baseURL).origin ? route.continue() : route.abort());
  await page.goto("/browser-tests/audit.html");
  await page.waitForFunction(() => window.gameAudit);
  const inventory = await page.evaluate(() => window.gameAudit.inventory);
  expect(inventory.length).toBeGreaterThan(1);
  const results = [];

  for (const entry of inventory) {
    const result = { ...entry, profile: info.project.name };
    results.push(result);
    try {
      await page.evaluate(id => {
        window.scrollTo(0, 0);
        window.gameAudit.open(id);
      }, entry.id);
      const heading = page.locator(`article[data-game=${JSON.stringify(entry.id)}]`);
      await enterGame(heading, entry.id, {practice:entry.id.endsWith(":clothing")});
      if (entry.id.endsWith(":clothing")) await heading.getByRole("button", { name: "Play visual game" }).click({ timeout: 6000 });
      await heading.locator(engines.map(([, selector]) => selector + ":visible").join(",")).first().waitFor({ timeout: 6000 });
      const mounted = await heading.locator(engineSelector).evaluateAll((nodes, selectors) =>
        selectors.filter(([, selector]) => nodes.some(node => node.matches(selector) && node.getClientRects().length > 0)).map(([engine]) => engine), engines);
      result.engine = entry.id.endsWith(":clothing") ? "A1 visual" : mounted[0] || "unclassified";
      let control = heading.locator(inputs).first();
      if (!(await control.count())) control = heading.locator(engineSelector).locator("button:not([data-game-silent]):enabled").first();
      await control.waitFor({ timeout: 2800 });
      result.control = await control.getAttribute("aria-label") || (await control.innerText()).trim();
      if (info.project.name === "mobile") await control.tap({ timeout: 3500 });
      else await control.click({ timeout: 3500 });
      if (result.engine === "B1 story") await expect(heading.getByText("1 / 3 entdeckt", {exact:true})).toBeVisible();
      result.horizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      result.result = "mounted; initial input dispatched";
    } catch (error) {
      result.result = "needs follow-up";
      result.detail = String(error.message).split("\n", 1)[0];
    }
  }

  const serialized = JSON.stringify(results, null, 2);
  await info.attach("coverage", { body: serialized, contentType: "application/json" });
  const { writeFile } = await import("node:fs/promises");
  await writeFile(info.outputPath("coverage.json"), serialized);
  expect(results.filter(result => result.result === "needs follow-up")).toEqual([]);
});
