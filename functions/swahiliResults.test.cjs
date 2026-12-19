const assert = require("node:assert/strict");
const { test } = require("node:test");
const { createSwahiliResultWorker } = require("./swahiliResults");

function fixture({ currentVersion = 10, program = "swahili", secondaryProgram, workFields = {}, lessonDoc = "day-1" } = {}) {
  const docs = new Map();
  const email = [];
  const ref = (path) => ({
    path,
    set: async (value) => docs.set(path, { ...docs.get(path), ...value }),
  });
  const reviewedAt = { seconds: 20, nanoseconds: 1, isEqual: (value) => value === reviewedAt, toDate: () => new Date(20000) };
  const review = {
    studentId: "uid", program: "swahili", lessonId: `swahili-${lessonDoc}`,
    status: "needs_revision", score: 0, feedback: "Review the vowels.",
    submissionVersion: "10:0", reviewedAt,
  };
  const reviewId = lessonDoc === "day-1" ? "uid" : `uid_${lessonDoc}`;
  const reviewPath = `swahiliTeacherReviews/${reviewId}`;
  docs.set(reviewPath, review);
  docs.set(`users/uid/swahiliLessons/${lessonDoc}`, { lessonId: review.lessonId, ...workFields, submittedAt: { seconds: currentVersion, nanoseconds: 0 } });
  const db = {
    doc: ref,
    collection: (name) => ({
      doc: (id) => ref(`${name}/${id}`),
      where: () => ({ get: async () => ({ docs: [{ id: "legacy-code", data: () => ({ program, secondaryProgram }) }] }) }),
    }),
    runTransaction: (work) => work({
      get: async ({ path }) => ({ exists: docs.has(path), data: () => docs.get(path) }),
      set: (target, value, options) => docs.set(target.path, options?.merge ? { ...docs.get(target.path), ...value } : value),
      create: (target, value) => docs.set(target.path, value),
    }),
  };
  const work = createSwahiliResultWorker({
    runtimeConfig: { communication: { swahili_result_bcc: "teacher@example.com" } },
    db, auth: { getUser: async () => ({ email: "learner@example.com" }) },
    postAnnouncement: async (_, row) => email.push(row),
  });
  const event = { data: { after: { id: reviewId, ref: ref(reviewPath), data: () => review } } };
  return { work, event, docs, email };
}

test("publishes a zero tutor score, queues Sheet sync, and emails Results once on retry", async () => {
  const { work, event, docs, email } = fixture();
  await work(event);
  await work(event);
  const [path, score] = Array.from(docs).find(([key]) => key.startsWith("scores/"));
  assert.equal(score.score, 0);
  assert.equal(score.passed, false);
  assert.equal(score.outcome, "failed");
  assert.equal(score.assignment_id, "swahili-day-1");
  assert.equal(score.dedupe_id, "legacy-code__swahili-day-1");
  const job = Array.from(docs).find(([key]) => key.startsWith("automaticScoreSync/"))[1];
  assert.equal(job.scorePath, path);
  assert.equal(job.reviewPath, "swahiliTeacherReviews/uid");
  assert.equal(docs.get(job.reviewPath).sheetDelivery, "pending");
  assert.equal(docs.get(job.reviewPath).emailDelivery, "sent");
  assert.equal(docs.get(job.reviewPath).emailBccRequested, true);
  assert.equal(job.status, "pending");
  assert.equal(email.length, 1);
  assert.equal(email[0].email, "learner@example.com");
  assert.equal(email[0].bcc, "teacher@example.com");
  assert.match(email[0].link, /\/campus\/results#swahili-day-1$/);
});

test("skips outdated submissions and profiles enrolled in German", async () => {
  for (const options of [{ currentVersion: 11 }, { program: "german" }]) {
    const { work, event, docs, email } = fixture(options);
    await work(event);
    assert.equal(docs.size, 2);
    assert.equal(email.length, 0);
  }
});

test("the shared Sheet worker reports retry and confirmed write on the current review", async () => {
  const { createScoreSyncWorker } = require("./automaticCourseMarking");
  const { work, event, docs } = fixture();
  await work(event);
  const [jobPath, job] = Array.from(docs).find(([path]) => path.startsWith("automaticScoreSync/"));
  const ref = {
    id: "swahili-job",
    get: async () => ({ data: () => docs.get(jobPath) }),
    set: async fields => Object.assign(job, fields),
  };
  let offline = true;
  const worker = createScoreSyncWorker({
    config: () => ({ url: "https://example.test", token: "test" }),
    post: async () => {
      if (offline) throw new Error("offline");
      return { ok: true, text: async () => '{"ok":true,"mode":"upsert"}' };
    },
    db: {
      doc: path => ({ path, get: async () => ({ exists: docs.has(path), data: () => docs.get(path) }) }),
      batch: () => ({ set() {}, commit: async () => {} }),
      runTransaction: async action => action({
        get: async target => target.get(),
        set: ({ path }, fields) => Object.assign(docs.get(path), fields),
      }),
    },
  });
  await assert.rejects(worker({ data: { ref } }), /offline/);
  assert.equal(docs.get(job.reviewPath).sheetDelivery, "retrying");
  offline = false;
  await worker({ data: { ref } });
  assert.equal(docs.get(job.reviewPath).sheetDelivery, "synced");
  assert.equal(docs.get(job.reviewPath).emailDelivery, "sent");
});

test("publishes the Swahili mark for a German-primary dual learner", async () => {
  const { work, event, docs, email } = fixture({ program: "german", secondaryProgram: "swahili" });
  await work(event);
  const score = [...docs].find(([key]) => key.startsWith("scores/"))[1];
  assert.equal(score.program, "swahili");
  assert.equal(email.length, 1);
});


test("revised Day 8 never publishes the legacy key or the protected teacher key on learner-visible results", async () => {
  const { work, event, docs } = fixture({ lessonDoc: "day-8", workFields: { readingVersion: 2 } });
  await work(event);
  assert.equal(docs.get("swahiliTeacherReviews/uid_day-8").answerReference, null);
  assert.ok([...docs].some(([key]) => key.startsWith("scores/")));
});

test("a tutor revision keeps its numeric result without announcing a pass", async () => {
  const { work, event, docs, email } = fixture({ lessonDoc: "day-8", workFields: { readingVersion: 2 } });
  event.data.after.data().score = 75;
  await work(event);
  const score = [...docs].find(([key]) => key.startsWith("scores/"))[1];
  assert.equal(score.score, 75);
  assert.equal(score.resultStatus, "needs_revision");
  assert.equal(score.passed, false);
  assert.equal(score.outcome, "failed");
  assert.equal(email.length, 1);
  assert.doesNotMatch(email[0].announcement, /congratulations|passed/i);
});

test("a reviewed tutor result still passes at the threshold", async () => {
  const { work, event, docs } = fixture();
  event.data.after.data().status = "reviewed";
  event.data.after.data().score = 60;
  await work(event);
  assert.equal([...docs].find(([key]) => key.startsWith("scores/"))[1].passed, true);
});
