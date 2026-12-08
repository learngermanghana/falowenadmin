// Match only trusted class-record identifiers; the authoritative owner wins.
// Keep the existing canonical-ID match, even for older class records.
const text = value => typeof value === "string" ? value.trim() : "";

function sessionBelongsToAttendanceClass(session = {}, klass = {}, classId = "") {
  const id = text(classId);
  const owner = text(session.classRecordId) || text(session.classId);
  if (!id || !owner) return false;
  if (owner === id) return true;
  const aliases = [klass.name, klass.className, klass.slug, klass.classId, klass.classRecordId]
    .map(text).filter(Boolean);
  return aliases.includes(owner);
}

module.exports = { sessionBelongsToAttendanceClass };
