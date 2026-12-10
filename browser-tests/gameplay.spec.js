import { expect, test } from "@playwright/test";
import { enterGame } from "./enter-game.js";

async function openGame(page, context, id) {
  await context.route("**/*", route => {
    const url = new URL(route.request().url());
    return url.hostname === "127.0.0.1" ? route.continue() : route.abort();
  });
  await page.goto("/browser-tests/audit.html");
  await page.waitForFunction(() => window.gameAudit);
  await page.evaluate(game => window.gameAudit.open(game), id);
  await enterGame(page.locator(`article[data-game=${JSON.stringify(id)}]`), id);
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

test("B1 apartment story walks between listings and completes a budget mission", async ({page,context}) => {
  await openGame(page,context,"B1:4");
  const story=page.locator(".b1-story-adventure");
  const world=story.locator(".b1-story-world");
  const actor=world.locator(".game-motion-scene .game-motion-position");
  const hotspots=world.locator(".b1-story-hotspots button");
  const next=story.getByRole("button",{name:/^Mit .* sprechen$/});
  await expect(next).toBeDisabled();
  await expect(story.getByText(/Entdecke noch:/)).toContainText("WG");
  await expect(story.getByRole("button",{name:/^Untersuchen:/})).toHaveCount(0);
  await hotspots.nth(0).click();
  await expect(story.getByText("1 / 3 entdeckt",{exact:true})).toBeVisible();
  await world.scrollIntoViewIfNeeded();
  await actor.scrollIntoViewIfNeeded();
  await expect(actor).toBeInViewport({ratio:1});
  await expect(hotspots.nth(1)).toBeInViewport({ratio:1});
  await walk(page,".b1-story-world .game-motion-scene .game-motion-position",()=>hotspots.nth(1).click());
  await expect(hotspots.nth(1)).toHaveAttribute("aria-pressed","true");
  await expect(hotspots.nth(1)).toHaveAttribute("data-discovered","true");
  await expect(story.getByText("2 / 3 entdeckt",{exact:true})).toBeVisible();
  await expect(next).toBeDisabled();
  await expect(story.getByText(/Entdecke noch:/)).toContainText("Große Wohnung");
  await hotspots.nth(2).click();
  await expect(story.getByText("3 / 3 entdeckt",{exact:true})).toBeVisible();
  await expect(next).toBeEnabled();
  await next.click();
  await story.locator(".story-options button").nth(1).click();
  await expect(story.getByText("Dann stelle ich Ihnen die Mitbewohner vor.",{exact:true})).toBeVisible();
  await story.getByRole("button",{name:"Weiter zur Mission",exact:true}).click();
  const plan=story.locator(".b1-story-plan").first();
  await plan.getByRole("button").nth(0).click();
  await plan.getByRole("button").nth(1).click();
  const finish=story.getByRole("button",{name:"Mission abschließen",exact:true});
  await expect(finish).toBeDisabled();
  await story.getByRole("button",{name:/Große Wohnung · 850/}).click();
  await expect(finish).toBeDisabled();
  await expect(story.getByText(/überschreitet dein Budget/)).toBeVisible();
  await story.getByRole("button",{name:/WG-Zimmer · 430/}).click();
  await expect(finish).toBeEnabled();
  await finish.click();
  await expect(story.getByRole("heading",{name:"Mission abgeschlossen!"})).toBeVisible();
  await expect(story.getByText(/Fortsetzung folgt: Folge 5/)).toBeVisible();
  await story.getByRole("button",{name:"Abenteuer erneut spielen"}).click();
  await expect(story.getByRole("button",{name:"Abenteuer starten",exact:true})).toBeVisible();
});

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

test("B1 Day 1 explains the missing diary and unlocks the conversation on one click",async ({page,context})=>{
  await openGame(page,context,"B1:1");
  const story=page.locator(".b1-story-adventure");
  await expect(story.locator('[data-scene-kind="bedroom"]')).toBeVisible();
  const next=story.getByRole("button",{name:"Mit Anna sprechen",exact:true});
  await story.getByRole("button",{name:"Handy",exact:true}).click();
  await story.getByRole("button",{name:"Traumbild",exact:true}).click();
  await expect(story.getByText("2 / 3 entdeckt",{exact:true})).toBeVisible();
  await expect(next).toBeDisabled();
  await expect(story.getByText("Entdecke noch: Tagebuch.",{exact:true})).toBeVisible();
  await story.getByRole("button",{name:"Tagebuch",exact:true}).click();
  await expect(story.getByText("Hier kannst du deine Wünsche festhalten.",{exact:true})).toBeVisible();
  await expect(story.getByText("3 / 3 entdeckt",{exact:true})).toBeVisible();
  await expect(next).toBeEnabled();
  await next.click();
  await expect(story.getByRole("group",{name:"Wähle eine Antwort"})).toBeVisible();
});
