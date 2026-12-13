import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { parseStudioTranscript, formatStudioTranscript, sameSpokenTranscript, assembleListeningExam , repairStudioTranscript, repairUnlabelledStudioLines, splitLongStudioSpeech } from "../src/utils/hoerenAudio.js";
import { validateDraftQuestions } from "../src/utils/hoerenQuestions.js";
import { inspectHoerenDraft } from "../src/utils/hoerenDraftQuality.js";
import { buildStudioSpeechPlan, sceneVoiceKey, assemblyScenePlan } from "../src/utils/hoerenSpeechPlan.js";
import { assignGoetheSpeakers, suggestRecordingScene } from "../src/utils/hoerenProductionDefaults.js";
import { prepareSavedBatchTranscript,shouldGenerateBatchAudio } from "../src/utils/hoerenBatchWorkflow.js";

const require = createRequire(import.meta.url);
const { EXAM_PROFILES, getExamProfile, buildExamPrompt } = require("../functions/hoerenExamProfiles.js");
const { validateQuestionSet, extractLessonDraft, questionInstructions } = require("../functions/hoerenQuestions.js");
const {
  MODELS, LIMITS, ownerUid, isStudioOwner, validateSpeechRequest, validateSceneRequest,
  validateScriptRequest, extractAudio, extractScript, describeGoogleRejection, reserveUsage, settleUsage,
} = require("../functions/hoerenStudioApi.js");

function fakeWav() {
  const bytes = new Uint8Array(48);
  const view = new DataView(bytes.buffer);
  bytes.set([82,73,70,70],0); view.setUint32(4,40,true);
  bytes.set([87,65,86,69,102,109,116,32],8);
  view.setUint32(16,16,true); view.setUint16(20,1,true);
  view.setUint16(22,1,true); view.setUint32(24,24000,true);
  view.setUint32(28,48000,true); view.setUint16(32,2,true);
  view.setUint16(34,16,true);
  bytes.set([100,97,116,97],36); view.setUint32(40,4,true);
  bytes.set([1,0,2,0],44);
  return bytes;
}
test("owner-only requires explicit configured UID (fail closed)", () => {
  assert.equal(ownerUid({}, {}), "");
  assert.equal(ownerUid({ ai_studio: { owner_uid: "abc" } }, {}), "abc");
  assert.equal(ownerUid({}, { HOEREN_STUDIO_OWNER_UID: "mine" }), "mine");
});
test("only the approved Firebase owner UID passes server auth", () => {
  assert.equal(isStudioOwner("unrelated-user", {}, {}), false);
  assert.equal(isStudioOwner("different-uid", {}, { HOEREN_STUDIO_OWNER_UID: "different-uid" }), true);
});
test("Gemini model ids and request quotas are explicit", () => {
  assert.equal(MODELS.lite, "gemini-3.8-flash-lite-tts");
  assert.equal(MODELS.flash, "gemini-3.8-flash-tts");
  assert.deepEqual(LIMITS, { script: 20, speech: 72 });
});
test("speech requests strictly limit paid generation inputs", () => {
  assert.deepEqual(validateSpeechRequest({ text: "Guten Tag!", speaker: "B", engine: "flash" }), {
    text: "Guten Tag!", speaker: "B", engine: "flash", voice: "Puck",
  });
  assert.throws(() => validateSpeechRequest({ text: "x".repeat(321) }), /320/);
  assert.throws(() => validateSpeechRequest({ text: "Hello", engine: "unknown" }), /engine/);
  assert.throws(() => validateSpeechRequest({ text: "[PAUSE 3]" }), /Pause/);
  assert.throws(() => validateScriptRequest({ mode: "goethe", level: "C2", type: "dialogue", topic: "Hallo" }), /Teil/);
  assert.equal(validateSpeechRequest({ text: "Guten Tag", speaker: "C" }).speaker, "C");
  assert.equal(validateSpeechRequest({ text: "Guten Tag", speaker: "D" }).speaker, "D");
});
test("Goethe-style editable transcript parses exact pauses and voices", () => {
  assert.deepEqual(parseStudioTranscript("A: Hallo\n[PAUSE 3]\nB: Guten Tag"), [
    { type: "speech", speaker: "A", text: "Hallo" },
    { type: "pause", seconds: 3 },
    { type: "speech", speaker: "B", text: "Guten Tag" },
  ]);
  assert.equal(parseStudioTranscript("Eine kurze Ansage.")[0].speaker, "A");
  assert.throws(() => parseStudioTranscript("[PAUSE 50]"), /Pauses/);
});
test("inline A2 Teil 3 pauses are separated without billable speech clips", () => {
  const lines = parseStudioTranscript(
    "A: Hören Teil Drei. [PAUSE 3]\nA: Beispiel. Wo treffen sich Anna und Ben?\nB: Im Buchladen.\nA: [PAUSE 3]\nA: Nummer eins. Was möchte der Kunde?\nB: Drei Brötchen."
  );
  assert.deepEqual(lines.map(line => line.type === "pause" ? "pause" : line.speaker),
    ["A", "pause", "A", "B", "pause", "A", "B"]);
  assert.ok(lines.every(line => line.type !== "speech" || !line.text.includes("[PAUSE")));
  assert.equal(lines.filter(line => line.type === "speech").length, 5);
});
test("clip assembler produces valid WAV and repeats without another request", async () => {
  const blob = assembleListeningExam(
    parseStudioTranscript("A: Hallo\n[PAUSE 1]\nB: Ja"),
    [fakeWav(), fakeWav()],
    { repeats: 2, lineGap: 0, repeatGap: 2 },
  );
  const audio = new Uint8Array(await blob.arrayBuffer());
  assert.equal(String.fromCharCode(...audio.slice(0,4)), "RIFF");
  assert.equal(String.fromCharCode(...audio.slice(8,12)), "WAVE");
  // Two tiny clips x two passes + (1s pause x twice) + 2s replay gap.
  assert.equal(audio.length, 44 + (4 * 4) + (24000 * 2 * 4));
});
test("complete Goethe dialogue batches into one call per pause-delimited scene", () => {
  const source = ["A: Hören Teil Drei. Fünf kurze Gespräche.", "[PAUSE 3]", "A: Nummer eins.", "A: Wo ist das Obst?", "B: Links.", "A: Danke.", "[PAUSE 3]", "A: Nummer zwei.", "A: Wann schließen Sie?", "B: Um acht."].join("\n");
  const parsed = parseStudioTranscript(source);
  const plan = buildStudioSpeechPlan(parsed);
  const scenes = plan.filter(item => item.type === "speech");
  assert.equal(parsed.filter(item => item.type === "speech").length, 8);
  assert.equal(scenes.length, 3);
  assert.equal(scenes[1].turns.length, 4);
  assert.deepEqual(assemblyScenePlan(plan).filter(item => item.type === "pause").map(item => item.seconds), [3,3]);
  const key = sceneVoiceKey("lite", scenes[1]);
  assert.equal(key, sceneVoiceKey("lite", { turns: [...scenes[1].turns] }));
  assert.notEqual(key, sceneVoiceKey("flash", scenes[1]));
  const blob = assembleListeningExam(assemblyScenePlan(plan), scenes.map(() => fakeWav()), { repeats: 1, lineGap: 0 });
  assert.ok(blob.size > 44);
});

