import { useSearchParams } from "react-router-dom";

export default function MarkingSectionTabs({ children, defaultTab = "incoming", automaticLabel = "AI-marked · Review & edit", incomingLabel = "Submissions to mark" }) {
  const [params, setParams] = useSearchParams();
  const requested = params.get("tab");
  const tab = ["incoming", "automatic", "manual"].includes(requested) ? requested : defaultTab;

  function select(value) {
    const next = new URLSearchParams(params);
    next.set("tab", value);
    setParams(next);
  }

  return <>
    <nav aria-label="Marking sections" style={{ display: "flex", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
      <button type="button" aria-pressed={tab === "incoming"} onClick={() => select("incoming")}>{incomingLabel}</button>
      <button type="button" aria-pressed={tab === "automatic"} onClick={() => select("automatic")}>{automaticLabel}</button>
      <button type="button" aria-pressed={tab === "manual"} onClick={() => select("manual")}>Manual marking</button>
    </nav>
    {children(tab)}
  </>;
}
