import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { authorizeAssignedTutor, registerAssignedTutorAttendance } = require("../functions/assignedTutorAttendance.js");
const { studentBelongsToClass } = require("../functions/classSessionReminderEmails.js");

const classId = "swahili-cohort";
const sessionId = "session-1";
const teacher = { uid: "tutor-1", staff: true, staffRole: "teacher", staffLanguages: ["swahili"] };
const klass = { name: "Kiswahili A1", tutorId: teacher.uid, language: "Swahili" };

function attendanceDb({ staff = { active: true, staffRole: "teacher", languages: ["swahili"] }, sessionClass = classId } = {}) {
  const data = {
    falowenStaffAccess: { [teacher.uid]: staff },
    classes: { [classId]: klass },
    classSessions: { [sessionId]: { classId: sessionClass } },
  };
  return { collection: name => ({ doc: id => ({ get: async () => ({ data: () => data[name][id] }) }) }) };
}

test("only the active assigned tutor can operate a session in their teaching language", async () => {
  const db = attendanceDb();
  assert.equal((await authorizeAssignedTutor(db, teacher, classId, sessionId)).klass.id, classId);
  assert.equal(await authorizeAssignedTutor(db, { ...teacher, uid: "different-tutor" }, classId, sessionId), null);
  assert.equal(await authorizeAssignedTutor(db, { ...teacher, staffLanguages: ["german"] }, classId, sessionId), null);
  assert.equal(await authorizeAssignedTutor(db, { ...teacher, staffRole: "reviewer" }, classId, sessionId), null);
  assert.equal(await authorizeAssignedTutor(attendanceDb({ staff: { active: false } }), teacher, classId, sessionId), null);
  assert.equal(await authorizeAssignedTutor(attendanceDb({ sessionClass: "other-class" }), teacher, classId, sessionId), null);
});

test("Swahili reminders and attendance include active secondary placements only", () => {
  const student = {
    program: "german", classId: "german-cohort", secondaryProgram: "swahili",
    coursePlacements: { swahili: { classRecordId: classId } },
  };
  assert.equal(studentBelongsToClass(student, { ...klass, id: classId }), true);
  assert.equal(studentBelongsToClass({ ...student, secondaryProgram: "" }, { ...klass, id: classId }), false);
  assert.equal(studentBelongsToClass(student, { id: "german-cohort", language: "German" }), true);
  assert.equal(studentBelongsToClass({ program: "german", classId }, { ...klass, id: classId }), false);
});

test("assigned attendance requires permission in both the token and current staff record", async () => {
  const staff = { active: true, staffRole: "teacher", languages: ["swahili"], pages: ["attendance"] };
  const token = { ...teacher, staffPages: ["attendance"] };
  assert.ok(await authorizeAssignedTutor(attendanceDb({ staff }), token, classId, sessionId));
  assert.equal(await authorizeAssignedTutor(attendanceDb({ staff }), { ...token, staffPages: ["marking"] }, classId, sessionId), null);
  assert.equal(await authorizeAssignedTutor(attendanceDb({ staff: { ...staff, pages: ["teaching-slides"] } }), token, classId, sessionId), null);
});


test("presentation class discovery preserves level metadata without granting attendance access", async () => {
 const user={uid:"teacher",staff:true,staffPages:["teaching-slides"],staffLanguages:["german"]};
 const staff={active:true,pages:["teaching-slides"],languages:["german"]};
 const classes={cohort:{name:"Dortmund Klasse",levelId:"B1",language:"German",tutorId:user.uid},other:{name:"Another class",levelId:"B1",language:"German",tutorId:"other"}};
 const sessions={lesson:{classId:"cohort",assignmentIds:["B1-1.2"],status:"scheduled",startsAt:"2026-12-11T19:00:00Z"},cancelled:{classId:"cohort",assignmentIds:["B1-1.2"],status:"cancelled"}};
 const rows={classes,classSessions:sessions,falowenStaffAccess:{teacher:staff}};
 const db={collection(name){assert.ok(Object.hasOwn(rows,name),"must not access attendance or students");return {doc:id=>({get:async()=>({data:()=>rows[name][id]})}),where:(field,op,value)=>({get:async()=>({docs:Object.entries(rows[name]).filter(([,row])=>row[field]===value).map(([id,row])=>({id,data:()=>row}))})})};}};
 const handlers={};registerAssignedTutorAttendance({post:(path,handler)=>{handlers[path]=handler;}},{db,verifyUser:async()=>user});
 async function call(body){let status=200,result;await handlers["/assigned-tutor-attendance"]({body},{status:n=>({json:value=>{status=n;result=value;}}),json:value=>{result=value;}});return {status,result};}
 const list=await call({action:"presentation-list"});assert.equal(list.status,200);assert.deepEqual(list.result.classes.map(c=>[c.id,c.levelId]),[["cohort","B1"]]);
 const matching=await call({action:"presentation-sessions",classId:"cohort"});assert.equal(matching.status,200);assert.deepEqual(matching.result.sessions.map(s=>s.id),["lesson"]);assert.equal(matching.result.students,undefined);
 assert.equal((await call({action:"presentation-sessions",classId:"other"})).status,403);
 assert.equal((await call({action:"save",classId:"cohort",sessionId:"lesson"})).status,403);
});
