import {test,expect} from "@playwright/test";
import {getFocusedA2Story} from "../src/classroomGames/data/a2FocusedStories.js";
test("A2 focused story gives English help, retry feedback, movement and replay",async({page})=>{
 await page.goto("/browser-tests/audit.html");
 await page.waitForFunction(()=>Boolean(window.gameAudit));
 await page.evaluate(()=>window.gameAudit.open("A2:13"));
 const game=page.locator('[data-focused-a2="A2:13"]');
 await expect(game).toBeVisible();
 await expect(game.getByRole("heading",{name:"Eine Stärke zeigen"})).toBeVisible();
 await game.getByRole("button",{name:"English help"}).click();
 const {scenes}=getFocusedA2Story("A2:13");
 await game.locator(".command").nth(1-scenes[0].answer).click();
 await expect(game.getByText("Versuch es noch einmal",{exact:true})).toBeVisible();
 await game.getByRole("button",{name:/Noch einmal versuchen/}).click();
 for(const [index,scene] of scenes.entries()){
  await game.locator(".command").nth(scene.answer).click();
  await expect(game.getByText("Richtig!",{exact:true})).toBeVisible();
  await expect(game.locator(".world")).toHaveClass(/arrived/);
  await game.getByRole("button",{name:index===2?/Abenteuer abschließen/:/Weiter/}).click();
 }
 await expect(game.getByRole("heading",{name:"Geschafft, Lukas!"})).toBeVisible();
 await expect(game.getByRole("progressbar")).toHaveAttribute("aria-valuenow","3");
 await expect(game.getByRole("button",{name:"Vertiefung spielen"})).toHaveCount(0);
 await game.getByRole("button",{name:/Noch einmal spielen/}).click();
 await expect(game.getByRole("progressbar")).toHaveAttribute("aria-valuenow","0");
});
