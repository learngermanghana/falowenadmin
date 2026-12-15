import { useState } from "react";
import { FEATURES, VIEWPORTS } from "../utils/marketingMediaCatalog.js";

export default function MarketingMediaLibrary() {
  const [assets, setAssets] = useState([]);
  const [state, setState] = useState("idle");
  const [feature, setFeature] = useState("music");
  const [viewport, setViewport] = useState("desktop");
  const [notice, setNotice] = useState("");
  const [preview, setPreview] = useState(null);
  const [localCommand, setLocalCommand] = useState("");
  const selectCommand = value => { setLocalCommand(value); copy(value); };
  const command = "node scripts/marketingMedia.mjs capture " + feature + " " + viewport;
  async function refresh() {
    setState("loading"); setNotice("");
    try {
      const response = await fetch("/api/marketing-media", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok || data.ok !== true || !Array.isArray(data.assets)) throw new Error("Catalog unavailable.");
      setAssets(data.assets); setPreview(null); setState("ready");
    } catch { setAssets([]); setState("error"); }
  }
  async function copy(value) {
    try { await navigator.clipboard.writeText(value); setNotice("Copied."); }
    catch { setNotice("Clipboard unavailable. Select and copy the visible URL or command."); }
  }
  return <section className="social-poster-workspace" aria-label="Marketing Media Library" style={{padding:16}}>
    <h2>Marketing Media Library</h2>
    <p>Authentic screenshots of Falowen. Review every selected screenshot; approve a batch once. Nothing is posted automatically.</p>
    <fieldset style={{display:"flex", flexWrap:"wrap", gap:12, alignItems:"center"}}>
      <legend>Screenshot capture and approval</legend>
      <label>Feature <select value={feature} onChange={e=>setFeature(e.target.value)}>
        {Object.entries(FEATURES).map(([id,f])=><option key={id} value={id}>{f.label}</option>)}
      </select></label>
      <label>Format <select value={viewport} onChange={e=>setViewport(e.target.value)}>
        {Object.keys(VIEWPORTS).map(id=><option key={id} value={id}>{id}</option>)}
      </select></label>
      <code style={{overflowWrap:"anywhere"}}>{command}</code>
      <button type="button" onClick={()=>copy(command)}>Copy capture command</button>
      <button type="button" onClick={()=>selectCommand("node scripts/marketingMedia.mjs capture-batch both")}>Copy batch capture</button>
      <button type="button" onClick={()=>selectCommand("node scripts/marketingMedia.mjs capture-batch both swahili-course-book")}>Copy Kiswahili batch</button>
      <button type="button" onClick={()=>selectCommand("node scripts/marketingMedia.mjs approve-batch")}>Copy batch approval</button>
      <p>Run locally in the Admin repository. Batch capture reuses one dedicated demo session in memory. Prepare each page before capture. Batch approval opens a private review window; choose suitable images and confirm once. Use the correct language demo account. No storage credentials are kept here.</p>
    </fieldset>
    <p><a href="https://github.com/learngermanghana/falowenadmin/blob/main/docs/marketing-media-library.md" target="_blank" rel="noreferrer">Setup and approval instructions</a></p>
    <button type="button" onClick={refresh} disabled={state==="loading"}>{state==="loading"?"Loading…":"Refresh approved screenshots"}</button>{" "}
    <button type="button" onClick={()=>copy(new URL("/api/marketing-media", window.location.origin).href)}>Copy ChatGPT catalog URL</button>
    {localCommand && <p><strong>Local command:</strong> <code style={{overflowWrap:"anywhere",userSelect:"all"}}>{localCommand}</code></p>}
    <p role="status">{notice || (state==="error"?"Catalog unavailable. Check the R2 setup and publish an approved screenshot.":state==="ready"?assets.length+" approved screenshots.":"")}</p>
    {preview && <figure style={{margin:"16px 0",padding:12,border:"1px solid #ddd",borderRadius:12}}>
      <figcaption>{preview.label} · {preview.viewport} <button type="button" onClick={()=>setPreview(null)}>Close preview</button></figcaption>
      <img src={preview.imageUrl} alt={preview.label+" enlarged screenshot"} style={{display:"block",width:"auto",maxWidth:"100%",height:"auto",margin:"12px auto"}} />
      <a href={preview.imageUrl} target="_blank" rel="noreferrer">Open full resolution</a>
    </figure>}
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:16}}>
      {assets.map(a=><article key={a.feature+":"+a.viewport} style={{border:"1px solid #ddd",padding:12,borderRadius:12}}>
        <img src={a.imageUrl} alt={a.label+" "+a.viewport+" screenshot"} loading="lazy" style={{width:"100%",height:200,objectFit:"contain"}} />
        <h3>{a.label}</h3><p>{a.viewport} · captured {a.capturedAt.slice(0,10)}</p>
        <a href={a.imageUrl} target="_blank" rel="noreferrer">Open image</a>{" "}
        <button type="button" onClick={()=>copy(a.imageUrl)}>Copy image URL</button>
        <div style={{display:"flex",flexWrap:"wrap",gap:8,marginTop:8}}>
          <button type="button" onClick={()=>setPreview(a)}>Preview</button>
          <button type="button" onClick={()=>selectCommand("node scripts/marketingMedia.mjs capture "+a.feature+" "+a.viewport)}>Replace (copy command)</button>
          <button type="button" onClick={()=>selectCommand("node scripts/marketingMedia.mjs remove "+a.feature+" "+a.viewport+" "+a.sha256)}>Delete (copy command)</button>
        </div>
        <p style={{fontSize:12}}>Replace and delete run locally. Old public links may remain until explicitly deleted.</p>
      </article>)}
    </div>
  </section>;
}
