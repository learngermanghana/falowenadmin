import { expect } from "@playwright/test";
import catalog from "../src/classroomGames/data/a1StoryCatalog.js";

// Enter the actual learner flow, including the story decision and any
// subsequent character picker. Do not bypass the mission or fake its state.
export async function enterMission(page,id) {
  const identity=id.replace(/:clothing$/,"");
  const episode=catalog.episodes.find(e=>e.lessonId===identity||e.aliases.includes(identity));
  if(episode) {
    const start=page.locator(".a1-story-adventure .story-actions").getByRole("button",{name:"Abenteuer starten",exact:true});
    await start.click({timeout:10000});
    const scene=episode.scenes.find(s=>s.id==="story-decision");
    if(scene) {
      const decision=page.getByRole("region",{name:"Story decision"});
      await expect(decision).toBeVisible();
      const options=decision.locator(".story-options button");
      await expect(options).toHaveCount(scene.options.length);
      await options.nth(scene.correct).click();
      await expect(decision.getByRole("status")).toHaveText(scene.outcome);
      await decision.getByRole("button",{name:"Weiter zur Mission"}).click();
      await expect(decision).toHaveCount(0);
    }
  }
  if(["A1-3","A1-8","A1-11"].includes(identity)) {
    await page.locator(".chapter-adventure").getByRole("button",{name:"Abenteuer starten",exact:true}).click({timeout:10000});
  }
  if(id.endsWith(":clothing")) await page.getByRole("button",{name:"Play visual game"}).click({timeout:10000});
}
