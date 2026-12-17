import { useEffect, useMemo, useRef, useState } from "react";
import { listClassCohorts } from "../services/liveClassService";
import { normalizeScheduleRules } from "../utils/liveClassScheduling";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../context/AuthContext";
import { socialWorkspaceLanguages, socialClassLanguage, loadPublicSocialClasses } from "../utils/socialWorkspaceScope.js";
import SocialKiswahiliPosts from "../components/SocialKiswahiliPosts.jsx";
import SocialBookPromotions from "../components/SocialBookPromotions.jsx";
import SocialAdsDictionary from "../components/SocialAdsDictionary.jsx";
import SocialGermanChallenges from "../components/SocialGermanChallenges.jsx";
import SocialStudentReviews from "../components/SocialStudentReviews.jsx";
import SocialPhotoGallery from "../components/SocialPhotoGallery.jsx";
import { SOCIAL_PHOTO_GALLERY } from "../data/socialPhotoGallery.js";
import SocialMusicPicker, { EMPTY_SOCIAL_MUSIC } from "../components/SocialMusicPicker.jsx";
import { chooseSocialVideoFormat } from "../utils/socialMp4Export.js";
import { SOCIAL_VIDEO_ASPECTS, SOCIAL_VIDEO_QUALITIES, socialVideoDimensions, recordSocialPosterVideo } from "../utils/socialVideoFormats.js";
import { QRCodeCanvas } from "qrcode.react";
import {
  CAMPAIGN_FORMATS, campaignClassEligibility, accraToday,
  createClassCampaign, classCampaignCaption, classCampaignManifest, campaignLearningFormat, isSafeCampaignUrl, makeCampaignZip,
} from "../utils/socialClassCampaign.js";
import SocialCoursePromotion from "../components/SocialCoursePromotion.jsx";
import { useSearchParams } from "react-router-dom";
import MarketingMediaLibrary from "../components/MarketingMediaLibrary.jsx";
import SocialUpcomingClasses from "../components/SocialUpcomingClasses.jsx";
import "./SocialMediaPage.css";

const FORMATS = [
  { id: "square", label: "Square post", width: 1080, height: 1080, hint: "Instagram / Facebook" },
  { id: "portrait", label: "Portrait post", width: 1080, height: 1350, hint: "Instagram feed" },
  { id: "story", label: "Story", width: 1080, height: 1920, hint: "Stories / Status" },
];

const DEFAULT_CLASS_PHOTO = SOCIAL_PHOTO_GALLERY[0];
const TEMPLATES = [
  { id: "brochure", label: "Falowen Brochure", description: "Framed photo beside the class details", background: "#10332d", accent: "#f3d09a", soft: "#21574b", text: "#fff9ee", layout: "framed-photo" },
  { id: "banner", label: "Classroom Banner", description: "Wide photo above a two-column timetable", background: "#f6f0e3", accent: "#783d24", ink: "#fffaf2", soft: "#ecdcc4", text: "#281f1a", layout: "photo-banner" },
  { id: "spotlight", label: "Photo Spotlight", description: "Full-bleed photo with a dark overlay", background: "#101126", accent: "#e5c2ff", soft: "#382250", text: "#ffffff", layout: "photo-spotlight" },
  { id: "academy", label: "Academy Blue", background: "#071a3a", accent: "#f8c84a", soft: "#12366f", text: "#ffffff", layout: "photo" },
  { id: "falowen", label: "Falowen Gradient", background: "#111827", accent: "#60a5fa", soft: "#1d4ed8", text: "#ffffff", layout: "photo" },
  { id: "gold", label: "Premium Gold", background: "#17120b", accent: "#f7c65a", soft: "#3a2c14", text: "#fffaf0", layout: "photo" },
  { id: "clean", label: "Clean Light", background: "#f8fafc", accent: "#1d4ed8", soft: "#dbeafe", text: "#0f172a", layout: "clean" },
  { id: "germany", label: "Germany", background: "#111111", accent: "#ef4444", soft: "#facc15", text: "#ffffff", layout: "flag" },
  { id: "green", label: "Fresh Green", background: "#062d25", accent: "#86efac", soft: "#14532d", text: "#f0fdf4", layout: "photo" },
];

const DEFAULT_PHOTO = {
  x: 50,
  y: 42,
  zoom: 1,
  width: 45,
};

const panelStyle = {
  border: "1px solid #e2e8f0",
  borderRadius: 16,
  background: "#fff",
  padding: 16,
};

const inputStyle = {
  width: "100%",
  border: "1px solid #cbd5e1",
  borderRadius: 10,
  padding: "9px 10px",
  background: "#fff",
  color: "#0f172a",
  boxSizing: "border-box",
};

function useNarrowWorkspace() {
  const query = "(max-width: 820px)";
  const [isNarrow, setIsNarrow] = useState(() => (
    typeof window !== "undefined" ? window.matchMedia(query).matches : false
  ));

  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setIsNarrow(media.matches);
    update();
    if (typeof media.addEventListener === "function") media.addEventListener("change", update);
    else media.addListener(update);
    return () => {
      if (typeof media.removeEventListener === "function") media.removeEventListener("change", update);
      else media.removeListener(update);
    };
  }, []);

  return isNarrow;
}

function textValue(...values) {
  return values.map((value) => String(value ?? "").trim()).find(Boolean) || "";
}

function formatDate(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? new Date(`${raw}T00:00:00Z`) : new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" });
}

function formatShortDate(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? new Date(`${raw}T00:00:00Z`) : new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
}

function formatSchedule(scheduleRules = [], timezone = "Africa/Accra") {
  const dayNames = { mon: "Mon", tue: "Tue", wed: "Wed", thu: "Thu", fri: "Fri", sat: "Sat", sun: "Sun" };
  const rules = normalizeScheduleRules(scheduleRules);
  if (!rules.length) return "Schedule to be announced";
  const uniqueTimes = [...new Set(rules.map((rule) => rule.startTime))];
  if (uniqueTimes.length === 1) {
    return `${rules.map((rule) => dayNames[rule.day] || rule.day).join(" • ")} | ${uniqueTimes[0]} (${timezone})`;
  }
  return `${rules.map((rule) => `${dayNames[rule.day] || rule.day} ${rule.startTime}`).join(" • ")} (${timezone})`;
}

function formatFee(value, currency = "GHS") {
  if (value == null || value === "") return "";
  const numeric = Number(String(value).replace(/[^0-9.]/g, ""));
  if (!Number.isFinite(numeric) || numeric <= 0) return String(value).trim();
  return `${currency} ${numeric.toLocaleString("en-GH", { maximumFractionDigits: 2 })}`;
}