test("scene API enforces at most two voices and 520 characters", () => {
  assert.deepEqual(validateSceneRequest({ turns: [{ speaker: "A", text: "Hallo" }, { speaker: "B", text: "Guten Tag" }], engine: "lite" }), {
    engine: "lite", turns: [
      { text: "Hallo", speaker: "A", voice: "Kore" },
      { text: "Guten Tag", speaker: "B", voice: "Puck" },
    ],
  });
  assert.throws(() => validateSceneRequest({ turns: ["A", "B", "C"].map(speaker => ({ speaker, text: "Hallo" })) }), /two voices/);
  assert.throws(() => validateSceneRequest({ turns: [{ speaker: "A", text: "x".repeat(300) }, { speaker: "B", text: "x".repeat(300) }] }), /520/);
  assert.throws(() => validateSceneRequest({ turns: [{ speaker: "A", text: "[PAUSE 3]" }] }), /Pause/);
});

test("Google REST audio and script are checked before accepting a response", () => {
  const bytes = fakeWav();
  assert.equal(extractAudio({ steps: [{ type: "model_output", content: [{ type: "audio", data: Buffer.from(bytes).toString("base64") }] }] }).size, bytes.length);
  assert.throws(() => extractAudio({ steps: [] }), /did not return audio/);
  assert.equal(extractScript({ candidates: [{ content: { parts: [{ text: "A: Guten Tag" }] } }] }), "A: Guten Tag");
  assert.throws(() => extractScript({ candidates: [] }), /empty/);
});

test("all official Hören Teil/Aufgabe selections are configured", () => {
  for (const [level, count] of Object.entries({ A1: 3, A2: 4, B1: 4, B2: 4, C1: 4, C2: 3 })) {
    assert.equal(Object.keys(EXAM_PROFILES[level]).length, count);
  }
  const profile = getExamProfile("C1", "1");
  assert.equal(profile.label, "Podcast · Buch 1/2/3");
  assert.equal(profile.repeats, 1);
  assert.equal(profile.questionCount, 6);
  assert.equal(profile.kind, "multiple-choice");
  assert.equal(validateScriptRequest({ level: "C1", part: "1", type: "podcast", topic: "Drei Bücher" }).profile, profile);
  assert.throws(() => validateScriptRequest({ level: "C1", part: "1", type: "telephone", topic: "Drei Bücher" }), /does not match/);
  assert.equal(getExamProfile("C2", "4"), null);
  const prompt = buildExamPrompt(profile, "Neue Romane", questionInstructions(profile.kind, profile.questionCount));
  assert.match(prompt, /Buch 1/);
  assert.match(prompt, /exactly 6 objects/);
  assert.match(prompt, /once|Einmaliges/);
});
test("C1 Buch 1/2/3 matching requires six evidence-backed choices", () => {
  const script = "A: Erstes Buch ist ein Roman über eine Forschungsreise. Zweites Buch erzählt von historischen Häfen. Drittes Buch erklärt den Klimawandel.";
  const names = ["Buch 1 – Reise", "Buch 2 – Häfen", "Buch 3 – Klima"];
  const fragments = ["Erstes Buch ist ein Roman", "Zweites Buch erzählt von historischen Häfen", "Drittes Buch erklärt den Klimawandel"];
  const questions = Array.from({ length: 6 }, (_, i) => ({
    question: "Welches Buch passt zur Aussage Nummer " + (i + 1) + "?",
    options: names,
    correctIndex: i % 3,
    evidence: fragments[i % 3],
  }));
  assert.equal(validateQuestionSet({ script, kind: "multiple-choice", questions, expectedCount: 6 }).length, 6);
  assert.equal(validateDraftQuestions({ script, kind: "multiple-choice", questions, expectedCount: 6 }).length, 6);
  assert.throws(() => validateQuestionSet({ script, kind: "multiple-choice", questions: questions.slice(0, 5), expectedCount: 6 }), /Exactly 6/);
  const result = { candidates: [{ content: { parts: [{ text: JSON.stringify({ script, kind: "multiple-choice", questions }) }] } }] };
  assert.equal(extractLessonDraft(result, 6).questions.length, 6);
  assert.throws(() => extractLessonDraft(result, 5), /Exactly 5/);
});

