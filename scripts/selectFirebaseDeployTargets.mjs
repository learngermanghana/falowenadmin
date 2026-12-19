import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

// Shared modules and unrecognised files deliberately fall back to every existing
// deployment group. Keep targeted mappings small and explicit.
export const WORKER_TARGETS = {
  // Runtime-only configuration of existing orientation and recovery workers.
  // Avoid rolling out the API, marking workers or unrelated functions.
  "scripts/patchAutomaticOrientationSync.mjs": ["autoSyncPaidStudentOrientation","autoSyncApprovedStudentOrientation"],
  "scripts/snippets/operationalSheetAutoSyncJobs.js.txt": ["autoSyncNewStudentToOrientationSheet","autoRemoveIneligibleStudentFromOrientationSheet","autoRemoveDeletedStudentFromOrientationSheet","syncPendingOperationalSheets"],
  "functions/levelEnrollmentSheetSync.js": ["api","syncLevelEnrollmentSheet"],
  "functions/studentLevelEnrollments.js": ["api","syncLevelEnrollmentSheet"],
  "functions/effectiveEnrollmentProfile.js": ["api","reconcileStudentEnrollmentProfile"],
  "functions/effectiveEnrollmentProfile.test.cjs": [],
  "functions/pendingStudentCleanup.js": ["cleanupExpiredPendingStudents"],
  "functions/partialTuitionLifecycle.js": ["api","cleanupExpiredPendingStudents"],
  "functions/partialTuitionLifecycle.test.cjs": [],
  "functions/organisationPayments.js": ["api"],
  "functions/organisationPartners.js": ["api"],
  "functions/organisationPartners.test.cjs": [],
  "scripts/patchStudentPaymentContractLifecycle.mjs": ["api","maintainStudentPaymentContracts"],
  "functions/enrollmentCleanupProtection.js": ["cleanupExpiredPendingStudents"],
  "functions/__tests__/enrollmentCleanupProtection.test.cjs": [],
  "functions/examSubscriptionSheetSync.js": ["api","syncExamSubscriptionSheet"],
  "functions/examSubscriptionSheetSync.test.cjs": [],
  // This change only adds owner/public lyric endpoints to the existing API.
  // Avoid redeploying unrelated Cloud Run workers for an editor feature.
  "functions/musicStudioLyrics.js": ["api"],
  // ÖSD profiles and question validation are consumed by the private HTTP studio,
  // not Cloud Scheduler or background marking workers.
  "functions/hoerenStudioApi.js": ["api"],
  "functions/hoerenOsdProfiles.js": ["api"],
  "functions/hoerenQuestions.js": ["api"],
  "functions/automaticMarkingPipeline.cjs": ["api", "markCourseSubmissionAutomatically"],
  "functions/studentPaymentUpdateEmails.js": ["sendStudentPaymentUpdateEmail"],
  "functions/automaticCourseMarking.js": ["markCourseSubmissionAutomatically", "syncAutomaticCourseScore"],
  "functions/resultAnswerReference.cjs": ["markCourseSubmissionAutomatically"],
  "functions/automaticCourseMarking.test.cjs": [],
  "functions/scoreSheetUpsert.cjs": ["syncAutomaticCourseScore"],
  "functions/swahiliDeliveryStatus.js": ["publishSwahiliTutorResult", "syncAutomaticCourseScore"],
  "functions/swahiliAutomaticMarking.js": ["markSwahiliWorkbookAutomatically"],
  "functions/swahiliAutomaticMarking.test.cjs": [],
  "functions/swahiliResults.js": ["publishSwahiliTutorResult"],
  "functions/swahiliResults.test.cjs": [],
  // Test-only webhook stub refresh; no runtime function changed.
  "functions/swahiliSubmissionFlow.test.cjs": [],
  "functions/automaticMarkingPipeline.test.cjs": [],
  "src/utils/verifiedSpeakingMarking.js": ["api", "markCourseSubmissionAutomatically"],
  "src/utils/a1Day2IntroductionMarking.js": ["api", "markCourseSubmissionAutomatically"],
  "src/utils/a1WritingTaskEvidence.js": ["api", "markCourseSubmissionAutomatically"],
  "src/utils/questionAwareWritingMarking.js": ["api", "markCourseSubmissionAutomatically"],
  "src/data/courseMarkingSnapshot.json": ["api", "markCourseSubmissionAutomatically"],
  "src/utils/canonicalCourseReference.js": ["api", "markCourseSubmissionAutomatically"],
  "src/utils/objectiveMarking.js": ["api", "markCourseSubmissionAutomatically"],
  "src/utils/autoMarking.js": ["api", "markCourseSubmissionAutomatically"],
  "src/utils/submissionSections.js": ["api", "markCourseSubmissionAutomatically"],
  "src/services/markingService.js": ["api", "markCourseSubmissionAutomatically"],
  "functions/markingReliability.js": ["api", "markCourseSubmissionAutomatically"],
  "functions/markingReliability.test.cjs": ["api", "markCourseSubmissionAutomatically"],
  "scripts/syncCourseMarkingSnapshot.mjs": ["api", "markCourseSubmissionAutomatically"],
  "scripts/buildAutomaticMarking.mjs": ["api", "markCourseSubmissionAutomatically"],

  // A new checked-in answer dictionary changes both the automatic marking worker
  // and the Admin marking API. Redeploy only those two consumers, not every function.
  "src/data/answers_dictionary.json": ["api", "markCourseSubmissionAutomatically"],
  // Saved Schreiben questions and task-evidence rules are part of the Firebase
  // marking bundle, not merely Admin UI copy.
  "src/data/a2WritingTaskSpecs.js": ["api", "markCourseSubmissionAutomatically"],
  "src/utils/writingTaskEvidence.js": ["api", "markCourseSubmissionAutomatically"],
  "src/utils/markingQuality.js": ["api", "markCourseSubmissionAutomatically"],
  "functions/trialAccessEmails.js": ["sendTrialAccessWelcomeEmail", "sendTrialAccessReminderEmails"],
  "functions/finalMockResultEmails.js": ["sendFinalMockResultEmail"],
  "functions/studentLearningInterventionEmails.js": [],
  "functions/attendanceConfirmationEmails.js": ["api"],
  "functions/classSessionReminderEmails.js": ["api"],
  "functions/autoCompleteClassSessions.js": [],
};

