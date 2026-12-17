import {expect, test} from "@playwright/test";

async function openWorkshop(page) {
  await page.goto("/browser-tests/audit.html");
  await page.waitForFunction(() => Boolean(window.gameAudit));
  await page.evaluate(() => window.gameAudit.open("B1:3"));
  const game = page.locator('[data-focused-b1="B1:3"]');
  await expect(game.getByRole("heading", {name: "Der erste Schritt"})).toBeVisible();
  return game;
}

test("Foto reveals the empty workshop and speaking/writing do not move Lukas", async ({page}) => {
  const game = await openWorkshop(page);
  const actor = game.locator(".lukas");
  const start = await actor.boundingBox();
  await game.getByRole("button", {name: "Foto", exact: true}).click();
  await expect(game.getByRole("img", {name: "Altes Foto: Die leere Werkstatt"})).toBeVisible();
  await expect(game.getByText("Die Werkstatt war früher leer.")).toBeVisible();
  await expect(game.locator('[data-prop="photo"].is-selected')).toBeVisible();
  await expect.poll(async () => (await actor.boundingBox()).x - start.x).toBeGreaterThan(15);
  await expect.poll(async () => {
    const person = await actor.boundingBox(), prop = await game.locator('[data-prop="photo"].is-selected').boundingBox();
    return Math.abs(person.x + person.width / 2 - prop.x - prop.width / 2);
  }).toBeLessThan(2);
  const arrival = await actor.boundingBox();
  await game.getByRole("button", {name: "Weiter", exact: true}).click();
  await game.getByRole("button", {name: "Ich möchte erst praktische Erfahrungen sammeln."}).click();
  await expect(game.locator(".b1-workshop-reply")).toContainText("passenden Praktikum");
  await expect(game.locator(".world")).not.toHaveClass(/\bwalking\b/);
  expect(Math.abs((await actor.boundingBox()).x - arrival.x)).toBeLessThan(3);
  await game.getByRole("button", {name: "Weiter", exact: true}).click();
  await game.getByRole("button", {name: "Geld sparen", exact: true}).click();
  await expect(game.locator(".b1-workshop-diary")).toContainText("Geld sparen");
  await expect(game.locator(".world")).not.toHaveClass(/\bwalking\b/);
  expect(Math.abs((await actor.boundingBox()).x - arrival.x)).toBeLessThan(3);
  await game.getByRole("button", {name: "Zum Tagebuch", exact: true}).click();
  await expect(game.getByRole("list", {name: "Deine Entscheidungen"})).toContainText("Geld sparen");
  await game.getByRole("button", {name: "Noch einmal spielen", exact: true}).click();
  await expect(game.getByRole("heading", {name: "Sieh dich um"})).toBeFocused();
  await expect(game.locator(".b1-workshop-spot")).toHaveCount(3);
});

for (const [label, prop, feedback] of [
  ["Notizen", "notes", "Beckers Notizen"],
  ["Werkzeug", "tools", "Beckers Werkzeug"],
]) {
  test(`${label} takes Lukas to its own spot and shows its own clue`, async ({page}) => {
    const game = await openWorkshop(page);
    await game.getByRole("button", {name: label, exact: true}).click();
    await expect(game.locator(`[data-inspected-prop="${prop}"]`)).toContainText(feedback);
    await expect(game.locator(`[data-prop="${prop}"].is-selected`)).toBeVisible();
    await expect(game.getByRole("img", {name: "Altes Foto: Die leere Werkstatt"})).toHaveCount(0);
  });
}