test("Course Book mode accepts any supported level with manually selected multiple choice", () => {
  const request = validateScriptRequest({ mode: "course", level: "B2", type: "interview", topic: "Arbeit und Beruf", kind: "multiple-choice" });
  assert.equal(request.mode, "course");
  assert.equal(request.profile, null);
  assert.equal(request.kind, "multiple-choice");
  const legacy = validateScriptRequest({ level: "A1", type: "dialogue", topic: "Bus fahren" });
  assert.equal(legacy.mode, "course");
  assert.throws(() => validateScriptRequest({ mode: "something", level: "A1", topic: "Bus fahren" }), /Course Book/);
});

test("Goethe mode locks the correct question kind and task profile", () => {
  const profile = getExamProfile("C1", "1");
  assert.equal(validateScriptRequest({ mode: "goethe", level: "C1", part: "1", type: "podcast", topic: "Bücher", kind: "richtig-falsch" }).kind, profile.kind);
  assert.throws(() => validateScriptRequest({ mode: "goethe", level: "C1", type: "dialogue", topic: "Bücher" }), /Teil/);
  assert.equal(getExamProfile("C2", "3").questionCount, 10);
});

test("question review warnings do not block audio generation", () => {
  const p = getExamProfile("C1", "1");
  const script = "A: Buch eins ist ein spannender Roman über Wetter. Buch zwei ist eine Studie über Städte. Buch drei ist ein Essay über den Wald.";
  const options = ["Buch 1 – Wetter", "Buch 2 – Städte", "Buch 3 – Wald"];
  const evidence = ["Buch eins ist ein spannender Roman", "Buch zwei ist eine Studie", "Buch drei ist ein Essay"];
  const questions = Array.from({length: 6}, (_,i) => ({
    question: "Welches Buch beschreibt Aussage Nummer " + (i+1) + "?",
    options, correctIndex: i % 3, evidence: evidence[i % 3],
  }));
  const good = inspectHoerenDraft({mode:"goethe",script,kind:"multiple-choice",questions,expectedCount:6,profile:p,questionScript:script});
  assert.equal(good.errors.length,0);
  assert.equal(good.readyForVoice,true);
  const badCount = inspectHoerenDraft({mode:"goethe",script,kind:"multiple-choice",questions:questions.slice(0,5),expectedCount:6,profile:p,questionScript:script});
  assert.equal(badCount.readyForVoice,true);
  assert.match(badCount.warnings.join(" "), /6/);
  const badChoices=questions.map(q=>({...q,options:["Roman","Sachbuch","Essay"]}));
  const invalid = inspectHoerenDraft({mode:"goethe",script,kind:"multiple-choice",questions:badChoices,expectedCount:6,profile:p,questionScript:script});
  assert.match(invalid.warnings.join(" "), /Buch 1/);
  const changed = inspectHoerenDraft({mode:"goethe",script:script+" Extra.",kind:"multiple-choice",questions,expectedCount:6,profile:p,questionScript:script});
  assert.equal(changed.readyForVoice,true);
});

test("Course Book recording can be generated as audio-only, without published questions", () => {
  const draft = inspectHoerenDraft({mode:"course",script:"A: Hallo, heute sprechen wir über Reisen und den Fahrplan im Bahnhof.",kind:"richtig-falsch",questions:[]});
  assert.equal(draft.readyForVoice,true);
  assert.ok(draft.warnings.some(w=>/five reviewed questions/.test(w)));
});


test("pasted comma-separated transcript autoformats without changing spoken text", () => {
  const pasted = "A: Hallo Leon?,B: Ja, gerne.,[PAUSE 3],A: Bis bald.";
  const formatted = formatStudioTranscript(pasted);
  assert.equal(formatted, "A: Hallo Leon?\nB: Ja, gerne.\n[PAUSE 3]\nA: Bis bald.");
  assert.equal(parseStudioTranscript(pasted).filter(line => line.type === "speech").length, 3);
  assert.equal(sameSpokenTranscript(pasted, formatted), true);
  assert.equal(sameSpokenTranscript(pasted, formatted.replace("Bis bald", "Bis morgen")), false);
});

test("long Goethe recordings permit up to 36 speech segments", () => {
  const script = Array.from({ length: 25 }, (_, i) => `${i % 2 ? "B" : "A"}: Satz ${i + 1}.`).join("\n");
  const result = inspectHoerenDraft({ script, kind: "multiple-choice", mode: "course" });
  assert.equal(result.errors.length, 0);
  const tooLong = Array.from({ length: 37 }, (_, i) => `A: Satz ${i + 1}.`).join("\n");
  assert.match(inspectHoerenDraft({ script: tooLong, kind: "multiple-choice" }).errors.join(" "), /36 spoken segments/);
});


test("autoformat preserves commas in spoken comparisons and line-separated turns", () => {
  const spoken = "A: Wir vergleichen Modell A: günstig, B: schnell und C: leise.";
  assert.equal(formatStudioTranscript(spoken), spoken);
  assert.deepEqual(parseStudioTranscript(spoken).map(line => line.text), ["Wir vergleichen Modell A: günstig, B: schnell und C: leise."]);
  const separate = "A: Guten Tag,\nB: Hallo!";
  assert.equal(formatStudioTranscript(separate), separate);
  assert.equal(parseStudioTranscript(separate)[0].text, "Guten Tag,");
  assert.equal(sameSpokenTranscript(separate, separate.replace("Tag,", "Tag")), false);
  const pasted = "A: Guten Tag.,B: Hallo!,[PAUSE 3],A: Bis morgen.";
  assert.equal(formatStudioTranscript(pasted), "A: Guten Tag.\nB: Hallo!\n[PAUSE 3]\nA: Bis morgen.");
  const ambiguous = "A: Wähle A: günstig, B: schnell";
  assert.equal(formatStudioTranscript(ambiguous), ambiguous);
});