// Frontend-only build patches must not consume Cloud Run deployment quota.
// This patch is used by npm sync:build, not by firebase.json predeploy.
const FRONTEND_ONLY_BUILD_SCRIPTS = new Set(["scripts/patchA1WritingPlaceholderReferences.mjs", "scripts/patchCheckinWaitingRoomPlaylist.mjs", "scripts/auditTeachingMaterialQuality.mjs"]);

export function selectFirebaseDeployTargets({ changedPaths, predeployPaths = [], full = false }) {
  if (full || changedPaths === null) return { mode: "full", targets: [], reason: "Full deployment or no reliable successful baseline." };
  const targets = new Set();
  const predeploy = new Set(predeployPaths);
  // Day 8 changes only the Swahili worker wiring and its result publisher.
  // Never let this rollout pull another unpublished backend change into production.
  if (changedPaths.includes("functions/swahiliDayEightContract.mjs") &&
      changedPaths.includes("functions/swahiliAutomaticMarking.js")) {
    const scopedFunctions = new Set([
      "functions/index.js", "functions/swahiliAutomaticMarking.js",
      "functions/swahiliAutomaticMarking.test.cjs", "functions/swahiliDayEightContract.mjs",
      "functions/swahiliResults.js", "functions/swahiliResults.test.cjs",
    ]);
    const otherBackend = changedPaths.filter(path =>
      (path.startsWith("functions/") && !scopedFunctions.has(path)) ||
      (path.startsWith("scripts/") && path !== "scripts/selectFirebaseDeployTargets.mjs") ||
      path === "firebase.json" || /^firestore\./.test(path) || predeploy.has(path) ||
      /^\.github\/workflows\/deploy-/.test(path) ||
      /^(src\/data\/(answers_dictionary\.json|courseMarkingSnapshot\.json|a2WritingTaskSpecs\.js)|src\/utils\/(canonicalCourseReference|questionAwareWritingMarking|a1WritingTaskEvidence|objectiveMarking|autoMarking|submissionSections|writingTaskEvidence)\.js|src\/services\/markingService\.js)$/.test(path));
    if (otherBackend.length) throw new Error("Swahili-only release blocked by other backend changes: " + otherBackend.join(", "));
    return { mode: "targeted", targets: ["markSwahiliWorkbookAutomatically", "publishSwahiliTutorResult"], reason: "Only the Swahili Day 8 marker and result publisher changed." };
  }

  // The index module exports every function. It is safe to target only the API
  // specifically when the only changed function sources are its route registration
  // and the new lyric-handler module. Any other function modification remains full.
  const changedFunctionPaths = changedPaths.filter(path => path.startsWith("functions/"));
  // New student practice routes only extend the shared API, not background workers.
  if (changedFunctionPaths.includes("functions/musicPractice.js")
    && changedFunctionPaths.every(path => ["functions/index.js", "functions/musicPractice.js"].includes(path))
    && changedPaths.every(path =>
      ["functions/index.js", "functions/musicPractice.js", "src/pages/MusicAnalyticsPage.jsx",
       "src/pages/MusicAnalyticsPage.css", "src/components/StudentMusicPracticePanel.jsx",
       "src/services/musicPracticeService.js", "scripts/selectFirebaseDeployTargets.mjs",
       "docs/music-analytics.md", ".github/workflows/music-analytics.yml"].includes(path)
       || path.startsWith("tests/"))
    && !changedPaths.some(path => predeploy.has(path))) {
    return { mode: "targeted", targets: ["api"], reason: "Only authenticated student practice routes were added to API." };
  }
  if (changedFunctionPaths.includes("functions/musicStudioLyrics.js")
    && changedFunctionPaths.every(path => path === "functions/index.js" || path === "functions/musicStudioLyrics.js")
    && changedPaths.every(path =>
      path === "functions/index.js" || path === "functions/musicStudioLyrics.js"
      || path === "src/pages/MusicStudioPage.jsx"
      || path === "src/services/musicStudioService.js"
      || path === "src/firebase.js" || path === "src/firebaseAuth.js"
      || path === "scripts/selectFirebaseDeployTargets.mjs"
      || path.startsWith("tests/"))
    && !changedPaths.some(path => predeploy.has(path))) {
    return {mode:"targeted",targets:["api"],reason:"Only Music Studio lyric routes in the existing API changed."};
  }
  // The monthly lifecycle release changes only the existing cleanup export in main.js.
  // Future unrelated main.js changes still require the conservative full deployment.
  const monthlyReleasePaths=new Set(["functions/main.js","functions/partialTuitionLifecycle.js","functions/partialTuitionLifecycle.test.cjs","functions/pendingStudentCleanup.js","functions/studentLevelEnrollments.js","functions/organisationPayments.js","functions/organisationPayments.test.cjs","functions/levelEnrollmentSheetSync.js","scripts/patchStudentPaymentContractLifecycle.mjs","scripts/selectFirebaseDeployTargets.mjs","apps-script/level-enrollment-sheet.gs",".github/workflows/deploy-firebase.yml","docs/partial-tuition-recovery.md"]);
  if(changedPaths.includes("functions/main.js")&&changedPaths.includes("functions/partialTuitionLifecycle.js")&&changedPaths.every(p=>monthlyReleasePaths.has(p))){
    targets.add("cleanupExpiredPendingStudents");
    changedPaths=changedPaths.filter(p=>p!=="functions/main.js");
  }
  for (const path of changedPaths) {
    if (FRONTEND_ONLY_BUILD_SCRIPTS.has(path) && !predeploy.has(path)) continue;
    if (WORKER_TARGETS[path]) {
      WORKER_TARGETS[path].forEach(target => targets.add(target));
    } else if (path.startsWith("functions/") || path === "firebase.json" || predeploy.has(path) || (path.startsWith("scripts/") && path !== "scripts/selectFirebaseDeployTargets.mjs")) {
      return { mode: "full", targets: [], reason: `Shared or unmapped deployment input changed: ${path}` };
    }
  }
  return { mode: targets.size ? "targeted" : "skip", targets: [...targets].sort(), reason: targets.size ? "Deploy affected workers only." : "No Firebase function inputs changed." };
}

