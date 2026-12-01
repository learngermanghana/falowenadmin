import { auth } from "../firebase";

async function getAuthHeaders() {
  const user = auth?.currentUser;
  if (!user) throw new Error("You must be logged in to manage holidays.");
  const token = await user.getIdToken();
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export async function importHolidays({ year, countryCode = "GH" }) {
  const response = await fetch("/api/holidays/import", {
    method: "POST",
    headers: await getAuthHeaders(),
    body: JSON.stringify({ year, countryCode }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(String(data?.error || "Failed to import holidays"));
  }

  return data;
}

export async function getUpcomingHolidays({ year, countryCode = "GH" }) {
  const query = new URLSearchParams({ year: String(year), countryCode }).toString();
  const response = await fetch(`/api/holidays/upcoming?${query}`, {
    method: "GET",
    headers: await getAuthHeaders(),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(String(data?.error || "Failed to load holidays"));
  }

  return Array.isArray(data?.holidays) ? data.holidays : [];
}

export async function syncHolidaysToSheet(year) {
  const response = await fetch("/api/holidays/sync-sheet", {
    method: "POST",
    headers: await getAuthHeaders(),
    body: JSON.stringify({ year, countryCode: "GH" }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const details = data?.details?.error || data?.details?.message || data?.error;
    throw new Error(String(details || "Failed to sync holidays to Google Sheet"));
  }

  return data;
}

export async function updateHoliday({
  date,
  countryCode = "GH",
  schoolClosed,
  adminNote,
  adminNoteAuto,
  studentMessage,
  autoSendNotice,
  noticeAudienceType,
  noticeClassName,
}) {
  const response = await fetch(`/api/holidays/${date}/update`, {
    method: "PATCH",
    headers: await getAuthHeaders(),
    body: JSON.stringify({
      countryCode,
      schoolClosed,
      adminNote,
      adminNoteAuto,
      studentMessage,
      autoSendNotice,
      noticeAudienceType,
      noticeClassName,
    }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(String(data?.error || "Failed to update holiday"));
  }

  return data;
}

export async function sendHolidayNoticeNow(date, payload = {}) {
  const response = await fetch(`/api/holidays/${date}/send-now`, {
    method: "POST",
    headers: await getAuthHeaders(),
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const details = data?.details?.error || data?.details?.message || data?.error;
    throw new Error(String(details || "Failed to send holiday notice"));
  }

  return data;
}


export async function previewHolidayNotice(date, payload = {}) {
  const response = await fetch(`/api/holidays/${date}/notice-preview`, {
    method: "POST",
    headers: await getAuthHeaders(),
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const details = data?.details?.error || data?.details?.message || data?.error;
    throw new Error(String(details || "Failed to preview holiday notice"));
  }

  return data;
}

export async function getHolidayNoticeHistory(date, countryCode = "GH") {
  const query = new URLSearchParams({ countryCode }).toString();
  const response = await fetch(`/api/holidays/${date}/notice-history?${query}`, {
    method: "GET",
    headers: await getAuthHeaders(),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(String(data?.error || "Failed to load holiday notice history"));
  }

  return Array.isArray(data?.history) ? data.history : [];
}

export async function getHolidayAppsScriptHealth() {
  const response = await fetch("/api/holidays/apps-script-health", {
    method: "GET",
    headers: await getAuthHeaders(),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(String(data?.error || "Failed to check holiday email service"));
  }

  return data;
}


export async function saveSchoolBreak({ start, end, today }) {
  const dayMs = 86_400_000;
  const dateValue = value => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN;
    const time = Date.parse(value);
    return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value ? time : NaN;
  };
  const first = dateValue(start);
  const last = dateValue(end);
  if (!Number.isFinite(first) || !Number.isFinite(last) || start < today || last < first) {
    throw new Error("Choose an upcoming start date and an end date on or after it.");
  }
  const count = (last - first) / dayMs + 1;
  if (count > 90) throw new Error("Choose a break of up to 90 days.");

  const years = [...new Set([Number(start.slice(0, 4)), Number(end.slice(0, 4))])];
  const existing = new Map((await Promise.all(years.map(year => getUpcomingHolidays({ year }))))
    .flat().map(holiday => [holiday.date, holiday]));
  for (let time = first; time <= last; time += dayMs) {
    const date = new Date(time).toISOString().slice(0, 10);
    const holiday = existing.get(date);
    if (holiday?.schoolClosed === true) continue;
    try {
      await updateHoliday({
        date,
        schoolClosed: true,
        adminNote: holiday?.adminNoteAuto === false && holiday.adminNote
          ? holiday.adminNote : `School closed for school break (${date}).`,
        studentMessage: holiday?.studentMessage,
        noticeAudienceType: holiday?.noticeAudienceType,
        noticeClassName: holiday?.noticeClassName,
        autoSendNotice: false,
      });
    } catch (error) {
      throw new Error(`Could not confirm ${date}. Earlier dates may be saved. Save the same range again to finish.`, { cause: error });
    }
  }
  return count;
}