test("pasted transcript delimiters accept spaces and tabs without joining speakers", () => {
  for (const separator of [", ", ",\t", ", \t"]) {
    const turns = `A: Hallo.${separator}B: Guten Tag.`;
    assert.equal(formatStudioTranscript(turns), "A: Hallo.\nB: Guten Tag.");
    assert.deepEqual(parseStudioTranscript(turns), [
      { type: "speech", speaker: "A", text: "Hallo." },
      { type: "speech", speaker: "B", text: "Guten Tag." },
    ]);
    assert.equal(sameSpokenTranscript(turns, "A: Hallo.\nB: Guten Tag."), true);

    const pauseTurn = `[PAUSE 3]${separator}A: Bis bald.`;
    assert.equal(formatStudioTranscript(pauseTurn), "[PAUSE 3]\nA: Bis bald.");
    assert.deepEqual(parseStudioTranscript(pauseTurn), [
      { type: "pause", seconds: 3 },
      { type: "speech", speaker: "A", text: "Bis bald." },
    ]);

    const toPause = `A: Hallo.${separator}[PAUSE 3]`;
    assert.equal(formatStudioTranscript(toPause), "A: Hallo.\n[PAUSE 3]");
  }
});

test("comma delimiters never consume newlines or reassign spoken comparison text", () => {
  const alreadySplit = "A: Guten Tag,\nB: Hallo!";
  assert.equal(formatStudioTranscript(alreadySplit), alreadySplit);
  assert.equal(formatStudioTranscript("A: Hallo.,\nB: Guten Tag."), "A: Hallo.,\nB: Guten Tag.");
  assert.equal(formatStudioTranscript("[PAUSE 3],\nA: Bis bald."), "[PAUSE 3],\nA: Bis bald.");
  const comparison = "A: Modell A: günstig, B: schnell und C: leise.";
  assert.equal(formatStudioTranscript(comparison), comparison);
  assert.deepEqual(parseStudioTranscript(comparison).map(line => line.speaker), ["A"]);
  const comparisonTab = "A: Modell A: günstig,\tB: schnell.";
  assert.equal(formatStudioTranscript(comparisonTab), comparisonTab);
});

test("pasted exam narration is repaired without changing already formatted speech", () => {
  const pasted = ["Hören Teil 3.", "Nummer 1.", "A: Hallo.", "[PAUSE 3],Nummer 2.", "B: Guten Tag."].join("\n");
  const cleaned = repairStudioTranscript(pasted);
  assert.match(cleaned, /^A: Hören Teil 3\./);
  assert.ok(cleaned.includes("\nA: Nummer 1."));
  assert.ok(cleaned.includes("\n[PAUSE 3]\nA: Nummer 2."));
  assert.equal(parseStudioTranscript(cleaned).filter(x => x.type === "speech").length, 5);
  assert.equal(repairStudioTranscript("A: Wir vergleichen Modell A: günstig, B: schnell."), "A: Wir vergleichen Modell A: günstig, B: schnell.");
});


test("AI Studio quota refresh is actionable and script budget allows corrections", () => {
  const api = readFileSync(new URL("../functions/hoerenStudioApi.js", import.meta.url), "utf8");
  const page = readFileSync(new URL("../src/pages/HoerenStudioPage.jsx", import.meta.url), "utf8");
  assert.match(api, /script: 20, speech: 72/);
  assert.match(page, /onClick=\{\(\) => reloadStatus\(true\)\}/);
  assert.match(page, /refreshingQuota \? "Refreshing quota…"/);
  assert.match(page, /refreshing does not grant extra credits/);
});

test("free transcript repair labels written-number Goethe introductions", () => {
  const original = ["Hören Teil Drei. Fünf kurze Gespräche.", "Sie hören jeden Text einmal.", "A: Guten Tag.", "B: Hallo.", "[PAUSE 3]", "Nummer 2.", "A: Modell A: günstig, B: schnell."].join("\n");
  const fixed = repairUnlabelledStudioLines(original);
  assert.ok(fixed.startsWith("A: Hören Teil Drei. Fünf kurze Gespräche.\nA: Sie hören jeden Text einmal."));
  assert.ok(fixed.includes("\nA: Nummer 2.\n"));
  assert.ok(fixed.includes("A: Modell A: günstig, B: schnell."));
  assert.doesNotThrow(() => parseStudioTranscript(fixed));
  assert.equal(repairUnlabelledStudioLines(fixed), fixed);
});


test("written Teil numbers and comma-separated example narration are accepted automatically", () => {
  const source = "Hören Teil Drei. Fünf kurze Gespräche.\nA: Sie hören jeden Text einmal.,Beispiel.\nA: Wo sind die Tomaten?\nB: In Gang vier.\n[PAUSE 3],Nummer Eins.\nA: Diese Jacke ist zu klein.\nEnde von Hören Teil Drei.";
  const lines = parseStudioTranscript(source);
  assert.equal(lines[0].text, "Hören Teil Drei. Fünf kurze Gespräche.");
  assert.ok(lines.some(line => line.text === "Beispiel."));
  assert.ok(lines.some(line => line.text === "Nummer Eins."));
  assert.equal(lines.filter(line => line.type === "pause").length, 1);
  assert.equal(lines.find(line => line.speaker === "B").text, "In Gang vier.");
  assert.equal(sameSpokenTranscript(source, repairUnlabelledStudioLines(source)), true);
});


