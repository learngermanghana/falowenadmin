// Both Firebase services use the same project. Client writes go through the authenticated API.
const VERSION = 1;
async function allowed(db, uid) {
  if (!db || typeof uid !== "string" || !uid || uid.includes("/") || uid === "guest") return false;
  const data = (await db.collection("learnerAiConsent").doc(uid).get()).data();
  return data?.version === VERSION && data.allowed === true;
}
async function requireConsent(db, uid) {
  if (!await allowed(db, uid)) {
    const error = new Error("AI permission not granted. Tutor review required.");
    error.code = "AI_CONSENT_REQUIRED";
    throw error;
  }
}
module.exports = { VERSION, allowed, requireConsent };
