import { loadPublicClassCatalogue } from "../services/publicBrochureClassService.js";
import { campaignClassEligibility, accraToday } from "./socialClassCampaign.js";

export function socialWorkspaceLanguages(role, staffLanguages) {
  return role === "admin" ? ["german","swahili"] : role === "staff" ? ["german","swahili"].filter(lang => Array.isArray(staffLanguages) && staffLanguages.includes(lang)) : [];
}
export function socialClassLanguage(klass = {}) {
  const value = String(klass.language || klass.program || "").trim().toLowerCase();
  return value === "swahili" || value === "kiswahili" ? "swahili" : value === "german" || !value ? "german" : "";
}
export function publicSocialClasses(catalogue, language, today = accraToday()) {
  if (!["german","swahili"].includes(language)) return [];
  const rows = language === "swahili" ? catalogue?.swahiliClasses : catalogue?.classes;
  const result = new Map();
  for (const row of Array.isArray(rows) ? rows : []) {
    if (!row || row.publicVisible !== true || row.registrationOpen !== true ||
        row.private || row.invitationOnly || row.inviteOnly || row.isPrivate || row.institutionOnly ||
        row.institutionId || row.universityInvitationCode || row.availability === "always" || row.isSelfLearning ||
        ["private","invite","invitation","invitation-only"].includes(String(row.visibility || "").toLowerCase())) continue;
    if ((row.language || row.program) && socialClassLanguage(row) !== language) continue;
    const id = String(row.id || row.slug || "").trim();
    const name = String(row.name || row.title || row.className || "").trim();
    if (!id || !name || !campaignClassEligibility(row,today)) continue;
    // Only public marketing fields, never spread class records or credentials.
    const level = String(row.levelId || row.level || "").trim();
    const safeSlug = /^[a-z0-9-]+$/i.test(String(row.slug||"")) ? row.slug : "";
    const classUrl = language === "swahili" ? "/classes/" + (safeSlug ? "#"+safeSlug : "") : "/classes/" + safeSlug;
    result.set(id,{id,name,language:language==="swahili"?"Swahili":"German",levelId:level,
      startDate:row.startDate,endDate:row.endDate,status:row.status,publicVisible:true,registrationOpen:true,
      scheduleRules:Array.isArray(row.scheduleRules)?row.scheduleRules.map(rule=>({day:rule.day,startTime:rule.startTime,durationMinutes:rule.durationMinutes})):[],
      timezone:row.timezone,learningMode:row.learningMode||row.mode||row.format,tuitionGhs:row.tuitionGhs,
      tuitionFee:row.tuitionFee,currency:row.currency,classUrl});
  }
  return [...result.values()];
}
export async function loadPublicSocialClasses(language, today, fetchImpl = fetch) {
  return publicSocialClasses(await loadPublicClassCatalogue(fetchImpl),language,today);
}
