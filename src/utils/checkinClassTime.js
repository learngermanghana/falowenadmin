export const DEFAULT_CHECKIN_ZONE = "Africa/Accra";
export function resolveCheckinZone(...zones) {
  for (const zone of zones) {
    if (typeof zone !== "string" || !zone.trim()) continue;
    try { new Intl.DateTimeFormat("en-GB", {timeZone:zone}).format(); return zone; } catch {}
  }
  return DEFAULT_CHECKIN_ZONE;
}
export function checkinZoneLabel(zone) {
  return zone === DEFAULT_CHECKIN_ZONE ? "Ghana time" : zone;
}
export function checkinTimestamp(value) {
  if (value == null || value === "") return null;
  const ms = typeof value?.toMillis === "function" ? value.toMillis() : typeof value === "number" || /^\d+$/.test(String(value)) ? Number(value) : Date.parse(value);
  return Number.isFinite(ms) && ms > 0 ? ms : null;
}
