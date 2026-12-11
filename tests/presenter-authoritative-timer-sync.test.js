import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

function read(path) {
  return fs.readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
}

test("class timer accepts newest shared timer even when unrelated presenter state was last updated by this device", () => {
  const source = read("src/components/PresenterSessionTimer.jsx");
  const remoteGuard = source.match(/const remoteStamp = Number\(remote\.timerUpdatedAtMs[^\n]*\);[\s\S]{0,260}?return;/)?.[0] || "";
  assert.match(remoteGuard, /presenterLive\.hasSnapshot/);
  assert.match(remoteGuard, /presenterLive\.isToday/);
  assert.match(remoteGuard, /remoteStamp/);
  assert.doesNotMatch(remoteGuard, /isRemoteState/);
  assert.match(source, /timerUpdatedBy:\s*presenterLive\.deviceId/);
  assert.match(source, /const nowMs = Date\.now\(\)/);
  assert.match(source, /remoteEndAt - nowMs/);
  assert.match(source, /sharedClassClock\(remote, nowMs/);
  assert.match(source, /Math\.min\(durationSeconds/);
});

test("presenter subscribes to the attendance-selected session instead of a stale active session", () => {
  const hook = read("src/hooks/usePresenterLiveSession.js");
  assert.match(hook, /function presenterUrlIdentity\(\)/);
  assert.match(hook, /params\.get\("sessionKey"\)/);
  assert.match(hook, /const requestedSessionKey = normalize\(urlIdentity\.sessionKey \|\| classContext\.sessionKey\)/);
  assert.match(hook, /requestedSessionKey\.startsWith/);
  assert.match(hook, /const subscriptionSessionKey/);
  assert.match(hook, /subscribePresenterLiveSession\([\s\S]*subscriptionSessionKey,[\s\S]*\);/);
  assert.match(hook, /\[classRecordId, subscriptionSessionKey\]/);
});

test("Presenter URL session identity overrides stale local storage context", () => {
  const hook = read("src/hooks/usePresenterLiveSession.js");
  assert.match(hook, /mergePresenterContext\(getPresenterClassContext\(\), urlIdentity\)/);
  assert.match(hook, /sessionKey: normalize\(urlIdentity\.sessionKey\) \|\| normalize\(base\.sessionKey\)/);
  assert.match(hook, /const targetSessionKey = normalize\([\s\S]*urlIdentity\.sessionKey \|\| liveState\?\.sessionKey \|\| classContext\.sessionKey/);
  assert.match(hook, /if \(normalize\(urlIdentity\.sessionKey\) && nextSessionKey !== normalize\(urlIdentity\.sessionKey\)\) return/);
  assert.match(hook, /urlIdentityMatchesSlide/);
});

test("attendance-owned countdown can never display longer than the configured class duration", () => {
  const source = read("src/components/PresenterSessionTimer.jsx");
  assert.match(source, /lastRemoteTimerStampRef\.current = 0/);
  assert.match(source, /const maximumAllowedEndAt/);
  assert.match(source, /Math\.min\(candidateRemoteEndAt, maximumAllowedEndAt\)/);
  assert.match(source, /Math\.min\(durationSeconds, Math\.ceil\(\(endAt - Date\.now\(\)\) \/ 1000\)\)/);
});

test("attendance reconnect repairs stale duration even if the old shared timer is not running", () => {
  const source = read("src/pages/CheckinDisplayPage.jsx");
  assert.match(source, /shared\.classStartSource === "checkin"[\s\S]*timerDurationMismatch \|\| timerRemainingTooLong/);
  assert.match(source, /sharedIsActive && presenterLiveState\.classStartSource !== "checkin"/);
  assert.match(source, /Attendance-owned sessions are revalidated against the level duration/);
});

test("attendance status uses the defined presenter status value", () => {
  const source = read("src/pages/CheckinDisplayPage.jsx");
  assert.match(source, /const presenterStatus = useMemo/);
  assert.match(source, /detail: slideSyncStatus\.message \|\| presenterStatus \|\|/);
  assert.doesNotMatch(source, /presenterStatusText/);
});

test("Attendance timer recovery does not cancel its own write when repairing state changes", () => {
  const source=read("src/components/PresenterSessionTimer.jsx");
  const block=source.slice(source.indexOf("const repairKey ="),source.indexOf("const verifyTimer ="));
  assert.match(block,/void \(async \(\) =>/);
  assert.match(block,/repairAttendancePresenterTimer\(presenterLive.classRecordId, presenterLive.sessionKey, classStartedAtMs/);
  assert.doesNotMatch(block,/clearTimeout\(repairTimer\)|setTimeout\(async/);
});
test("reconnect repairs an unexpired stopped Attendance timer even with a duration already initialized", () => {
  const source=read("src/pages/CheckinDisplayPage.jsx");
  const block=source.slice(source.indexOf("const timerNeverInitialized ="),source.indexOf("const canRepairSharedTimer ="));
  assert.match(block,/!shared.timerExpired/);
  assert.match(block,/!shared.timerRunning/);
  assert.doesNotMatch(block,/sharedTimerDuration <= 0/);
});
test("transactional timer recovery preserves the recorded start and refuses to revive ended or stale sessions", async () => {
  const source=read("src/services/presenterLiveSessionService.js");
  const functionSource=source.slice(source.indexOf("export async function repairAttendancePresenterTimer")).replace("export async function","async function");
  const start=Date.now()-60_000;
  let state={isActiveSession:true,classStartSource:"checkin",classStartedAtMs:start,sessionTimingAuthority:"attendance",timerRunning:false};
  let writes=[];
  const repair=new Function("db","doc","runTransaction","normalize","sessionStateFromClassData","sessionUpdates",functionSource+"; return repairAttendancePresenterTimer")(
    {},()=>({}),async (_db,callback)=>callback({get:async()=>({exists:()=>true,data:()=>({})}),update:(_ref,patch)=>writes.push(patch)}),
    value=>String(value||"").trim(),()=>state,(_key,patch)=>patch);
  const patch={timerLevel:"A1",timerDurationSeconds:3600,timerWarned:[]};
  assert.equal((await repair("class","session",start,patch)).ok,true);
  assert.equal(writes[0].timerEndAt,start+3600000);
  assert.ok(writes[0].timerRunning);
  assert.ok(writes[0].timerRemaining<=3540);
  assert.equal(writes[0].classStartedAtMs,undefined);
  writes=[];
  for(const override of [{classLifecycleStatus:"ended"},{isActiveSession:false},{classStartedAtMs:start+1},{classEndedAtMs:start+1000}]){
    const original=state;state={...state,...override};
    assert.equal((await repair("class","session",start,patch)).ok,false);
    assert.equal(writes.length,0);state=original;
  }
  state={...state,timerExpired:true};
  assert.equal((await repair("class","session",start,patch)).unchanged,true);
  assert.equal(writes.length,0);
});
