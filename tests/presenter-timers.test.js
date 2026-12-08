import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

function read(path) {
  return fs.readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
}

test("presenter class timer caps oversized shared durations but honors shorter scheduled sessions", () => {
  const source = read("src/components/PresenterSessionTimer.jsx");
  const timing = read("src/utils/presenterSessionTiming.js");
  assert.match(timing, /A1:\s*60/);
  for (const level of ["A2", "B1", "B2", "C1", "C2"]) {
    assert.match(timing, new RegExp(`${level}:\\s*90`));
  }
  assert.match(source, /configuredDurationMinutes/);
  assert.match(source, /presenterLive\.liveState\?\.timerDurationSeconds/);
  assert.match(source, /sharedTimerLevel === level/);
  assert.match(source, /Number\.isFinite\(rawSharedDurationSeconds\)/);
  assert.match(source, /const configuredDurationSeconds = configuredDurationMinutes \* 60/);
  assert.match(source, /configuredDurationSeconds > 0 && sharedDurationSeconds > 0/);
  assert.match(source, /Math\.min\(configuredDurationSeconds, sharedDurationSeconds\)/);
  assert.match(source, /sharedDurationSeconds \|\| configuredDurationSeconds/);
  assert.match(source, /sharedClassClock\(remote, nowMs, \{ durationSeconds \}\)/);
  assert.match(source, /checkinStartedAtMs \+ \(durationSeconds \* 1000\)/);
  assert.match(source, /Start class/);
  assert.match(source, /Class time is up/);
});