function readPredeployPaths() {
  const config = JSON.parse(fs.readFileSync("firebase.json", "utf8"));
  return config.functions.flatMap(entry => entry.predeploy || [])
    .flatMap(command => [...command.matchAll(/scripts\/[\w./-]+\.mjs/g)].map(match => match[0]));
}

function readChangedPaths(before, head, readGit) {
  if (!before || /^0+$/.test(before)) return null;
  try {
    readGit(["merge-base", "--is-ancestor", before, head]);
    return readGit(["diff", "--name-only", "-z", before, head]).split("\0").filter(Boolean);
  } catch {
    return null;
  }
}

export function writeDeployPlan({ before, triggerBefore, head, full, outputPath, readGit = args => execFileSync("git", args, { encoding: "utf8" }) }) {
  const predeployPaths = readPredeployPaths();
  let plan;
  if (!full && triggerBefore) {
    const triggerPlan = selectFirebaseDeployTargets({ changedPaths: readChangedPaths(triggerBefore, head, readGit), predeployPaths });
    if (triggerPlan.mode === "skip") plan = triggerPlan;
    if (triggerPlan.targets.includes("markSwahiliWorkbookAutomatically") &&
        triggerPlan.targets.includes("publishSwahiliTutorResult") &&
        !readChangedPaths(before, head, readGit)) {
      throw new Error("Swahili-only release requires a verified previous Firebase deployment.");
    }
  }
  // Only a runtime change needs recovery of earlier failed function changes.
  // Skipped workflow-only runs are excluded from the successful baseline below.
  if (!plan) plan = selectFirebaseDeployTargets({ changedPaths: readChangedPaths(before, head, readGit), predeployPaths, full });
  fs.writeFileSync(outputPath, JSON.stringify(plan, null, 2));
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `mode=${plan.mode}\n`);
  console.log(JSON.stringify(plan));
  return plan;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if(process.env.FIREBASE_ENROLLMENT_SYNC_ONLY==="true"){
    const plan={mode:"targeted",targets:["api","syncLevelEnrollmentSheet","reconcileStudentEnrollmentProfile","syncExamSubscriptionSheet"],reason:"Explicit enrollment configuration deployment"};
    fs.writeFileSync(process.env.FIREBASE_DEPLOY_PLAN||"/tmp/falowen-firebase-deploy-plan.json",JSON.stringify(plan,null,2));
    if(process.env.GITHUB_OUTPUT)fs.appendFileSync(process.env.GITHUB_OUTPUT,"mode=targeted\n");
    console.log(JSON.stringify(plan));
  }else writeDeployPlan({
    before: process.env.FIREBASE_DEPLOY_BASE_SHA,
    triggerBefore: process.env.FIREBASE_TRIGGER_BASE_SHA,
    head: process.env.GITHUB_SHA || "HEAD",
    full: process.env.FIREBASE_FULL_DEPLOY === "true",
    outputPath: process.env.FIREBASE_DEPLOY_PLAN || "/tmp/falowen-firebase-deploy-plan.json",
  });
}
