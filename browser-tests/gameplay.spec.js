import { expect, test } from "@playwright/test";
import { enterMission } from "./enter-mission.js";

async function openGame(page, context, id, { story = false } = {}) {
  await context.route("**/*", route => {
    const url = new URL(route.request().url());
    return url.hostname === "127.0.0.1" ? route.continue() : route.abort();
  });
  await page.goto("/browser-tests/audit.html");
  await page.waitForFunction(() => window.gameAudit);
  await page.evaluate(game => window.gameAudit.open(game), id);
  if (!story) await enterMission(page,id);
}

async function walk(page, selector, click) {
  const actor = page.locator(selector).first();
  const sample = await actor.evaluate(element => {
    const frames = [];
    let frame;
    const capture = () => {
      const bounds = element.getBoundingClientRect();
      frames.push({ x: bounds.x, y: bounds.y, visible: bounds.top >= 0 && bounds.bottom <= innerHeight });
      frame = requestAnimationFrame(capture);
    };
    capture();
    window.stopWalk = () => { cancelAnimationFrame(frame); return frames; };
    return frames[0];
  });
  await click();
  await expect.poll(async () => {
    const bounds = await actor.boundingBox();
    return bounds ? Math.hypot(bounds.x - sample.x, bounds.y - sample.y) : 0;
  }).toBeGreaterThan(5);
  await expect.poll(() => actor.evaluate(element =>
    element.getAnimations().some(animation => animation.playState === "running"),
  )).toBe(false);
  const frames = await page.evaluate(() => window.stopWalk());
  expect(new Set(frames.filter(frame => frame.visible).map(frame => Math.round(frame.x))).size).toBeGreaterThan(2);
}

test("parcel delivery walks to the requested door without scrolling to feedback", async ({ page, context }) => {
  await openGame(page, context, "A1-2");
  const door = page.getByRole("button", { name: "Door 27" });
  await door.scrollIntoViewIfNeeded();
  await page.locator(".a1-scene-road").scrollIntoViewIfNeeded();
  await walk(page, ".a1-scene-road .game-motion-position", () => door.click());
  await expect(page.getByRole("button", { name: "Next round" })).toBeFocused();
});

test("map avatar walks along the road and reduced motion skips travel", async ({ page, context }) => {
  await openGame(page, context, "A1-11");
  const left = page.getByRole("button", { name: "Links", exact: true });
  await left.scrollIntoViewIfNeeded();
  await walk(page, ".city-walker", () => left.click());
  await page.emulateMedia({ reducedMotion: "reduce" });
  await left.click();
  await expect(page.locator(".city-walker")).toHaveCSS("transition-duration", "0s");
  await expect(page.getByRole("img", { name: /column 2, row 3/ })).toBeVisible();
});

for (const [id, name, control] of [
  ["A2:6", "room object placement", /Neben dem Sofa/],
  ["A2:11", "rail ticket", /RE 21/],
  ["A2:13", "interview document", /Lebenslauf/],
]) {
  test(name + " produces visible travel", async ({ page, context }) => {
    await openGame(page, context, id);
    const choice = page.getByRole("button", { name: control }).first();
    await choice.scrollIntoViewIfNeeded();
    await walk(page, ".advanced-scene-view .game-motion-position", () => choice.click());
  });
}

for (const id of ["B1:4"]) {
  test(id + " decision keeps the avatar in view while it walks", async ({ page, context }) => {
    await openGame(page, context, id);
    const choice = page.locator(".decision-options button").first();
    await choice.scrollIntoViewIfNeeded();
    await walk(page, ".advanced-scene-view .game-motion-position", () => choice.click());
    await expect(page.locator(".advanced-game-scene")).toHaveAttribute("data-phase", "selected");
    await expect(page.locator(".advanced-game-scene .avatar-art")).toHaveAttribute("data-expression", "neutral");
  });
}

test("station dialogue sends the learner to the timetable", async ({ page, context }) => {
  await openGame(page, context, "A1-8");
  await page.locator(".city-dialogue .city-option").filter({ hasText: /nach Berlin/ }).first().click();
  const next = page.getByRole("button", { name: "Fahrplan öffnen" });
  await next.scrollIntoViewIfNeeded();
  await walk(page, ".game-motion-scene .game-motion-position", () => next.click());
  await expect(page.locator(".city-timetable")).toBeVisible();
});

test("café pickup takes the avatar to the ordered item", async ({ page, context }) => {
  await openGame(page, context, "A1-10");
  const choice = page.locator(".a1-scene-menu").getByRole("button", { name: "Wasser", exact: true });
  await choice.scrollIntoViewIfNeeded();
  await walk(page, ".a1-cafe-motion-lane .game-motion-position", () => choice.click());
  await expect(page.getByLabel("Order tray").getByLabel("Wasser")).toBeVisible();
});

