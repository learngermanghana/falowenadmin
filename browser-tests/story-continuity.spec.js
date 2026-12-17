import {test,expect} from "@playwright/test";
import {getFocusedA1Story} from "../src/classroomGames/components/A1DayOneAdventure/focusedStories.js";
import {getFocusedA2Story,A2_FOCUSED_DAYS} from "../src/classroomGames/data/a2FocusedStories.js";
import {A1_BEATS,A2_BEATS} from "../src/classroomGames/components/storyVisualBeats.js";

async function open(page,id) {
  await page.goto("/browser-tests/audit.html");
  await page.waitForFunction(()=>Boolean(window.gameAudit));
  await page.evaluate(id=>(/^(B2|C1):/.test(id) ? window.gameAudit.openAdvancedStory(id) : window.gameAudit.open(id)),id);
  return page.locator(`article[data-game=${JSON.stringify(id)}]`);
}

test("each authored visual sequence matches the published focused scenes",async()=>{
  for (const [id, beats] of Object.entries(A1_BEATS)) expect(beats).toHaveLength(getFocusedA1Story(id).scenes.length);
  expect(Object.keys(A2_BEATS).map(Number)).toEqual(A2_FOCUSED_DAYS);
  for (const day of A2_FOCUSED_DAYS) expect(A2_BEATS[day]).toHaveLength(getFocusedA2Story("A2:"+day).scenes.length);
});

test("B1 keeps the inspected clue in view during dialogue and planning",async({page})=>{
  const root=await open(page,"B1:1"), world=root.locator(".world");
  await expect(world.locator("[data-clue-spot]")).toHaveCount(3);
  await root.locator(".command").nth(1).click();
  await expect(world.locator("[data-clue-spot='1']")).toHaveAttribute("data-selected","true");
  await expect(world.locator("[data-story-outcome='object']")).toContainText("Tagebuch");
  await root.getByRole("button",{name:"Weiter",exact:true}).click();
  await expect(world).toHaveAttribute("style", /--start: 54%; --destination: 54%/);
  await expect(world.locator(".story-scene-trail")).toContainText("Tagebuch");
  await root.locator(".command").first().click();
  await expect(world.locator("[data-story-outcome='dialogue']")).toContainText("Anna");
  await expect(world).toHaveAttribute("style", /--start: 54%; --destination: 54%/);
  await expect(world).not.toHaveClass(/walking/);
  await root.getByRole("button",{name:"Weiter",exact:true}).click();
  await root.locator(".command").first().click();
  await expect(world.locator("[data-story-outcome='plan']")).toContainText("Mein Tagebuch");
  await root.getByRole("button",{name:"Zum Tagebuch",exact:true}).click();
  await expect(world.locator(".story-scene-trail li")).toHaveCount(3);
  await root.getByRole("button",{name:"Noch einmal spielen",exact:true}).click();
  await expect(world.locator(".story-scene-trail li")).toHaveCount(0);
});

test("A1 shows a clock without making Lukas walk for a spoken answer",async({page})=>{
  const root=await open(page,"A1-7"), world=root.locator(".world");
  const scene=getFocusedA1Story("A1-7").scenes[0];
  await root.locator(".command").nth(1-scene.answer).click();
  await expect(world.locator("[data-story-outcome='retry']")).toBeVisible();
  await expect(world.locator(".story-scene-trail li")).toHaveCount(0);
  await root.getByRole("button",{name:"Noch einmal versuchen",exact:true}).click();
  await root.locator(".command").nth(scene.answer).click();
  await expect(world.locator("[data-story-outcome='object']")).toContainText("03:00");
  await expect(world.locator("[data-story-props=clock]")).toBeVisible();
  await expect(world).not.toHaveClass(/walking/);
  await root.getByRole("button",{name:"Weiter",exact:true}).click();
  await expect(world.locator(".story-scene-trail")).toContainText("03:00");
});

test("A2 places the shelf, keeps it in position, then moves the books into it",async({page})=>{
  const root=await open(page,"A2:6"), props=root.locator("[data-story-props=shelf]");
  const {scenes}=getFocusedA2Story("A2:6");
  await expect(props).toHaveAttribute("data-installed","false");
  await root.locator(".command").nth(scenes[0].answer).click();
  await expect(props).toHaveAttribute("data-installed","true");
  await root.getByRole("button",{name:"Weiter",exact:true}).click();
  await expect(props).toHaveAttribute("data-installed","true");
  await expect(props).toHaveAttribute("data-shelved","false");
  await root.locator(".command").nth(scenes[1].answer).click();
  await root.getByRole("button",{name:"Weiter",exact:true}).click();
  await root.locator(".command").nth(scenes[2].answer).click();
  await expect(props).toHaveAttribute("data-shelved","true");
});

for(const id of ["B2:4","C1:3"]) test(id+" adds the chosen consequence to the scene and keeps it for the next round",async({page})=>{
  const root=await open(page,id), world=root.locator(".world");
  const choice=root.locator(".advanced-options button").first();
  const text=(await choice.locator(".command-label").textContent()).trim();
  await choice.click();
  await root.getByRole("button",{name:"Antwort bestätigen",exact:true}).click();
  await expect(world.locator("[data-story-outcome='decision']")).toBeVisible();
  await expect(world).not.toHaveClass(/walking/);
  await root.getByRole("button",{name:"Weiter",exact:true}).click();
  await expect(world.locator(".story-scene-trail")).toContainText(text);
});

test("Kiswahili dialogue keeps the player in place and shows what was said",async({page})=>{
  const root=await open(page,"sw:A1:2");
  const stage=root.locator(".advanced-scene-view");
  const anchors=stage.locator(".game-motion-position");
  const start=await anchors.evaluate(el=>el.style.left);
  const data=await import("../src/classroomGames/data/swahili/immersiveA1.js");
  const first=data.A1_IMMERSIVE_SW[2].steps[0];
  await root.locator(".sw-immersive-options button").nth(first.options.findIndex(option=>option.id===first.expected)).click();
  await expect(stage.locator("[data-story-outcome='dialogue']")).toContainText(first.result);
  expect(await anchors.evaluate(el=>el.style.left)).toBe(start);
  await root.getByRole("button",{name:"Endelea",exact:true}).click();
  await expect(root.locator(".sw-stage-item")).toHaveCount(1);
});

test("restaurant scene shows the wrong dish, the replacement and the bill in order",async({page})=>{
  const root=await open(page,"A2:8"), props=root.locator("[data-story-props=table]");
  const {scenes}=getFocusedA2Story("A2:8");
  await expect(props).toHaveAttribute("data-table-stage","empty");
  await root.locator(".command").nth(scenes[0].answer).click();
  await expect(props).toHaveAttribute("data-table-stage","soup");
  await root.getByRole("button",{name:"Weiter",exact:true}).click();
  await expect(props).toHaveAttribute("data-table-stage","salad");
  await root.locator(".command").nth(scenes[1].answer).click();
  await expect(props).toHaveAttribute("data-table-stage","soup");
  await root.getByRole("button",{name:"Weiter",exact:true}).click();
  await expect(props).toHaveAttribute("data-table-stage","soup");
  await root.locator(".command").nth(scenes[2].answer).click();
  await expect(props).toHaveAttribute("data-table-stage","bill");
});
