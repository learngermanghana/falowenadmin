// Public contract: only approved, content-addressed PNGs, never student metadata.
export const FEATURES = Object.freeze({
  music: { label: "Falowen Music", url: "https://music.falowen.app/", private: false },
  exams: { label: "Exams Room", url: "https://www.falowen.app/exams/overview", private: true },
  "study-buddy": { label: "AI Study Buddy", url: "https://www.falowen.app/campus/course?studyBuddy=open", private: true },
  games: { label: "Interactive games", url: "https://www.falowen.app/campus/games", private: true },
  "course-book": { label: "German Course Book", url: "https://www.falowen.app/campus/course", private: true },
  "swahili-course-book": { label: "Kiswahili Course Book", url: "https://www.falowen.app/campus/course", private: true },
});
export const VIEWPORTS = Object.freeze({ desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } });
export const MAX_ASSETS = Object.keys(FEATURES).length * Object.keys(VIEWPORTS).length;
export function publicBase(value) {
  const u = new URL(value);
  if (u.protocol !== "https:" || u.username || u.password || u.search || u.hash || u.pathname !== "/" || u.port) throw new Error("Configure a dedicated HTTPS marketing media origin.");
  if (u.hostname === "localhost" || !u.hostname.includes(".") || /(?:^|\.)r2\.cloudflarestorage\.com$/i.test(u.hostname)) throw new Error("Use a dedicated public marketing media origin, not an R2 API endpoint.");
  return u.origin;
}
export function approvedEntry(value) {
  if (!value || !Object.hasOwn(FEATURES, value.feature) || !Object.hasOwn(VIEWPORTS, value.viewport) || !/^[a-f0-9]{64}$/.test(value.sha256 || "") || !Number.isFinite(Date.parse(value.capturedAt)) || !Number.isFinite(Date.parse(value.approvedAt)) || Date.parse(value.capturedAt) > Date.parse(value.approvedAt)) throw new Error("Invalid approved screenshot metadata.");
  const { feature, viewport, sha256, capturedAt, approvedAt } = value;
  return { feature, viewport, sha256, capturedAt: new Date(capturedAt).toISOString(), approvedAt: new Date(approvedAt).toISOString() };
}
export function assetKey(value) {
  const e = approvedEntry(value);
  return "approved/" + e.feature + "/" + e.viewport + "/" + e.sha256 + ".png";
}
export function validateManifest(value) {
  if (!value || value.schemaVersion !== 1 || !Array.isArray(value.assets) || value.assets.length > MAX_ASSETS) throw new Error("Invalid marketing catalog.");
  const seen = new Set();
  const assets = value.assets.map(approvedEntry);
  for (const e of assets) {
    const key = e.feature + ":" + e.viewport;
    if (seen.has(key)) throw new Error("Duplicate marketing screenshot.");
    seen.add(key);
  }
  return { schemaVersion: 1, assets };
}
export function publicCatalog(value, base) {
  const origin = publicBase(base);
  return { schemaVersion: 1, assets: validateManifest(value).assets.map(e => ({
    ...e, label: FEATURES[e.feature].label, imageUrl: origin + "/" + assetKey(e), width: VIEWPORTS[e.viewport].width * (e.viewport === "mobile" ? 2 : 1), height: VIEWPORTS[e.viewport].height * (e.viewport === "mobile" ? 2 : 1)
  })) };
}
