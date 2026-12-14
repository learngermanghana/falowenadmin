import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { selectFirebaseDeployTargets, writeDeployPlan, WORKER_TARGETS } from "../scripts/selectFirebaseDeployTargets.mjs";

test("payment receipt changes deploy the dedicated email trigger", () => {
  const plan = selectFirebaseDeployTargets({ changedPaths: ["functions/studentPaymentUpdateEmails.js"] });
  assert.equal(plan.mode, "targeted");
  assert.deepEqual(plan.targets, ["sendStudentPaymentUpdateEmail"]);
  const workflow = fs.readFileSync(".github/workflows/deploy-firebase.yml", "utf8");
  assert.match(workflow, /functions:falowenadmin:sendStudentPaymentUpdateEmail/);
});

test("trial email edits deploy both trial workers without unrelated attendance workers", () => {
  const plan = selectFirebaseDeployTargets({ changedPaths: ["functions/trialAccessEmails.js"] });
  assert.equal(plan.mode, "targeted");
  assert.deepEqual(plan.targets, ["sendTrialAccessReminderEmails", "sendTrialAccessWelcomeEmail"]);
});

test("multiple changes union targets and retain API consumers", () => {
  const plan = selectFirebaseDeployTargets({ changedPaths: ["functions/autoCompleteClassSessions.js", "functions/classSessionReminderEmails.js"] });
  assert.deepEqual(plan.targets, ["api"]);
});

test("shared dependencies, patch scripts, unknown modules and package changes use full deployment", () => {
  for (const path of ["functions/index.js", "functions/main.js", "functions/package-lock.json", "functions/shared/newHelper.js", "scripts/patchCloudCostOptimizations.mjs", "firebase.json"]) {
    assert.equal(selectFirebaseDeployTargets({ changedPaths: ["functions/trialAccessEmails.js", path] }).mode, "full", path);
  }
});

test("manual recovery or missing baseline never silently skips functions", () => {
  assert.equal(selectFirebaseDeployTargets({ changedPaths: [], full: true }).mode, "full");
  assert.equal(selectFirebaseDeployTargets({ changedPaths: null }).mode, "full");
});

test("frontend, selector, and workflow-only edits have no runtime deployment targets", () => {
  assert.equal(selectFirebaseDeployTargets({ changedPaths: ["src/pages/MarkingPage.jsx", "scripts/selectFirebaseDeployTargets.mjs", ".github/workflows/deploy-firebase.yml"] }).mode, "skip");
});

test("frontend marking build patches do not redeploy Cloud Run functions", () => {
  const plan = selectFirebaseDeployTargets({ changedPaths: [
    "src/pages/MarkingPage.jsx",
    "scripts/patchA1WritingPlaceholderReferences.mjs",
    "scripts/selectFirebaseDeployTargets.mjs",
  ]});
  assert.equal(plan.mode, "skip");
  assert.equal(selectFirebaseDeployTargets({
    changedPaths: ["scripts/patchA1WritingPlaceholderReferences.mjs"],
    predeployPaths: ["scripts/patchA1WritingPlaceholderReferences.mjs"],
  }).mode, "full", "predeploy changes must never be skipped");
});

test("waiting room music patch is frontend-only and never deploys Firebase functions", () => {
  const changedPaths = [
    "src/pages/CheckinDisplayPage.jsx",
    "src/pages/MusicStudioPage.jsx",
    "src/utils/waitingRoomDayMusic.js",
    "src/utils/musicGenerationPrompt.js",
    "scripts/patchCheckinWaitingRoomPlaylist.mjs",
  ];
  assert.equal(selectFirebaseDeployTargets({ changedPaths }).mode, "skip");
  assert.equal(selectFirebaseDeployTargets({
    changedPaths: ["scripts/patchCheckinWaitingRoomPlaylist.mjs"],
    predeployPaths: ["scripts/patchCheckinWaitingRoomPlaylist.mjs"],
  }).mode, "full", "a true Firebase predeploy script is never exempt");
});

test("every selected worker belongs to an existing quota-safe deployment group", () => {
  const workflow = fs.readFileSync(".github/workflows/deploy-firebase.yml", "utf8");
  for (const targets of Object.values(WORKER_TARGETS)) {
    for (const target of targets) assert.ok(workflow.includes(`functions:falowenadmin:${target}`), target);
  }
  assert.match(workflow, /fetch-depth: 0/);
  assert.match(workflow, /cancel-in-progress: false/);
  assert.match(workflow, /status: 'success'/);
});


test("a workflow-only push does not redeploy old changes or a missing baseline", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "falowen-plan-"));
  try {
    const plan = writeDeployPlan({ before: "old-release", triggerBefore: "current-push", head: "HEAD", full: false, outputPath: path.join(dir, "plan.json"), readGit: args => {
      if (args[0] === "merge-base") return "";
      assert.equal(args.at(-2), "current-push");
      return ".github/workflows/deploy-firebase.yml\0scripts/selectFirebaseDeployTargets.mjs\0";
    } });
    assert.equal(plan.mode, "skip");
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test("runtime pushes still include shared changes left behind by failed deployments", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "falowen-plan-"));
  try {
    const plan = writeDeployPlan({ before: "last-real-release", triggerBefore: "current-push", head: "HEAD", full: false, outputPath: path.join(dir, "plan.json"), readGit: args => {
      if (args[0] === "merge-base") return "";
      return args.at(-2) === "current-push" ? "functions/trialAccessEmails.js\0" : "functions/index.js\0functions/trialAccessEmails.js\0";
    } });
    assert.equal(plan.mode, "full");
    assert.match(fs.readFileSync(".github/workflows/deploy-firebase.yml", "utf8"), /step.conclusion === 'success'/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});


