import { useEffect, useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Link } from "react-router-dom";
import { requestPricing } from "../services/coursePricingApi.js";
import { drawPromotionPoster, makePromotionPosterOptions, PROMOTION_SIZES } from "../utils/coursePromotionPoster.js";

export default function SocialCoursePromotion({ language }) {
  const [pricing, setPricing] = useState(null);
  const [reload, setReload] = useState(0);
  const [course, setCourse] = useState("");
  const [format, setFormat] = useState("portrait");
  const [now, setNow] = useState(Date.now);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const canvas = useRef(null);
  const qr = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    requestPricing({ signal: controller.signal }).then(value => {
      if (!controller.signal.aborted) { setPricing(value); setNow(Date.now()); setError(""); }
    }).catch(reason => {
      if (!controller.signal.aborted) setError(reason.message);
    });
    return () => controller.abort();
  }, [reload]);

  useEffect(() => {
    const times = [pricing?.promotion?.startsAt, pricing?.promotion?.endsAt].map(Date.parse).filter(date => date > now);
    if (!times.length) return undefined;
    const timer = setTimeout(() => setNow(Date.now()), Math.min(2147483647, Math.max(100, Math.min(...times) - Date.now() + 100)));
    return () => clearTimeout(timer);
  }, [pricing, now]);

  const options = makePromotionPosterOptions(pricing, language, now);
  const row = options.find(item => item.key === course) || options[0];
  const currentRow = JSON.stringify(row);
  const size = PROMOTION_SIZES[format];

  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(drawPromotionPoster(canvas.current, qr.current, JSON.parse(currentRow || "null"), size)));
    return () => cancelAnimationFrame(id);
  }, [currentRow, size]);

  async function exportCurrent(action) {
    setError("");
    setNotice("");
    setBusy(true);
    try {
      // Refuse to export an offer another admin changed or stopped while this page was open.
      const latest = await requestPricing();
      const verified = makePromotionPosterOptions(latest, language).find(item => item.key === row?.key);
      if (JSON.stringify(verified) !== currentRow) {
        setPricing(latest);
        setNow(Date.now());
        setNotice("The offer changed. Review the refreshed details before exporting.");
        return;
      }
      if (action === "caption") {
        await navigator.clipboard.writeText(verified.caption);
        setNotice("Caption copied.");
        return;
      }
      if (!drawPromotionPoster(canvas.current, qr.current, verified, size)) throw new Error("The image preview is not available.");
      const blob = await new Promise(resolve => canvas.current.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("Could not create the PNG.");
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "falowen-" + verified.key + "-offer-" + format + ".png";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setNotice("Promotion PNG downloaded.");
    } catch (reason) {
      setError(reason.message || "Could not export the promotion.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="card" style={{ display: "grid", gap: 12, maxWidth: 920, margin: "16px auto" }}>
    <h2>Create a course promotion poster</h2>
    <p>Use the saved offer’s price, dates and signup link. Export an image or copy the caption. Nothing is posted automatically.</p>
    <Link to="/invitations?tab=pricing">Open Pricing &amp; Promotions</Link>
    {error && <p role="alert">{error}</p>}
    {notice && <p role="status">{notice}</p>}
    {!pricing && !error && <p role="status">Loading the saved offer…</p>}
    {error && <button type="button" disabled={busy} onClick={() => { setError(""); setReload(value => value + 1); }}>Refresh offer</button>}
    {pricing && !row && <p>No active or scheduled priced offer for this language. Set or schedule one in Pricing &amp; Promotions first.</p>}
    {row && <>
      <label>Course level <select value={row.key} disabled={busy} onChange={event => setCourse(event.target.value)}>
        {options.map(item => <option key={item.key} value={item.key}>{item.label}</option>)}
      </select></label>
      <label>Image size <select value={format} disabled={busy} onChange={event => { setReady(false); setFormat(event.target.value); }}>
        {Object.entries(PROMOTION_SIZES).map(([id, value]) => <option key={id} value={id}>{value.label}</option>)}
      </select></label>
      <p><strong>{row.percent}% off:</strong> <s>{row.original}</s> → <strong>{row.current}</strong><br />
        {row.scheduled ? "Scheduled · " : ""}{row.start} to {row.end} Ghana time</p>
      <div aria-hidden="true" hidden><QRCodeCanvas ref={qr} size={172} marginSize={3} value={row.url} level="M" /></div>
      <canvas ref={canvas} aria-label={row.label + " promotion image preview"} style={{ width: "100%", maxWidth: format === "story" ? 460 : 620, height: "auto" }} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <button type="button" className="social-primary-button" disabled={!ready || busy} onClick={() => exportCurrent("image")}>Download PNG</button>
        <button type="button" disabled={busy} onClick={() => exportCurrent("caption")}>Copy caption</button>
      </div>
      <label>Post caption<textarea aria-label="Post caption" readOnly rows={7} value={row.caption} style={{ width: "100%" }} /></label>
    </>}
  </section>;
}