test("the restaurant server walks to the table after serving the order", async ({ page, context }) => {
  await openGame(page, context, "A2:8");
  await page.getByRole("button", { name: "Tomatensuppe hinzufügen" }).click();
  await page.getByRole("button", { name: "Wasser hinzufügen" }).click();
  await page.getByRole("button", { name: "Wasser hinzufügen" }).click();
  const serve = page.getByRole("button", { name: "Bestellung servieren", exact: true });
  await serve.scrollIntoViewIfNeeded();
  await walk(page, ".advanced-scene-view .game-motion-position", () => serve.click());
});

test("planning puts the selected prop into the mission scene", async ({ page, context }) => {
  await openGame(page, context, "A2:9");
  const choice = page.getByRole("button", { name: /Einzelzimmer/ });
  await choice.scrollIntoViewIfNeeded();
  await walk(page, ".advanced-scene-view .game-motion-position", () => choice.click());
  await expect(page.locator(".a2-stage-preview")).toContainText("Einzelzimmer");
});

test("classroom market walks between distinct products and to payment", async ({ page, context }) => {
  await openGame(page, context, "sw:A1:11");
  const soap = page.getByRole("button", { name: "Ongeza sabuni" });
  const bread = page.getByRole("button", { name: "Ongeza mikate" });
  await soap.scrollIntoViewIfNeeded();
  await walk(page, ".advanced-scene-view .game-motion-position", () => soap.click());
  await soap.click();
  await bread.scrollIntoViewIfNeeded();
  await walk(page, ".advanced-scene-view .game-motion-position", () => bread.click());
  const checkout = page.getByRole("button", { name: "Kagua kikapu" });
  await checkout.scrollIntoViewIfNeeded();
  await walk(page, ".advanced-scene-view .game-motion-position", () => checkout.click());
  await page.getByRole("spinbutton").fill("5000");
  await page.getByRole("button", { name: "Lipa", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Hongera! Umelipa." })).toBeVisible();
});

test("Kiswahili classroom order moves the avatar and localizes the NPC reply", async ({ page, context }) => {
  await openGame(page, context, "sw:A1:6");
  const options = page.locator(".sw-immersive-options button");
  await expect(options.first()).toBeVisible();
  await expect(page.locator(".game-npc-bubble p")).toHaveAttribute("lang", "sw");
  for (const option of await options.all()) {
    await option.click();
    if (await page.locator(".sw-immersive-feedback[data-correct=true]").count()) break;
  }
  await expect(page.locator(".sw-stage-item")).toBeVisible();
  await expect(page.locator(".game-npc-dialogue .avatar-art")).toHaveAttribute("data-expression", "happy");
  await expect(page.getByRole("button", { name: "Endelea", exact: true })).toBeEnabled();
});


test("Sokoni Day 10 completes shopping, bargaining, payment and replay", async ({page,context}) => {
  await openGame(page,context,"sw:A1:10");
  const market=page.locator(".sw-immersive");
  await expect(market.getByText("SOKONI",{exact:true})).toHaveCount(1);
  await market.getByRole("button",{name:"Kagua kikapu"}).click();
  await expect(market.getByText("Kagua idadi ya bidhaa kwenye orodha.")).toBeVisible();
  const orange=market.getByRole("button",{name:"Ongeza machungwa",exact:true});
  const greens=market.getByRole("button",{name:"Ongeza mafungu ya mchicha",exact:true});
  if (await page.evaluate(() => navigator.maxTouchPoints > 0)) await orange.tap();
  else await orange.click();
  await expect(market.locator(".advanced-scene-view .game-motion-position")).toHaveAttribute("style",/left: 24%/);
  for(let i=0;i<3;i++)await orange.click();
  for(let i=0;i<2;i++)await market.getByRole("button",{name:"Ongeza maparachichi"}).click();
  for(let i=0;i<4;i++)await greens.click();
  await expect(market.locator(".advanced-scene-view .game-motion-position")).toHaveAttribute("style",/left: 69%/);
  await market.getByRole("button",{name:"Kagua kikapu"}).click();
  await market.getByRole("button",{name:"Sitakulipa!"}).click();
  await expect(market.getByText("Omba punguzo kwa heshima.")).toBeVisible();
  await market.getByRole("button",{name:"Unaweza kupunguza bei kidogo, tafadhali?"}).click();
  await market.getByRole("spinbutton").fill("8000");
  await market.getByRole("button",{name:"Lipa",exact:true}).click();
  await expect(market.getByText("Kagua jumla ya bili.")).toBeVisible();
  await market.getByRole("spinbutton").fill("7500");
  await market.getByRole("button",{name:"Lipa",exact:true}).click();
  await expect(market.getByRole("heading",{name:"Hongera! Umelipa."})).toBeVisible();
  await expect(market.getByText(/Risiti: 7,500 TSh/)).toBeVisible();
  await market.getByRole("button",{name:"Cheza tena"}).click();
  await expect(market.getByRole("button",{name:"Kagua kikapu"})).toBeVisible();
});
