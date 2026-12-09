import {test,expect} from "@playwright/test";
test("Dukani reading is a connected passage with one optional translation and hidden answers",async({page})=>{
 await page.goto("/browser-tests/swahili-reading-fixture.html");
 const passage=page.locator(".swahili-connected-reading");
 await expect(passage.locator(".swahili-reading-paragraph")).toHaveCount(2);
 await expect(passage.locator(".swahili-reading-inline-sentence")).toHaveCount(5);
 await expect(passage).toContainText("Kuna sahani tatu, saa moja na kofia tatu.");
 await expect(page.locator(".swahili-reading-translation-support button")).toHaveCount(1);
 await expect(page.getByText("There are three plates, one clock/watch and three hats.")).toHaveCount(0);
 await page.getByRole("button",{name:"Chagua sentensi 2",exact:true}).click();
 await page.getByRole("button",{name:"English · Sentensi 2"}).click();
 await expect(page.getByText("There are three plates, one clock/watch and three hats.")).toBeVisible();
 await expect(page.getByText("Kuna sahani ngapi?")).toHaveCount(0);
 await page.getByRole("button",{name:"Onyesha maswali ya ufahamu"}).click();
 await expect(page.getByText("Kuna sahani ngapi?")).toBeVisible();
 await page.getByRole("button",{name:"Jadili majibu moja baada ya jingine"}).click();
 await page.getByRole("button",{name:"Onyesha jibu",exact:true}).click();
 await expect(page.locator(".swahili-a2-presenter__answer")).toHaveText("Sahani tatu.");
 await expect(passage.locator(".is-evidence")).toHaveCount(1);
 const fits=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
 expect(fits).toBe(true);
});
test("B1 retains its full text in paragraphs",async({page})=>{
 await page.goto("/browser-tests/swahili-reading-fixture.html?level=B1&lesson=swahili-b1-day-28");
 await expect(page.locator(".swahili-connected-reading .swahili-reading-inline-sentence")).toHaveCount(12);
 await expect(page.locator(".swahili-reading-paragraph").first()).toBeVisible();
 await expect(page.locator(".swahili-reading-translation-support button")).toHaveCount(1);
});