function daysUntil(value) {
  const raw = String(value || "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
  const target = new Date(`${raw}T00:00:00Z`).getTime();
  const now = new Date();
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.ceil((target - today) / 86400000);
}

function classSort(left, right) {
  const statusRank = { upcoming: 0, active: 1, draft: 2, graduated: 3, archived: 4 };
  const leftRank = statusRank[String(left.status || "").toLowerCase()] ?? 5;
  const rightRank = statusRank[String(right.status || "").toLowerCase()] ?? 5;
  if (leftRank !== rightRank) return leftRank - rightRank;
  return String(left.startDate || "9999-12-31").localeCompare(String(right.startDate || "9999-12-31"));
}

function draftFromClass(klass = {}) {
  const level = textValue(klass.levelId, klass.level, klass.program);
  const language = klass.language === "Swahili" ? "Swahili" : "German";
  const name = textValue(klass.name, klass.className, klass.title, [level, language, "Class"].filter(Boolean).join(" "));
  const startDate = formatDate(klass.startDate);
  const mode = campaignLearningFormat(klass);
  const fee = formatFee(textValue(klass.tuitionGhs || "", klass.tuitionFee, klass.fee, klass.price), klass.tuitionGhs ? "GHS" : (klass.currency || "GHS"));
  const classUrl = textValue(klass.classUrl, klass.registrationUrl, klass.url);
  const registerUrl = classUrl
    ? classUrl.startsWith("http") ? classUrl : `https://www.falowen.app${classUrl.startsWith("/") ? classUrl : `/${classUrl}`}`
    : "https://www.falowen.app/classes";

  return {
    eyebrow: `LEARN ${language.toUpperCase()} WITH US`,
    className: name,
    level: level || "German A1–C1",
    startDate: startDate || "Starting soon",
    schedule: formatSchedule(klass.scheduleRules, klass.timezone || "Africa/Accra"),
    mode,
    fee,
    cta: language === "Swahili" ? "ENQUIRE NOW" : "REGISTER NOW",
    website: registerUrl,
    phone: textValue(klass.phone, klass.contactPhone, "0205706589"),
    footer: "Learn Language Education Academy • Powered by Falowen",
  };
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 4) {
  const words = String(text || "").split(/\s+/).filter(Boolean);
  if (!words.length) return y;
  const lines = [];
  let line = "";

  words.forEach((word) => {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  });
  if (line) lines.push(line);

  const visible = lines.slice(0, maxLines);
  if (lines.length > maxLines && visible.length) {
    let last = visible[visible.length - 1];
    while (last && ctx.measureText(`${last}…`).width > maxWidth) last = last.slice(0, -1);
    visible[visible.length - 1] = `${last}…`;
  }

  visible.forEach((item, index) => ctx.fillText(item, x, y + index * lineHeight));
  return y + visible.length * lineHeight;
}

function roundRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function loadLocalImage(src) {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

function drawFocalCover(ctx, image, x, y, width, height, controls) {
  if (!image) return;
  const zoom = Math.max(1, Number(controls?.zoom || 1));
  const focusX = Math.min(100, Math.max(0, Number(controls?.x ?? 50))) / 100;
  const focusY = Math.min(100, Math.max(0, Number(controls?.y ?? 50))) / 100;
  const scale = Math.max(width / image.width, height / image.height) * zoom;
  const drawWidth = image.width * scale;
  const drawHeight = image.height * scale;
  const overflowX = Math.max(0, drawWidth - width);
  const overflowY = Math.max(0, drawHeight - height);
  const drawX = x - overflowX * focusX;
  const drawY = y - overflowY * focusY;
  ctx.drawImage(image, drawX, drawY, drawWidth, drawHeight);
}

function drawPhotoPanel(ctx, width, height, template, photo, controls) {
  if (!photo) return null;
  const panelWidth = width * (Math.min(58, Math.max(36, Number(controls.width || 45))) / 100);
  const photoX = width - panelWidth;
  const curve = Math.max(28, width * 0.035);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(photoX + curve, 0);
  ctx.quadraticCurveTo(photoX - curve * 1.2, height * 0.5, photoX + curve, height);
  ctx.lineTo(width, height);
  ctx.lineTo(width, 0);
  ctx.closePath();
  ctx.clip();
  drawFocalCover(ctx, photo, photoX - curve * 1.2, 0, panelWidth + curve * 1.2, height, controls);
  ctx.restore();

  const blend = ctx.createLinearGradient(photoX - width * 0.06, 0, photoX + width * 0.1, 0);
  blend.addColorStop(0, template.background);
  blend.addColorStop(0.55, `${template.background}dd`);
  blend.addColorStop(1, `${template.background}00`);
  ctx.fillStyle = blend;
  ctx.fillRect(photoX - width * 0.08, 0, width * 0.2, height);

  return { photoX, panelWidth };
}

function drawBackground(ctx, width, height, template, photo, photoControls) {
  ctx.fillStyle = template.background;
  ctx.fillRect(0, 0, width, height);

  if (template.id === "falowen") {
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, template.background);
    gradient.addColorStop(0.58, template.soft);
    gradient.addColorStop(1, template.background);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }

  if (template.layout === "flag") {
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = "#d91f26";
    ctx.fillRect(0, height * 0.32, width, height * 0.22);
    ctx.fillStyle = "#f2c500";
    ctx.fillRect(0, height * 0.54, width, height * 0.18);
    ctx.globalAlpha = 1;
  }

  if (template.layout === "photo-banner" && photo) {
    const bannerHeight = width * (0.23 + Number(photoControls.width || 45) / 450);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, width, bannerHeight);
    ctx.clip();
    drawFocalCover(ctx, photo, 0, 0, width, bannerHeight, photoControls);
    ctx.restore();
    ctx.fillStyle = template.accent;
    ctx.fillRect(0, bannerHeight, width, width * 0.009);
    return { contentTop: bannerHeight + width * 0.008 };
  }

  if (template.layout === "photo-spotlight" && photo) {
    drawFocalCover(ctx, photo, 0, 0, width, height, photoControls);
    const shade = ctx.createLinearGradient(0, 0, width, 0);
    shade.addColorStop(0, template.background);
    shade.addColorStop(0.55, template.background + "d9");
    shade.addColorStop(1, template.background + "26");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, width, height);
    const footer = ctx.createLinearGradient(0, height * 0.54, 0, height);
    footer.addColorStop(0, template.background + "00");
    footer.addColorStop(0.82, template.background);
    ctx.fillStyle = footer;
    ctx.fillRect(0, height * 0.54, width, height * 0.46);
    return { photoX: width * 0.65 };
  }

  if (template.layout === "framed-photo" && photo) {
    const panelWidth = width * Math.min(0.55, Math.max(0.32, Number(photoControls.width || 45) / 100));
    const photoX = width - panelWidth;
    const inset = width * 0.033;
    const photoHeight = height - width * 0.31;
    const frameX = photoX + inset;
    const frameWidth = panelWidth - inset * 2;
    ctx.save();
    roundRect(ctx, frameX, inset, frameWidth, photoHeight, width * 0.045);
    ctx.clip();
    drawFocalCover(ctx, photo, frameX, inset, frameWidth, photoHeight, photoControls);
    ctx.restore();
    roundRect(ctx, frameX, inset, frameWidth, photoHeight, width * 0.045);
    ctx.strokeStyle = template.accent;
    ctx.lineWidth = Math.max(2, width * 0.002);
    ctx.stroke();
    return { photoX, panelWidth };
  }

  if (photo) return drawPhotoPanel(ctx, width, height, template, photo, photoControls);

  ctx.globalAlpha = 0.09;
  ctx.fillStyle = template.accent;
  ctx.beginPath();
  ctx.moveTo(width * 0.65, 0);
  ctx.lineTo(width, 0);
  ctx.lineTo(width, height);
  ctx.lineTo(width * 0.82, height);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  return null;
}