test("a lesson answer-key update redeploys marking API and automatic worker without all Cloud Run functions", () => {
  const keyPath = "src/data/answers_dictionary.json";
  const workflow = fs.readFileSync(".github/workflows/deploy-firebase.yml", "utf8");
  assert.match(workflow, /- 'src\/data\/answers_dictionary\.json'/);
  const plan = selectFirebaseDeployTargets({ changedPaths: [keyPath] });
  assert.equal(plan.mode, "targeted");
  assert.deepEqual(plan.targets, ["api", "markCourseSubmissionAutomatically"]);
});


test("updated saved A2 writing questions and evidence redeploy the Firebase marker, not just Admin frontend", () => {
  const workflow = fs.readFileSync(".github/workflows/deploy-firebase.yml", "utf8");
  for (const keyPath of ["src/data/a2WritingTaskSpecs.js", "src/utils/writingTaskEvidence.js"]) {
    assert.ok(workflow.includes("'" + keyPath + "'"), "no marking deploy trigger for " + keyPath);
    const plan = selectFirebaseDeployTargets({ changedPaths: [keyPath] });
    assert.equal(plan.mode, "targeted", keyPath);
    assert.deepEqual(plan.targets, ["api", "markCourseSubmissionAutomatically"]);
  }
});

test('rebuilt marking bundle and workbook snapshots deploy only their two runtime consumers', () => {
 const plan = selectFirebaseDeployTargets({ changedPaths: ['functions/automaticMarkingPipeline.cjs', 'src/data/courseMarkingSnapshot.json', 'src/data/answers_dictionary.json'] });
 assert.equal(plan.mode, 'targeted');
 assert.deepEqual(plan.targets, ['api','markCourseSubmissionAutomatically']);
});


test("lyrics-only route updates deploy the existing API and no other workers",()=>{
  const plan=selectFirebaseDeployTargets({changedPaths:[
    "functions/index.js", "functions/musicStudioLyrics.js",
    "src/pages/MusicStudioPage.jsx", "src/services/musicStudioService.js",
    "src/firebase.js", "src/firebaseAuth.js",
    "tests/music-studio-lyrics-overwrite.test.js",
    "scripts/selectFirebaseDeployTargets.mjs",
  ]});
  assert.equal(plan.mode,"targeted");
  assert.deepEqual(plan.targets,["api"]);
});
test("a batch with answer-key changes never silently skips automatic marking",()=>{
  const plan=selectFirebaseDeployTargets({changedPaths:[
    "functions/index.js", "functions/musicStudioLyrics.js",
    "src/data/answers_dictionary.json",
  ]});
  assert.equal(plan.mode,"full");
});

test('marking key and evidence fixes deploy only the API and automatic worker, including their bundle regression tests',()=>{
 const plan=selectFirebaseDeployTargets({changedPaths:['src/data/answers_dictionary.json','src/data/courseMarkingSnapshot.json','src/utils/writingTaskEvidence.js','functions/automaticMarkingPipeline.cjs','functions/automaticMarkingPipeline.test.cjs','scripts/selectFirebaseDeployTargets.mjs']});
 assert.equal(plan.mode,'targeted');assert.deepEqual(plan.targets,['api','markCourseSubmissionAutomatically']);
});

test("enrollment reconciliation deploys API and event worker",()=>{
 const plan=selectFirebaseDeployTargets({changedPaths:["functions/effectiveEnrollmentProfile.js","functions/pendingStudentCleanup.js"]});
 assert.equal(plan.mode,"targeted");
 assert.deepEqual(plan.targets,["api","cleanupExpiredPendingStudents","reconcileStudentEnrollmentProfile"]);
 assert.match(fs.readFileSync(".github/workflows/deploy-firebase.yml","utf8"),/functions:falowenadmin:reconcileStudentEnrollmentProfile/);
});

test("ÖSD Studio changes target only the existing Firebase HTTP API", () => {
  const changedPaths = [
    "functions/hoerenStudioApi.js", "functions/hoerenOsdProfiles.js", "functions/hoerenQuestions.js",
    "src/pages/HoerenStudioPage.jsx", "src/utils/hoerenOsdPlayback.js", "scripts/selectFirebaseDeployTargets.mjs",
  ];
  assert.deepEqual(selectFirebaseDeployTargets({ changedPaths }).targets, ["api"]);
  assert.equal(selectFirebaseDeployTargets({ changedPaths }).mode, "targeted");
  assert.equal(selectFirebaseDeployTargets({ changedPaths: [...changedPaths, "functions/unknown.js"] }).mode, "full");
});

test("Kiswahili marking changes release only the automatic worker", () => {
  const worker = "functions/swahiliAutomaticMarking.js";
  const testFile = "functions/swahiliAutomaticMarking.test.cjs";
  const plan = selectFirebaseDeployTargets({
    changedPaths: [worker, testFile, "scripts/selectFirebaseDeployTargets.mjs", "tests/firebase-deploy-selection.test.js"],
  });
  assert.equal(plan.mode, "targeted");
  assert.deepEqual(plan.targets, ["markSwahiliWorkbookAutomatically"]);
  assert.equal(selectFirebaseDeployTargets({ changedPaths: [testFile] }).mode, "skip");
  assert.match(fs.readFileSync(".github/workflows/deploy-firebase.yml", "utf8"),
    /functions:falowenadmin:markSwahiliWorkbookAutomatically/);
});
