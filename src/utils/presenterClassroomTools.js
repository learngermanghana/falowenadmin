// Local presenter tools; no student writes or extra background queries.
const token = value => String(value ?? "").trim().toLowerCase();
const tokens = (value, fields) => fields.map(field => token(value?.[field])).filter(Boolean);
const studentIds = ["uid", "firebaseUid", "firebaseUID", "authUid", "studentId", "id"];
const codes = ["studentCode", "studentcode", "student_code", "code"];
const emails = ["email", "studentEmail", "emailAddress"];

export function checkedInRoster(roster, checkins) {
  const index = new Map();
  const fields = [["id", studentIds], ["code", codes], ["email", emails]];
  for (const entry of roster) {
    for (const [kind, keys] of fields) {
      for (const value of new Set(tokens(entry.student, keys))) {
        const key = kind + ":" + value;
        index.set(key, index.has(key) ? null : entry);
      }
    }
  }
  const matches = new Map();
  for (const checkin of checkins) {
    if (checkin.present === false || ["absent", "cancelled", "canceled"].includes(token(checkin.status))) continue;
    const candidates = new Set(fields.flatMap(([kind, keys]) =>
      tokens(checkin, keys).map(value => index.get(kind + ":" + value)).filter(Boolean)));
    if (candidates.size === 1) {
      const [entry] = candidates;
      matches.set(entry.key, entry);
    }
  }
  return [...matches.values()];
}

export function participationPriority(entries, stats) {
  if (!entries.length) return [];
  const turns = ({ key }) => Math.max(0, Number(stats[key]?.turns) || 0);
  const min = Math.min(...entries.map(turns));
  return entries.filter(entry => turns(entry) === min);
}

export function balancedGroups(entries, preferredSize = 2, random = Math.random) {
  const students = [...new Map(entries.map(entry => [entry.key, entry])).values()];
  if (students.length < 2) return [];
  const size = [2, 3, 4].includes(preferredSize) ? preferredSize : 2;
  const count = Math.max(1, Math.min(Math.floor(students.length / 2), Math.round(students.length / size)));
  for (let i = students.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [students[i], students[j]] = [students[j], students[i]];
  }
  const groups = Array.from({ length: count }, () => []);
  students.forEach((student, index) => groups[index % count].push(student));
  return groups;
}

export function sentenceOpening(model, fallback) {
  const words = typeof model === "string" ? model.trim().split(/\s+/) : [];
  // A short factual answer should not be exposed by the starter.
  return words.length > 4 ? words.slice(0, Math.min(3, words.length - 3)).join(" ").replace(/[.,!?;:]$/, "") + " …" : fallback;
}

export const countdownSeconds = (deadline, now = Date.now()) =>
  Math.max(0, Math.ceil((deadline - now) / 1000));
