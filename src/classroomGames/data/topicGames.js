import { A2_SCENARIOS, B1_SCENARIOS, B2_SCENARIOS, C1_SCENARIOS } from "./topicGameScenarios.js";

const scenarios = { A2: A2_SCENARIOS, B1: B1_SCENARIOS, B2: B2_SCENARIOS, C1: C1_SCENARIOS };
export const TOPIC_GAME_LEVELS = Object.keys(scenarios);

const environmentLessons = new Set(["B1:27", "B2:10", "C1:17"]);

export function getTopicGame(level, day) {
  if (!Object.hasOwn(scenarios, level) || !Number.isInteger(Number(day))) return null;
  const dayNumber = Number(day);
  const scenario = scenarios[level][dayNumber];
  if (!scenario) return null;
  const [title, situation, suggested, alternative, feedback] = scenario;
  return { level, day: dayNumber, title, situation, suggested, alternative, feedback, environment: environmentLessons.has(`${level}:${dayNumber}`) };
}

export function getTopicGamePath(level, day) {
  return getTopicGame(level, day) ? `/campus/games?level=${level}&day=${Number(day)}` : "";
}

export const RIVER_ROUNDS = [
  {
    title: "Was sagen wir?",
    situation: "Nach einem Fest liegt Müll am Fluss. Das Team hatte ein sauberes Fest versprochen und schämt sich.",
    choices: [
      { label: "Wir erklären, was passiert ist, und übernehmen Verantwortung.", result: "Die Nachbarn erfahren, wer sich um die Folgen kümmern wird.", river: 0, trust: 1 },
      { label: "Wir reden nur über die schönen Momente.", result: "Der Müll bleibt sichtbar. Die Nachbarn erfahren nichts über die Aufräumpläne.", river: 0, trust: -1 },
    ],
  },
  {
    title: "Was tun wir heute?",
    situation: "Der Wind weht Verpackungen ans Wasser. Ihr habt eine Stunde und Helferinnen und Helfer.",
    choices: [
      { label: "Wir hängen am Eingang ein neues Plakat auf.", result: "Das Plakat erinnert an Sauberkeit. Der Abfall am Ufer bleibt liegen.", river: -1, trust: 0 },
      { label: "Wir organisieren mit der Stadt eine sichere Reinigung am Ufer.", result: "Verpackungen am Ufer werden eingesammelt, bevor noch mehr ins Wasser gelangt.", river: 2, trust: 1 },
    ],
  },
  {
    title: "Was ändern wir beim nächsten Fest?",
    situation: "Der Caterer bietet ein Pfandsystem an. Ihr könnt Rückgaben und Restabfall messen.",
    choices: [
      { label: "Wir testen das Pfandsystem und veröffentlichen die Ergebnisse.", result: "Ihr könnt zeigen, ob weniger Abfall übrig bleibt und wo ihr nachbessern müsst.", river: 1, trust: 1 },
      { label: "Wir versprechen ein grünes Fest und behalten den alten Ablauf bei.", result: "Das Versprechen ändert den Ablauf nicht. Der gleiche Abfall kann wieder anfallen.", river: -1, trust: -1 },
    ],
  },
];