function drawBrand(ctx, width, data, template, pad, maxWidth) {
  const top = width * 0.055;
  ctx.fillStyle = template.text;
  ctx.font = `800 ${Math.round(width * 0.023)}px Arial, sans-serif`;
  ctx.fillText("LEARN LANGUAGE EDUCATION ACADEMY", pad, top);
  ctx.globalAlpha = 0.8;
  ctx.font = `600 ${Math.round(width * 0.016)}px Arial, sans-serif`;
  ctx.fillText("Powered by Falowen", pad, top + width * 0.028);
  ctx.globalAlpha = 1;

  const pillText = String(data.eyebrow || "LEARN GERMAN WITH US").toUpperCase();
  ctx.font = `800 ${Math.round(width * 0.019)}px Arial, sans-serif`;
  const pillWidth = Math.min(maxWidth, ctx.measureText(pillText).width + width * 0.065);
  const pillHeight = width * 0.052;
  const pillY = top + width * 0.055;
  roundRect(ctx, pad, pillY, pillWidth, pillHeight, pillHeight / 2);
  ctx.fillStyle = template.accent;
  ctx.fill();
  ctx.fillStyle = template.ink || (template.id === "clean" ? "#ffffff" : template.background);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(pillText, pad + pillWidth / 2, pillY + pillHeight / 2 + 1, pillWidth - width * 0.022);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  return pillY + pillHeight + width * 0.055;
}

function drawDetailRow(ctx, template, width, pad, maxWidth, label, value, y) {
  if (!String(value || "").trim()) return y;
  ctx.fillStyle = template.accent;
  ctx.font = `800 ${Math.round(width * 0.019)}px Arial, sans-serif`;
  ctx.fillText(label, pad, y);
  ctx.fillStyle = template.text;
  ctx.font = `600 ${Math.round(width * 0.025)}px Arial, sans-serif`;
  return wrapText(ctx, value, pad, y + width * 0.032, maxWidth, width * 0.034, 2) + width * 0.024;
}

function displayWebsite(value) {
  return String(value || "")
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/$/, "");
}

