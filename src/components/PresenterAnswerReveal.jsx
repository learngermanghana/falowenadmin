import { useState } from "react";
import { sentenceOpening } from "../utils/presenterClassroomTools.js";

export default function PresenterAnswerReveal({ hint, starter, model, children, language = "de", modelOpen, onModelOpenChange }) {
  const [localStep, setStep] = useState(0);
  const step = modelOpen === true ? 3 : modelOpen === false ? Math.min(2, localStep) : localStep;
  const sw = language === "sw";
  const labels = sw ? ["Kidokezo", "Mwanzo wa sentensi", "Jibu la mfano"] : ["Hinweis", "Satzanfang", "Musterlösung"];
  return <div className="falowen-answer-reveal">
    <div className="presenter-question-actions">
      {step < 3 && <button type="button" data-presenter-reveal-next="" aria-keyshortcuts="R"
        title={sw ? "Bonyeza R" : "Taste R"} onClick={() => {
          if (step === 2) onModelOpenChange?.(true);
          setStep(step + 1);
        }}>{labels[step]}</button>}
      {step > 0 && <button type="button" onClick={() => { setStep(0); onModelOpenChange?.(false); }}>{sw ? "Ficha msaada" : "Hilfe ausblenden"}</button>}
    </div>
    <div aria-live="polite">
      {step >= 1 && <p><strong>{labels[0]}:</strong> {hint || (sw ? "Tambua jambo kuu katika swali, kisha lijibu kwa sentensi moja." : "Finde das Schlüsselwort in der Aufgabe. Beantworte zuerst genau diesen Punkt.")}</p>}
      {step >= 2 && <p><strong>{labels[1]}:</strong> {starter || sentenceOpening(model, sw ? "Jibu langu ni …" : "Meine Antwort ist …")}</p>}
      {step === 3 && (children || <p><strong>{labels[2]}:</strong> {model}</p>)}
    </div>
  </div>;
}
