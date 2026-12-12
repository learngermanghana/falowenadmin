import React, {createContext, useCallback, useEffect, useState} from "react";
import "./GameToast.css";

export const GameNotice = createContext(() => {});
const messages = {
  de: {success: "Gut gemacht!", retry: "Noch nicht ganz", choice: "Auswahl getroffen", clue: "Hinweis entdeckt", complete: "Abenteuer geschafft!"},
  sw: {success: "Hongera!", retry: "Jaribu tena", choice: "Umechagua", complete: "Umemaliza mchezo!"},
};
const symbols = {success: "✓", retry: "↻", choice: "✓", clue: "✦", complete: "★"};

export function useGameToast(language = "de") {
  const [notice, setNotice] = useState(null);
  const notify = useCallback(kind => setNotice(kind ? {kind} : null), []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 2400);
    return () => clearTimeout(timer);
  }, [notice]);
  const lang = language === "sw" ? "sw" : "de";
  const toast = <div className="falowen-game-toast" lang={lang} role="status" aria-atomic="true">
    {notice && <span data-kind={notice.kind}>
      <b aria-hidden="true">{symbols[notice.kind]}</b>{messages[lang][notice.kind]}
    </span>}
  </div>;
  return [toast, notify];
}
