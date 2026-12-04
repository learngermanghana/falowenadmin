const { test } = require('node:test');
const assert = require('node:assert/strict');
const { markingHealth, recoverA1Day16Marking, STATUS_LIMIT } = require('./markingHealth');

function fakeDb(data) {
  return { collection: collection => ({
    where: (_field, _operator, state) => ({
      limit: count => ({ get: async () => ({
        docs: (data[collection] || []).filter(row => row.data.status === state)
          .slice(0, count).map(row => ({ id: row.id, data: () => row.data })),
      }) }),
    }),
  }) };
}

test('marking health is explicitly bounded and reports delayed jobs and Sheet failures', async () => {
  const now = Date.parse('2026-10-22T12:00:00Z');
  const jobs = Array.from({ length: STATUS_LIMIT + 3 }, (_, i) => ({
    id: 'j' + i, data: { automatic: true, status: 'pending',
      assignmentKey: 'A1-1.1', createdAt: new Date(now - 3600000).toISOString() },
  }));
  jobs.push({ id: 'review', data: { automatic: true, status: 'needs_review',
    error: 'Missing reference', assignmentKey: 'B1-2.5' } });
  jobs.push({ id: 'active', data: { automatic: true, status: 'marking',
    assignmentKey: 'A2-1.1', leaseUntil: now + 60000 } });
  const state = await markingHealth(fakeDb({
    markingJobs: jobs,
    automaticScoreSync: [{ id: 'sync', data: { status: 'needs_review' } }],
  }), now);
  assert.equal(state.samples.pending.sampled, STATUS_LIMIT);
  assert.equal(state.samples.pending.capped, true);
  assert.equal(state.samples.needs_review.sampled, 1);
  assert.equal(state.sheetSync.needs_review.sampled, 1);
  assert.equal(state.rows.filter(row => row.overdue).length, STATUS_LIMIT);
  assert.equal(state.rows.find(row => row.id === 'active').overdue, false);
  assert.ok(state.rows.every(row => !('submissionText' in row)));
});

test('missing timestamps are unknown, never silently treated as overdue', async () => {
  const health = await markingHealth(fakeDb({
    markingJobs: [{ id: 'j', data: { automatic: true, status: 'pending' } }],
  }), 1000000000000);
  assert.equal(health.rows[0].overdue, false);
});

function recoveryHarness(submission, job, review) {
  const writes = [];
  const submissionRef = {path: "submissions/existingA1Day16", id: "existingA1Day16"};
  const mockDb = {
    collection: name => ({
      doc: id => name === "submissions" ? {...submissionRef, id, path: "submissions/" + id}
        : {id, path: name + "/" + id},
    }),
    runTransaction: async fn => fn({
      get: async ref => ref.path.startsWith("submissions/")
        ? {exists: Boolean(submission), id: ref.id, data: () => submission}
        : ref.path.startsWith("markingResults/")
          ? {exists: Boolean(review), data: () => review}
          : {exists: Boolean(job), data: () => job},
      create: (ref, data) => writes.push({kind:"create", path:ref.path, data}),
      set: (ref, data, options) => writes.push({kind:"set", path:ref.path, data, options}),
    }),
  };
  const admin = {firestore: {FieldValue: {serverTimestamp: () => "timestamp"}}};
  return {mockDb, admin, writes};
}

test("owner recovery queues a missing A1-9 marking job without modifying student answers", async () => {
  const harness = recoveryHarness({
    level:"A1", assignmentKey:"A1-9", status:"submitted",
    studentId:"student-1", submissionText:"Teil 1: Antwort A",
  });
  const result = await recoverA1Day16Marking(harness.mockDb, harness.admin, "existingA1Day16");
  assert.deepEqual(result, {ok:true,status:"queued"});
  assert.equal(harness.writes.length, 2);
  assert.equal(harness.writes[0].kind, "create");
  assert.equal(harness.writes[0].data.automatic, true);
  assert.equal(harness.writes[0].data.assignmentKey, "A1-9");
  assert.deepEqual(harness.writes[1].data, {markingStatus:"pending",markingJobCreatedAt:"timestamp"});
});

test("owner recovery cannot repeat a job or override an existing score or tutor review", async () => {
  const base = {level:"A1",assignmentKey:"A1-9",status:"submitted",studentId:"student-1"};
  const existing = recoveryHarness(base, {status:"pending"});
  assert.equal((await recoverA1Day16Marking(existing.mockDb,existing.admin,"existingA1Day16")).status,"already_queued");
  assert.equal(existing.writes.length,0);
  const reviewed = recoveryHarness(base, null, {status:"needs_review"});
  assert.equal((await recoverA1Day16Marking(reviewed.mockDb, reviewed.admin, "existingA1Day16")).status, "existing_mark_or_review");
  assert.equal(reviewed.writes.length, 0);
  for(const changed of [{markingStatus:"needs_review"},{markingStatus:"marked"},{finalScore:72}]) {
    const harness = recoveryHarness({...base,...changed});
    assert.equal((await recoverA1Day16Marking(harness.mockDb,harness.admin,"existingA1Day16")).status,"existing_mark_or_review");
    assert.equal(harness.writes.length,0);
  }
});

test("recovery refuses unrelated, draft, or invalid submission identifiers", async () => {
  for (const submission of [
    {level:"A1",assignmentKey:"A1-4",status:"submitted"},
    {level:"A1",assignmentKey:"A1-9",status:"draft"},
    {level:"A2",assignmentKey:"A2-9",status:"submitted"},
  ]) {
    const harness = recoveryHarness(submission);
    assert.equal((await recoverA1Day16Marking(harness.mockDb,harness.admin,"existingA1Day16")).status,"not_eligible");
    assert.equal(harness.writes.length,0);
  }
  const harness = recoveryHarness({level:"A1",assignmentKey:"A1-9",status:"submitted"});
  assert.equal((await recoverA1Day16Marking(harness.mockDb,harness.admin,"../other")).status,"invalid_submission_id");
});
