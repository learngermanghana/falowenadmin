export async function requestCheckinInvitations(user, { classId, sessionId, sessionDate, assignmentId }) {
  const token = await user.getIdToken();
  const response = await fetch("/api/checkin-invitations", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ classId, sessionId, sessionDate, assignmentId }),
  });
  const raw = await response.text();
  let result = {};
  try { result = JSON.parse(raw); } catch { /* Preserve the safe diagnostic below. */ }
  if (!response.ok || result.ok !== true) {
    const safeResponse = !/^\s*</.test(raw) ? raw.slice(0, 400) : "";
    const details = result.error || result.message || safeResponse || "The server returned an empty or HTML response.";
    const requestId = result.requestId ? ` · Reference: ${result.requestId}` : "";
    throw new Error(`HTTP ${response.status}: ${details}${requestId}`);
  }
  return { ...result, httpStatus: response.status };
}
