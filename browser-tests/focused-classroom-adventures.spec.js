import {test,expect} from "@playwright/test";
import {getFocusedA1Story} from "../src/classroomGames/components/A1DayOneAdventure/focusedStories.js";
async function open(page,id){
 await page.goto("/browser-tests/audit.html");
 await page.waitForFunction(()=>Boolean(window.gameAudit));
 await page.evaluate(id=>window.gameAudit.open(id),id);
 return page.locator(`article[data-game=${JSON.stringify(id)}]`);
}
test("A1 classroom adventure completes and restarts without saving student data",async({page})=>{
 const root=await open(page,"A1-0.1");
 const game=root.locator("[data-focused-a1]");
 await expect(game).toBeVisible();
 await game.getByRole("button",{name:"English help"}).click();
 for(const [i,scene] of getFocusedA1Story("A1-0.1").scenes.entries()){
  await game.locator(".command").nth(scene.answer).click();
  await expect(game.getByText("Richtig!",{exact:true})).toBeVisible();
  await game.getByRole("button",{name:i===2?/Abenteuer abschließen/:/Weiter/}).click();
 }
 await expect(game.getByText("Gemeinsam geschafft!",{exact:true})).toBeVisible();
 await root.getByRole("button",{name:"Neu starten",exact:true}).click();
 await expect(game.getByRole("progressbar")).toHaveAttribute("aria-valuenow","0");
});
test("B1 classroom returns from practice to the same focused decision",async({page})=>{
 const root=await open(page,"B1:4");
 const game=root.locator("[data-focused-b1]");
 await expect(game).toBeVisible();
 await game.locator(".command").first().click();
 await game.getByRole("button",{name:"Weiter",exact:true}).click();
 await expect(game.getByRole("progressbar")).toHaveAttribute("aria-valuenow","1");
 await game.getByRole("button",{name:"Vertiefung spielen",exact:true}).click();
 await expect(root.locator(".b1-story-adventure")).toBeVisible();
 await root.getByRole("button",{name:"Zurück zum Abenteuer",exact:true}).click();
 await expect(game.getByRole("progressbar")).toHaveAttribute("aria-valuenow","1");
 for(let i=0;i<2;i++){
  await game.locator(".command").first().click();
  await game.getByRole("button",{name:i===1?"Zum Tagebuch":"Weiter",exact:true}).click();
 }
 await expect(game.getByText("Dein Tagebuch",{exact:true})).toBeVisible();
});