test("stale transcript blocks answer-key download but leaves audio exports available", () => {
  const source = readFileSync(new URL("../src/pages/HoerenStudioPage.jsx", import.meta.url), "utf8");
  assert.match(source, /questions\.length && !reviewedQuestions\.error && questionsMatchScript \? <button/);
  assert.match(source, /Answer-key download is locked because the transcript has changed/);
  assert.match(source, /onClick=\{downloadMp3\}/);
  assert.match(source, /Download WAV/);
});


test("A2 Hören Teil 3 prompts require distinct speakers and quality warns on a single voice", () => {
  const profile = getExamProfile("A2", "3");
  const prompt = buildExamPrompt(profile, "Einkaufen", "Return valid questions");
  assert.match(prompt, /B: and C: speak the conversation/);
  const script = "A: Nummer eins.\nA: Hallo, wo ist der Bahnhof?\nA: Gehen Sie geradeaus bis zur Ampel.\n[PAUSE 3]\nA: Nummer zwei.\nA: Wie teuer ist die Jacke?\nA: Sie kostet vierzig Euro.";
  const report = inspectHoerenDraft({script,kind:"multiple-choice",questions:[],expectedCount:5,profile,mode:"goethe"});
  assert.ok(report.warnings.some(w => /task speakers/i.test(w)));
});

test("failed generation refunds exactly once, while success consumes a credit", async () => {
  const records = new Map();
  let nextId = 0;
  const makeRef = id => ({
    id,
    collection: () => ({ doc: () => makeRef("attempt-" + (++nextId)) }),
  });
  const db = {
    collection: () => ({ doc: id => makeRef("usage-" + id) }),
    runTransaction: async work => {
      const mutations = [];
      const transaction = {
        get: async ref => ({
          exists: records.has(ref.id),
          data: () => records.get(ref.id),
        }),
        set: (ref, data, options) => mutations.push(() => records.set(ref.id, {
          ...(options?.merge ? records.get(ref.id) : {}),
          ...data,
        })),
        create: (ref, data) => mutations.push(() => {
          if (records.has(ref.id)) throw new Error("Duplicate reservation");
          records.set(ref.id, data);
        }),
        update: (ref, data) => mutations.push(() => records.set(ref.id, {
          ...records.get(ref.id), ...data,
        })),
      };
      const value = await work(transaction);
      mutations.forEach(mutate => mutate());
      return value;
    },
  };
  const first = await reserveUsage(db, "owner", "speech");
  const usage = () => records.get(first.usage.id).speech;
  assert.equal(usage(), 1);
  await settleUsage(db, first, false);
  assert.equal(usage(), 0);
  await settleUsage(db, first, false);
  assert.equal(usage(), 0);
  const second = await reserveUsage(db, "owner", "speech");
  await settleUsage(db, second, true);
  assert.equal(usage(), 1);
  await settleUsage(db, second, false);
  assert.equal(usage(), 1);
});

test("A1 adult exam templates match the three listening-part counts and response types", () => {
  assert.deepEqual([1,2,3].map(part => {
    const p = getExamProfile("A1",part);
    return [p.questionCount,p.kind,p.repeats];
  }), [[6,"multiple-choice",2],[4,"richtig-falsch",1],[5,"multiple-choice",2]]);
  assert.equal(validateScriptRequest({ mode:"goethe",level:"A1",part:"2",type:"announcement",topic:"Durchsagen" }).profile.level,"A1");
  for (const level of ["A1","A2","B1","B2","C1","C2"]) {
    const profile = getExamProfile(level, "1");
    assert.match(buildExamPrompt(profile,"Alltag","Make questions"),/A: is ONLY the spoken exam instructor/);
    assert.match(buildExamPrompt(profile,"Alltag","Make questions"),/B:, C: and D:/);
  }
});
test("Goethe long passages keep every word and are divided into bounded audio clips", () => {
  const long = Array.from({length:20},(_,i)=>`Am Bahnhof erklärt Maria den Fahrgästen die Abfahrt um ${i+1} Uhr.`).join(" ");
  assert.ok(long.length > 320);
  const segments = parseStudioTranscript("A: " + long);
  assert.ok(segments.length > 1);
  assert.ok(segments.every(segment=>segment.text.length<=320));
  assert.equal(segments.map(segment=>segment.text).join(" "), long);
  assert.equal(splitLongStudioSpeech(long).length,segments.length);
  const audit = inspectHoerenDraft({script:"A: "+long,kind:"multiple-choice",mode:"course"});
  assert.equal(audit.errors.length,0);
  assert.equal(audit.wordCount,long.split(/\s+/).length);
});
test("Goethe narrator and monologue cast remain separate and diverse without rewriting words", () => {
  const source = [
    "A: Hören Teil eins. Lesen Sie zuerst die Aufgabe zu Nummer eins.",
    "[PAUSE 3]","A: Hallo Lukas, hier ist Marie. Unser Zug fährt um sieben Uhr.",
    "[PAUSE 3]","A: Guten Tag, hier spricht das Reisebüro.",
    "[PAUSE 3]","A: Ich stehe am Bahnsteig in Frankfurt.",
    "[PAUSE 3]","A: Hier ist das Kundencenter.",
    "[PAUSE 3]","A: Hallo Anna, ich bin Sofia.",
    "[PAUSE 3]","A: Ende von Hören Teil eins."
  ].join("\n");
  const cast = assignGoetheSpeakers(source);
  assert.deepEqual(parseStudioTranscript(cast).filter(x=>x.type==="speech").map(x=>x.speaker),
    ["A","B","C","D","B","C","A"]);
  assert.equal(assignGoetheSpeakers(cast),cast);
  assert.ok(cast.includes("B: Hallo Lukas"));
  const dialogue = assignGoetheSpeakers("A: Nummer eins.\nA: Guten Tag.\nB: Hallo!");
  assert.ok(dialogue.includes("A: Nummer eins.\nB: Guten Tag.\nC: Hallo!"));
});
test("studio auto-selects a single recording scene, not an incorrect scene for mixed exam texts", () => {
  assert.equal(suggestRecordingScene({script:"B: Der Zug steht am Gleis vier.",type:"dialogue",mode:"goethe"}),"station");
  assert.equal(suggestRecordingScene({script:"B: Der Flug landet am Flughafen.",type:"announcement",mode:"goethe"}),"airport");
  assert.equal(suggestRecordingScene({script:"B: Der Zug steht am Gleis vier.\n[PAUSE 3]\nC: Ihre Ärztin wartet in der Arztpraxis.",type:"dialogue",mode:"goethe"}),"none");
  assert.equal(suggestRecordingScene({script:"A: Beim Gleis sprechen wir über Politik.",type:"radio",mode:"goethe"}),"none");
});
test("Goethe audio page exposes all CEFR levels, auto scene selection and distinct actor voices", () => {
  const page=readFileSync(new URL("../src/pages/HoerenStudioPage.jsx",import.meta.url),"utf8");
  assert.match(page,/isOsd \? LEVELS\.filter\(choice => examProfiles\?\.\[choice\]\) : LEVELS/);
  assert.match(page,/assignGoetheSpeakers\(formatted\)/);
  assert.match(page,/sceneOverride \?\? "auto"/);
  assert.match(page,/value="D">D/);
});

