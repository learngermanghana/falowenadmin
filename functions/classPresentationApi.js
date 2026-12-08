const crypto = require("node:crypto");
const {createPreparationHandlers,responseFields,sessionTask,speakingNoteFields,speakingNoteView,SPEAKING_NOTE_LIMITS} = require("./presentationPreparation");
const clean = v => String(v || "").trim();
const lower = v => clean(v).toLowerCase().replace(/\s+/g, " ");
const fail = (status, message) => { throw Object.assign(new Error(message), {status}); };
const safeId = v => /^[a-zA-Z0-9_-]{1,180}$/.test(clean(v));
const hash = (...parts) => crypto.createHash("sha256").update(JSON.stringify(parts)).digest("hex");
const OWNER = "moxflex@gmail.com", STAFF = "staff@falowen.app";
function teacherRole(u) {
  const email = u.email_verified === true ? lower(u.email) : "";
  if (u.admin === true || u.role === "admin" || email === OWNER) return "admin";
  const staff = u.staff === true || ["staff","tutor"].includes(u.role) || email === STAFF;
  if (!staff || (Array.isArray(u.staffLanguages) && !u.staffLanguages.includes("german"))) return "";
  if (Array.isArray(u.staffPages) ? !u.staffPages.includes("teaching-slides") : u.staffRole === "reviewer") return "";
  return "staff";
}
function classAliases(c) {
  return [c.id,c.classId,c.classRecordId,c.name,c.className].map(lower).filter(Boolean);
}
function studentInClass(student, klass) {
  const aliases = new Set(classAliases(klass));
  const placements = [student, student.german, student.germanEnrollment, student.enrollments?.german, student.languageEnrollments?.german].filter(Boolean);
  return placements.some(p => [p.classId,p.classRecordId,p.assignedClassId,p.className,p.classname,p.class,p.group,p.cohort].some(v=>aliases.has(lower(v))));
}
function validateOpen(body) {
  const classId=clean(body.classId), sessionId=clean(body.sessionId), sessionDate=clean(body.sessionDate), assignmentId=clean(body.assignmentId).toUpperCase(), choice=clean(body.choice || "default");
  if (!safeId(classId) || !sessionId || sessionId.length>200 || !/^\d{4}-\d{2}-\d{2}$/.test(sessionDate) || !/^(?:A2|B1)-\d{1,2}\.(?:[1-9]|1\d|2[0-8])$/.test(assignmentId) || !safeId(choice)) fail(400,"Invalid class, session or lesson.");
  const prompt=clean(body.prompt);
  const keywords=(Array.isArray(body.keywords)?body.keywords:[]).map(clean).filter(Boolean);
  const questions=(Array.isArray(body.questions)?body.questions:[]).map(clean).filter(Boolean);
  if (!prompt || prompt.length>500 || keywords.length>12 || questions.length>12 || [...keywords,...questions].some(s=>s.length>350)) fail(400,"Invalid presentation prompt.");
  return {classId,sessionId,sessionDate,assignmentId,choice,prompt,keywords,questions};
}
function validateResponse(value) {
  const answer=clean(value);
  if (!answer || answer.length>3000) fail(400,"Write between 1 and 3000 characters.");
  return answer;
}
async function findStudent(db,user) {
  const direct=await db.collection("students").doc(user.uid).get();
  if(direct.exists) return {id:direct.id,...direct.data()};
  const link=await db.collection("studentAuthLinks").doc(user.uid).get();
  if(link.exists && safeId(link.data()?.studentId)){
    const snap=await db.collection("students").doc(link.data().studentId).get();
    if(snap.exists) return {id:snap.id,...snap.data()};
  }
  for(const field of ["uid","authUid","firebaseUid","firebaseUID"]){
    const q=await db.collection("students").where(field,"==",user.uid).limit(2).get();
    if(q.size===1) return {id:q.docs[0].id,...q.docs[0].data()};
    if(q.size>1) fail(403,"Your account needs to be linked to one student record.");
  }
  fail(403,"Your Falowen student account is not linked. Ask your teacher for help.");
}
async function getClass(db,id,level="A2") {
  const doc=await db.collection("classes").doc(id).get();
  if(!doc.exists) fail(404,"Class not found. Open the lesson from the class schedule.");
  const klass={...doc.data(),id:doc.id};
  if(lower(klass.language)==="swahili" || ![klass.level,klass.levelId,klass.courseLevel,klass.name,klass.className,klass.classId].some(v=>new RegExp("^"+level+"(?:\\b|$)","i").test(clean(v)))) fail(403,"This German class does not match the lesson level.");
  return klass;
}
function timerView(s){
  const fallback=s.timerEndsAt?{running:true,durationSeconds:300,remainingSeconds:Math.max(0,Math.ceil((s.timerEndsAt-Date.now())/1000)),endsAt:s.timerEndsAt,updatedAt:s.timerStartedAt||0,hasStarted:true}:{running:false,durationSeconds:300,remainingSeconds:300,endsAt:null,updatedAt:0,hasStarted:false};
  const timer=s.timerState&&typeof s.timerState==="object"?s.timerState:fallback;
  if(timer.running&&Number(timer.endsAt)<=Date.now())return {...timer,running:false,remainingSeconds:0,endsAt:null,finished:true,hasStarted:true};
  return {...timer,finished:Boolean(timer.finished||(timer.hasStarted&&Number(timer.remainingSeconds)===0))};
}
function notePolicy(s){
  if(/^grammar-workbook-grammar(?:-\d+)?-\d+$/.test(s.choice||""))return null;
  const level=s.assignmentId.split("-")[0],task=sessionTask(s);
  const points=task?.points||(s.keywords?.length?s.keywords:s.questions?.length?s.questions:[s.prompt]);
  return {level,points,questions:task?.questions||s.questions||[],limit:SPEAKING_NOTE_LIMITS[level]};
}
function sessionView(s){return {notePolicy:notePolicy(s),activity:/^grammar-workbook-grammar(?:-\d+)?-\d+$/.test(s.choice||"")?"grammar":"presentation",id:s.id,className:s.className,assignmentId:s.assignmentId,sessionDate:s.sessionDate,prompt:s.prompt,keywords:s.keywords,questions:s.questions,expiresAt:s.expiresAt,timer:timerView(s)};}
// Both workbook and QR saves use the same hashed student identity. Prefer the
// newest confirmed save, retaining live response precedence for equal/legacy timestamps.
function mergePresentationResponses(prepared,live) {
  const rows=new Map(prepared.map(row=>[row.id,row]));
  for(const row of live) {
    const previous=rows.get(row.id);
    if(!previous || (previous.needsNotes&&!row.needsNotes) || (!row.needsNotes===!previous.needsNotes&&(Number(row.updatedAt)||0)>=(Number(previous.updatedAt)||0))) rows.set(row.id,row);
  }
  return [...rows.values()].sort((a,b)=>a.studentName.localeCompare(b.studentName));
}
function registerClassPresentationRoutes({app,db,admin}) {
  const sessions=db.collection("classPresentationSessions");
  const auth=async req=>{
    const match=clean(req.headers.authorization).match(/^Bearer (.+)$/i);
    if(!match) fail(401,"Sign in with your Falowen account.");
    let u;try{u=await admin.auth().verifyIdToken(match[1]);}catch{fail(401,"Sign in again.");}
    if(!u.uid) fail(401,"Sign in again.");
    return u;
  };
  const wrap=fn=>async(req,res)=>{res.set("Cache-Control","no-store");try{const user=await auth(req);res.json({ok:true,...await fn(req,user)});}catch(e){res.status(e.status||500).json({ok:false,error:e.status?e.message:"Presentation request failed. Please retry."});}};
  const load=async id=>{if(!/^[a-f0-9]{64}$/.test(clean(id)))fail(404,"Presentation not found.");const ref=sessions.doc(id),snap=await ref.get();if(!snap.exists)fail(404,"Presentation not found.");return {ref,s:{id:snap.id,...snap.data()}};};
  const teacher= (u,s)=> {const role=teacherRole(u);if(!role || (s && role!=="admin" && s.teacherUid!==u.uid))fail(403,"Teacher access required.");};

  const student=async (u,s)=>{
    if(Date.now()>s.expiresAt)fail(410,"This presentation link has expired.");
    const [record,klass]=await Promise.all([findStudent(db,u),getClass(db,s.classId,s.assignmentId.split("-")[0])]);
    if(!studentInClass(record,klass))fail(403,"This presentation is for another class.");
    if(["inactive","withdrawn","cancelled","canceled","suspended"].includes(lower(record.status)))fail(403,"Your student account is inactive.");
    return record;
  };
  const preparation=createPreparationHandlers({db,findStudent:(db,user)=>findStudent(db,user),teacherRole,validateResponse});
  app.post("/class-presentation/preparation",wrap(preparation.learner));
  app.post("/class-presentation/open",wrap(async(req,u)=>{
    teacher(u);
    const payload=validateOpen(req.body||{}),klass=await getClass(db,payload.classId,payload.assignmentId.split("-")[0]);
    const id=hash(payload.classId,payload.sessionId,payload.sessionDate,payload.assignmentId,payload.choice);
    const ref=sessions.doc(id);
    const session=await db.runTransaction(async tx=>{
      const snap=await tx.get(ref);
      if(snap.exists){const current={id,...snap.data()};teacher(u,current);return current;}
      const value={...payload,className:clean(klass.name||klass.className||klass.classId)||klass.id,teacherUid:u.uid,expiresAt:Date.now()+12*60*60*1000,createdAt:Date.now(),timerState:{running:false,durationSeconds:300,remainingSeconds:300,endsAt:null,updatedAt:0,hasStarted:false}};
      tx.create(ref,value);return {id,...value};
    });
    if(Date.now()>session.expiresAt)fail(410,"This class presentation has expired.");
    return {session:sessionView(session),canEmail:teacherRole(u)==="admin"};
  }));
  app.get("/class-presentation/student/:id",wrap(async(req,u)=>{
    const {ref,s}=await load(req.params.id);const record=await student(u,s);
    const snap=await ref.collection("responses").doc(hash(record.id)).get();
    const policy=notePolicy(s),value=snap.exists?snap.data():null;
    return {session:sessionView(s),...(policy?speakingNoteView(value,policy.points,policy.level,true):{answer:clean(value?.answer),answers:value?.answers||null})};
  }));
  app.post("/class-presentation/timer/:id",wrap(async(req,u)=>{
    const {ref,s}=await load(req.params.id);teacher(u,s);
    if(Date.now()>s.expiresAt)fail(410,"This class presentation has expired.");
    const body=req.body||{};
    if(typeof body.running!=="boolean")fail(400,"Invalid timer state.");
    const durationSeconds=Number(body.durationSeconds),remainingSeconds=Number(body.remainingSeconds);
    if(!Number.isInteger(durationSeconds)||durationSeconds<0||durationSeconds>3600||!Number.isInteger(remainingSeconds)||remainingSeconds<0||remainingSeconds>3600)fail(400,"Invalid timer duration.");
    const now=Date.now(),running=body.running&&remainingSeconds>0;
    const timerState={running,durationSeconds,remainingSeconds,endsAt:running?now+remainingSeconds*1000:null,updatedAt:now,hasStarted:Boolean(s.timerState?.hasStarted||running),finished:false};
    await db.runTransaction(async tx=>{const snap=await tx.get(ref);if(!snap.exists)fail(404,"Presentation not found.");const current={id:snap.id,...snap.data()};teacher(u,current);tx.update(ref,{timerState});});
    return {timer:timerView({timerState})};
  }));
  app.get("/class-presentation/student/:id/timer",wrap(async(req,u)=>{
    const {ref,s}=await load(req.params.id);await student(u,s);
    const snap=await ref.get();return {timer:timerView({id:snap.id,...snap.data()})};
  }));
  app.post("/class-presentation/student/:id",wrap(async(req,u)=>{
    const {ref,s}=await load(req.params.id);const record=await student(u,s);
    const policy=notePolicy(s),body=req.body||{};
    const fields=policy?speakingNoteFields(body,policy.points,policy.level):{...responseFields(body,[],validateResponse),updatedAt:Date.now()};
    await ref.collection("responses").doc(hash(record.id)).set({studentName:clean(record.name||record.fullName||record.displayName)||"Student",...fields},{merge:true});
    return {saved:true,...(policy?speakingNoteView(fields,policy.points,policy.level):{})};
  }));
  app.get("/class-presentation/teacher/:id",wrap(async(req,u)=>{
    const {ref,s}=await load(req.params.id);teacher(u,s);
    const snap=await ref.collection("responses").limit(200).get();
    const preparationDiagnostic={};
    const prepared=await preparation.teacherRows(u,s,preparationDiagnostic);
    const policy=notePolicy(s);
    const live=snap.docs.map(d=>{const value=d.data();return {id:d.id,studentName:value.studentName,...(policy?speakingNoteView(value,policy.points,policy.level):{answer:value.answer,answers:value.answers||null,updatedAt:value.updatedAt})};});
    return {session:sessionView(s),preparationStatus:preparationDiagnostic.status,responses:mergePresentationResponses(prepared,live)};
  }));
}
module.exports={registerClassPresentationRoutes,teacherRole,studentInClass,validateOpen,validateResponse,mergePresentationResponses};
