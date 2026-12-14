export const STUDENT_LEADS_PUBLISHED_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTDD46qAiCuuza-u4jTzwgiuMR5HwtBhQdvElQw5SIQOHCEJ7RCNLx7Zlarf7HvhYOCXkiVcwTCyXp6/pubhtml?gid=1052282144&single=true";
export const STUDENT_LEADS_SHEET_NAME = "Leads";

function normalizeHeader(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\u00a0/g, " ")
    .replace(/[()]/g, "")
    .replace(/_/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeLeadEmail(value) {
  return String(value || "").trim().toLowerCase();
}

export function normalizeLeadPhone(value) {
  const digits = String(value || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("233")) return digits;
  if (digits.startsWith("0")) return `233${digits.slice(1)}`;
  if (digits.length === 9) return `233${digits}`;
  return digits;
}

function normalizeLeadName(value) {
  return String(value || "").trim().toLowerCase().replace(/\s+/g, " ");
}

function firstValue(row = {}, names = []) {
  for (const name of names) {
    const value = row[normalizeHeader(name)];
    if (String(value || "").trim()) return String(value).trim();
  }
  return "";
}

function extractPublishedSheetId(url = STUDENT_LEADS_PUBLISHED_URL) {
  return String(url || "").match(/\/spreadsheets\/d\/e\/([^/]+)/)?.[1] || "";
}

function extractGidFromUrl(url = "") {
  try {
    return new URL(String(url || "")).searchParams.get("gid") || "";
  } catch {
    return String(url || "").match(/[?&]gid=(\d+)/)?.[1] || "";
  }
}

function basePublishedUrl(url = STUDENT_LEADS_PUBLISHED_URL) {
  const publishedId = extractPublishedSheetId(url);
  return publishedId ? `https://docs.google.com/spreadsheets/d/e/${publishedId}` : "";
}

function unique(values = []) {
  return [...new Set(values.filter(Boolean))];
}

function decodeHtmlEntities(value = "") {
  return String(value || "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

function stripHtml(value = "") {
  return decodeHtmlEntities(String(value || "")
    .replace(/<br\s*\/?\s*>/gi, " ")
    .replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

export function extractSheetGidFromPublishedHtml(html = "", sheetName = STUDENT_LEADS_SHEET_NAME) {
  const wanted = normalizeHeader(sheetName);
  const source = String(html || "");
  const tabPattern = /<a\b[^>]*href=["'][^"']*gid=(\d+)[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match;

  while ((match = tabPattern.exec(source))) {
    if (normalizeHeader(stripHtml(match[2])) === wanted) return match[1];
  }

  const aroundGidPattern = /gid=(\d+)[\s\S]{0,900}?>([^<>]+)</gi;
  while ((match = aroundGidPattern.exec(source))) {
    if (normalizeHeader(decodeHtmlEntities(match[2])) === wanted) return match[1];
  }

  const escapedName = String(sheetName || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return source.match(new RegExp(`${escapedName}[\\s\\S]{0,900}?gid=(\\d+)`, "i"))?.[1] || "";
}

export function publishedSheetToCsvUrl(url = STUDENT_LEADS_PUBLISHED_URL, sheetName = STUDENT_LEADS_SHEET_NAME) {
  const source = String(url || "").trim();
  if (/output=csv/i.test(source) || /tqx=out:csv/i.test(source)) return source;
  const base = basePublishedUrl(source);
  if (!base) return source;
  return `${base}/pub?output=csv&sheet=${encodeURIComponent(sheetName || STUDENT_LEADS_SHEET_NAME)}`;
}

export function publishedSheetCsvCandidates(url = STUDENT_LEADS_PUBLISHED_URL, sheetName = STUDENT_LEADS_SHEET_NAME, gid = "") {
  const source = String(url || "").trim();
  const base = basePublishedUrl(source);
  if (!base) return [source].filter(Boolean);
  const resolvedGid = gid || extractGidFromUrl(source);
  const sheet = encodeURIComponent(sheetName || STUDENT_LEADS_SHEET_NAME);
  return unique([
    resolvedGid ? `${base}/pub?gid=${encodeURIComponent(resolvedGid)}&single=true&output=csv` : "",
    `${base}/pub?output=csv&sheet=${sheet}`,
    `${base}/gviz/tq?tqx=out:csv&sheet=${sheet}`,
    `${base}/pub?output=csv`,
  ]);
}

export function publishedSheetHtmlCandidates(url = STUDENT_LEADS_PUBLISHED_URL, sheetName = STUDENT_LEADS_SHEET_NAME, gid = "") {
  const source = String(url || "").trim();
  const base = basePublishedUrl(source);
  if (!base) return [source].filter(Boolean);
  const resolvedGid = gid || extractGidFromUrl(source);
  const sheet = encodeURIComponent(sheetName || STUDENT_LEADS_SHEET_NAME);
  return unique([
    resolvedGid ? `${base}/pubhtml?gid=${encodeURIComponent(resolvedGid)}&single=true` : "",
    `${base}/pubhtml?sheet=${sheet}&single=true`,
    `${base}/pubhtml`,
  ]);
}

export function parseCsv(text = "") {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        cell += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === "," && !inQuotes) {
      row.push(cell);
      cell = "";
      continue;
    }

    if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && next === "\n") index += 1;
      row.push(cell);
      if (row.some((value) => String(value || "").trim())) rows.push(row);
      row = [];
      cell = "";
      continue;
    }

    cell += char;
  }

  row.push(cell);
  if (row.some((value) => String(value || "").trim())) rows.push(row);
  return rows;
}

function csvHeaders(csvText = "") {
  return (parseCsv(csvText)[0] || []).map(normalizeHeader).filter(Boolean);
}

function headersLookLikeLeadSheet(headers = []) {
  const set = new Set(headers.map(normalizeHeader).filter(Boolean));
  const hasName = set.has("name") || set.has("full name") || set.has("student name");
  const hasContact = set.has("email") || set.has("email address") || set.has("phone") || set.has("phone number") || set.has("number");
  const leadMarkers = [
    "lead id", "created at", "source", "status", "class id", "class slug",
    "payment status", "next follow up at", "last follow up at",
  ];
  const studentOnlyMarkers = ["uid", "contract start", "contract end", "daily limit", "emergency contact phone number"];

  if (!hasName || !hasContact) return false;
  if (leadMarkers.some((header) => set.has(header))) return true;
  if (studentOnlyMarkers.some((header) => set.has(header))) return false;
  return set.has("level");
}

function looksLikeLeadSheet(csvText = "") {
  return headersLookLikeLeadSheet(csvHeaders(csvText));
}

export function csvToObjects(csvText = "") {
  const rows = parseCsv(csvText);
  if (!rows.length) return [];
  const headers = rows[0].map(normalizeHeader);
  return rows.slice(1).map((row) => headers.reduce((record, header, index) => {
    if (header) record[header] = row[index] || "";
    return record;
  }, {}));
}

export function publishedHtmlTablesToObjects(html = "") {
  const tableMatches = [...String(html || "").matchAll(/<table\b[\s\S]*?<\/table>/gi)];
  return tableMatches.map((tableMatch) => {
    const rowMatches = [...tableMatch[0].matchAll(/<tr\b[\s\S]*?<\/tr>/gi)];
    const rows = rowMatches.map((rowMatch) => {
      const cells = [...rowMatch[0].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)];
      return cells.map((cell) => stripHtml(cell[1]));
    }).filter((row) => row.some((cell) => String(cell || "").trim()));

    if (!rows.length) return [];
    const headers = rows[0].map(normalizeHeader);
    return rows.slice(1).map((row) => headers.reduce((record, header, index) => {
      if (header) record[header] = row[index] || "";
      return record;
    }, {}));
  }).filter((rows) => rows.length);
}

export function normalizeStudentLead(row = {}, index = 0) {
  const leadId = firstValue(row, ["lead id", "lead_id", "id"]);
  const name = firstValue(row, ["name", "full name", "student name"]);
  const email = firstValue(row, ["email", "email address"]);
  const number = firstValue(row, ["phone", "number", "phone number", "whatsapp", "mobile", "contact"]);
  const level = firstValue(row, ["level", "language level", "class level"]);
  const normalizedLevel = String(level || "").trim().toUpperCase();
  const fallbackId = normalizeLeadEmail(email)
    || normalizeLeadPhone(number)
    || [normalizeLeadName(name), normalizedLevel].filter(Boolean).join("|")
    || String(index);

  return {
    id: leadId || fallbackId,
    leadId,
    name,
    email,
    number,
    level: normalizedLevel,
    className: firstValue(row, ["class name", "class_name", "class"]),
    registrationDate: firstValue(row, ["created at", "created_at", "registration date", "registration_date", "registered at", "registered_at"]),
    status: firstValue(row, ["status", "lead status", "lead_status"]),
    paymentStatus: firstValue(row, ["payment status", "payment_status"]),
    amountPaid: firstValue(row, ["student paid", "student_paid", "amount paid", "amount_paid", "paid"]),
    balance: firstValue(row, ["student balance", "student_balance", "balance", "balance due", "balance_due"]),
    studentCode: firstValue(row, ["student code", "student_code"]),
    nextFollowUpAt: firstValue(row, ["next follow up at", "next_follow_up_at", "next followup", "next_followup"]),
    lastFollowUpAt: firstValue(row, ["last follow up at", "last_follow_up_at", "last followup", "last_followup"]),
    source: firstValue(row, ["source", "lead source", "lead_source"]),
    startDate: firstValue(row, ["start date", "start_date", "class start", "class_start"]),
    endDate: firstValue(row, ["end date", "end_date", "class end", "class_end"]),
  };
}

export function leadDedupeKey(lead = {}) {
  const email = normalizeLeadEmail(lead.email);
  if (email) return `email:${email}`;
  const phone = normalizeLeadPhone(lead.number || lead.phone);
  if (phone) return `phone:${phone}`;
  const name = normalizeLeadName(lead.name);
  const level = String(lead.level || "").trim().toUpperCase();
  return name || level ? `name-level:${name}|${level}` : "";
}

export function dedupeStudentLeads(leads = []) {
  const seen = new Set();
  const uniqueLeads = [];
  let duplicateCount = 0;

  leads.forEach((lead) => {
    const key = leadDedupeKey(lead);
    if (key && seen.has(key)) {
      duplicateCount += 1;
      return;
    }
    if (key) seen.add(key);
    uniqueLeads.push(lead);
  });

  return { leads: uniqueLeads, duplicateCount, total: leads.length };
}

export function normalizeStudentLeadRows(rows = []) {
  return dedupeStudentLeads(
    rows
      .map((row, index) => normalizeStudentLead(row, index))
      .filter((lead) => lead.name || lead.email || lead.number || lead.level),
  );
}

async function fetchText(url) {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error(`${response.status}`);
  return response.text();
}

async function discoverLeadSheetGid(url = STUDENT_LEADS_PUBLISHED_URL) {
  const gidFromUrl = extractGidFromUrl(url);
  if (gidFromUrl) return gidFromUrl;
  try {
    return extractSheetGidFromPublishedHtml(await fetchText(url), STUDENT_LEADS_SHEET_NAME);
  } catch {
    return "";
  }
}

function resultWithSource(result, candidate) {
  return {
    ...result,
    sourceUrl: candidate,
    sheetName: STUDENT_LEADS_SHEET_NAME,
    empty: result.total === 0,
  };
}

const STUDENT_LEADS_CACHE_MS = 30_000;
const studentLeadRequestCache = new Map();

async function fetchStudentLeadsFresh(url = STUDENT_LEADS_PUBLISHED_URL) {
  const gid = await discoverLeadSheetGid(url);
  const errors = [];

  for (const candidate of publishedSheetCsvCandidates(url, STUDENT_LEADS_SHEET_NAME, gid)) {
    try {
      const csvText = await fetchText(candidate);
      if (/^\s*</.test(csvText)) {
        errors.push(`${candidate} returned HTML, not CSV`);
        continue;
      }
      if (!looksLikeLeadSheet(csvText)) {
        errors.push(`${candidate} did not contain valid Leads headers`);
        continue;
      }

      // A valid Leads sheet with only headers is not a loading failure.
      return resultWithSource(normalizeStudentLeadRows(csvToObjects(csvText)), candidate);
    } catch (error) {
      errors.push(`${candidate} failed (${error?.message || "error"})`);
    }
  }

  for (const candidate of publishedSheetHtmlCandidates(url, STUDENT_LEADS_SHEET_NAME, gid)) {
    try {
      const html = await fetchText(candidate);
      const tables = publishedHtmlTablesToObjects(html);
      for (const rows of tables) {
        if (!rows.length || !headersLookLikeLeadSheet(Object.keys(rows[0] || {}))) continue;
        return resultWithSource(normalizeStudentLeadRows(rows), candidate);
      }
      errors.push(`${candidate} returned no Leads table`);
    } catch (error) {
      errors.push(`${candidate} failed (${error?.message || "error"})`);
    }
  }

  throw new Error(`Student leads sheet could not be loaded. Tried the Leads tab but Google did not return a valid CSV or readable published table. ${errors.slice(0, 6).join("; ")}`);
}


export async function fetchStudentLeads(url = STUDENT_LEADS_PUBLISHED_URL) {
  const key = String(url || STUDENT_LEADS_PUBLISHED_URL);
  const now = Date.now();
  const cached = studentLeadRequestCache.get(key);

  if (cached?.result && cached.expiresAt > now) return cached.result;
  if (cached?.promise) return cached.promise;

  const promise = fetchStudentLeadsFresh(key)
    .then((result) => {
      studentLeadRequestCache.set(key, {
        result,
        expiresAt: Date.now() + STUDENT_LEADS_CACHE_MS,
        promise: null,
      });
      return result;
    })
    .catch((error) => {
      studentLeadRequestCache.delete(key);
      throw error;
    });

  studentLeadRequestCache.set(key, {
    result: cached?.result || null,
    expiresAt: cached?.expiresAt || 0,
    promise,
  });

  return promise;
}

const CLASS_ENQUIRIES_URL="https://www.falowen.app/api/public/class-enquiries";
export async function fetchPrivateClassEnquiries(user){
  if(!user)throw Error("Sign in to load private class enquiries.");
  const response=await fetch(CLASS_ENQUIRIES_URL,{headers:{Authorization:"Bearer "+await user.getIdToken(),Accept:"application/json"},cache:"no-store"});
  const data=await response.json().catch(()=>({}));
  if(!response.ok||data.ok!==true||!Array.isArray(data.leads))throw Error(data.error||"Private class enquiries could not be loaded.");
  return data.leads.map(row=>({...row,registrationDate:row.createdAt,privateEnquiry:true,source:"classes-brochure-"+row.language}));
}
function sameClass(a,b){
  const aName=normalizeLeadName(a.className),bName=normalizeLeadName(b.className);
  return Boolean((a.classSlug&&b.classSlug&&a.classSlug===b.classSlug)||(aName&&aName===bName));
}
function sameContact(a,b){
  const email=normalizeLeadEmail(a.email),phone=normalizeLeadPhone(a.number);
  return Boolean((email&&email===normalizeLeadEmail(b.email))||(phone&&phone===normalizeLeadPhone(b.number)));
}
// Private enquiries are grouped by class as well as contact. Match an existing
// online record only for the same class, retaining its payment/registration status.
export function mergePrivateClassEnquiries(existing=[],enquiries=[]){
  const result=[...existing],fresh=[];
  for(const row of [...enquiries].sort((a,b)=>String(b.createdAt||"").localeCompare(String(a.createdAt||"")))){
    if(fresh.some(x=>x.language===row.language&&sameClass(x,row)&&sameContact(x,row)))continue;
    fresh.push(row);
    const index=result.findIndex(x=>!x.privateEnquiry&&sameClass(x,row)&&sameContact(x,row));
    if(index<0){result.push(row);continue;}
    const old=result[index];
    result[index]={...old,name:row.name||old.name,email:row.email||old.email,number:row.number||old.number,language:row.language,privateEnquiry:true,source:row.source,privateEnquiryId:row.id};
  }
  return result.sort((a,b)=>String(b.registrationDate||"").localeCompare(String(a.registrationDate||"")));
}
