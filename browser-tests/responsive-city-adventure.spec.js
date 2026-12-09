import { test, expect } from "@playwright/test";
test("station scene and answer panel fit the available width and preserve mission progress", async ({page}) => {
 await page.goto("/browser-tests/audit.html");
 await page.waitForFunction(()=>Boolean(window.gameAudit?.openCityLayout));
 await page.evaluate(()=>window.gameAudit.openCityLayout());
 const mission=page.locator(".city-adventure");
 await expect(mission).toBeVisible();
 await mission.getByRole("button",{name:"Eine Fahrkarte nach Berlin, bitte.",exact:true}).click();
 await mission.getByRole("button",{name:"Fahrplan öffnen",exact:true}).click();
 await mission.getByRole("button",{name:/IC 208 · Berlin/}).click();
 await mission.getByRole("button",{name:"Fahrkarte auswählen",exact:true}).click();
 await mission.getByRole("button",{name:"Eine einfache Fahrt, bitte.",exact:true}).click();
 await mission.getByRole("button",{name:"Zum Gleis",exact:true}).click();
 await expect(mission.getByText("Zu welchem Gleis musst du gehen?",{exact:true})).toBeVisible();
 const scene=mission.locator(".game-location-shell");
 const panel=mission.locator(".city-adventure-task");
 const width=await mission.evaluate(node=>node.clientWidth);
 const a=await scene.boundingBox(), b=await panel.boundingBox();
 if(width>=660) {
  expect(b.x).toBeGreaterThan(a.x+a.width-2);
  expect(Math.abs(a.y-b.y)).toBeLessThan(5);
 } else {
  expect(b.y).toBeGreaterThanOrEqual(a.y+a.height-2);
 }
 for(const label of ["Gleis 2","Gleis 4","Gleis 3"]) {
  const option=mission.getByRole("button",{name:label,exact:true});
  await expect(option).toBeVisible();
  const bounds=await option.boundingBox();
  expect(bounds.width).toBeGreaterThan(40);
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x+bounds.width).toBeLessThanOrEqual(await page.evaluate(()=>innerWidth)+2);
 }
 await mission.getByRole("button",{name:"Gleis 3",exact:true}).click();
 await expect(mission.getByRole("button",{name:"Finish mission",exact:true})).toBeVisible();
 await mission.getByRole("button",{name:"Finish mission",exact:true}).click();
 await expect(mission.getByText("Sehr gut gemacht!",{exact:true})).toBeVisible();
});
