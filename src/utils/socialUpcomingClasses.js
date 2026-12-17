import { accraToday, CAMPAIGN_FORMATS, campaignClassEligibility, daysUntilClass } from "./socialClassCampaign.js";

export const UPCOMING_CLASSES_URL = "https://www.falowen.app/classes";
const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
const CAPACITY = { square: 4, portrait: 6, story: 9 };
const clean = value => String(value ?? "").trim();
const levelRank = level => {
  const index = LEVELS.indexOf(level.slice(0, 2));
  return index < 0 ? LEVELS.length : index;
};

// Input comes from the existing, explicitly public and language-scoped class catalogue.
export function upcomingClassRows(classes = [], today = accraToday()) {
  const unique = new Map();
  for (const klass of classes) {
    if (!klass || !klass.id || klass.publicVisible !== true || klass.registrationOpen !== true ||
      !campaignClassEligibility(klass, today) ||
      klass.private || klass.invitationOnly || klass.inviteOnly || klass.isPrivate || klass.institutionOnly ||
      klass.institutionId || klass.universityInvitationCode || klass.isSelfLearning || klass.availability === "always" ||
      ["private", "invite", "invitation", "invitation-only"].includes(clean(klass.visibility).toLowerCase()) ||
      ["active", "ongoing"].includes(clean(klass.status).toLowerCase()) ||
      daysUntilClass(klass.startDate, today) === null || daysUntilClass(klass.startDate, today) < 0) continue;
    const name = clean(klass.name || klass.title || klass.className);
    if (!name) continue;
    const levelText = clean(klass.levelId || klass.level || name).toUpperCase();
    const level = levelText.match(/\b[ABC][12](?:[.-][12])?\b/)?.[0] || "Other";
    const startDate = clean(klass.startDate).slice(0, 10);
    const dateLabel = new Intl.DateTimeFormat("en-GB", {
      day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
    }).format(new Date(startDate + "T00:00:00Z"));
    const schedule = (Array.isArray(klass.scheduleRules) ? klass.scheduleRules : [])
      .filter(rule => rule?.day && /^\d{2}:\d{2}$/.test(clean(rule.startTime)))
      .map(rule => clean(rule.day).slice(0,3).replace(/^./, char => char.toUpperCase()) + " " + clean(rule.startTime)).join(" · ");
    unique.set(klass.id, { id: klass.id, level, name, startDate, dateLabel,
      schedule: schedule ? schedule + (klass.timezone ? " (" + clean(klass.timezone) + ")" : "") : "" });
  }
  return [...unique.values()].sort((a,b) =>
    levelRank(a.level) - levelRank(b.level) ||
    a.level.localeCompare(b.level) || a.startDate.localeCompare(b.startDate) || a.name.localeCompare(b.name));
}

export function upcomingClassPages(rows, formatId = "portrait") {
  const size = CAPACITY[formatId] || CAPACITY.portrait;
  const result = [];
  for (let i = 0; i < rows.length; i += size) result.push(rows.slice(i, i + size));
  return result;
}

export function upcomingClassesCaption(rows, language = "german") {
  if (!rows.length) return "";
  const swahili = language === "swahili";
  return [
    "Upcoming " + (swahili ? "Kiswahili" : "German") + " classes",
    "",
    ...rows.map(row => row.level + " — " + row.name + " | Starts " + row.dateLabel + (row.schedule ? "\n" + row.schedule : "")),
    "",
    (swahili ? "Enquire" : "Register") + ": " + UPCOMING_CLASSES_URL,
    swahili ? "#Falowen #LearnSwahili #Kiswahili" : "#Falowen #LearnGerman #GermanInGhana",
  ].join("\n");
}

function writeName(ctx, name, x, y, width) {
  const words = name.split(/\s+/);
  let first = "", rest = [];
  for (const word of words) {
    if (!rest.length && ctx.measureText(first ? first + " " + word : word).width <= width) first += (first ? " " : "") + word;
    else rest.push(word);
  }
  if (!first) {
    ctx.fillText(name, x, y, width);
    return;
  }
  ctx.fillText(first, x, y);
  if (rest.length) ctx.fillText(rest.join(" "), x, y+36, width);
}

// Deterministic canvas artwork: no external images, credentials or network calls.
export function renderUpcomingClasses(canvas, rows, { formatId = "portrait", language = "german", page = 1, totalPages = 1, qrCanvas = null } = {}) {
  const format = CAMPAIGN_FORMATS[formatId] || CAMPAIGN_FORMATS.portrait;
  canvas.width = format.width;
  canvas.height = format.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas preview is unavailable.");
  const { width, height } = format;
  const swahili = language === "swahili";
  ctx.fillStyle = "#0c2442";
  ctx.fillRect(0,0,width,height);
  ctx.textBaseline = "top";
  const margin = 64;
  ctx.fillStyle = "#f8d17c";
  ctx.font = "800 34px Arial, sans-serif";
  ctx.fillText("FALOWEN",margin,46);
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 60px Arial, sans-serif";
  ctx.fillText("Upcoming " + (swahili ? "Kiswahili" : "German") + " classes",margin,102,width-2*margin);
  ctx.fillStyle = "#c6d9ef";
  ctx.font = "400 31px Arial, sans-serif";
  ctx.fillText(swahili ? "Find your next class · Enquiries open" : "Find your next class · Registration open",margin,181,width-2*margin);
  const footerTop = height-192;
  const top = 250;
  const gap = 12;
  const rowHeight = Math.min(166,Math.floor((footerTop-top-24-gap*(rows.length-1))/Math.max(1,rows.length)));
  for (const [index,row] of rows.entries()) {
    const y = top + index*(rowHeight+gap);
    ctx.fillStyle = index%2 ? "#19395c" : "#173454";
    ctx.fillRect(margin,y,width-2*margin,rowHeight);
    ctx.fillStyle = "#f8d17c";
    ctx.fillRect(margin+16,y+16,139,rowHeight-32);
    ctx.fillStyle = "#0c2442";
    ctx.font = "800 40px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(row.level,margin+85.5,y+(rowHeight-40)/2,114);
    ctx.textAlign = "left";
    const nameX = margin+182;
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 34px Arial, sans-serif";
    writeName(ctx,row.name,nameX,y+15,width-margin-nameX-20);
    ctx.fillStyle = "#f8d17c";
    ctx.font = "600 31px Arial, sans-serif";
    ctx.fillText("Starts " + row.dateLabel,nameX,y+rowHeight-42,width-margin-nameX-20);
  }
  ctx.fillStyle = "#f8d17c";
  ctx.fillRect(margin,footerTop,width-2*margin,3);
  ctx.font = "800 34px Arial, sans-serif";
  ctx.fillText(swahili ? "ENQUIRE NOW" : "REGISTER NOW",margin,footerTop+22);
  ctx.fillStyle = "#ffffff";
  ctx.font = "600 33px Arial, sans-serif";
  ctx.fillText("www.falowen.app/classes",margin,footerTop+67);
  ctx.fillStyle = "#c6d9ef";
  ctx.font = "400 25px Arial, sans-serif";
  ctx.fillText("Learn Language Education Academy",margin,footerTop+110);
  if (totalPages > 1) ctx.fillText("Page " + page + " of " + totalPages,margin,footerTop+145);
  if (qrCanvas) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(width-margin-150,footerTop+18,150,150);
    ctx.drawImage(qrCanvas,width-margin-142,footerTop+26,134,134);
  }
  return canvas;
}
