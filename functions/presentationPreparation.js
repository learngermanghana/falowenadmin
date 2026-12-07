"use strict";
const crypto = require("node:crypto");
const tasks = require("./presentationPreparationTasks.json");
const { isActiveStudent } = require("./classSessionReminderEmails");
const { activePaidRow } = require("./effectiveEnrollmentProfile");
const clean = x => String(x ?? "").trim();
const lower = x => clean(x).toLowerCase();
const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
const hash = (...parts) => crypto.createHash("sha256").update(JSON.stringify(parts)).digest("hex");
const validId = x => /^[A-Za-z0-9_-]{1,180}$/.test(clean(x));
const inactive = new Set(["inactive","archived","withdrawn","cancelled","canceled","deleted","blocked","suspended","trial_expired","expired","purged"]);
function getTask(level, day, choice) {
  if (!["A2","B1"].includes(level) || !Number.isInteger(day) || day < 1 || day > 28) fail(400,"Invalid German lesson.");
  const options = tasks[level][day];
  const selected = options?.find(x => x.choice === choice);
  if (!selected) fail(400,"Select a valid presentation topic.");
  return selected;
}
function responseFields(body, questions, validateResponse) {
  if (body.answers === undefined || body.answers === null) return {answer:validateResponse(body.answer)};
  if (questions?.length !== 4 || !Array.isArray(body.answers) || body.answers.length !== 4 || body.answers.some(x=>typeof x!=="string")) fail(400,"Invalid guiding answers.");
  const answers=body.answers.map(clean);
  return {answer:validateResponse(answers.filter(Boolean).join("\n\n")),answers};
}
const SPEAKING_NOTE_LIMITS=Object.freeze({A2:8,B1:10,B2:12,C1:15});
function speakingNoteWords(value) {
  return (String(value||"").match(/[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*/gu)||[]).length;
}
function speakingNoteIssue(value,level) {
  const max=SPEAKING_NOTE_LIMITS[level];
  if(!max||typeof value!=="string")return "Invalid speaking notes.";
  if(value.length>max*15||speakingNoteWords(value)>max)return "Maximum "+max+" words per point.";
  if(/[\r\n!?]|\.(?:\s|$)/u.test(value)||/^(?:ich|du|wir|er|sie|es|man|ihr)\s+(?:bin|bist|ist|sind|seid|war|waren|habe|hast|hat|haben|heiße|heißt|wohne|wohnt|leben|lebe|lebt|arbeite|arbeitet|studiere|studiert|möchte|möchten|will|wollen|kann|können|gehe|geht|finde|denke|mache|muss|müssen|werde|werden)\b/iu.test(value.trim()))return "Use keywords and short phrases, not full sentences.";
  if(value.trim()&&!speakingNoteWords(value))return "Enter meaningful keywords.";
  return "";
}
function speakingNoteFields(body,points,level) {
  if(!Array.isArray(body.notes)||!Array.isArray(points)||!points.length||body.notes.length!==points.length||body.notes.some(x=>typeof x!=="string"))fail(400,"Save one short keyword note per speaking point. Reload the editor if needed.");
  const notes=body.notes.map(clean);
  for(const note of notes){const issue=speakingNoteIssue(note,level);if(issue)fail(400,issue);}
  if(!notes.some(Boolean))fail(400,"Enter at least one keyword note.");
  return {noteAnswers:notes,notesUpdatedAt:Date.now()};
}
// Keep original answer/answers untouched; only validated notes reach the teacher.
function speakingNoteView(value,points,level,includeLegacy=false) {
  value=value||{};
  const notes=Array.isArray(value.noteAnswers)&&value.noteAnswers.length===points.length&&value.noteAnswers.some(x=>typeof x==="string"&&x.trim())&&value.noteAnswers.every(x=>!speakingNoteIssue(x,level))?value.noteAnswers:null;
  const legacy=!!(value.answer||value.answers?.some(Boolean)||value.noteAnswers?.some(Boolean));
  return {notes,answer:notes?notes.filter(Boolean).join("\n\n"):"",answers:notes,updatedAt:notes?value.notesUpdatedAt||null:value.updatedAt||null,needsNotes:!notes&&legacy,...(includeLegacy?{legacyAnswer:clean(value.answer)||((value.answers||[]).filter(Boolean).join("\n\n"))} : {})};
}
function germanPlacement(record, ledger, level) {
  if (!isActiveStudent(record) || inactive.has(lower(record.status)) || record.accountType === "exam_only") fail(403,"Your course access is inactive.");
  const primary = lower(record.program || record.language || "german");
  const placement = primary === "german" ? record : lower(record.secondaryProgram) === "german" ? record.coursePlacements?.german : null;
  const managed = ledger.filter(row => row.program === "german" && row.level === level);
  if (managed.length) {
    const active = activePaidRow(managed, "german");
    if (!active || active.status !== "active") fail(403,"Your German level enrollment is not active.");
    // Level enrollment records are authoritative. Never carry a class ID from a different placement.
    return active;
  }
  if (!placement || clean(placement.level || placement.levelId).toUpperCase() !== level || inactive.has(lower(placement.status)) || lower(placement.accessType) === "pending") fail(403,"You are not enrolled in this German level.");
  return placement;
}
function classMatches(klass, level, placement) {
  if (lower(klass.language || klass.program || "german") !== "german" || inactive.has(lower(klass.status))) return false;
  const classLevel = clean(klass.level || klass.levelId || klass.courseLevel || klass.name || klass.className).toUpperCase();
  if (!new RegExp("^"+level+"(?:\\b|$)").test(classLevel)) return false;
  const ids = [placement.classRecordId,placement.classId,placement.assignedClassId].map(clean).filter(Boolean);
  if (ids.length) return ids.every(id => id === klass.id || id === clean(klass.classId) || id === clean(klass.classRecordId));
  const name = lower(placement.className || placement.classname || placement.class);
  return !!name && [klass.name,klass.className].some(x => lower(x) === name);
}
async function resolveStudentClass(db, record, level) {
  const ledger = await db.collection("students").doc(record.id).collection("levelEnrollments").get();
  const placement = germanPlacement(record, ledger.docs.map(d=>d.data()), level);
  const ids = [placement.classRecordId,placement.classId,placement.assignedClassId].map(clean).filter(Boolean);
  let docs = [];
  if (ids.length) {
    if (!validId(ids[0])) fail(403,"Your class assignment needs attention. Ask your teacher.");
    docs = [await db.collection("classes").doc(ids[0]).get()];
  } else {
    const name = clean(placement.className || placement.classname || placement.class);
    if (!name) fail(403,"Your class assignment needs attention. Ask your teacher.");
    const results = await Promise.all(["name","className"].map(field=>db.collection("classes").where(field,"==",name).limit(3).get()));
    docs = [...new Map(results.flatMap(x=>x.docs).map(d=>[d.id,d])).values()];
  }
  const matches = docs.filter(d=>d.exists).map(d=>({...d.data(),id:d.id})).filter(c=>classMatches(c,level,placement));
  if (matches.length !== 1) fail(403,"Your class assignment needs attention. Ask your teacher.");
  return matches[0];
}
function preparationRef(db,classId,level,day,choice) {
  return db.collection("germanPresentationPreparations").doc(hash(classId,level,day,choice)).collection("entries");
}
// Scheduled class document IDs can contain spaces (e.g. A2 Dortmund Klasse_YYYY-MM-DD_1900).
function validSessionId(value) {
  return typeof value === "string" && value === value.trim() && value.length > 0 && value.length <= 200 && !/[\/\u0000-\u001f\u007f]/.test(value) && value !== "." && value !== "..";
}
function sessionTask(s) {
  if (s.choice?.startsWith("grammar-")) return null;
  const match = /^(A2|B1)-\d{1,2}\.(\d{1,2})$/.exec(s.assignmentId);
  if (!match) return null;
  const level=match[1],day=Number(match[2]);
  const task=tasks[level]?.[day]?.find(x=>x.choice===(s.choice||"default"));
  // Old or custom classroom sessions cannot read preparation for a different question.
  return task && task.prompt===s.prompt ? {level,day,...task}:null;
}
async function canReadSession(db,user,s,role) {
  if (!role || !validId(s.classId) || !validSessionId(s.sessionId)) return false;
  const [classDoc,sessionDoc] = await Promise.all([db.collection("classes").doc(s.classId).get(),db.collection("classSessions").doc(s.sessionId).get()]);
  if (!classDoc.exists || !sessionDoc.exists) return false;
  const klass=classDoc.data(), scheduled=sessionDoc.data();
  const classAliases=new Set([s.classId,klass.classRecordId,klass.classId].map(clean).filter(Boolean));
  const scheduledClassIds=[scheduled.classRecordId,scheduled.classId].map(clean).filter(Boolean);
  if (!scheduledClassIds.length || !scheduledClassIds.every(id=>classAliases.has(id)) || scheduled.superseded===true || ["cancelled","canceled","deleted","superseded"].includes(lower(scheduled.status))) return false;
  const assignments=[scheduled.assignmentId,scheduled.assignment_id,...[scheduled.assignmentIds,scheduled.assignments,scheduled.chapterIds,scheduled.curriculumIds].flatMap(x=>Array.isArray(x)?x:[])].map(x=>clean(x).toUpperCase());
  if (!assignments.includes(s.assignmentId)) return false;
  if (role==="admin") return true;
  const staff=(await db.collection("falowenStaffAccess").doc(user.uid).get()).data();
  const pages=Array.isArray(staff?.pages)?staff.pages.includes("teaching-slides"):staff?.staffRole==="teacher";
  return !!(staff?.active && pages && staff.languages?.includes("german") && user.staffLanguages?.includes("german") && klass.tutorId===user.uid);
}
function createPreparationHandlers({db,findStudent,teacherRole,validateResponse}) {
  async function learner(req,user) {
    const body=req.body||{},level=body.level,day=body.day,action=body.action;
    if (!["load","save"].includes(action)) fail(400,"Invalid preparation action.");
    if (!["A2","B1"].includes(level) || !Number.isInteger(day) || day<1 || day>28) fail(400,"Invalid German lesson.");
    const record=await findStudent(db,user);
    const klass=await resolveStudentClass(db,record,level);
    const options=tasks[level][day];
    const task=getTask(level,day,body.choice||options[0].choice);
    const ref=preparationRef(db,klass.id,level,day,task.choice).doc(hash(record.id));
    if(action==="save"){
      const fields=speakingNoteFields(body,task.points,level);
      await ref.set({studentId:record.id,...fields},{merge:true});
      return {options,task,...speakingNoteView(fields,task.points,level),saved:true};
    }
    const snap=await ref.get();
    return {options,task,...speakingNoteView(snap.exists?snap.data():null,task.points,level,true)};
  }
  async function teacherRows(user,s,diagnostic) {
    const task=sessionTask(s);
    if (!task) { if(diagnostic) diagnostic.status=s.choice?.startsWith("grammar-")?"not-applicable":"topic-mismatch"; return []; }
    if (!await canReadSession(db,user,s,teacherRole(user))) { if(diagnostic) diagnostic.status="session-mismatch"; return []; }
    if(diagnostic) diagnostic.status="loaded";
    const snap=await preparationRef(db,s.classId,task.level,task.day,task.choice).limit(200).get();
    const rows=await Promise.all(snap.docs.map(async d=>{
      const value=d.data();
      if(!validId(value.studentId)) return null;
      const record=await db.collection("students").doc(value.studentId).get();
      if(!record.exists) return null;
      const student={...record.data(),id:record.id};
      try{const klass=await resolveStudentClass(db,student,task.level);if(klass.id!==s.classId)return null;}catch(e){if(e.status===403)return null;throw e;}
      return {id:d.id,studentName:clean(student.name||student.fullName||student.displayName)||"Student",...speakingNoteView(value,task.points,task.level),preparedBeforeClass:true};
    }));
    return rows.filter(Boolean);
  }
  return {learner,teacherRows};
}
module.exports={SPEAKING_NOTE_LIMITS,speakingNoteWords,speakingNoteIssue,speakingNoteFields,speakingNoteView,responseFields,getTask,germanPlacement,classMatches,sessionTask,canReadSession,createPreparationHandlers};