test("presenter timer infers A1/A2/B1 from assignment identity when slide.course is missing", () => {
  const source = read("src/components/PresenterSessionTimer.jsx");
  const timing = read("src/utils/presenterSessionTiming.js");
  const hook = read("src/hooks/usePresenterLiveSession.js");

  assert.match(timing, /export function inferPresenterLevel/);
  assert.match(timing, /A1\|A2\|B1\|B2\|C1\|C2/);
  assert.match(source, /inferPresenterLevel\(/);
  assert.match(source, /slide\?\.assignmentId/);
  assert.match(source, /presenterLive\.liveState\?\.timerLevel/);
  assert.match(hook, /inferPresenterLevel\(/);
  assert.match(hook, /slide\?\.assignmentId/);
});

test("class timer storage is isolated by selected class and presenter session", () => {
  const source = read("src/components/PresenterSessionTimer.jsx");
  assert.match(source, /presenterClassTimerStorageKey/);
  assert.match(source, /LAST_CLASS_KEY = "falowen:presenter:last-class"/);
  assert.match(source, /safeSession/);
  assert.match(source, /class-timer:\$\{localDateKey\(now\)\}:\$\{safeLevel\}:\$\{safeClass\}:\$\{safeSession\}/);
  assert.match(source, /presenterLive\.sessionKey/);
  assert.match(source, /window\.localStorage\.getItem\(key\)/);
  assert.match(source, /window\.localStorage\.setItem\(storageKey/);
  assert.doesNotMatch(source, /sessionStorage/);
});

test("class timer gives unobtrusive 30, 15, 10, 5 minute and time-up warnings", () => {
  const source = read("src/components/PresenterSessionTimer.jsx");
  assert.match(source, /CLASS_WARNING_MINUTES = Object\.freeze\(\[30, 15, 10, 5, 0\]\)/);
  assert.match(source, /30, 15, 10 and 5 minutes left and at time up/);
  assert.match(source, /recordCrossedWarnings/);
  assert.match(source, /warningLabel/);
  assert.doesNotMatch(source, /window\.alert/);
});

test("class timer warning sound is optional and persisted", () => {
  const source = read("src/components/PresenterSessionTimer.jsx");
  assert.match(source, /SOUND_PREFERENCE_KEY/);
  assert.match(source, /Sound: \{soundEnabled \? "on" : "off"\}/);
  assert.match(source, /playWarningTone/);
  assert.match(source, /window\.localStorage\.setItem\(SOUND_PREFERENCE_KEY/);
  assert.match(source, /aria-pressed=\{soundEnabled\}/);
});

test("both A1 and general teaching presenters show the class timer", () => {
  const a1 = read("src/components/A1GrammarPresenter.jsx");
  const general = read("src/components/TeachingSlidePresenter.jsx");
  assert.match(a1, /PresenterSessionTimer/);
  assert.match(a1, /<PresenterSessionTimer[\s\S]*?slide=\{slide\}[\s\S]*?stage=\{stage\}[\s\S]*?\/>/);
  assert.match(general, /PresenterSessionTimer/);
  assert.match(general, /<PresenterSessionTimer[\s\S]*?slide=\{slide\}[\s\S]*?stage=\{stage\}[\s\S]*?\/>/);
});

test("Start class stays visually primary and sound controls cannot crowd it out", () => {
  const timer = read("src/components/PresenterSessionTimer.jsx");
  const timerCss = read("src/components/PresenterSessionTimer.css");
  const presenterCss = read("src/components/TeachingSlidePresenter.css");

  assert.match(timer, /className="presenter-session-start"/);
  assert.match(timer, /className="presenter-session-sound"/);
  assert.match(timerCss, /\.presenter-session-timer\s*\{[\s\S]*flex-wrap:\s*wrap/);
  assert.match(timerCss, /\.presenter-session-timer-actions\s*\{[\s\S]*flex-wrap:\s*wrap/);
  assert.match(timerCss, /\.presenter-session-timer-actions \.presenter-session-start\s*\{[\s\S]*background:\s*#1d4ed8/);
  assert.match(timerCss, /@media \(max-width: 1100px\)[\s\S]*\.presenter-session-timer\s*\{[\s\S]*flex-basis:\s*100%/);
  assert.match(presenterCss, /\.presenter-topbar > \*\s*\{\s*min-width:\s*0/);
});

test("student speaking timer is level-aware and beeps when time ends", () => {
  const picker = read("src/components/PresenterStudentPicker.jsx");
  assert.match(picker, /DEFAULT_RESPONSE_SECONDS = 60/);
  assert.match(picker, /RESPONSE_TIME_KEY = "falowen:presenter:response-seconds:v3"/);
  assert.match(picker, /RESPONSE_TIME_PRESETS = \[60, 120, 180\]/);
  assert.match(picker, /if \(level === "A2"\) return 120/);
  assert.match(picker, /if \(level === "B1"\) return 180/);
  assert.match(picker, /responseTimeStorageKey\(slide\?\.course\)/);
  assert.match(picker, /startResponseTimer\(\);\s*\n\s*}\s*\n\s*\n\s*function pickNextQuestion/);
  assert.match(picker, /publishQuestion\(nextQuestion\);\s*\n\s*startResponseTimer\(\)/);
  assert.match(picker, /function playResponseTimeoutBeep\(\)/);
  assert.match(picker, /responseTimeoutBeepedRef/);
  assert.match(picker, /createOscillator\(\)/);
  assert.match(picker, /const alertDurationSeconds = 5/);
  assert.match(picker, /offset \+= 0\.75/);
  assert.match(picker, /oscillator\.stop\(startedAt \+ alertDurationSeconds\)/);
  assert.match(picker, /playResponseTimeoutBeep\(\);\s*\n\s*setResponseDeadline\(0\)/);
  assert.match(picker, /A2 defaults to 2 minutes\. B1 defaults to 3 minutes\. A1 remains 1 minute\. A 5-second alert sounds when time ends/);
  assert.match(picker, /Time's up —/);
  assert.match(picker, /\+15s/);
});

test("normal presenter build chain applies speaking feedback after timer patches", () => {
  const pickerPatch = read("scripts/patchPresenterStudentPicker.mjs");
  const timerPatch = read("scripts/patchPresenterSessionAndResponseTimers.mjs");
  assert.match(pickerPatch, /patchPresenterSessionAndResponseTimers\.mjs/);
  assert.match(timerPatch, /patchPresenterStudentAnswerTime60s\.mjs/);
  assert.match(timerPatch, /patchPresenterSpeakingFeedback\.mjs/);
  assert.ok(
    timerPatch.indexOf("patchPresenterSpeakingFeedback.mjs") > timerPatch.indexOf("patchPresenterStudentAnswerTime60s.mjs"),
    "Speaking feedback must run after the level-aware timer patch.",
  );
});

test("speaking turns use simple participation marking without the old three-box rubric", () => {
  const picker = read("src/components/PresenterStudentPicker.jsx");
  const patch = read("scripts/patchPresenterSpeakingFeedback.mjs");
  const css = read("src/components/PresenterStudentPicker.css");

  assert.doesNotMatch(picker, /SPEAKING_RUBRIC_ITEMS|Language clear|Grammar controlled|Task completed|presenter-speaking-rubric/);
  assert.doesNotMatch(css, /presenter-structured-speaking-feedback|\.presenter-speaking-rubric/);
  assert.match(patch, /Presenter speaking marking stays simple/);
  assert.match(patch, /Correct \/ Needs review \/ Skip \/ Absent/);
});

test("student answer timer uses an absolute deadline clock and recovers after browser throttling", () => {
  const picker = read("src/components/PresenterStudentPicker.jsx");
  assert.match(picker, /presenter-response-deadline-clock-v2/);
  assert.match(picker, /window\.requestAnimationFrame\(animate\)/);
  assert.match(picker, /document\.addEventListener\("visibilitychange", resync\)/);
  assert.match(picker, /window\.addEventListener\("focus", resync\)/);
  assert.match(picker, /Math\.ceil\(\(responseDeadline - Date\.now\(\)\) \/ 1000\)/);
  assert.doesNotMatch(picker, /window\.setInterval\(tick, 250\)/);
});

test("picker sync couples writer identity to the picker update and falls back for legacy clients", () => {
  const picker = read("src/components/PresenterStudentPicker.jsx");
  assert.match(picker, /pickerUpdatedByDeviceId/);
  assert.match(picker, /pickerUpdatedByAtMs/);
  assert.match(picker, /remotePickerWriterStamp === remoteStamp/);
  assert.match(picker, /const pickerWriterMatchesUpdate = Boolean/);
  assert.match(picker, /pickerWriterMatchesUpdate\s*\? remotePickerWriter !== presenterLive\.deviceId\s*:\s*normalize\(remote\.updatedBy\) !== presenterLive\.deviceId/);
  assert.match(picker, /const pickerUpdatedAtMs = Date\.now\(\)/);
  assert.match(picker, /pickerUpdatedByAtMs: pickerUpdatedAtMs/);
  assert.match(picker, /pickerUpdatedAtMs,/);
});

test("presenter keeps Correct, Needs review, Skip and Absent in the quick toolbar", () => {
  const picker = read("src/components/PresenterStudentPicker.jsx");
  const toolbarStart = picker.indexOf('<div className="presenter-student-actions"');
  const toolbarEnd = picker.indexOf("</div>", toolbarStart);
  const toolbar = picker.slice(toolbarStart, toolbarEnd);

  assert.match(toolbar, />Correct</);
  assert.match(toolbar, />Needs review</);
  assert.match(toolbar, />Skip</);
  assert.match(toolbar, />Absent</);
  assert.doesNotMatch(toolbar, /Language clear|Grammar controlled|Task completed/);
  assert.match(picker, /presenter-student-secondary-actions/);
  assert.doesNotMatch(picker, />\s*Presenter absent\s*<\/button>/);
});

test("recording a student result stops the answer timer instead of auto-marking timeout", () => {
  const picker = read("src/components/PresenterStudentPicker.jsx");
  assert.match(picker, /if \(hasQuestionMode && !currentQuestion\) return;\s*\n\s*stopResponseTimer\(\);\s*\n\s*const result = recordedResult\(status\)/);
  assert.doesNotMatch(picker, /responseTimedOut[\s\S]{0,120}markCurrent\(/);
});

test("presenter live sync stays on the existing class document but isolates sessions", () => {
  const service = read("src/services/presenterLiveSessionService.js");
  assert.match(service, /onSnapshot/);
  assert.match(service, /updateDoc/);
  assert.match(service, /doc\(db, "classes", id\)/);
  assert.match(service, /presenterSessions\.\$\{key\}/);
  assert.match(service, /presenterActiveSessionKey/);
  assert.match(service, /PRESENTER_LAST_SESSION_KEY/);
  assert.doesNotMatch(service, /liveTeachingSessions/);
});

test("class timer publishes and consumes shared absolute timer state", () => {
  const source = read("src/components/PresenterSessionTimer.jsx");
  assert.match(source, /usePresenterLiveSession/);
  assert.match(source, /timerEndAt/);
  assert.match(source, /timerUpdatedAtMs/);
  assert.match(source, /publishTimerState/);
  assert.match(source, /computer ↔ iPad live/);
});


test("attendance-owned timer is consumed as authoritative shared state", () => {
  const source = read("src/components/PresenterSessionTimer.jsx");
  assert.match(source, /const attendanceControlsTimer = presenterLive\.isToday/);
  assert.match(source, /liveState\.classStartSource === "checkin"/);
  assert.match(source, /sessionTimingAuthority \|\| "attendance"/);
  assert.match(source, /const candidateRemoteEndAt = remoteRunning/);
  assert.match(source, /const candidateRemoteEndAt = remoteRunning \? clock\.deadlineMs : 0/);
  assert.match(source, /const maximumAllowedEndAt/);
  assert.match(source, /Math\.min\(candidateRemoteEndAt, maximumAllowedEndAt\)/);
  assert.match(source, /Math\.min\(durationSeconds, Math\.ceil\(\(remoteEndAt - nowMs\) \/ 1000\)\)/);
  assert.match(source, /if \(attendanceControlsTimer\) return;/);
  assert.match(source, /Class started/);
  assert.match(source, /The class timer was started from Attendance/);
  assert.doesNotMatch(source, /Managed by Attendance/);
  assert.doesNotMatch(source, /const timerNeedsRepair = remoteRunning/);
  assert.doesNotMatch(source, /durationMismatch && checkinEndAt/);
});

test("student picker synchronizes class, student, question, fair-pick state and response deadline", () => {
  const picker = read("src/components/PresenterStudentPicker.jsx");
  assert.match(picker, /setPresenterClassContext/);
  assert.match(picker, /usePresenterLiveSession/);
  assert.match(picker, /pickerStudentKey/);
  assert.match(picker, /pickerQuestionId/);
  assert.match(picker, /pickerResponseDeadline/);
  assert.match(picker, /pickerRoundPicked/);
  assert.match(picker, /pickerRoundQuestionIds/);
  assert.match(picker, /Computer ↔ iPad live/);
});

test("A1 and general presenters synchronize their stage position", () => {
  const a1 = read("src/components/A1GrammarPresenter.jsx");
  const general = read("src/components/TeachingSlidePresenter.jsx");
  for (const source of [a1, general]) {
    assert.match(source, /usePresenterLiveSession/);
    assert.match(source, /presenterStageUpdatedAtMs/);
    assert.match(source, /presenterStageIndex/);
    assert.match(source, /presenterLessonId/);
  }
  assert.match(a1, /presenterItemIndex/);
  assert.match(general, /presenterQuestionIndex/);
});


test("presenter applies synchronized timer snapshots even when check-in used the same browser session", () => {
  const source = read("src/components/PresenterSessionTimer.jsx");
  assert.match(source, /if \(!presenterLive\.hasSnapshot \|\| !presenterLive\.isToday \|\| !remoteStamp\) return;/);
  assert.doesNotMatch(source, /!presenterLive\.isRemoteState \|\| !remoteStamp/);
  assert.match(source, /remote\.classStartSource === "checkin"/);
  assert.match(source, /Running from Attendance/);
});


test("presenter heartbeat is low-frequency and does not write countdown ticks", () => {
  const hook = read("src/hooks/usePresenterLiveSession.js");
  assert.match(hook, /PRESENTER_HEARTBEAT_MS = 90 \* 1000/);
  assert.match(hook, /presenterHeartbeatAtMs/);
  assert.match(hook, /window\.setInterval\(heartbeat, PRESENTER_HEARTBEAT_MS\)/);
  assert.doesNotMatch(hook, /setInterval\([^\n]*1000\)/);
});

test("presenter timer recognizes check-in class end state", () => {
  const source = read("src/components/PresenterSessionTimer.jsx");
  assert.match(source, /remote\.classStatus === "ended"/);
  assert.match(source, /Class ended from check-in/);
});


test("manual presenter timer uses explicit waiting running and paused lifecycle states", () => {
  const source = read("src/components/PresenterSessionTimer.jsx");
  assert.match(source, /classLifecycleStatus: "running"/);
  assert.match(source, /classLifecycleStatus: "paused"/);
  assert.match(source, /classLifecycleStatus: "waiting"/);
  assert.match(source, /if \(attendanceControlsTimer \|\| !running\) return;/);
});


test("per-student warm-up suspends and hides the picker answer timer", () => {
  const presenter = read("src/components/TeachingSlidePresenter.jsx");
  const picker = read("src/components/PresenterStudentPicker.jsx");
  assert.match(presenter, /responseTimerEnabled=\{!warmupPerStudent\}/);
  assert.match(picker, /if \(!responseTimerEnabled \|\| !responseDeadline \|\| lastMarked\) return undefined/);
  assert.match(picker, /if \(!responseTimerEnabled\) \{[\s\S]*setResponseDeadline\(0\)[\s\S]*return;/);
  assert.match(picker, /current && responseTimerEnabled \? \(/);
  assert.match(picker, /effectiveRemoteDeadline = responseTimerEnabled \? remoteDeadline : 0/);
  assert.match(picker, /pickerResponseDeadline: sharedResponseDeadline/);
  assert.match(picker, /pickerResponseTimedOut: sharedResponseTimedOut/);
});


test("slide offers a manual timer fallback when Attendance marks class started but timer sync failed", () => {
  const source = read("src/components/PresenterSessionTimer.jsx");
  const css = read("src/components/PresenterSessionTimer.css");

  assert.match(source, /const attendanceTimerNeedsManualStart = attendanceControlsTimer/);
  assert.match(source, /!Boolean\(liveState\.timerExpired\)/);
  assert.match(source, /!Boolean\(liveState\.timerRunning\)/);
  assert.match(source, /Start timer manually/);
  assert.match(source, /startAttendanceTimerManually/);
  assert.match(source, /classStartedAtMs \+ \(durationSeconds \* 1000\)/);
  assert.match(source, /timerRepairSource: "presenter-manual-fallback"/);
  assert.match(source, /sessionTimingAuthority: "attendance"/);
  assert.match(source, /Attendance marked the class started, but the timer is not running/);
  assert.match(css, /is-attendance-repair/);
});

test("Agenda Start class opens Presenter and starts the class timer in one click", () => {
  const dashboard = read("src/pages/TeacherLessonDashboardPage.jsx");
  const timer = read("src/components/PresenterSessionTimer.jsx");

  assert.match(dashboard, /startClassUrl = slideUrl \? `\$\{slideUrl\}\?present=1&autostart=1`/);
  assert.match(dashboard, /onClick=\{preparePresenterStart\}>Start class<\/Link>/);
  assert.match(dashboard, /setPresenterClassContext\(\{ classId, classRecordId, sessionKey \}\)/);
  assert.match(dashboard, /presenterSessionKey\(/);
  assert.match(timer, /new URLSearchParams\(window\.location\.search\)\.get\("autostart"\) === "1"/);
  assert.match(timer, /agendaAutoStartHandledRef/);
  assert.match(timer, /startPresenterLiveSession\(/);
  assert.match(timer, /classStartSource: "presenter"/);
  assert.match(timer, /url\.searchParams\.delete\("autostart"\)/);
});


test("Presenter acknowledges Attendance start only after timer state is usable", () => {
  const source = read("src/components/PresenterSessionTimer.jsx");

  assert.match(source, /const attendanceStartRequestId = normalize\(liveState\.attendanceStartRequestId\)/);
  assert.match(source, /presenterStartAckMatches/);
  assert.match(source, /const timerReady = Boolean\(liveState\.timerRunning\)/);
  assert.match(source, /presenterStartAckRequestId: attendanceStartRequestId/);
  assert.match(source, /presenterStartAckAtMs: Date\.now\(\)/);
  assert.match(source, /presenterStartAckDeviceId: presenterLive\.deviceId/);
  assert.match(source, /presenterStartAckStatus: timerReady \? "timer-running" : "time-up"/);
  assert.match(source, /liveState\.attendanceStartAttempt/);
  assert.match(source, /Attendance connected · timer synced/);
});

test("Presenter ignores ended state unless Attendance ended the exact lesson, class and curriculum day", () => {
  const source = read("src/components/PresenterSessionTimer.jsx");

  assert.match(source, /const currentLessonIds = \[slide\?\.assignmentId, slide\?\.id\]/);
  assert.match(source, /const liveLessonIds = \[liveState\.assignmentId, liveState\.lessonId\]/);
  assert.match(source, /const liveSessionMatchesCurrentLesson = currentLessonIds\.length > 0/);
  assert.match(source, /const currentClassId = normalize\(presenterLive\.expectedClassId/);
  assert.match(source, /const liveClassId = normalize\(liveState\.classId\)/);
  assert.match(source, /const currentCurriculumDay = Number/);
  assert.match(source, /const liveCurriculumDay = Number\(liveState\.curriculumDay \|\| 0\)/);
  assert.match(source, /const liveSessionMatchesCurrentClassDay = liveSessionMatchesCurrentLesson/);
  assert.match(source, /&& liveSessionMatchesCurrentClass/);
  assert.match(source, /&& liveSessionMatchesCurrentDay/);
  assert.match(source, /const attendanceSessionEnded = presenterLive\.isToday\s*&& liveSessionMatchesCurrentClassDay\s*&& Boolean\(attendanceEndRequestId\)/);
  assert.match(source, /const attendanceControlsTimer = presenterLive\.isToday\s*&& liveSessionMatchesCurrentClassDay/);
  assert.match(source, /if \(!liveSessionMatchesCurrentClassDay\) return/);
  assert.match(source, /classId: normalize\(presenterLive\.expectedClassId/);
  assert.match(source, /curriculumDay: Number/);
});

test("Presenter completion screen is Attendance-authoritative and always offers a way out", () => {
  const source = read("src/components/PresenterSessionTimer.jsx");
  const css = read("src/components/PresenterSessionTimer.css");

  assert.match(source, /createPortal/);
  assert.match(source, /attendanceSessionEnded && !endedScreenDismissed && typeof document !== "undefined"/);
  assert.match(source, /Boolean\(attendanceEndRequestId\)/);
  assert.doesNotMatch(source, /class_has_ended_banner\.png/);
  assert.match(source, /Attendance ended this exact class session/);
  assert.match(source, />Close presenter</);
  assert.match(source, />Return to Attendance</);
  assert.match(source, />Back to slides</);
  assert.match(source, /window\.close\(\)/);
  assert.match(source, /window\.opener\.focus\(\)/);
  assert.match(source, /onClick=\{dismissEndedScreen\}/);
  assert.match(source, />\s*End in Attendance\s*</);
  assert.doesNotMatch(source, />\s*End class\s*</);
  assert.match(css, /\.presenter-class-ended-screen\s*\{[\s\S]*position:\s*fixed/);
  assert.match(css, /\.presenter-class-ended-panel\s*\{/);
  assert.match(css, /\.presenter-class-ended-actions\s*\{/);
});

test("ended-session dismissal survives presenter remounts without leaking to a new class session", () => {
  const source = read("src/components/PresenterSessionTimer.jsx");

  assert.match(source, /ENDED_SCREEN_DISMISSAL_PREFIX/);
  assert.match(source, /endedScreenDismissalKey\(/);
  assert.match(source, /window\.localStorage\.getItem\(key\) === "1"/);
  assert.match(source, /window\.localStorage\.setItem\(endedScreenKey, "1"\)/);
  assert.doesNotMatch(source, /setEndedScreenDismissed\(false\)/);
});

test("timer patch preserves one session timer import even when imports are reordered", () => {
  const patch = read("scripts/patchPresenterSessionAndResponseTimersCore.mjs");
  const timerImport = 'import PresenterSessionTimer from "./PresenterSessionTimer.jsx";';
  for (const [variable, component] of [
    ["teachingSource", "TeachingSlidePresenter"],
    ["a1Source", "A1GrammarPresenter"],
  ]) {
    assert.ok(patch.includes(`if (!${variable}.includes('${timerImport}')) {`), variable);
    const source = read(`src/components/${component}.jsx`);
    assert.equal(source.split(timerImport).length - 1, 1, component);
  }
});

test("timer patch does not add a second class timer to modern presenter toolbars", () => {
  const patch = read("scripts/patchPresenterSessionAndResponseTimersCore.mjs");

  assert.match(patch, /if \(!\/<PresenterSessionTimer\\b\/\.test\(teachingSource\)\)/);
  assert.match(patch, /if \(!\/<PresenterSessionTimer\\b\/\.test\(a1Source\)\)/);
});

test("Presenter self-repairs a missing Attendance timer before showing manual fallback", () => {
  const source = read("src/components/PresenterSessionTimer.jsx");

  assert.match(source, /timerRepairSource: "presenter-auto-repair"/);
  assert.match(source, /classStartedAtMs \+ \(durationSeconds \* 1000\)/);
  assert.match(source, /setAttendanceRepairState\("repairing"\)/);
  assert.match(source, /setAttendanceRepairState\("failed"\)/);
  assert.match(source, /4000/);
  assert.match(source, /attendanceTimerNeedsManualStart && attendanceRepairState === "failed"/);
  assert.match(source, /Repairing timer…/);
  assert.match(source, /Start timer manually/);
});


test("Presenter acknowledges Attendance end only after the shared class is ended", () => {
  const source = read("src/components/PresenterSessionTimer.jsx");

  assert.match(source, /const attendanceEndRequestId = normalize\(liveState\.attendanceEndRequestId\)/);
  assert.match(source, /presenterEndAckMatches/);
  assert.match(source, /if \(!attendanceControlsTimer \|\| !attendanceSessionEnded \|\| !attendanceEndRequestId\) return(?: undefined)?;/);
  assert.match(source, /presenterEndAckRequestId: attendanceEndRequestId/);
  assert.match(source, /presenterEndAckAtMs: Date\.now\(\)/);
  assert.match(source, /presenterEndAckDeviceId: presenterLive\.deviceId/);
  assert.match(source, /presenterEndAckStatus: "ended"/);
  assert.match(source, /presenterEndAckDurationSeconds/);
});

test("Presenter routes class ending back to Attendance instead of ending the shared session itself", () => {
  const source = read("src/components/PresenterSessionTimer.jsx");
  const css = read("src/components/PresenterSessionTimer.css");

  assert.match(source, /const canReturnToAttendanceForEnd = Boolean/);
  assert.match(source, /function returnToAttendance\(\)/);
  assert.match(source, /Attendance is the authority for ending the class/);
  assert.match(source, />\s*End in Attendance\s*<\/button>/);
  assert.doesNotMatch(source, />\s*End class\s*<\/button>/);
  assert.match(css, /\.presenter-session-timer-actions \.presenter-session-end/);
});


test("Presenter completion controls recover when the browser refuses window.close", () => {
  const source = read("src/components/PresenterSessionTimer.jsx");

  assert.match(source, /function closePresenter\(\)/);
  assert.match(source, /window\.close\(\)/);
  assert.match(source, /window\.setTimeout\(\(\) => \{/);
  assert.match(source, /if \(!window\.closed\) window\.location\.assign\(attendanceReturnUrl\)/);
  assert.match(source, /function returnToAttendance\(\)/);
  assert.match(source, /window\.opener && !window\.opener\.closed/);
  assert.match(source, /window\.location\.assign\(attendanceReturnUrl\)/);
});


test("Presenter shows a non-blocking level-aware lesson budget with stage guidance", () => {
  const source = read("src/components/PresenterSessionTimer.jsx");
  const css = read("src/components/PresenterSessionTimer.css");

  assert.match(source, /const elapsedSeconds = Math\.max\(0, durationSeconds - Number\(remaining \|\| 0\)\)/);
  assert.match(source, /min used/);
  assert.match(source, /min remaining/);
  assert.match(source, /Stage guide \{stageGuideMinutes\} min/);
  assert.match(source, /role="progressbar"/);
  assert.match(source, /aria-label="Lesson time used"/);
  assert.match(css, /\.presenter-session-budget/);
  assert.match(css, /\.presenter-session-budget-track/);
  assert.match(css, /\.presenter-session-budget-bar/);
});

test("teacher-selected 5 or 7 minute presets survive B1 Day 25 Hören initialization", () => {
  const source = read("src/components/TeachingSlidePresenter.jsx");
  const presetHandler = source.match(/function setTimerMinutes\(minutes, mode = "activity"\) \{[\s\S]*?\n  \}/)?.[0] || "";
  assert.match(presetHandler, /activityTimerMinutesRef\.current = safeMinutes/);
  assert.match(presetHandler, /setActivityTimerMinutes\(safeMinutes\)/);
  assert.match(presetHandler, /setTimerRemaining\(seconds\)/);

  const init = source.match(/useEffect\(\(\) => \{\s*setQuestionIndex\(0\);[\s\S]*?\n  \}, \[([^\]]+)\]\);/);
  assert.ok(init, "The stage initializer effect must be present");
  assert.match(init[0], /stage\?\.variant === "interactive-listening"/);
  assert.match(init[0], /Number\(stage\?\.suggestedMinutes \|\| 6\)/);
  assert.match(init[0], /activityTimerMinutesRef\.current = minutes/);
  assert.match(init[0], /setTimerRemaining\(activityTimerMinutesRef\.current \* 60\)/);
  assert.match(init[1], /slide\?\.assignmentId/);
  assert.match(init[1], /stage\?\.id/);
  assert.match(init[1], /stage\?\.variant/);
  assert.doesNotMatch(init[1], /\bactivityTimerMinutes\b/,
    "Preset state must not reinitialize the current stage or reset its countdown");
  assert.match(source, /onClick=\{\(\) => setTimerMinutes\(minutes, a2B1ActivityTimer \? "activity" : "stage"\)\}/);
  assert.match(source, /const timerPresets = a2B1ActivityTimer/);
  assert.match(source, /setTimerRemaining\(activityTimerMinutes \* 60\)/,
    "Reset must still honour the duration chosen by the teacher");
});
