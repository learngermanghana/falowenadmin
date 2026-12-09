const assert = require("node:assert/strict");
const { test } = require("node:test");
const { assessSwahiliWorkbook, createSwahiliAutomaticMarkingWorker } = require("./swahiliAutomaticMarking");
const references = require("./swahili-answers.json");

const exactAnswers = object => Object.fromEntries(Object.entries(object || {}).map(([id, item]) => [id, item.answer]));
function workbook(lessonDoc) {
  const lessonId = "swahili-" + lessonDoc;
  const ref = references[lessonId];
  return {
    lessonId, program: "swahili", studentId: "learner", userId: "learner", status: "submitted",
    readingAnswers: exactAnswers(ref.reading), listeningAnswers: exactAnswers(ref.listening),
    writing: lessonDoc === "b1-day-26" ? { essay: "Nilisafiri kwa basi." } : { dialogue: "Naomba daftari." },
    submittedAt: { seconds: 20, nanoseconds: 0 }, autoMarkingContract: "swahili-workbook-v1", markingStatus: "pending",
  };
}

const examiner = ({ objective, writing }) => ({
  confidence: .96, requiresReview: false,
  objective: objective.map(({ id }) => ({ id, correct: true })),
  writing: { task: 4, grammar: 4, vocabulary: 4, clarity: 4 },
  evidence: writing.map(({ id, answer }) => ({ id, quote: answer })),
  feedback: "Umetumia Kiswahili kwa uwazi.",
});

test("scores a validated A1 and B1 submission against the canonical key and two examiners", async () => {
  for (const lesson of ["day-11", "b1-day-26"]) {
    let calls = 0;
    const result = await assessSwahiliWorkbook(workbook(lesson), input => {
      calls++;
      assert.equal(input.objective.length, 0);
      assert.equal(input.level, lesson.startsWith("b1") ? "B1" : "A1");
      return examiner(input);
    });
    assert.equal(calls, 2);
    assert.equal(result.score, 90);
    assert.ok(result.audit.referenceVersion);
  }
});

test("missing evidence, unsupported levels, incorrect choices and examiner disagreement do not release unsafe grades", async () => {
  const work = workbook("day-11");
  const noExaminer = () => { throw new Error("Should not ask AI"); };
  assert.equal((await assessSwahiliWorkbook({ ...work, listeningAnswers: {} }, noExaminer)).reason, "missing_reference_or_work");
  assert.equal((await assessSwahiliWorkbook({ ...work, lessonId: "swahili-b2-day-1" }, noExaminer)).reason, "missing_reference_or_work");
  assert.equal((await assessSwahiliWorkbook({ ...work, readingAnswers: { ...work.readingAnswers, shop: "A" } }, examiner)).score, 85);
  let call = 0;
  const disagree = input => {
    const response = examiner(input);
    if (++call === 2) response.writing.grammar = 1;
    return response;
  };
  assert.equal((await assessSwahiliWorkbook(work, disagree)).reason, "examiner_disagreement");
});

function store(initial, previousReview) {
  const path = "users/learner/swahiliLessons/day-11";
  const reviewPath = "swahiliTeacherReviews/learner_day-11";
  const records = new Map([[path, initial], ...(previousReview ? [[reviewPath, previousReview]] : [])]);
  const ref = path => ({ path });
  const snapshot = (path, data) => ({ ref: ref(path), data: () => data });
  const db = { doc: ref, runTransaction: fn => fn({
    get: async target => snapshot(target.path, records.get(target.path)),
    set(target, value, options) {
      records.set(target.path, options?.merge ? { ...records.get(target.path), ...value } : value);
    },
  }) };
  return { db, records, path, reviewPath,
    event: { data: { after: snapshot(path, initial) }, params: { uid: "learner", lessonDoc: "day-11" } } };
}

test("publishes once through the existing review document and ignores duplicate or obsolete events", async () => {
  const { db, records, path, reviewPath, event } = store(workbook("day-11"));
  let calls = 0;
  const worker = createSwahiliAutomaticMarkingWorker({
    db, examine: input => { calls++; return examiner(input); }, serverTimestamp: () => "timestamp",
  });
  await worker(event);
  await worker(event);
  assert.equal(calls, 2);
  assert.equal(records.get(path).markingStatus, "completed");
  assert.equal(records.get(reviewPath).score, 90);
  assert.equal(records.get(reviewPath).markingMethod, "automatic");
  assert.equal(records.get(reviewPath).submissionVersion, "20:0");
  assert.equal([...records.keys()].filter(key => key.startsWith("aiMarkingAudit/")).length, 1);
});

test("keeps a tutor decision and does not publish a superseded attempt", async () => {
  const first = workbook("day-11");
  const previous = { studentId: "learner", lessonId: first.lessonId, submissionVersion: "19:0", score: 85 };
  const { db, records, path, reviewPath, event } = store(first, previous);
  const worker = createSwahiliAutomaticMarkingWorker({ db, examine: examiner, serverTimestamp: () => "timestamp" });
  await worker(event);
  assert.equal(records.get(path).markingReason, "existing_result");
  assert.deepEqual(records.get(reviewPath), previous);

  const next = store(first);
  await createSwahiliAutomaticMarkingWorker({
    db: next.db, examine: input => {
      next.records.set(next.path, { ...first, submittedAt: { seconds: 21 } });
      return examiner(input);
    }, serverTimestamp: () => "timestamp",
  })(next.event);
  assert.equal(next.records.has(next.reviewPath), false);
  assert.equal(next.records.get(next.path).markingStatus, "pending");
});

test("retries transport failures once, then raises a marking issue without a score", async () => {
  const { db, records, path, reviewPath, event } = store(workbook("day-11"));
  const worker = createSwahiliAutomaticMarkingWorker({
    db, examine: () => { throw Object.assign(new Error("Unavailable"), { statusCode: 503 }); },
    serverTimestamp: () => "timestamp",
  });
  await assert.rejects(worker(event), /Unavailable/);
  assert.equal(records.get(path).markingStatus, "pending");
  await worker(event);
  assert.equal(records.get(path).markingStatus, "needs_review");
  assert.equal(records.get(path).markingAttempts, 2);
  assert.equal(records.has(reviewPath), false);
});

test("Day 13 uses the exact versioned reading key and never mixes old and new attempts", async () => {
 const ref=references["swahili-day-13"];
 for (const contentVersion of [3,4]) {
  const reading=contentVersion===3?ref.legacyReading:ref.reading;
  const work={...workbook("day-13"),contentVersion,readingAnswers:exactAnswers(reading),writing:{response:"Ninaamka saa kumi na mbili asubuhi."}};
  const result=await assessSwahiliWorkbook(work,input=>{assert.equal(input.objective.length,0);return examiner(input);});
  assert.equal(result.score,90);
  assert.equal(result.audit.referenceVersion,contentVersion);
  const mixed={...work,readingAnswers:exactAnswers(contentVersion===3?ref.reading:ref.legacyReading)};
  assert.equal((await assessSwahiliWorkbook(mixed,()=>{throw Error("must not mark mixed versions");})).reason,"missing_reference_or_work");
 }
});
