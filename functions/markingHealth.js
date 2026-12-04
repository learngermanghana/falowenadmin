"use strict";

// Owner-only, on-demand health samples. No cron, collection-wide scan, or continuous listeners.
const STATUS_LIMIT = 25;
const trim = x => String(x || "").trim();
const lower = x => trim(x).toLowerCase();
const timestamp = value => value?.toMillis?.() || (value?.seconds ? value.seconds * 1000 : Date.parse(value || "") || 0);
const HEALTH_STATES = ["pending", "marking", "needs_review"];
async function markingHealth(db, now = Date.now()) {
  const rows = [];
  const samples = {};
  for (const state of HEALTH_STATES) {
    const snap = await db.collection("markingJobs").where("status", "==", state).limit(STATUS_LIMIT + 1).get();
    samples[state] = { sampled: Math.min(snap.docs.length, STATUS_LIMIT), capped: snap.docs.length > STATUS_LIMIT };
    for (const doc of snap.docs.slice(0, STATUS_LIMIT)) {
      const job = doc.data() || {};
      if (!job.automatic) continue;
      const createdAt = timestamp(job.createdAt);
      const overdue = state === "marking"
        ? Number(job.leaseUntil || 0) > 0 && Number(job.leaseUntil) < now
        : state === "pending" && createdAt > 0 && now - createdAt > 10 * 60000;
      rows.push({
        id: doc.id, submissionPath: trim(job.submissionPath),
        assignmentKey: trim(job.assignmentKey), level: trim(job.level),
        studentCode: trim(job.studentCode), status: state, attempts: Number(job.attempts || 0),
        overdue, createdAt: createdAt || null, errorKind: trim(job.errorKind),
        error: trim(job.error).slice(0, 200),
      });
    }
  }
  const sync = {};
  for (const state of ["pending", "needs_review"]) {
    const snap = await db.collection("automaticScoreSync").where("status", "==", state).limit(STATUS_LIMIT + 1).get();
    sync[state] = { sampled: Math.min(snap.docs.length, STATUS_LIMIT), capped: snap.docs.length > STATUS_LIMIT };
  }
  return { checkedAt: new Date(now).toISOString(), sampleLimit: STATUS_LIMIT,
    samples, sheetSync: sync, rows: rows.sort((a, b) => Number(b.overdue) - Number(a.overdue) || (a.createdAt || 0) - (b.createdAt || 0)) };
}

/**
 * Recover an A1 Day 16 submission that was saved but never received its
 * onCreate marking job. Owner-initiated only, idempotent, no resubmission.
 * Existing jobs, manual reviews and published scores are never overwritten.
 */
async function recoverA1Day16Marking(db, admin, submissionId) {
  if (!/^[A-Za-z0-9_-]{1,160}$/.test(String(submissionId || ""))) {
    return { ok: false, status: "invalid_submission_id" };
  }
  const { idForPath, eligible } = require("./automaticCourseMarking");
  const submissionRef = db.collection("submissions").doc(submissionId);
  const jobRef = db.collection("markingJobs").doc(idForPath(submissionRef.path));
  const reviewRef = db.collection("markingResults").doc(submissionId);
  return db.runTransaction(async tx => {
    const [submissionSnap, jobSnap, reviewSnap] = await Promise.all([
      tx.get(submissionRef), tx.get(jobRef), tx.get(reviewRef),
    ]);
    if (!submissionSnap.exists) return { ok: false, status: "not_found" };
    const data = submissionSnap.data() || {};
    const key = String(data.assignmentKey || data.assignmentId || data.assignment_id || data.canonicalAssignmentKey || "").trim().toUpperCase();
    const level = String(data.level || "").trim().toUpperCase();
    const state = String(data.status || "").trim().toLowerCase();
    const markingState = String(data.markingStatus || "").trim().toLowerCase();
    if (key !== "A1-9" || level !== "A1" || state !== "submitted" || !eligible(data, level, key)) {
      return { ok: false, status: "not_eligible" };
    }
    if (jobSnap.exists) return { ok: true, status: "already_queued", jobStatus: String(jobSnap.data()?.status || "") };
    if (reviewSnap.exists) return { ok: false, status: "existing_mark_or_review" };
    if (["marked", "needs_review", "marking"].includes(markingState) ||
        data.automaticMarking === true || data.finalScore !== undefined) {
      return { ok: false, status: "existing_mark_or_review" };
    }
    const stamp = admin.firestore.FieldValue.serverTimestamp();
    tx.create(jobRef, {
      submissionId: submissionSnap.id, submissionPath: submissionRef.path,
      collectionShape: "flat", assignmentKey: key, level,
      status: "pending", automatic: true, attempts: 0,
      studentCode: String(data.studentCode || data.studentcode || ""),
      createdAt: stamp, updatedAt: stamp,
    });
    tx.set(submissionRef, {
      markingStatus: "pending", markingJobCreatedAt: stamp,
    }, { merge: true });
    return { ok: true, status: "queued" };
  });
}

function registerMarkingHealthRoutes(app, { admin, db }) {

  app.post("/admin/marking-health/recover-a1-day16", async (req, res) => {
    res.set("Cache-Control", "private, no-store");
    try {
      const match = trim(req.headers.authorization).match(/^Bearer (\S+)$/);
      if (!match) return res.status(401).json({ ok: false, error: "Sign in to review marking." });
      const user = await admin.auth().verifyIdToken(match[1], true);
      if (user.email_verified !== true || lower(user.email) !== "moxflex@gmail.com")
        return res.status(403).json({ ok: false, error: "Owner access is required." });
      const recovery = await recoverA1Day16Marking(db, admin, req.body?.submissionId);
      return res.status(recovery.status === "not_found" ? 404 : recovery.ok ? 200 : 409).json(recovery);
    } catch (error) {
      console.error("A1 Day 16 marking recovery failed", error?.code || error?.name);
      return res.status(503).json({ ok: false, error: "Could not verify the submission for safe marking recovery." });
    }
  });
  app.get("/admin/marking-health", async (req, res) => {
    try {
      const match = trim(req.headers.authorization).match(/^Bearer (\S+)$/);
      if (!match) return res.status(401).json({ ok: false, error: "Sign in to view marking health." });
      const user = await admin.auth().verifyIdToken(match[1], true);
      if (user.email_verified !== true || lower(user.email) !== "moxflex@gmail.com")
        return res.status(403).json({ ok: false, error: "Owner access is required." });
      res.set("Cache-Control", "private, no-store");
      return res.json({ ok: true, ...await markingHealth(db) });
    } catch (error) {
      return res.status(500).json({ ok: false, error: "Marking health is temporarily unavailable." });
    }
  });
}
module.exports = { markingHealth, recoverA1Day16Marking, registerMarkingHealthRoutes, STATUS_LIMIT };
