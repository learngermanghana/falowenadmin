import {getB1Story} from "../src/classroomGames/data/b1StoryCatalog.js";
import storyCatalog from "../src/classroomGames/data/a1StoryCatalog.js";

// Exercise the real story UI, not a test-only bypass. The correct response
// comes from the same curriculum catalog that the game renders.
export async function enterGame(root, id, {practice = true} = {}) {
  const identity = id.replace(/:clothing$/, "");
  if (getB1Story(identity) || identity.startsWith("A1-")) {
    const focused = root.locator("[data-focused-a1], [data-focused-b1]");
    await focused.waitFor({timeout:6000});
    if (!practice && !id.endsWith(":clothing")) return;
    if (identity === "A1-0.1") return;
    await focused.getByRole("button", {name:"Vertiefung spielen",exact:true}).click({timeout:6000});
  }
  if (getB1Story(identity)) {
    await root.locator(".b1-story-adventure").getByRole("button", {name:"Abenteuer starten",exact:true}).click({timeout:6000});
    await root.locator(".b1-story-world").waitFor({timeout:6000});
    return;
  }
  const episode = storyCatalog.episodes.find(entry =>
    entry.lessonId === identity || entry.aliases.includes(identity));
  if (episode) {
    const story = root.locator(".a1-story-adventure");
    await story.getByRole("button", { name: "Abenteuer starten", exact: true }).click({ timeout: 6000 });
    const scene = episode.scenes.find(entry => entry.id === "story-decision");
    if (scene) {
      const decision = story.getByRole("region", { name: "Story decision" });
      await decision.getByRole("button", { name: scene.options[scene.correct], exact: true }).click({ timeout: 6000 });
      await decision.getByRole("button", { name: "Weiter zur Mission", exact: true }).click({ timeout: 6000 });
    }
  }
  if (["A1-3", "A1-8", "A1-11"].includes(identity)) {
    await root.locator(".chapter-adventure").getByRole("button", { name: "Abenteuer starten", exact: true }).click({ timeout: 6000 });
  }
}