async function renderPoster(canvas, data, template, format, photoSrc, photoControls, isCurrent = () => true) {
  if (!canvas) return false;
  const photo = await loadLocalImage(photoSrc);
  if (!isCurrent()) return false;

  const width = format.width;
  const height = format.height;
  const buffer = document.createElement("canvas");
  buffer.width = width;
  buffer.height = height;
  let ctx = buffer.getContext("2d");
  if (!ctx) return false;

  const photoLayout = drawBackground(ctx, width, height, template, photo, photoControls);
  const backgroundCtx = ctx;
  const contentCanvas = document.createElement("canvas");
  contentCanvas.width = width;
  contentCanvas.height = height * 2;
  ctx = contentCanvas.getContext("2d");
  if (!ctx) return false;
  const pad = Math.round(width * 0.065);
  const contentTop = photoLayout?.contentTop || 0;
  const rightBoundary = photoLayout?.photoX ? photoLayout.photoX - width * 0.035 : width - pad;
  const maxWidth = Math.max(width * 0.38, rightBoundary - pad);
  let y = drawBrand(ctx, width, data, template, pad, maxWidth);

  ctx.fillStyle = template.text;
  ctx.font = `800 ${Math.round(width * (format.id === "story" ? 0.057 : 0.052))}px Arial, sans-serif`;
  y = wrapText(ctx, data.className, pad, y, maxWidth, width * 0.062, format.id === "story" ? 4 : 3);

  if (data.level) {
    const badgeText = String(data.level).toUpperCase();
    ctx.font = `800 ${Math.round(width * 0.029)}px Arial, sans-serif`;
    const badgeHeight = width * 0.06;
    const badgeWidth = Math.min(maxWidth, ctx.measureText(badgeText).width + width * 0.06);
    const badgeY = y + width * 0.018;
    roundRect(ctx, pad, badgeY, badgeWidth, badgeHeight, badgeHeight * 0.28);
    ctx.fillStyle = template.accent;
    ctx.fill();
    ctx.fillStyle = template.ink || (template.id === "clean" ? "#ffffff" : template.background);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(badgeText, pad + badgeWidth / 2, badgeY + badgeHeight / 2 + 1);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    y = badgeY + badgeHeight + width * 0.05;
  }

  if (template.layout === "photo-banner") {
    const gap = width * 0.045;
    const column = (maxWidth - gap) / 2;
    const right = pad + column + gap;
    const startBottom = drawDetailRow(ctx, template, width, pad, column, "START", data.startDate, y);
    const scheduleBottom = drawDetailRow(ctx, template, width, right, column, "SCHEDULE", data.schedule, y);
    const secondRow = Math.max(startBottom, scheduleBottom);
    const modeBottom = drawDetailRow(ctx, template, width, pad, column, "MODE", data.mode, secondRow);
    const feeBottom = drawDetailRow(ctx, template, width, right, column, "FEE", data.fee, secondRow);
    y = Math.max(modeBottom, feeBottom);
  } else {
    y = drawDetailRow(ctx, template, width, pad, maxWidth, "START", data.startDate, y);
    y = drawDetailRow(ctx, template, width, pad, maxWidth, "SCHEDULE", data.schedule, y);
    y = drawDetailRow(ctx, template, width, pad, maxWidth, "MODE", data.mode, y);
    y = drawDetailRow(ctx, template, width, pad, maxWidth, "FEE", data.fee, y);
  }

  const footerSpace = width * 0.19;
  const buttonHeight = width * 0.075;
  const buttonWidth = Math.min(maxWidth, width * 0.39);
  const buttonY = height - footerSpace - buttonHeight;
  const contentLimit = buttonY - contentTop - width * 0.025;
  const contentScale = Math.min(1, contentLimit / Math.max(y, 1));
  ctx = backgroundCtx;
  ctx.drawImage(contentCanvas, 0, 0, width, Math.ceil(y), pad * (1 - contentScale), contentTop, width * contentScale, y * contentScale);
  roundRect(ctx, pad, buttonY, buttonWidth, buttonHeight, buttonHeight / 2);
  ctx.fillStyle = template.accent;
  ctx.fill();
  ctx.fillStyle = template.ink || (template.id === "clean" ? "#ffffff" : template.background);
  ctx.font = `800 ${Math.round(width * 0.024)}px Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(data.cta || "REGISTER NOW", pad + buttonWidth / 2, buttonY + buttonHeight / 2 + 1, buttonWidth - width * 0.035);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  const footerY = height - width * 0.07;
  ctx.fillStyle = template.text;
  ctx.globalAlpha = 0.96;
  ctx.font = `700 ${Math.round(width * 0.021)}px Arial, "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
  wrapText(ctx, `🌐 ${displayWebsite(data.website)}`, pad, footerY - width * 0.05, width - pad * 2, width * 0.027, 2);
  if (data.phone) {
    ctx.font = `600 ${Math.round(width * 0.018)}px Arial, "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
    ctx.fillText(`📞 Call / WhatsApp: ${data.phone}`, pad, footerY - width * 0.014);
  }
  ctx.globalAlpha = 0.68;
  ctx.font = `500 ${Math.round(width * 0.016)}px Arial, sans-serif`;
  wrapText(ctx, data.footer, pad, footerY + width * 0.02, width - pad * 2, width * 0.022, 2);
  ctx.globalAlpha = 1;

  if (!isCurrent()) return false;
  const visibleCtx = canvas.getContext("2d");
  if (!visibleCtx) return false;
  canvas.width = width;
  canvas.height = height;
  visibleCtx.clearRect(0, 0, width, height);
  visibleCtx.drawImage(buffer, 0, 0);
  return true;
}

function drawRegistrationQr(canvas, qrCanvas) {
  if (!canvas || !qrCanvas?.width || !qrCanvas?.height) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const width = canvas.width;
  const height = canvas.height;
  const size = Math.round(width * 0.125);
  const gutter = Math.round(width * 0.010);
  const frame = size + gutter * 2;
  const x = width - frame - Math.round(width * 0.055);
  const y = height - width * 0.19 - width * 0.065 - gutter;
  ctx.save();
  roundRect(ctx, x, y, frame, frame, Math.round(width * 0.009));
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.drawImage(qrCanvas, x + gutter, y + gutter, size, size);
  ctx.restore();
}
function downloadBrowserBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function toPngBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Could not export campaign image.")), "image/png");
  });
}

function Field({ label, value, onChange, placeholder = "" }) {
  return (
    <label style={{ display: "grid", gap: 6 }}>
      <span style={{ fontSize: 13, fontWeight: 700, color: "#334155" }}>{label}</span>
      <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} style={inputStyle} />
    </label>
  );
}

function Slider({ label, value, min, max, step = 1, onChange, suffix = "" }) {
  return (
    <label style={{ display: "grid", gap: 6 }}>
      <span style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 13, fontWeight: 700, color: "#334155" }}>
        <span>{label}</span>
        <span style={{ color: "#64748b" }}>{value}{suffix}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}

export default function SocialMediaPage() {
  const { role, staffLanguages, user } = useAuth();
  const languages = socialWorkspaceLanguages(role, staffLanguages);
  const [chosen, setChosen] = useState("german");
  const language = languages.includes(chosen) ? chosen : languages[0];
  if (!language) return <section role="alert">Assign a language in Staff Workspace to open Social Media Studio.</section>;
  return <div>
    {languages.length > 1 && <nav className="social-studio-tabs" aria-label="Social media language">
      {languages.map(lang => <button key={lang} type="button" className="social-studio-tab" aria-pressed={language === lang} onClick={() => setChosen(lang)}>{lang === "swahili" ? "Kiswahili" : "German"}</button>)}
    </nav>}
    <SocialMediaWorkspace key={user?.uid + ":" + language + ":" + role} language={language} restricted={role === "staff"} canManagePricing={role === "admin"} />
  </div>;
}

function SocialMediaWorkspace({language, restricted, canManagePricing}) {
  const swahili = language === "swahili";
  const languageName = swahili ? "Kiswahili" : "German";
  const { pushToast } = useToast();
  const canvasRef = useRef(null);
  const qrCanvasRef = useRef(null);
  const renderVersionRef = useRef(0);
  const isNarrow = useNarrowWorkspace();
  const [searchParams, setSearchParams] = useSearchParams();
  const [localTab, setLocalTab] = useState("posters");
  const promoTab = canManagePricing && searchParams.get("tab") === "course-promotions";
  const activeTab = promoTab ? "course-promotions" : localTab;
  function setActiveTab(next) {
    if (next === "course-promotions" || promoTab) {
      const query = new URLSearchParams(searchParams);
      if (next === "course-promotions") query.set("tab", next);
      else query.delete("tab");
      setSearchParams(query, { replace: true });
    }
    if (next !== "course-promotions") setLocalTab(next);
  }
  const [allUpcoming, setAllUpcoming] = useState(false);
  const [campaignMode, setCampaignMode] = useState(!swahili);
  const [campaignSlideId, setCampaignSlideId] = useState("registration");
  const [includeQr, setIncludeQr] = useState(true);
  const [exportingPack, setExportingPack] = useState(false);
  const [exportingVideo, setExportingVideo] = useState(false);
  const [videoSeconds, setVideoSeconds] = useState(15);
  const [videoAspect, setVideoAspect] = useState("tiktok");
  const [videoQuality, setVideoQuality] = useState("standard");
  const [videoFormat, setVideoFormat] = useState("auto");
  const [musicSelection, setMusicSelection] = useState(EMPTY_SOCIAL_MUSIC);
  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [templateId, setTemplateId] = useState(TEMPLATES[0].id);
  const [formatId, setFormatId] = useState(FORMATS[0].id);
  const [photoSrc, setPhotoSrc] = useState(restricted || swahili ? "" : DEFAULT_CLASS_PHOTO.path);
  const [selectedGalleryId, setSelectedGalleryId] = useState(restricted || swahili ? "" : DEFAULT_CLASS_PHOTO.id);
  const [photoReading, setPhotoReading] = useState(false);
  const [photoControls, setPhotoControls] = useState(DEFAULT_PHOTO);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState(() => swahili ? { ...draftFromClass({language:"Swahili",name:"Learn Kiswahili",levelId:"A1"}), startDate:"", schedule:"", mode:"", phone:"", cta:"LEARN MORE" } : draftFromClass({}));
  const [rendering, setRendering] = useState(true);
  const [renderedSignature, setRenderedSignature] = useState("");

  const template = useMemo(() => TEMPLATES.find((item) => item.id === templateId) || TEMPLATES[0], [templateId]);
  const format = useMemo(() => FORMATS.find((item) => item.id === formatId) || FORMATS[0], [formatId]);
  const selectedClass = useMemo(() => classes.find((item) => item.id === selectedClassId) || null, [classes, selectedClassId]);
  const campaignSlides = useMemo(
    () => selectedClass ? createClassCampaign(selectedClass, draft, accraToday()) : [],
    [selectedClass, draft],
  );
  const selectedCampaign = campaignSlides.find((item) => item.id === campaignSlideId) || campaignSlides[0] || null;
  const previewDraft = campaignMode && selectedCampaign ? selectedCampaign.data : draft;
  const previewFormat = campaignMode && selectedCampaign ? CAMPAIGN_FORMATS[selectedCampaign.format] : format;
  const qrValue = isSafeCampaignUrl(draft.website) ? draft.website : "";
  const posterSignature = useMemo(
    () => JSON.stringify({ previewDraft, previewFormat, templateId, campaignMode, campaignSlideId, includeQr, qrValue, photoSrc, photoControls }),
    [previewDraft, previewFormat, templateId, campaignMode, campaignSlideId, includeQr, qrValue, photoSrc, photoControls],
  );
  const exportReady = !photoReading && !rendering && renderedSignature === posterSignature;
  const videoSize = socialVideoDimensions(videoAspect, videoQuality);
  const videoMime = typeof MediaRecorder !== "undefined" && typeof MediaRecorder.isTypeSupported === "function"
    ? chooseSocialVideoFormat(mime => MediaRecorder.isTypeSupported(mime), videoFormat, { audioRequired: musicSelection.id !== "none" })
    : null;

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError("");
      try {
        const today = accraToday();
        const source = restricted || swahili ? await loadPublicSocialClasses(language, today) : await listClassCohorts();
        const rows = source
          .filter(klass => socialClassLanguage(klass) === language && campaignClassEligibility(klass, today))
          .sort(classSort);
        setClasses(rows);
        const preferred = rows.find((item) => String(item.status || "").toLowerCase() === "upcoming") || rows[0] || null;
        if (preferred) {
          setSelectedClassId(preferred.id);
          setDraft(draftFromClass(preferred));
          setCampaignMode(true);
        }
      } catch (err) {
        setError(err?.message || "Failed to load classes");
      } finally {
        setLoading(false);
      }
    })();
  }, [language, restricted]);

  useEffect(() => {
    if (activeTab !== "posters" || allUpcoming) return undefined;
    const renderVersion = ++renderVersionRef.current;
    let cancelled = false;
    setRendering(true);

    (async () => {
      const completed = await renderPoster(
        canvasRef.current,
        previewDraft,
        template,
        previewFormat,
        photoSrc,
        photoControls,
        () => !cancelled && renderVersionRef.current === renderVersion,
      );
      if (!cancelled && renderVersionRef.current === renderVersion) {
        if (completed && includeQr && qrValue) drawRegistrationQr(canvasRef.current, qrCanvasRef.current);
        if (completed) setRenderedSignature(posterSignature);
        setRendering(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [previewDraft, template, previewFormat, photoSrc, photoControls, posterSignature, activeTab, allUpcoming, includeQr, qrValue]);

  const chooseClass = (classId) => {
    setSelectedClassId(classId);
    const klass = classes.find((item) => item.id === classId);
    if (klass) setDraft(draftFromClass(klass));
  };

  const resetFromClass = () => {
    if (!selectedClass) return;
    setDraft(draftFromClass(selectedClass));
    pushToast({ type: "info", message: "Poster details reset from the selected class." });
  };

  const updateDraft = (field, value) => setDraft((current) => ({ ...current, [field]: value }));
  const updatePhotoControl = (field, value) => setPhotoControls((current) => ({ ...current, [field]: value }));

  const uploadPhoto = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      pushToast({ type: "error", message: "Please choose an image file." });
      return;
    }
    setPhotoReading(true);
    const reader = new FileReader();
    reader.onload = () => {
      setPhotoSrc(typeof reader.result === "string" ? reader.result : "");
      setSelectedGalleryId("");
      setPhotoControls(DEFAULT_PHOTO);
      setPhotoReading(false);
    };
    reader.onerror = () => {
      setPhotoReading(false);
      pushToast({ type: "error", message: "Could not read that image." });
    };
    reader.readAsDataURL(file);
  };

  const removePhoto = () => {
    setSelectedGalleryId("");
    setPhotoSrc("");
    setPhotoControls(DEFAULT_PHOTO);
  };

  const downloadCampaignPack = async () => {
    if (exportingPack || !selectedClass || photoReading || !campaignSlides.length) return;
    if (!isSafeCampaignUrl(draft.website)) {
      pushToast({ type: "error", message: "Enter a valid HTTPS class registration URL before exporting the campaign." });
      return;
    }
    setExportingPack(true);
    try {
      const items = [];
      const prefix = String(draft.className || "falowen-class")
        .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "falowen-class";
      for (const slide of campaignSlides) {
        const canvas = document.createElement("canvas");
        const completed = await renderPoster(
          canvas, slide.data, template, CAMPAIGN_FORMATS[slide.format],
          photoSrc, photoControls,
        );
        if (!completed) throw new Error("Could not render " + slide.label + ".");
        if (includeQr && qrValue) drawRegistrationQr(canvas, qrCanvasRef.current);
        const blob = await toPngBlob(canvas);
        items.push({ name: slide.filename, content: new Uint8Array(await blob.arrayBuffer()) });
      }
      items.push({
        name: "captions-and-review.txt",
        content: classCampaignManifest(selectedClass, campaignSlides),
      });
      downloadBrowserBlob(makeCampaignZip(items), prefix + "-falowen-campaign.zip");
      pushToast({ type: "success", message: "Five campaign images and captions exported as a ZIP." });
    } catch (err) {
      pushToast({ type: "error", message: err?.message || "Could not export campaign." });
    } finally {
      setExportingPack(false);
    }
  };

  const exportClassVideo = async () => {
    if (exportingVideo || !exportReady || !canvasRef.current) {
      pushToast({ type: "info", message: "Finish rendering the latest poster before exporting video." });
      return;
    }
    if (!videoMime) {
      pushToast({ type: "error", message: "Choose Auto or WebM for video with music in this browser." });
      return;
    }
    setExportingVideo(true);
    try {
      const posters = [];
      if (campaignMode && campaignSlides.length) {
        for (const slide of campaignSlides) {
          const poster = document.createElement("canvas");
          const ok = await renderPoster(poster, slide.data, template, CAMPAIGN_FORMATS[slide.format], photoSrc, photoControls);
          if (!ok) throw new Error("Could not render the " + slide.label + " video scene.");
          if (includeQr && qrValue) drawRegistrationQr(poster, qrCanvasRef.current);
          posters.push(poster);
        }
      } else {
        posters.push(canvasRef.current);
      }
      const { blob, extension } = await recordSocialPosterVideo({
        posters, aspect: videoAspect, quality: videoQuality, seconds: videoSeconds,
        format: videoMime, musicSelection,
      });
      const stem = String(draft.className || "class-promo").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      downloadBrowserBlob(blob, (stem || "class-promo") + (campaignMode ? "-campaign-" : "-poster-")
        + videoAspect + "-" + videoSeconds + "s." + extension);
      pushToast({ type: "success", message: "Upcoming Classes " + videoSize.label + " video exported"
        + (musicSelection.id !== "none" ? " with your selected Falowen song loop." : " without music.") });
    } catch (cause) {
      pushToast({ type: "error", message: cause?.message || "Could not export class video." });
    } finally {
      setExportingVideo(false);
    }
  };

  const exportImage = () => {
    if (!exportReady) {
      pushToast({ type: "info", message: "Please wait for the latest poster preview to finish rendering." });
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) {
        pushToast({ type: "error", message: "Could not export this image." });
        return;
      }
      const className = String(draft.className || "class-promo").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      downloadBrowserBlob(blob, `${className || "class-promo"}-${campaignMode && selectedCampaign ? selectedCampaign.filename : format.id + ".png"}`);
      pushToast({ type: "success", message: "Promo image exported as PNG." });
    }, "image/png");
  };

  const caption = useMemo(() => {
    if (campaignMode && selectedCampaign) return selectedCampaign.caption;
    if (swahili && !selectedClass) return [draft.className, draft.eyebrow, draft.website, "#Falowen #Kiswahili #LearnSwahili"].filter(Boolean).join("\n");
    return classCampaignCaption(selectedClass || {language:swahili?"Swahili":"German"}, draft);
  }, [draft, campaignMode, selectedCampaign, selectedClass, swahili]);

  const copyCaption = async () => {
    try {
      await navigator.clipboard.writeText(caption);
      pushToast({ type: "success", message: "Social media caption copied." });
    } catch {
      pushToast({ type: "info", message: "Copy the caption manually from the box." });
    }
  };

  const startDays = selectedClass ? daysUntil(selectedClass.startDate) : null;
  const ongoingClass = ["active", "ongoing"].includes(String(selectedClass?.status || "").toLowerCase());

  return (
    <div className="social-studio-shell">
      <header className="social-studio-hero">
        <div>
          <span className="social-studio-kicker">Falowen Admin</span>
          <h1>{languageName} Social Media Studio</h1>
          <p>Create ready-to-share {languageName} campaigns and learning content. Export locally; nothing is posted automatically.</p>
        </div>
      </header>
      <nav className="social-studio-tabs" aria-label="Social media tools">
        <button type="button" className="social-studio-tab" aria-pressed={activeTab === "posters"} onClick={() => setActiveTab("posters")}>Upcoming Classes</button>
        {swahili ? <>
          {["challenges","ads","books","reviews"].map(tab => <button key={tab} type="button" className="social-studio-tab" aria-pressed={activeTab === tab} onClick={() => setActiveTab(tab)}>{{challenges:"Kiswahili Challenges",ads:"Ads & Motivation",books:"Book Promotions",reviews:"Student Reviews"}[tab]}</button>)}
        </> : <>
        <button type="button" className="social-studio-tab" aria-pressed={activeTab === "books"} onClick={() => setActiveTab("books")}>Book Promotions</button>
        <button type="button" className="social-studio-tab" aria-pressed={activeTab === "challenges"} onClick={() => setActiveTab("challenges")}>German Challenges</button>
        <button type="button" className="social-studio-tab" aria-pressed={activeTab === "ads"} onClick={() => setActiveTab("ads")}>Ads & Motivation</button>
        {!restricted && <button type="button" className="social-studio-tab" aria-pressed={activeTab === "reviews"} onClick={() => setActiveTab("reviews")}>Student Reviews</button>}
        </>}
        {canManagePricing && <button type="button" className="social-studio-tab" aria-pressed={activeTab === "course-promotions"} onClick={() => setActiveTab("course-promotions")}>Course Promotions</button>}
        {!restricted && <button type="button" className="social-studio-tab" aria-pressed={activeTab === "media"} onClick={() => setActiveTab("media")}>Marketing Media</button>}
      </nav>
      {activeTab === "posters" && <div className="social-studio-tabs" role="group" aria-label="Upcoming classes selection">
        <button type="button" className="social-studio-tab" aria-pressed={!allUpcoming} onClick={() => setAllUpcoming(false)}>Individual class</button>
        <button type="button" className="social-studio-tab" aria-pressed={allUpcoming} onClick={() => setAllUpcoming(true)}>All upcoming classes</button>
      </div>}
      {canManagePricing && activeTab === "course-promotions" ? <SocialCoursePromotion language={language} /> : !restricted && activeTab === "media" ? <MarketingMediaLibrary /> : swahili && activeTab !== "posters" ? <SocialKiswahiliPosts key={activeTab} category={activeTab} /> : activeTab === "books" ? <SocialBookPromotions /> : activeTab === "challenges" ? <SocialGermanChallenges /> : activeTab === "ads" ? <SocialAdsDictionary /> : activeTab === "reviews" && !restricted ? <SocialStudentReviews /> : allUpcoming ? <SocialUpcomingClasses language={language} /> : (
        <div className="social-poster-workspace">
          <section className="social-poster-header">
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-start", justifyContent: "space-between" }}>
          <div>
            <h2 style={{ margin: 0 }}>Upcoming Classes</h2>
            <p style={{ margin: "6px 0 0", color: "#64748b", maxWidth: 760 }}>
              Create a full campaign from real class details. Use the original poster editor whenever you need a single custom design.
            </p>
          </div>
          {selectedClass && (
            <span className="social-enrollment-pill">
              {ongoingClass ? "Ongoing · enrollment open" : startDays === 0 ? "Starts today" : startDays === 1 ? "Starts tomorrow" : startDays > 1 ? `Starts in ${startDays} days` : "Registration open"}
            </span>
          )}
        </div>
      </section>

      <div style={{ display: "grid", gap: 16, gridTemplateColumns: isNarrow ? "minmax(0, 1fr)" : "minmax(300px, 430px) minmax(0, 1fr)", alignItems: "start", minWidth: 0 }}>
        <div style={{ display: "grid", gap: 14, minWidth: 0 }}>
          <section style={panelStyle}>
            <h2 style={{ margin: "0 0 12px", fontSize: 17 }}>1. Choose class</h2>
            {loading ? <p>Loading classes...</p> : null}
            {error ? <p style={{ color: "#b91c1c" }}>{error}</p> : null}
            {!loading && !error && (
              <select value={selectedClassId} onChange={(event) => chooseClass(event.target.value)} style={inputStyle}>
                {classes.length === 0 ? <option value="">No classes currently accepting registration</option> : null}
                {classes.map((klass) => (
                  <option key={klass.id} value={klass.id}>
                    {klass.name || klass.levelId || klass.id} · {klass.status || "no status"} · {formatShortDate(klass.startDate) || "no start date"}
                  </option>
                ))}
              </select>
            )}
            <button type="button" onClick={resetFromClass} disabled={!selectedClass} className="social-button-quiet" style={{ marginTop: 10 }}>Refresh from class data</button>
            <small className="social-campaign-help">Only upcoming public classes with open registration, or ongoing classes explicitly accepting enrollment, are shown.</small>
          </section>

          <section className="social-panel social-campaign-picker">
            <div className="social-campaign-top">
              <h3>2. Generate content</h3>
              <div className="social-campaign-switch" role="group" aria-label="Creation mode">
                <button type="button" aria-pressed={campaignMode} disabled={!selectedClass} onClick={() => setCampaignMode(true)}>Campaign</button>
                <button type="button" aria-pressed={!campaignMode} onClick={() => setCampaignMode(false)}>Single poster</button>
              </div>
            </div>
            {campaignMode ? (
              <>
                <p className="social-campaign-help">Choose a post to preview, or download all five ready-to-share designs and captions.</p>
                <div className="social-campaign-assets" role="group" aria-label="Campaign assets">
                  {campaignSlides.map((slide) => (
                    <button type="button" key={slide.id}
                      aria-pressed={campaignSlideId === slide.id}
                      onClick={() => setCampaignSlideId(slide.id)}>
                      <span className="social-campaign-item-title">{slide.label}</span>
                      <small>{CAMPAIGN_FORMATS[slide.format].width} × {CAMPAIGN_FORMATS[slide.format].height}</small>
                    </button>
                  ))}
                </div>
                <button type="button" className="social-primary-button social-campaign-download" disabled={!selectedClass || photoReading || exportingPack || !qrValue} onClick={downloadCampaignPack}>
                  {exportingPack ? "Preparing five images…" : "Download full campaign ZIP"}
                </button>
                <small className="social-campaign-help">Contains five PNGs plus captions and a review checklist. No video upload or AI use.</small>
              </>
            ) : <p className="social-campaign-help">Use the existing single-poster workflow, with your choice of size and style.</p>}
          </section>

          <section className="social-panel" style={{ display: "grid", gap: 10 }}>
            <h3 style={{margin:0,fontSize:16}}>3. Add music &amp; export class video</h3>
            <p className="social-campaign-help" style={{margin:0}}>Turn {campaignMode ? "all five campaign scenes" : "this poster"} into a TikTok, Instagram, or YouTube video with your Falowen music. Images and the existing ZIP export remain available.</p>
            {!swahili ? <SocialMusicPicker label="Falowen music for Upcoming Classes video" selection={musicSelection} onChange={setMusicSelection} disabled={exportingVideo} /> : <small className="social-campaign-help">Kiswahili videos export without background music until the Kiswahili song catalogue is supported here.</small>}
            <label style={{fontSize:13}}>Video aspect ratio / platform
              <select value={videoAspect} disabled={exportingVideo} onChange={event=>setVideoAspect(event.target.value)} style={inputStyle}>
                {SOCIAL_VIDEO_ASPECTS.map(row=><option key={row.id} value={row.id}>{row.label}</option>)}
              </select>
            </label>
            <label style={{fontSize:13}}>Export resolution
              <select value={videoQuality} disabled={exportingVideo} onChange={event=>setVideoQuality(event.target.value)} style={inputStyle}>
                {SOCIAL_VIDEO_QUALITIES.map(row=><option key={row.id} value={row.id}>{row.label}</option>)}
              </select>
            </label>
            <small className="social-campaign-help">{videoSize.width} × {videoSize.height}px · Full poster text and registration details stay visible.</small>
            <div style={{display:"grid",gap:9,gridTemplateColumns:"repeat(2,minmax(0,1fr))"}}>
              <label style={{fontSize:13}}>Video length
                <select value={videoSeconds} disabled={exportingVideo} onChange={event=>setVideoSeconds(Number(event.target.value))} style={inputStyle}>
                  <option value={12}>12 seconds</option><option value={15}>15 seconds</option><option value={30}>30 seconds</option>
                </select>
              </label>
              <label style={{fontSize:13}}>Video format
                <select value={videoFormat} disabled={exportingVideo} onChange={event=>setVideoFormat(event.target.value)} style={inputStyle}>
                  <option value="auto">Auto · MP4 / WebM</option><option value="mp4">MP4 · H.264/AAC</option><option value="webm">WebM</option>
                </select>
              </label>
            </div>
            <button type="button" className="social-primary-button" disabled={!exportReady || exportingVideo || !videoMime} onClick={exportClassVideo}>
              {exportingVideo ? "Recording your class video…" : "Export " + (videoAspect === "tiktok" ? "TikTok 9:16" : videoAspect) + " class video"}
            </button>
            {!videoMime && <small className="social-campaign-error">This browser cannot record that format with the selected audio. Choose Auto/WebM or no song.</small>}
            <small className="social-campaign-help">Video is encoded in this browser at the selected ratio. Keep this tab active during recording. No AI/video service or R2 upload is used.</small>
          </section>

          <details className="social-poster-details" open>
            <summary>4. Poster design</summary>
            <div style={{ display: "grid", gridTemplateColumns: isNarrow ? "1fr" : "repeat(2, minmax(0, 1fr))", gap: 8 }}>
              {TEMPLATES.filter(item => !swahili || item.id !== "germany").map((item) => (
                <button key={item.id} type="button" aria-pressed={templateId === item.id} onClick={() => setTemplateId(item.id)} style={{ minHeight: 76, borderRadius: 12, border: templateId === item.id ? `2px solid ${item.accent}` : "1px solid #cbd5e1", background: item.background, color: item.text, padding: 10, fontWeight: 800, textAlign: "left" }}>
                  <span style={{ display: "block", width: 26, height: 5, borderRadius: 999, background: item.accent, marginBottom: 8 }} />
                  {item.label}
                  {item.description && <small style={{ display: "block", marginTop: 4, fontWeight: 500 }}>{item.description}</small>}
                </button>
              ))}
            </div>
          </details>

          <details className="social-poster-details" open>
            <summary>5. Size &amp; photo</summary>
            <div style={{ display: "grid", gap: 10 }}>
              {campaignMode ? <p className="social-campaign-help">Campaign sizes are optimized automatically for each asset.</p> : FORMATS.map((item) => (
                <label key={item.id} style={{ display: "flex", gap: 9, alignItems: "center", cursor: "pointer" }}>
                  <input type="radio" name="promo-format" checked={formatId === item.id} onChange={() => setFormatId(item.id)} />
                  <span><strong>{item.label}</strong> <small style={{ color: "#64748b" }}>({item.hint})</small></span>
                </label>
              ))}
              {!restricted && !swahili && <SocialPhotoGallery activeId={selectedGalleryId} onSelect={(image, photo) => {
                setPhotoSrc(image);
                setSelectedGalleryId(photo.id);
                setPhotoControls(DEFAULT_PHOTO);
                setPhotoReading(false);
              }} />}
              {(restricted || swahili) && <small>Use only photos you have permission to share publicly.</small>}
              <label style={{ display: "grid", gap: 6, marginTop: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 700 }}>Or upload your own student/class photo</span>
                <input type="file" accept="image/*" onChange={(event) => uploadPhoto(event.target.files?.[0] || null)} />
                <small style={{ color: "#64748b" }}>Temporary only — the photo is not uploaded or saved.</small>
              </label>
              {photoReading ? <small style={{ color: "#64748b" }}>Reading photo…</small> : null}

              {photoSrc ? (
                <div style={{ display: "grid", gap: 10, marginTop: 4, paddingTop: 12, borderTop: "1px solid #e2e8f0" }}>
                  <strong style={{ fontSize: 13 }}>Adjust photo crop</strong>
                  <Slider label="Left / right" value={photoControls.x} min={0} max={100} onChange={(value) => updatePhotoControl("x", value)} suffix="%" />
                  <Slider label="Up / down" value={photoControls.y} min={0} max={100} onChange={(value) => updatePhotoControl("y", value)} suffix="%" />
                  <Slider label="Zoom" value={Math.round(photoControls.zoom * 100)} min={100} max={180} onChange={(value) => updatePhotoControl("zoom", value / 100)} suffix="%" />
                  {template.layout !== "photo-spotlight" && <Slider label={template.layout === "photo-banner" ? "Banner height" : "Photo area"} value={photoControls.width} min={36} max={58} onChange={(value) => updatePhotoControl("width", value)} />}
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button type="button" onClick={() => setPhotoControls(DEFAULT_PHOTO)}>Reset photo position</button>
                    <button type="button" onClick={removePhoto}>Remove photo</button>
                  </div>
                </div>
              ) : null}
            </div>
          </details>

          <details className="social-poster-details">
            <summary>6. Review / edit class details</summary>
            <div style={{ display: "grid", gap: 10 }}>
              <Field label="Small heading" value={draft.eyebrow} onChange={(value) => updateDraft("eyebrow", value)} />
              <Field label="Class name" value={draft.className} onChange={(value) => updateDraft("className", value)} />
              <Field label="Level" value={draft.level} onChange={(value) => updateDraft("level", value)} />
              <Field label="Start date" value={draft.startDate} onChange={(value) => updateDraft("startDate", value)} />
              <Field label="Schedule" value={draft.schedule} onChange={(value) => updateDraft("schedule", value)} />
              <Field label="Mode / location" value={draft.mode} onChange={(value) => updateDraft("mode", value)} />
              <Field label="Fee (leave blank to hide)" value={draft.fee} onChange={(value) => updateDraft("fee", value)} />
              <Field label="Button text" value={draft.cta} onChange={(value) => updateDraft("cta", value)} />
              <Field label="Registration URL" value={draft.website} onChange={(value) => updateDraft("website", value)} />
              {!qrValue && <small className="social-campaign-error">A valid HTTPS registration URL is needed for the full campaign export.</small>}
              <label className="social-campaign-checkbox">
                <input type="checkbox" checked={includeQr} onChange={(event) => setIncludeQr(event.target.checked)} />
                Add scannable registration QR code to exported posters
              </label>
              <Field label="Phone (optional)" value={draft.phone} onChange={(value) => updateDraft("phone", value)} />
              <Field label="Footer" value={draft.footer} onChange={(value) => updateDraft("footer", value)} />
            </div>
          </details>
        </div>

        <div style={{ display: "grid", gap: 14, position: isNarrow ? "static" : "sticky", top: isNarrow ? undefined : 12, minWidth: 0 }}>
          <section style={panelStyle} aria-labelledby="class-campaign-caption">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
              <h2 id="class-campaign-caption" style={{ margin: 0, fontSize: 17 }}>Ready caption</h2>
              <button type="button" onClick={copyCaption}>Copy caption</button>
            </div>
            <textarea aria-labelledby="class-campaign-caption" readOnly rows={Math.max(8, caption.split("\n").length + 1)} value={caption} style={{ ...inputStyle, resize: "vertical", lineHeight: 1.45 }} />
            <small className="social-campaign-help">Review the final class date, fee and registration details before publishing.</small>
          </section>
          <section style={{ ...panelStyle, display: "grid", gap: 12, minWidth: 0 }}>
            <div style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 17 }}>Live preview</h2>
                <small style={{ color: "#64748b" }}>{previewFormat.width} × {previewFormat.height}px PNG{rendering || photoReading ? " • Rendering…" : ""}</small>
              </div>
              <button type="button" onClick={exportImage} disabled={!exportReady} style={{ fontWeight: 800 }}>
                {exportReady ? "Export PNG" : "Rendering…"}
              </button>
            </div>
            <div style={{ display: "grid", placeItems: "center", borderRadius: 14, background: "#e2e8f0", padding: isNarrow ? 6 : 12, overflow: "hidden", minWidth: 0 }}>
              <canvas ref={canvasRef} style={{ display: "block", width: "100%", maxWidth: previewFormat.id === "story" ? 460 : 650, height: "auto", borderRadius: 10, boxShadow: "0 18px 45px rgba(15,23,42,.18)" }} />
            </div>
          </section>

        </div>
      </div>
          <div className="social-qr-cache" aria-hidden="true">
            <QRCodeCanvas ref={qrCanvasRef} value={qrValue || "https://www.falowen.app/classes"} size={196} marginSize={2} />
          </div>
        </div>
      )}
    </div>
  );
}
