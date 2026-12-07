import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const liveClassesPath = new URL("../src/pages/LiveClassesPageV2.jsx", import.meta.url);
const editorPath = new URL("../src/components/LiveClassSessionEditor.jsx", import.meta.url);
const compatibilityPath = new URL("../src/pages/LiveClassesPageCompat.jsx", import.meta.url);
const attendancePath = new URL("../src/pages/CanonicalAttendancePage.jsx", import.meta.url);
const schedulePath = new URL("../src/pages/ClassScheduleSetupPage.jsx", import.meta.url);

async function source(path) {
  return readFile(path, "utf8");
}

test("Live Classes opens the shared session editor for move and cancel", async () => {
  const page = await source(liveClassesPath);
  const editor = await source(editorPath);
  assert.match(page, /<LiveClassSessionEditor/);
  assert.match(page, /openSessionChange\(session\)/);
  assert.match(page, /openSessionChange\(session, "cancel"\)/);
  assert.match(page, /initialAction=\{sessionChange.action\}/);
  assert.match(editor, /sessionChange.action === "cancel"/);
  assert.match(editor, /<option value="following">Recalculate from this lesson onward<\/option>/);
  assert.match(editor, /<option value="single">Move only this session<\/option>/);
  assert.match(editor, /cancelSession\(/);
  assert.match(editor, /rescheduleSession\(/);
  assert.match(editor, /onSubmit=\{handleSessionChangeSubmit\}/);
});

test("legacy compatibility page delegates to the safe unified workflow", async () => {
  const text = await source(compatibilityPath);
  assert.match(text, /LiveClassesPageV2\.jsx/);
  assert.doesNotMatch(text, /window\.prompt/);
  assert.doesNotMatch(text, />Reschedule</);
});

test("Attendance and Class Schedule show the shared session change", async () => {
  const attendance = await source(attendancePath);
  const schedule = await source(schedulePath);
  assert.match(attendance, /This lesson was cancelled in Live Classes/);
  assert.match(schedule, /Latest individual session change/);
  assert.match(schedule, /Open matching attendance/);
});
