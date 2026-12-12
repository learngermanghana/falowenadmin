import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const firebaseConfig = JSON.parse(fs.readFileSync(path.join(root, "firebase.json"), "utf8"));

function falowenAdminPredeploy() {
  const functionsConfig = Array.isArray(firebaseConfig.functions)
    ? firebaseConfig.functions.find((entry) => entry?.codebase === "falowenadmin")
    : firebaseConfig.functions;
  return Array.isArray(functionsConfig?.predeploy) ? functionsConfig.predeploy : [];
}

test("Firebase predeploy regenerates all scheduled Falowen Admin handlers after workflow reset", () => {
  const predeploy = falowenAdminPredeploy();
  const requiredSchedulerPatches = [
    "node scripts/patchAttendanceConfirmationEmails.mjs",
    "node scripts/patchClassSessionReminderEmails.mjs",
  ];

  for (const command of requiredSchedulerPatches) {
    assert.ok(predeploy.includes(command), `Missing Firebase predeploy scheduler patch: ${command}`);
  }

  assert.ok(
    predeploy.includes("node --check functions/main.js"),
    "Missing functions/main.js syntax validation",
  );
});

test("Retired daily lead class-start reminder cannot be recreated", () => {
  const retiredPaths = [
    "functions/leadClassStartReminderEmails.js",
    "scripts/patchLeadClassStartReminderEmails.mjs",
    "tests/lead-class-start-reminder-emails.test.js",
  ];
  for (const file of retiredPaths) {
    assert.equal(fs.existsSync(path.join(root, file)), false, `Retired file exists: ${file}`);
  }
  for (const file of ["functions/index.js", "functions/main.js", "firebase.json", ".github/workflows/deploy-firebase.yml"]) {
    const source = fs.readFileSync(path.join(root, file), "utf8");
    assert.doesNotMatch(source, /sendLeadClassStartReminderEmails|createLeadClassStartReminderEmailJob|patchLeadClassStartReminderEmails/);
  }
});

test("Retired student learning nudges cannot be recreated", () => {
  for (const file of ["functions/studentLearningInterventionEmails.js", "tests/student-learning-intervention-emails.test.js"]) {
    assert.equal(fs.existsSync(path.join(root, file)), false, `Retired file exists: ${file}`);
  }
  for (const file of ["functions/index.js", "functions/main.js", "firebase.json"]) {
    const source = fs.readFileSync(path.join(root, file), "utf8");
    assert.doesNotMatch(source, /sendStudentLearningNudges|createStudentLearningNudgeJob|studentLearningInterventionEmails/);
  }
});

test("Retired monthly course-review email scheduler cannot be recreated", () => {
  for (const file of ["functions/courseReviewRequestEmails.js", "scripts/patchCourseReviewRequestEmails.mjs", "tests/course-review-request-emails.test.js"]) {
    assert.equal(fs.existsSync(path.join(root, file)), false, `Retired file exists: ${file}`);
  }
  for (const file of ["functions/index.js", "functions/main.js", "firebase.json", "package.json"]) {
    const source = fs.readFileSync(path.join(root, file), "utf8");
    assert.doesNotMatch(source, /sendCourseReviewRequestEmails|createCourseReviewRequestEmailJob|patchCourseReviewRequestEmails/);
  }
  const deploy = fs.readFileSync(path.join(root, ".github/workflows/deploy-firebase.yml"), "utf8");
  assert.doesNotMatch(deploy, /patchCourseReviewRequestEmails|createCourseReviewRequestEmailJob/);
});

test("Retired automatic class completion cannot be scheduled or deployed", () => {
  assert.equal(fs.existsSync(path.join(root, "scripts/patchAutoCompleteClassSessions.mjs")), false);
  for (const file of ["functions/index.js", "functions/main.js", "functions/autoCompleteClassSessions.js", "firebase.json", "package.json"]) {
    const source = fs.readFileSync(path.join(root, file), "utf8");
    assert.doesNotMatch(source, /createAutoCompleteClassSessionsJob|patchAutoCompleteClassSessions|(?:module\.)?exports\.autoCompleteClassSessions\s*=/);
  }
  const deploy = fs.readFileSync(path.join(root, ".github/workflows/deploy-firebase.yml"), "utf8");
  assert.doesNotMatch(deploy, /patchAutoCompleteClassSessions|createAutoCompleteClassSessionsJob|functions:falowenadmin:autoCompleteClassSessions/);
  const worker = fs.readFileSync(path.join(root, "functions/autoCompleteClassSessions.js"), "utf8");
  assert.doesNotMatch(worker, /\bonSchedule\s*\(/);
});
