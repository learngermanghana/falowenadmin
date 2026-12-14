import { useState } from "react";
import { FEATURES, VIEWPORTS } from "../utils/marketingMediaCatalog.js";

export default function MarketingMediaLibrary() {
  const [assets, setAssets] = useState([]);
  const [state, setState] = useState("idle");
  const [feature, setFeature] = useState("music");
  const [viewport, setViewport] = useState("desktop");
  const [notice, setNotice] = useState("");
  const command = "node scripts/marketingMedia.mjs capture " + feature + " " + viewport;
  async function refresh() {
    setState("loading"); setNotice("");
    try {
      const response = await fetch("/api/marketing-media", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok || data.ok !== true || !Array.isArray(data.assets)) throw new Error("Catalog unavailable.");
      setAssets(data.assets); setState("ready");
    } catch { setAssets([]); setState("error"); }
  }
  async function copy(value) {
    try { await navigator.clipboard.writeText(value); setNotice("Copied."); }
    catch { setNotice("Clipboard unavailable. Select and copy the visible URL or command."); }
  }
  return <section className="social-poster-workspace" aria-label="Marketing Media Library" style={{padding:16}}>
    <h2>Marketing Media Library</h2>
    <p>Authentic screenshots of Falowen. Only individually reviewed and approved screenshots are published. Nothing is posted automatically.</p>
    <fieldset style={{display:"flex", flexWrap:"wrap", gap:12, alignItems:"center"}}>
      <legend>Manual screenshot capture</legend>
      <label>Feature <select value={feature} onChange={e=>setFeature(e.target.value)}>
        {Object.entries(FEATURES).map(([id,f])=><option key={id} value={id}>{f.label}</option>)}
      </select></label>
      <label>Format <select value={viewport} onChange={e=>setViewport(e.target.value)}>
        {Object.keys(VIEWPORTS).map(id=><option key={id} value={id}>{id}</option>)}
      </select></label>
      <code style={{overflowWrap:"anywhere"}}>{command}</code>
      <button type="button" onClick={()=>copy(command)}>Copy capture command</button>
      <p>Run locally with Playwright in the Admin repository, using a dedicated synthetic learner when required. Review the private draft, then run the approval command. No credentials or unapproved drafts are stored here.</p>
    </fieldset>
    <p><a href="https://github.com/learngermanghana/falowenadmin/blob/main/docs/marketing-media-library.md" target="_blank" rel="noreferrer">Setup and approval instructions</a></p>
    <button type="button" onClick={refresh} disabled={state==="loading"}>{state==="loading"?"Loading…":"Refresh approved screenshots"}</button>{" "}
    <button type="button" onClick={()=>copy(new URL("/api/marketing-media", window.location.origin).href)}>Copy ChatGPT catalog URL</button>
    <p role="status">{notice || (state==="error"?"Catalog unavailable. Check the R2 setup and publish an approved screenshot.":state==="ready"?assets.length+" approved screenshots.":"")}</p>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:16}}>
      {assets.map(a=><article key={a.feature+":"+a.viewport} style={{border:"1px solid #ddd",padding:12,borderRadius:12}}>
        <img src={a.imageUrl} alt={a.label+" "+a.viewport+" screenshot"} loading="lazy" style={{width:"100%",height:200,objectFit:"contain"}} />
        <h3>{a.label}</h3><p>{a.viewport} · captured {a.capturedAt.slice(0,10)}</p>
        <a href={a.imageUrl} target="_blank" rel="noreferrer">Open image</a>{" "}
        <button type="button" onClick={()=>copy(a.imageUrl)}>Copy image URL</button>
      </article>)}
    </div>
  </section>;
}
