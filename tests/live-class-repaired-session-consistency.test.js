import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const source = path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
test("official repair keeps canonical session data and does not re-run legacy A1 positional repairs",()=>{
 const service=source("src/services/liveClassLessonDateRepairService.js");
 assert.match(service,/getDocsFromServer/);
 assert.match(service,/\.\.\.preferred,\s*\.\.\.session,/);
 assert.match(service,/officialScheduleRepairedAt: serverTimestamp\(\)/);
 assert.match(service,/while \(existingIds\.has\(sessionId\) \|\| assignedIds\.has\(sessionId\)\)/);
 const compatible=source("src/services/liveClassCompatibilityService.js");
 assert.match(compatible,/hasAdminRebuiltA2Schedule\(klass\) \|\| hasAdminRepairedA1Schedule\(klass\)/);
});
test("repair checks missing curriculum positions, verifies refreshed data and keeps selected class across tabs",()=>{
 const panel=source("src/components/LiveClassLessonDateRepair.jsx");
 assert.match(panel,/plan\.missingLessons > 0/);
 assert.match(panel,/const refreshed = await refresh\(\)/);
 assert.match(panel,/verified\.missingLessons \|\| verified\.changedLessons/);
 const workspace=source("src/pages/LiveClassesPage.js");
 assert.equal((workspace.match(/initialClassId: selectedClassId, onClassChange: setSelectedClassId/g)||[]).length,2);
});
