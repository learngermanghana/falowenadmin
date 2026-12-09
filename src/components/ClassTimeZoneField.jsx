import { zonedLocalToUtcIso, validateIanaTimezone } from "../utils/liveClassScheduling.js";

const zones = [
  ["Africa/Accra", "Ghana"], ["Europe/Berlin", "Germany"], ["Africa/Dar_es_Salaam", "Tanzania"],
  ["Africa/Nairobi", "Kenya"], ["Europe/London", "United Kingdom"], ["America/New_York", "New York"],
  ["UTC", "UTC"],
];
const weekdays = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export default function ClassTimeZoneField({ form, onChange, listId }) {
  let preview = null;
  let error = "";
  const rule = form.scheduleRules?.[0];
  if (form.startDate && rule?.startTime && validateIanaTimezone(form.timezone)) {
    try {
      const date = new Date(form.startDate + "T00:00:00Z");
      const day = weekdays.indexOf(String(rule.day).slice(0, 3).toLowerCase());
      if (day >= 0 && Number.isFinite(date.getTime())) {
        date.setUTCDate(date.getUTCDate() + (day - date.getUTCDay() + 7) % 7);
        const dateKey = date.toISOString().slice(0, 10);
        const instant = zonedLocalToUtcIso(dateKey, rule.startTime, form.timezone);
        preview = { dateKey, instant };
      }
    } catch (e) { error = e.message; }
  }
  return <div style={{ display: "grid", gap: 6 }}>
    <label>Class time zone<input required list={listId} value={form.timezone} onChange={event => onChange(event.target.value)} placeholder="Europe/Berlin" /></label>
    <datalist id={listId}>{zones.map(([zone, label]) => <option key={zone} value={zone}>{label}</option>)}</datalist>
    <small>Weekly teaching times are entered in this time zone. Daylight saving is applied per session.</small>
    {preview && <div aria-label="International time preview" style={{ fontSize: 12 }}>
      <strong>Example session ({preview.dateKey})</strong>
      {zones.slice(0, 4).map(([zone, label]) => <div key={zone}>{label}: {new Intl.DateTimeFormat("en-GB", { timeZone: zone, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZoneName: "short" }).format(new Date(preview.instant))}</div>)}
    </div>}
    {error && <small role="alert">{error}</small>}
  </div>;
}
