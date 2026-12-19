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
    if (++call === 2) response.writing = {task:2, grammar:1, vocabulary:4, clarity:4};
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
  records.set("learnerAiConsent/learner", {allowed:true,version:1});
  const db = { collection: name => ({doc: uid => ({get: async()=>({data:()=>records.get(name+"/"+uid)})})}), doc: ref, runTransaction: fn => fn({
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

test("Day 10 accepts complete semantic reading alternatives but not incorrect quantities", async () => {
  const base = workbook("day-10");
  const variants = [
    ["Juma anakwenda sokoni asubuhi kwa sababu anapata matunda na chakula.", "Juma ananunha maembe matatu, machungwa matano na mayai kumi.", "Juma analipa shilingi mia nne na hamsini.", "Juma anakaa karibu na dirisha kubwa.", "Juma anaomba kikombe cha kahawa na maji."],
    ["Juma ni mwanafunzi na anakwenda sokoni kupata matunda na chakula.", "Juma ananunua maembe matatu, machungwa matani na mayai kumi.", "Juma analipa shilingi mia nne na hamsini.", "Juma anakaa karibu na dirisha kubwa.", "Juma anaomba kikombe cha kahawa na maji."],
    ["Kwa sababu yeye alitaka kununua matunda na chakula.", "Juma ananunua maemba matatu, machungwa matano na mayai kumi.", "Juma analipa shilingi mia nne na hamsini sokoni.", "Juma anakaa karibu na dirisha kubwa.", "Juma anaomba kikombe cha kahawa na maji kahawani."],
  ];
  for (const [i, answers] of variants.entries()) {
    const work = {...base, writing:{response:"Una maparachichi? Naomba maparachichi manane na fungu moja la ndizi. Jumla ni shilingi ngapi? Tafadhali punguza bei."},
      readingAnswers:Object.fromEntries(answers.map((answer,j)=>["read-"+(j+1),answer])),
      listeningAnswers:{...base.listeningAnswers, "onion-quantity":i === 0 ? "Vitatu" : "Kimoja"}};
    const result=await assessSwahiliWorkbook(work,input=>{
      assert.equal(input.objective.length,0);
      return examiner(input);
    });
    assert.equal(result.audit.objectiveScore,i === 0 ? 100 : 90);
    assert.equal(result.score,i === 0 ? 90 : 85);
  }
  const wrong = {...base, writing:{response:"Naomba maparachichi."},
    readingAnswers:{...base.readingAnswers,"read-2":"Juma ananunua maembe matatu, machungwa manne na mayai kumi."}};
  const result = await assessSwahiliWorkbook(wrong,input=>{
    assert.equal(input.objective.length,1);
    const response=examiner(input); response.objective[0].correct=false; return response;
  });
  assert.equal(result.audit.objectiveScore,90);
});

test("Day 11 reconciles only reliable passing writing judgements, not failing or explicitly uncertain ones", async () => {
  const work={...workbook("day-11"),writing:{dialogue:"Mna madaftari makubwa? Hatuna, tuna madaftari madogo. Naomba madaftari madogo na kalamu mbili. Jumla ni shilingi ngapi? Pesa taslimu. Risiti, tafadhali."}};
  let calls=0;
  const result=await assessSwahiliWorkbook(work,input=>{
    const response=examiner(input);
    if (++calls===2) response.writing={task:5,grammar:2,vocabulary:5,clarity:4};
    return response;
  });
  assert.equal(calls,3);
  assert.equal(result.score,90);
  assert.equal(result.audit.reconciliation,"first_and_third");
  calls=0;
  const flagged=await assessSwahiliWorkbook(work,input=>{
    const response=examiner(input);
    if (++calls===1) response.requiresReview=true;
    return response;
  });
  assert.equal(flagged.reason,"uncertain_marking");
  assert.equal(calls,2);
});

test("Day 10 recovers a malformed evidence quote with one additional examiner", async () => {
  let calls=0;
  const work={...workbook("day-10"),writing:{response:"Ansante. Naomba maparachichi manane."}};
  const result=await assessSwahiliWorkbook(work,input=>{
    const response=examiner(input);
    if (++calls===1) response.evidence[0].quote="Asante";
    return response;
  });
  assert.equal(calls,3);
  assert.equal(result.audit.reconciliation,"second_and_third");
  assert.equal(result.score,90);
});

test("Day 8 marks the legacy classroom-code task with its three-question reference and no listening grade", async () => {
  const work={...workbook("day-8"),listeningTeacherLed:true,writing:{response:"Darasa letu ni namba kumi na mbili. Msimbo wetu ni 0123: sifuri, moja, mbili, tatu."}};
  const result=await assessSwahiliWorkbook(work,input=>{
    assert.match(input.writing[0].prompt,/classroom number.*contact code/);
    assert.equal(input.objective.length,0);
    return examiner(input);
  });
  assert.equal(result.score,90);
  assert.equal((await assessSwahiliWorkbook({...work,listeningAnswers:{unmapped:"yes"}},()=>{throw Error("unknown listening");})).reason,"missing_reference_or_work");
});

test("Day 8 revised 5+5 workbook uses its private versioned key; all choices are marked deterministically", async () => {
  const fakeRows = ids => Object.fromEntries(ids.map((id, i) => [id, { prompt: `Synthetic question ${id}`, answer: `Synthetic option ${i + 1}` }]));
  const key = {
    lessonId: "swahili-day-8", version: 2,
    reading: fakeRows(["read-1","read-2","read-3","read-4","read-5"]),
    listening: fakeRows(["listen-age-b","listen-sibling-age","listen-children","listen-first-child","listen-second-child"]),
  };
  const revised = {
    ...workbook("day-8"), readingAnswers: exactAnswers(key.reading), listeningAnswers: exactAnswers(key.listening),
    writing: {response:"Nina miaka thelathini. Nina ndugu watatu. Hii ni familia yangu."},
  };
  let reads = 0;
  let exams = 0;
  const examine = input => {
    exams++;
    assert.equal(input.objective.length, 0);
    assert.match(input.writing[0].prompt, /age and family/);
    return examiner(input);
  };
  const load = id => {
    reads++;
    assert.equal(id, "swahili-day-8-v2");
    return key;
  };
  const result = await assessSwahiliWorkbook(revised, examine, load);
  assert.equal(result.score, 90);
  assert.match(result.feedback, /10\/10/);
  assert.equal(result.audit.referenceVersion, 2);
  assert.equal(reads, 1);
  assert.equal(exams, 2);
  const markedWrong = {...revised, readingVersion:2, readingAnswers:{...revised.readingAnswers, "read-5":"Another option"}};
  assert.equal((await assessSwahiliWorkbook(markedWrong, examine, load)).score, 85);

  const never = () => { throw new Error("Do not grade incomplete or mismatched Day 8 work"); };
  for (const invalid of [
    {...revised, listeningAnswers: {}},
    {...revised, readingAnswers: {...revised.readingAnswers, "unmapped":"Old response"}},
    {...revised, assignmentVersion: 2, readingVersion: 1},
    {...revised, readingVersion: 1},
    {...revised, writing: {response: "x".repeat(4001)}},
  ]) assert.equal((await assessSwahiliWorkbook(invalid, never, never)).reason, "missing_reference_or_work");
  for (const badKey of [null, {...key, version:1}, {...key, lessonId:"swahili-day-9"}, {...key, listening:{}}]) {
    assert.equal((await assessSwahiliWorkbook(revised, never, () => badKey)).reason, "missing_reference_or_work");
  }
});

test("Day 6 short responses and Day 7 weak writing can receive a provisional failed assessment", async () => {
  const day6=workbook("day-6");
  const day7=workbook("day-7");
  for (const work of [
    {...day6,writing:{likes:"mchele",dislikes:"ugali",order:"nomabo"},readingAnswers:{...day6.readingAnswers,"read-order":"Samaki na kuku"}},
    {...day7,writing:{response:"Nataka maji. Ninapenda chai."},readingAnswers:{...day7.readingAnswers,"read-1":"chapati na chai","read-3":"juisi"},listeningAnswers:{...day7.listeningAnswers,meal:"Chapati na kuku",drink:"Chai",accept:"Ndiyo, anakubali kahawa"}}
  ]) {
    const result=await assessSwahiliWorkbook(work,input=>{
      const response=examiner(input);
      response.writing={task:2,grammar:2,vocabulary:3,clarity:3};
      response.objective=input.objective.map(({id})=>({id,correct:false}));
      return response;
    });
    assert.equal(result.reason,"failed_assessment");
    assert.equal(result.audit.writingScore,50);
    assert.equal(result.audit.objectiveScore,work.lessonId.endsWith("-6") ? 90 : 37.5);
    assert.ok(Number.isInteger(result.audit.score));
  }
});

test("Day 1 structured lists normalize punctuation and capitalization without changing wrong answers", async () => {
  const base=workbook("day-1");
  const result=await assessSwahiliWorkbook({...base,writing:{vowels:"a,e,i,o,u",syllables:"ba,be,bi,bo,bu",words:"maji,kiti,kitabu"},
    readingAnswers:{...base.readingAnswers,u:"wewe"},listeningAnswers:{...base.listeningAnswers,"listen-practice":"Mama","listen-vowels":"A,E,I,O,U"}},input=>{
    assert.equal(input.writing[0].exactListCorrect,true);
    assert.equal(input.writing[1].exactListCorrect,true);
    assert.equal(input.objective.length,2);
    const response=examiner(input); response.objective=input.objective.map(({id})=>({id,correct:false}));
    response.writing={task:5,grammar:5,vocabulary:5,clarity:5}; return response;
  });
  assert.equal(result.score,89);
});

test("staff regrade preserves original submission version and does not overwrite a tutor review", async () => {
  const initial={...workbook("day-11"),markingStatus:"needs_review",markingReason:"uncertain_marking"};
  const {db,records,path,reviewPath,event}=store(initial);
  const pending={...initial,markingStatus:"pending",markingReason:"",regradeForVersion:initial.submittedAt};
  records.set(path,pending);
  const retryEvent={...event,data:{before:event.data.after,after:{...event.data.after,data:()=>pending}}};
  let calls=0;
  const worker=createSwahiliAutomaticMarkingWorker({db,examine:input=>{calls++;return examiner(input);},serverTimestamp:()=>"timestamp"});
  await worker(retryEvent); await worker(retryEvent);
  assert.equal(calls,2);
  assert.equal(records.get(reviewPath).submissionVersion,"20:0");
  assert.equal(records.get(path).submittedAt.seconds,20);
  assert.equal(records.get(path).markingStatus,"completed");
  const prior={studentId:"learner",lessonId:initial.lessonId,submissionVersion:"20:0",score:75,markingMethod:"tutor"};
  const other=store(pending,prior);
  await createSwahiliAutomaticMarkingWorker({db:other.db,examine:()=>{throw Error("must not grade a reviewed submission");},serverTimestamp:()=>"timestamp"})(retryEvent);
  assert.deepEqual(other.records.get(other.reviewPath),prior);
});

test("malformed evidence never hides substantive review gates or failing marks", async () => {
  const cases = [
    response => { response.requiresReview = true; },
    response => { response.confidence = .79; },
    response => { response.writing = {task:3, grammar:2, vocabulary:3, clarity:3}; },
    response => { response.writing = {task:2, grammar:5, vocabulary:5, clarity:5}; },
    response => { delete response.confidence; },
    response => { response.objective = [{id:"unexpected", correct:true}]; },
  ];
  for (const change of cases) for (const malformedAt of [1,2]) {
    let calls=0;
    const result=await assessSwahiliWorkbook(workbook("day-11"),input=>{
      const response=examiner(input);
      if (++calls === malformedAt) {
        change(response);
        response.evidence[0].quote="not in the learner answer";
      }
      return response;
    });
    assert.equal(calls,2);
    assert.equal(result.reason,malformedAt===1?"uncertain_marking":"examiner_disagreement");
    assert.equal(result.score,undefined);
    const key=malformedAt===1?"first":"second";
    assert.equal(result.audit[key+"Validated"],false);
    assert.equal(result.audit[key].evidence[0].quote,"not in the learner answer");
    const retained=examiner({objective:[],writing:[{id:"dialogue",answer:"Naomba daftari."}]});
    change(retained);
    assert.equal(result.audit[key].requiresReview,retained.requiresReview);
    assert.equal(result.audit[key].confidence,retained.confidence);
    assert.deepEqual(result.audit[key].writing,retained.writing);
  }
});

test("malformed evidence cannot conceal objective disagreement or overall failure", async () => {
  const base=workbook("day-11");
  const work={...base,readingAnswers:{...base.readingAnswers,shop:"Wrong free text"}};
  let calls=0;
  const result=await assessSwahiliWorkbook(work,input=>{
    const response=examiner(input);
    if (++calls===1) {
      response.evidence[0].quote="invalid";
      response.objective[0].correct=false;
    }
    return response;
  });
  assert.equal(calls,2);
  assert.equal(result.reason,"uncertain_marking");
  assert.equal(result.score,undefined);
  const wrong=Object.fromEntries(Object.keys(base.readingAnswers).map(id=>[id,"A"]));
  const wrongListening=Object.fromEntries(Object.keys(base.listeningAnswers).map(id=>[id,"D"]));
  calls=0;
  const failed=await assessSwahiliWorkbook({...base,readingAnswers:wrong,listeningAnswers:wrongListening},input=>{
    const response=examiner(input);
    if (++calls===1) response.evidence[0].quote="invalid";
    return response;
  });
  assert.equal(calls,2);
  assert.equal(failed.reason,"uncertain_marking");
  assert.equal(failed.score,undefined);
});

test("third examiner cannot override safety gates or contradict objective decisions", async () => {
  for (const change of [
    r=>{r.requiresReview=true;},
    r=>{r.confidence=.79;},
    r=>{r.writing.task=2;},
    r=>{r.objective[0].correct=false;},
  ]) {
    let calls=0;
    const base=workbook("day-11");
    const work={...base,readingAnswers:{...base.readingAnswers,shop:"Dukani"}};
    const result=await assessSwahiliWorkbook(work,input=>{
      const r=examiner(input);
      if (++calls===1) r.evidence[0].quote="invalid";
      if (calls===3) change(r);
      return r;
    });
    assert.equal(calls,3);
    assert.equal(result.reason,"uncertain_marking");
    assert.equal(result.score,undefined);
    assert.ok(result.audit.third);
  }
});

test("settled Kiswahili results never invoke the examiner before publication", async () => {
  const work = workbook("day-11");
  const scope = { studentId: "learner", lessonId: work.lessonId, markingMethod: "automatic" };
  for (const [prior, status, reason] of [
    [{ ...scope, submissionVersion: "20:0", score: 90 }, "completed", ""],
    [{ ...scope, submissionVersion: "19:0", score: 60 }, "needs_review", "existing_result"],
    [{ ...scope, submissionVersion: "19:0", score: 30, markingMethod: "tutor" }, "needs_review", "existing_result"],
    [{ ...scope, submissionVersion: "20:0", score: 90, studentId: "other" }, "needs_review", "existing_result"],
  ]) {
    const { db, records, path, reviewPath, event } = store(work, prior);
    let calls = 0;
    const worker = createSwahiliAutomaticMarkingWorker({
      db, examine: input => { calls++; return examiner(input); }, serverTimestamp: () => "timestamp",
    });
    await worker(event);
    await worker(event);
    assert.equal(calls, 0);
    assert.equal(records.get(path).markingStatus, status);
    assert.equal(records.get(path).markingReason, reason);
    assert.equal(records.get(path).markingAttempts, work.markingAttempts);
    assert.deepEqual(records.get(reviewPath), prior);
    assert.equal([...records.keys()].some(key => key.startsWith("aiMarkingAudit/")), false);
  }
});

test("a newer attempt can still be marked after an older automatic fail", async () => {
  const work = workbook("day-11");
  const prior = { studentId: "learner", lessonId: work.lessonId, markingMethod: "automatic", submissionVersion: "19:0", score: 50 };
  const { db, records, path, reviewPath, event } = store(work, prior);
  let calls = 0;
  await createSwahiliAutomaticMarkingWorker({
    db, examine: input => { calls++; return examiner(input); }, serverTimestamp: () => "timestamp",
  })(event);
  assert.equal(calls, 2);
  assert.equal(records.get(path).markingStatus, "completed");
  assert.equal(records.get(reviewPath).submissionVersion, "20:0");
  assert.equal(records.get(reviewPath).score, 90);
});

test("a tutor result saved during AI marking still wins at publication", async () => {
  const work = workbook("day-11");
  const { db, records, path, reviewPath, event } = store(work);
  const tutor = { studentId: "learner", lessonId: work.lessonId, markingMethod: "tutor", submissionVersion: "20:0", score: 72 };
  await createSwahiliAutomaticMarkingWorker({
    db, examine: input => { records.set(reviewPath, tutor); return examiner(input); }, serverTimestamp: () => "timestamp",
  })(event);
  assert.deepEqual(records.get(reviewPath), tutor);
  assert.equal(records.get(path).markingStatus, "completed");
  assert.equal([...records.keys()].some(key => key.startsWith("aiMarkingAudit/")), false);
});

test("Kiswahili withdrawal prevents both examiner calls and preserves manual review", async () => {
  const { db, records, path, reviewPath, event } = store(workbook("day-11"));
  records.set("learnerAiConsent/learner", {allowed:false,version:1});
  let calls = 0;
  const worker = createSwahiliAutomaticMarkingWorker({
    db, examine: () => { calls++; }, serverTimestamp: () => "timestamp"
  });
  await worker(event);
  assert.equal(calls,0);
  assert.equal(records.get(path).markingStatus,"needs_review");
  assert.equal(records.get(path).markingReason,"tutor_review_requested");
  assert.equal(records.has(reviewPath),false);
});

test("Day 15 uses the matching legacy or revised answer sheet", async () => {
  const { resolveDayFourAnswerReference } = require("./swahiliResults");
  const ref = references["swahili-day-15"];
  const legacy = resolveDayFourAnswerReference("swahili-day-15");
  assert.equal(legacy.version, 1);
  assert.equal(Object.keys(legacy.reading).length, 3);
  assert.equal(legacy.listening, undefined);
  const revised = resolveDayFourAnswerReference("swahili-day-15", undefined, 2);
  assert.equal(revised.version, 2);
  assert.equal(Object.keys(revised.reading).length, 5);
  assert.equal(Object.keys(revised.listening).length, 5);
  assert.equal(resolveDayFourAnswerReference("swahili-day-15", undefined, 99), null);
  const work = {...workbook("day-15"), contentVersion:2, writing:{response:ref.writing.Kuandika}};
  const result = await assessSwahiliWorkbook(work, input => {
    assert.equal(input.objective.length, 0);
    return examiner(input);
  });
  assert.equal(result.score, 90);
  assert.equal(result.audit.referenceVersion, 2);
  const wrongChoice = {...work, listeningAnswers:{...work.listeningAnswers, "daily-v2-listen-3":"Saa sita mchana."}};
  assert.equal((await assessSwahiliWorkbook(wrongChoice, input => {
    assert.equal(input.objective.length, 0);
    return examiner(input);
  })).score, 85);
  const oldWork = {...work, contentVersion:undefined, readingAnswers:exactAnswers(legacy.reading), listeningAnswers:{}};
  assert.equal((await assessSwahiliWorkbook(oldWork, examiner)).audit.referenceVersion, 1);
  assert.equal((await assessSwahiliWorkbook({...work,listeningAnswers:{}}, () => { throw Error("incomplete"); })).reason, "missing_reference_or_work");
});