test("A1 Teil 1 blocks contradictory Richtig/Falsch and five-text instructions", () => {
  const p=getExamProfile("A1","1");
  const spoken=[
    "A: Hören Teil 1. Sie hören fünf kurze Gespräche. Entscheiden Sie, ob die Aussagen richtig oder falsch sind.",
    "[PAUSE 3]",
    "B: Hallo Lukas, hier ist Marie. Unser Zug fährt um sieben Uhr."
  ].join("\n");
  const result=inspectHoerenDraft({script:spoken,kind:"multiple-choice",mode:"goethe",profile:p});
  assert.equal(result.wordCount>0,true);
  assert.equal(result.pauseCount,1);
  assert.equal(result.readyForVoice,false);
  assert.match(result.errors.join(" "),/Richtig\/Falsch/);
  assert.match(result.errors.join(" "),/announce 5 texts/);
});
test("voice-only Goethe casting does not falsely invalidate question transcript", () => {
  const original="A: Hören Teil eins.\n[PAUSE 3]\nA: Hallo!";
  const cast=assignGoetheSpeakers(original);
  assert.equal(sameSpokenTranscript(original,cast),true);
  assert.equal(sameSpokenTranscript(original,cast.replace("Hallo!","Tschüss!")),false);
});

test("independent Goethe conversations rotate actors while the instruction narrator stays A", () => {
  const input = [
    "A: Nummer eins.", "B: Wann fährt der Zug?", "C: Um neun.",
    "[PAUSE 3]", "A: Nummer zwei.", "B: Wo ist die Apotheke?", "C: Gleich hier.",
    "[PAUSE 3]", "A: Nummer drei.", "B: Welche Straße?", "C: Die Bahnhofstraße."
  ].join("\n");
  const cast = assignGoetheSpeakers(input);
  const spoken = parseStudioTranscript(cast).filter(part => part.type === "speech");
  assert.deepEqual(spoken.map(part => part.speaker),
    ["A", "B", "C", "A", "C", "D", "A", "D", "B"]);
  assert.equal(assignGoetheSpeakers(cast), cast, "a second formatting pass must not rotate voices again");
  const plan = buildStudioSpeechPlan(parseStudioTranscript(cast)).filter(part => part.type === "speech");
  assert.deepEqual(plan.map(scene => scene.turns.map(turn => turn.speaker)),
    [["A"],["B","C"],["A"],["C","D"],["A"],["D","B"]]);
  assert.ok(plan.every(scene => new Set(scene.turns.map(turn => turn.speaker)).size <= 2));
});
test("batch exposes downloads for complete Teile independently of ZIP completion", () => {
  const page = readFileSync(new URL("../src/components/HoerenBatchPanel.jsx", import.meta.url), "utf8");
  assert.match(page, /hasAudio\?<div className="hoeren-batch-part-actions">/);
  assert.match(page, /downloadBlob\(r\.audio,/);
  assert.match(page, /Download \{displayPart\(i\)\} MP3/);
  assert.match(page, /failures\.push/);
  assert.match(page, /Some parts failed/);
  assert.match(page, /Save transcript &amp; speaker changes/);
  assert.match(page, /suggestRecordingScene/);
  assert.match(page, /Remix \{displayPart\(i\)\}/);
});

test("teacher speaker edits persist and preserve questions when words stay the same", () => {
  const original=assignGoetheSpeakers(["A: Nummer eins.","B: Guten Tag.","C: Hallo."].join("\n"));
  const edited=original.replace("B: Guten Tag.","D: Guten Tag.");
  const saved=prepareSavedBatchTranscript(original,edited);
  assert.equal(saved.changed,true);
  assert.equal(saved.wordsUnchanged,true);
  assert.ok(saved.next.includes("D: Guten Tag."));
  assert.equal(saved.next.includes("B: Guten Tag."),false);
  assert.deepEqual(parseStudioTranscript(saved.next).filter(line=>line.type==="speech").map(line=>line.speaker),["A","D","C"]);
  const oldPlan=buildStudioSpeechPlan(parseStudioTranscript(original)).filter(x=>x.type==="speech");
  const newPlan=buildStudioSpeechPlan(parseStudioTranscript(saved.next)).filter(x=>x.type==="speech");
  assert.notDeepEqual(oldPlan,newPlan,"Recasting must change the voice scene plan");
});

test("completed Teil can explicitly regenerate without deleting existing MP3 or questions", () => {
  const audio=new Blob(["old mp3"],{type:"audio/mpeg"});
  const part={audio,questions:[{question:"Wo?"}],script:"B: Hallo.",approved:true};
  assert.equal(shouldGenerateBatchAudio(part),false,"Normal resume skips completed parts");
  assert.equal(shouldGenerateBatchAudio(part,true),true,"Explicit regeneration bypasses guard");
  assert.equal(shouldGenerateBatchAudio({...part,audio:null}),true,"Unfinished parts still resume");
  assert.equal(part.audio,audio,"Old MP3 must remain until replacement succeeds");
  assert.equal(part.questions.length,1);
  const panel=readFileSync(new URL("../src/components/HoerenBatchPanel.jsx",import.meta.url),"utf8");
  assert.ok(panel.includes("onClick={()=>run(i,{regenerateAudio:true})}"));
  assert.ok(panel.includes("generatePart(index,{regenerateAudio:regenerateAudio&&index===partIndex})"));
  assert.equal(panel.includes("assignGoetheSpeakers(repairUnlabelledStudioLines(scriptEdits"),false);
});

test("provider rejection diagnostics are specific but do not expose private messages", () => {
  const response = describeGoogleRejection({ error: {
    status: "INVALID_ARGUMENT",
    message: "Invalid speech_config. Private transcript: Alice secret learning material"
  } });
  assert.equal(response.category, "invalid_argument");
  assert.equal(response.field, "speech_config");
  assert.doesNotMatch(JSON.stringify(response), /Alice secret learning material/);
});


test("speech payload maps each annotated speaker to one documented Interactions voice config", () => {
  const { buildSpeechPayload } = require("../functions/hoerenStudioApi.js");
  for (const speakers of [["A"], ["B"], ["C", "D", "C"], ["A", "B"]]) {
    const scene = validateSceneRequest({ engine: "lite", turns: speakers.map(speaker => ({ speaker, text: "Guten Tag." })) });
    const payload = buildSpeechPayload(scene);
    const config = payload.generation_config.speech_config;
    assert.ok(Array.isArray(config));
    assert.equal(config.length, new Set(speakers).size);
    assert.deepEqual(config.map(item => item.speaker), new Set(speakers).size === 2 ? [...new Set(speakers)] : [undefined]);
    assert.ok(config.every(item => item.voice && item.language === "de-DE"));
    assert.ok(config.every(item => Object.keys(item).every(key => ["speaker", "voice", "language"].includes(key))));
    for (const part of payload.input[0].content) {
      assert.equal(config.filter(item => item.speaker === part.annotations[0].speaker).length, 1);
      if (config.length === 1) assert.equal(Object.hasOwn(part.annotations[0], "speaker"), false);
    }
    assert.equal(payload.store, false);
    assert.deepEqual(payload.response_format, { type: "audio", mime_type: "audio/wav" });
  }
});

test("Swahili conversation generation and speech stay in the Kiswahili workflow", () => {
  const { buildSwahiliConversationPrompt, validateSwahiliTranscript, buildSpeechPayload, validateSceneRequest } = require("../functions/hoerenStudioApi.js");
  assert.match(buildSwahiliConversationPrompt({ topic: "Sokoni", format: "podcast" }), /two-host podcast/);
  assert.match(buildSwahiliConversationPrompt({ topic: "Sokoni" }), /everyday conversation/);
  assert.match(buildSwahiliConversationPrompt({ topic: "Sokoni", level: "A1" }), /50–110 spoken words/);
  assert.match(buildSwahiliConversationPrompt({ topic: "Sokoni", level: "A2" }), /85–150 spoken words/);
  for (const level of ["A1", "A2", "B1"]) {
    assert.match(buildSwahiliConversationPrompt({ topic: "Mazingira", level }), new RegExp("adult " + level + " learners"));
  }
  assert.throws(() => buildSwahiliConversationPrompt({ topic: "Mazingira", level: "C2" }), /Choose A1, A2 or B1/);
  assert.throws(() => buildSwahiliConversationPrompt({ topic: "Sokoni", format: "goethe" }), /Choose a format/);
  assert.throws(() => validateSwahiliTranscript("A: Habari?\nC: Nzuri."), /two-speaker/);
  assert.equal(validateSwahiliTranscript("A: Habari?\nB: Nzuri."), "A: Habari?\nB: Nzuri.");
  assert.equal(validateSwahiliTranscript("1. **A:** Habari yako?\n2. **B:** Nzuri sana."),
    "A: Habari yako?\nB: Nzuri sana.");
  assert.equal(validateSwahiliTranscript("Speaker A: Habari yako?\nSpeaker B: Nzuri."),
    "A: Habari yako?\nB: Nzuri.");
  assert.equal(validateSwahiliTranscript("A: Habari yako?\nLeo uko aje?\nB: Nzuri."),
    "A: Habari yako? Leo uko aje?\nB: Nzuri.");
  assert.throws(() => validateSwahiliTranscript("A: Habari?\nA: Salama."), /two-speaker/);
  assert.throws(() => validateSwahiliTranscript("A: " + "a".repeat(321) + "\nB: Nzuri."), /two-speaker/);
  const source = readFileSync(new URL("../functions/hoerenStudioApi.js", import.meta.url), "utf8");
  assert.match(source, /const \[minimumWords\] = SWAHILI_SCRIPT_WORD_RANGES\[level\]/);
  assert.doesNotMatch(source, /const \[minimumWords\] = COURSE_SCRIPT_WORD_RANGES\[level\]/);
  const scene = validateSceneRequest({ style: "swahili", turns: [{ speaker: "A", text: "Habari?" }, { speaker: "B", text: "Nzuri." }] });
  const payload = buildSpeechPayload(scene);
  assert.match(payload.input[0].content[0].annotations[0].style, /Kiswahili/);
  assert.equal(payload.generation_config.speech_config.length, 2);
  assert.ok(payload.generation_config.speech_config.every(voice => !Object.hasOwn(voice, "language")));
});

const { OSD_PROFILES, buildOsdPrompt } = require("../functions/hoerenOsdProfiles.js");
const { osdPlaybackPlan } = await import("../src/utils/hoerenOsdPlayback.js");

test("standard adult ÖSD profiles remain separate from Goethe", () => {
  const expected = {
    A1: [10, [1, 2, 1]], A2: [15, [1, 2, 1]], B1: [40, [2, 1, 1, 2]],
    B2: [30, [2, 1]], C1: [40, [2, 2]],
  };
  for (const [level, [minutes, repeats]] of Object.entries(expected)) {
    assert.deepEqual(Object.values(OSD_PROFILES[level]).map(p => p.repeats), repeats);
    for (const p of Object.values(OSD_PROFILES[level])) {
      assert.equal(p.moduleMinutes, minutes);
      assert.match(p.sourceUrl, /^https:\/\/osd\.at\/portfolio-item\//);
      const request = validateScriptRequest({ mode: "osd", level, part: p.part, type: p.type, kind: p.kind, topic: p.topic });
      assert.equal(request.profile, p);
      assert.equal(request.lessonContext, null);
      assert.match(buildOsdPrompt(p, p.topic, questionInstructions(p.kind, p.questionCount)), /Never copy.*official ÖSD/);
    }
  }
  assert.equal(OSD_PROFILES.C2, undefined);
  assert.equal(EXAM_PROFILES.C1["1"].repeats, 1);
  assert.throws(() => validateScriptRequest({ mode: "osd", level: "B2", part: "3", topic: "Reisen" }), /supported Hören/);
  assert.throws(() => validateScriptRequest({ mode: "course", level: "A1", topic: "Reisen", kind: "short-answer" }), /question format/);
});

test("ÖSD B1 plays instructions once and repeats each text before the next", async () => {
  const script = "A: Hören Sie fünf kurze Texte.\n" + ["eins", "zwei", "drei", "vier", "fünf"].map(num => "B: Ich lese Text " + num + ".").join("\n[PAUSE 8]\n");
  const plan = buildStudioSpeechPlan(parseStudioTranscript(script), 520, { separateNarrator: true });
  const playback = osdPlaybackPlan(plan, OSD_PROFILES.B1["1"], 6);
  const speech = playback.filter(x => x.type === "speech");
  assert.deepEqual(speech.map(x => x.clipIndex), [0,1,1,2,2,3,3,4,4,5,5]);
  assert.deepEqual(playback.filter(x => x.type === "pause").map(x => x.seconds), [6,8,6,8,6,8,6,8,6]);
  const wav = assembleListeningExam(assemblyScenePlan(playback), speech.map(() => fakeWav()), { repeats: 1, lineGap: 0 });
  assert.equal(wav.size, 44 + 11 * 4 + 62 * 48000);
  assert.throws(() => osdPlaybackPlan(plan.slice(0,-2), OSD_PROFILES.B1["1"]), /four/);
});

test("ÖSD adds reading time once, before audio rather than inside replay", () => {
  const lines = parseStudioTranscript("A: Lesen Sie die Notizen.\nB: Wir besprechen heute die Stadtbäume.");
  const plan = buildStudioSpeechPlan(lines, 520, { separateNarrator: true });
  const output = osdPlaybackPlan(plan, OSD_PROFILES.C1["2"], 5);
  assert.deepEqual(output.filter(x => x.type === "pause").map(x => x.seconds), [20,20,20,20,10,5]);
  assert.deepEqual(output.filter(x => x.type === "speech").map(x => x.clipIndex), [0,1,1]);
  const incomplete = inspectHoerenDraft({ mode: "osd", profile: OSD_PROFILES.C1["2"], kind: "short-answer", script: "A: Nur eine Anleitung." });
  assert.equal(incomplete.readyForVoice, false);
});

test("both validators cover ÖSD note blanks, selection lists and mixed B1 pairs", () => {
  const script = "A: Lesen Sie die Aufgaben.\nB: Am Samstag fahren wir zusammen mit dem Bus.";
  const evidence = "Am Samstag fahren wir zusammen mit dem Bus.";
  const question = "Wann fahren wir zusammen?";
  const note = { question, evidence, answer: "Samstag" };
  const multi = { question, evidence, options: ["a","b","c","d","e","f","g","h"], correctIndices: [0,2,5,7] };
  const pair = [{ ...note, answer: "Richtig" }, { question, evidence, options:["Freitag","Samstag","Sonntag"],correctIndex:1 }];
  for (const validate of [validateQuestionSet, validateDraftQuestions]) {
    assert.doesNotThrow(() => validate({kind:"short-answer",script,questions:[note],expectedCount:1}));
    assert.doesNotThrow(() => validate({kind:"multi-select",script,questions:[multi],expectedCount:1}));
    assert.throws(() => validate({kind:"multi-select",script,questions:[{...multi,correctIndices:[2,2,2,2]}],expectedCount:1}));
    assert.doesNotThrow(() => validate({kind:"paired",script,questions:pair,expectedCount:2}));
    assert.throws(() => validate({kind:"paired",script,questions:[...pair].reverse(),expectedCount:2}));
  }
});
