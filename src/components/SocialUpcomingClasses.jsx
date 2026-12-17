import { useEffect, useMemo, useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { useToast } from "../context/ToastContext";
import SocialMusicPicker, { EMPTY_SOCIAL_MUSIC } from "./SocialMusicPicker.jsx";
import { chooseSocialVideoFormat } from "../utils/socialMp4Export.js";
import { recordSocialPosterVideo } from "../utils/socialVideoFormats.js";
import { loadPublicSocialClasses } from "../utils/socialWorkspaceScope.js";
import { accraToday, CAMPAIGN_FORMATS, makeCampaignZip } from "../utils/socialClassCampaign.js";
import { UPCOMING_CLASSES_URL, upcomingClassRows, upcomingClassPages, upcomingClassesCaption, renderUpcomingClasses } from "../utils/socialUpcomingClasses.js";

function png(canvas) {
  return new Promise((resolve,reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Could not export the poster.")), "image/png"));
}
function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export default function SocialUpcomingClasses({ language }) {
  const { pushToast } = useToast();
  const canvasRef = useRef(null);
  const qrRef = useRef(null);
  const [revision, setRevision] = useState(0);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formatId, setFormatId] = useState("portrait");
  const [pageIndex, setPageIndex] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [musicSelection, setMusicSelection] = useState(EMPTY_SOCIAL_MUSIC);

  useEffect(() => {
    let cancelled = false;
    const today = accraToday();
    loadPublicSocialClasses(language, today).then(classes => {
      if (!cancelled) {
        setRows(upcomingClassRows(classes, today));
        setPageIndex(0);
        setLoading(false);
      }
    }).catch(cause => {
      if (!cancelled) {
        setRows([]);
        setError(cause?.message || "Could not load the public class catalogue.");
        setLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, [language, revision]);

  const pages = useMemo(() => upcomingClassPages(rows, formatId), [rows, formatId]);
  const caption = useMemo(() => upcomingClassesCaption(rows, language), [rows, language]);
  const format = CAMPAIGN_FORMATS[formatId];
  const currentPage = Math.min(pageIndex, Math.max(0, pages.length-1));
  const videoSeconds = Math.max(15,pages.length*6);
  const videoMime = typeof MediaRecorder !== "undefined" && typeof MediaRecorder.isTypeSupported === "function"
    ? chooseSocialVideoFormat(mime => MediaRecorder.isTypeSupported(mime), "auto", { audioRequired: musicSelection.id !== "none" }) : null;

  useEffect(() => {
    if (!loading && pages.length && canvasRef.current) {
      renderUpcomingClasses(canvasRef.current, pages[currentPage], { formatId, language, page: currentPage+1, totalPages: pages.length, qrCanvas: qrRef.current });
    }
  }, [pages, currentPage, formatId, language, loading]);

  const reload = () => {
    setLoading(true);
    setError("");
    setRows([]);
    setRevision(value => value+1);
  };
  const changeFormat = event => {
    setFormatId(event.target.value);
    setPageIndex(0);
  };
  const copyCaption = async () => {
    try {
      await navigator.clipboard.writeText(caption);
      pushToast({ type: "success", message: "Upcoming classes caption copied." });
    } catch {
      pushToast({ type: "info", message: "Select and copy the caption from the box." });
    }
  };
  const renderPage = index => {
    const canvas = document.createElement("canvas");
    return renderUpcomingClasses(canvas, pages[index], { formatId, language, page: index+1, totalPages: pages.length, qrCanvas: qrRef.current });
  };
  const exportVideo = async () => {
    if (loading || exporting || !pages.length || !videoMime || videoSeconds>60) return;
    setExporting(true);
    try {
      const posters = pages.map((_,index) => renderPage(index));
      const { blob, extension } = await recordSocialPosterVideo({ posters, aspect: formatId==="story"?"tiktok":formatId, quality:"full", seconds:videoSeconds, format:videoMime, musicSelection });
      download(blob, "falowen-upcoming-"+language+"-"+formatId+"."+extension);
      pushToast({ type:"success", message:"Upcoming classes video exported." });
    } catch (cause) {
      pushToast({ type:"error", message:cause?.message || "Could not export upcoming classes video." });
    } finally {
      setExporting(false);
    }
  };
  const exportPosters = async all => {
    if (loading || exporting || !pages.length) return;
    setExporting(true);
    try {
      // Regenerate from the selected current pages rather than exporting a stale preview.
      const stem = "falowen-upcoming-" + language + "-" + formatId;
      if (all) {
        const files = [];
        for (let index=0; index<pages.length; index++) {
          const blob = await png(renderPage(index));
          files.push({ name: stem + "-" + (index+1) + ".png", content: new Uint8Array(await blob.arrayBuffer()) });
        }
        files.push({ name: "caption.txt", content: caption });
        download(makeCampaignZip(files), stem + ".zip");
      } else {
        download(await png(renderPage(currentPage)), stem + "-" + (currentPage+1) + ".png");
      }
      pushToast({ type: "success", message: "Upcoming classes poster exported." });
    } catch (cause) {
      pushToast({ type: "error", message: cause?.message || "Could not export upcoming classes." });
    } finally {
      setExporting(false);
    }
  };

  return <div className="social-course-studio">
    <section className="social-panel social-section-lead">
      <div>
        <h2>All upcoming classes</h2>
        <p>Public classes accepting registration, ordered A1–C2. Only current upcoming start dates are included.</p>
      </div>
      <button type="button" className="social-button-quiet" onClick={reload} disabled={loading || exporting}>{loading ? "Loading classes…" : "Reload classes"}</button>
    </section>
    {loading ? <p role="status">Loading the public class catalogue…</p> :
      error ? <p role="alert" className="social-inline-warning">{error}</p> :
      !rows.length ? <p role="status" className="social-inline-info">No public upcoming classes are currently accepting registration in this language.</p> :
      <div className="social-creator-grid">
        <section className="social-panel">
          <h3>{rows.length} upcoming {rows.length === 1 ? "class" : "classes"}</h3>
          <ul className="social-upcoming-list" aria-label="Available upcoming classes">
            {rows.map(row => <li key={row.id}>
              <strong>{row.level}</strong>
              <div><b>{row.name}</b><time dateTime={row.startDate}>{row.dateLabel}</time></div>
            </li>)}
          </ul>
          <label className="social-form-row">Poster format
            <select value={formatId} onChange={changeFormat} disabled={exporting}>
              {Object.values(CAMPAIGN_FORMATS).map(item => <option key={item.id} value={item.id}>{item.label} · {item.width} × {item.height}</option>)}
            </select>
          </label>
          <div className="social-caption-block">
            <h3>Export class overview video</h3>
            {language === "german" && <SocialMusicPicker label="Optional Falowen music" selection={musicSelection} onChange={setMusicSelection} disabled={exporting} />}
            <button type="button" className="social-button-quiet" disabled={exporting || !videoMime || videoSeconds>60} onClick={exportVideo}>{exporting ? "Exporting…" : "Export all classes video · "+videoSeconds+"s"}</button>
            {!videoMime && <small className="social-campaign-help">This browser does not support recording the selected video/audio format. PNG exports remain available.</small>}
            {videoSeconds>60 && <small className="social-campaign-help">There are too many pages for one 60-second video. Download the complete ZIP instead.</small>}
          </div>
          <div className="social-caption-block">
            <label className="social-form-row">Ready caption
              <textarea value={caption} readOnly rows={9} />
            </label>
            <button type="button" className="social-button-quiet" onClick={copyCaption}>Copy caption</button>
          </div>
        </section>
        <section className="social-panel">
          <div className="social-preview-header">
            <div><h3>Live preview</h3><span>{format.width} × {format.height}px · Page {currentPage+1} of {pages.length}</span></div>
            <button type="button" className="social-primary-button" disabled={exporting} onClick={() => exportPosters(false)}>{exporting ? "Exporting…" : "Export PNG"}</button>
          </div>
          {pages.length>1 && <div className="social-upcoming-pagination">
            <button type="button" className="social-button-quiet" disabled={currentPage===0 || exporting} onClick={() => setPageIndex(currentPage-1)}>Previous</button>
            <button type="button" className="social-button-quiet" disabled={currentPage===pages.length-1 || exporting} onClick={() => setPageIndex(currentPage+1)}>Next</button>
            <button type="button" className="social-button-quiet" disabled={exporting} onClick={() => exportPosters(true)}>Download all pages ZIP</button>
          </div>}
          <div className="social-upcoming-preview">
            <canvas ref={canvasRef} role="img" aria-label={"Poster preview: upcoming "+(language==="swahili"?"Kiswahili":"German")+" classes, page "+(currentPage+1)} />
          </div>
          <small className="social-campaign-help">Review the current dates before posting. The QR code opens the public class catalogue.</small>
        </section>
      </div>}
    <div className="social-qr-cache" aria-hidden="true"><QRCodeCanvas ref={qrRef} value={UPCOMING_CLASSES_URL} size={196} marginSize={2} /></div>
  </div>;
}
