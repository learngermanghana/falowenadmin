import React from "react";
import { createRoot } from "react-dom/client";
import CityLocationAdventure from "../src/classroomGames/components/CityLocationAdventure.jsx";
import { VISUAL_GAMES } from "../src/classroomGames/data/a1VisualGames.js";
import { getTopicGame } from "../src/classroomGames/data/topicGames.js";
import CurriculumGame from "../src/classroomGames/components/CurriculumGame.jsx";
import ClassroomGame from "../src/components/ClassroomGame.jsx";
import SwahiliClassroomGame from "../src/components/SwahiliClassroomGame.jsx";
import { teachingSlides } from "../src/data/teachingSlides.js";
import { getClassroomGame } from "../src/data/classroomGames.js";
import { A1_IMMERSIVE_SW } from "../src/classroomGames/data/swahili/immersiveA1.js";
import { missionById } from "../src/classroomGames/data/a1ChapterGames.js";

const games = [
  ...new Map(teachingSlides.map(getClassroomGame).filter(Boolean).map(game => [game.identity, game])).values()
].map(game => ({
  id: game.identity, level: game.level, day: game.chapter?.day ?? game.topic?.day ?? missionById(game.id)?.day,
  title: game.title, language: "de",
  render: (legacyForTest) => React.createElement(ClassroomGame, { game, legacyForTest }),
}));
for (const [day, game] of Object.entries(A1_IMMERSIVE_SW)) {
  games.push({
    id: "sw:A1:" + day, level: "A1", day: Number(day), title: game.title, language: "sw",
    render: () => React.createElement(SwahiliClassroomGame, { day: Number(day) }),
  });
}
// The clothing game is an optional branch inside the room chapter.
const clothingChapter = games.find(game => game.id === "A1-6");
if (clothingChapter) games.push({
  ...clothingChapter, id: "A1-6:clothing", title: VISUAL_GAMES["A1-6"].name,
});
const root = createRoot(document.querySelector("#root"));
window.gameAudit = {
  openAdvancedStory(id) {
    const [level, day] = id.split(":");
    const topic = getTopicGame(level, Number(day));
    if (!topic) throw new Error("Unknown story " + id);
    root.render(React.createElement("article", {key:id, "data-game":id}, React.createElement(CurriculumGame,{topic})));
  },
  openCityLayout() {
    root.render(React.createElement("article", { className: "city-games", key: "city-layout", style: { width: "100%", maxWidth: 860, padding: 8 } }, React.createElement(CityLocationAdventure, {kind:"station",storageKey:"audit:responsive-station",character:"kwame",onBest:()=>{}})));
  },
  inventory: games.map(({ render, ...metadata }) => metadata),
  open(id, legacyForTest = id.endsWith(":clothing")) {
    const game = games.find(entry => entry.id === id);
    if (!game) throw new Error("Unknown game " + id);
    root.render(React.createElement("article", { key: id, "data-game": id }, game.render(legacyForTest)));
  },
};
