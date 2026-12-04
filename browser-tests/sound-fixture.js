import React from "react";
import { createRoot } from "react-dom/client";
import { ToastProvider } from "../src/context/ToastContext";
import GameSoundFrame from "../src/classroomGames/components/GameSoundFrame";
import { playAdvance, playAnswer } from "../src/classroomGames/components/gameAudio";

const element = React.createElement;
const button = (name, onClick) => element("button", { type: "button", onClick }, name);
createRoot(document.querySelector("#root")).render(
  element(ToastProvider, null,
    element(GameSoundFrame, null,
      element("div", { className: "decision-options" }, button("Pick an object")),
      button("Correct answer", () => playAnswer(true)),
      button("Incorrect answer", () => playAnswer(false)),
      button("Finish mission", () => playAdvance(true)),
    ),
  ),
);
