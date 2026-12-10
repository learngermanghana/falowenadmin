import {test,expect} from "@playwright/test";
test("Dukani reading is a connected passage with one optional translation and hidden answers",async({page})=>{
 await page.goto("/browser-tests/swahili-reading-fixture.html");
 const passage=page.locator(".swahili-connected-reading");
 await expect(passage.locator(".swahili-reading-paragraph")).toHaveCount(5);
 await expect(passage.locator(".swahili-reading-inline-sentence")).toHaveCount(16);
 await expect(passage).toContainText("Wikendi iliyopita, Tabasamu alienda dukani kununua vitu mbalimbali.");
 await expect(page.locator(".swahili-reading-translation-support button")).toHaveCount(1);
 await expect(page.getByText("There were many nice things in the shop.")).toHaveCount(0);
 await page.getByRole("button",{name:"Chagua sentensi 2",exact:true}).click();
 await page.getByRole("button",{name:"English · Sentensi 2"}).click();
 await expect(page.getByText("There were many nice things in the shop.")).toBeVisible();
 await expect(page.getByText("Tabasamu alienda dukani lini?")).toHaveCount(0);
 await page.getByRole("button",{name:"Onyesha maswali ya ufahamu"}).click();
 await expect(page.getByText("Tabasamu alienda dukani lini?")).toBeVisible();
 await page.getByRole("button",{name:"Jadili majibu moja baada ya jingine"}).click();
 await page.getByRole("button",{name:"Onyesha jibu",exact:true}).click();
 await expect(page.locator(".swahili-a2-presenter__answer")).toHaveText("Wikendi iliyopita.");
 await expect(passage.locator(".is-evidence")).toHaveCount(1);
 const grammar=page.locator(".swahili-reading-grammar");
 await grammar.locator("summary").click();
 await expect(grammar.locator("li")).toHaveCount(8);
 await expect(grammar.getByText("Kikombe cheupe",{exact:true})).toHaveCount(0);
 await grammar.locator("li").nth(3).getByRole("button",{name:"Onyesha jibu",exact:true}).click();
 await expect(grammar.getByText("Kikombe cheupe",{exact:true})).toBeVisible();
 const fits=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
 expect(fits).toBe(true);
});
test("B1 retains its full text in paragraphs",async({page})=>{
 await page.goto("/browser-tests/swahili-reading-fixture.html?level=B1&lesson=swahili-b1-day-28");
 await expect(page.locator(".swahili-connected-reading .swahili-reading-inline-sentence")).toHaveCount(12);
 await expect(page.locator(".swahili-reading-paragraph").first()).toBeVisible();
 await expect(page.locator(".swahili-reading-translation-support button")).toHaveCount(1);
});

test("All authored A1 decks share German inline glossary and optional full paragraph translations",async({page})=>{
 for (const day of [1,2,5,6,10,11,12,13]) {
  await page.goto("/browser-tests/swahili-reading-fixture.html?level=A1&lesson=swahili-day-"+day);
  const passage=page.locator(".swahili-connected-reading");
  const button=page.getByRole("button",{name:"Show English",exact:true});
  await expect(button).toBeEnabled();
  await expect(passage.locator(".swahili-reading-paragraph-english")).toHaveCount(0);
  const glossary=passage.locator('[data-reading-language="sw"] .reading-glossary-trigger');
  await expect(glossary.first()).toBeVisible();
  await glossary.first().click();
  await expect(passage.locator('[data-reading-meaning="true"]')).toHaveCount(1);
  await glossary.first().press("Escape");
  await expect(passage.locator('[data-reading-meaning="true"]')).toHaveCount(0);
  const paragraphCount=await passage.locator(".swahili-reading-paragraph").count();
  await button.click();
  const english=passage.locator(".swahili-reading-paragraph-english[lang=en]");
  await expect(english).toHaveCount(paragraphCount);
  if(day===11) {
   await expect(english).toHaveCount(5);
   await expect(english.first()).toContainText("Last weekend, Tabasamu went to the shop to buy various things.");
   await expect(english.last()).toContainText("ten thousand shillings in change.");
   await expect(english.last()).toContainText("come again another day!");
   await expect(page.getByText("Tabasamu alienda dukani lini?",{exact:true})).toHaveCount(0);
  }
  await page.getByRole("button",{name:"Hide English",exact:true}).click();
  await expect(english).toHaveCount(0);
  await expect(page.getByRole("button",{name:"Show English",exact:true})).toBeEnabled();
 }
});
