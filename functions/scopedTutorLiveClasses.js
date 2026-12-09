// Scoped server-side management. Do not put meeting secrets in class documents.
const { canAdministerAttendance } = require("./assignedTutorAttendance");
const { studentBelongsToClass, isActiveStudent } = require("./classSessionReminderEmails");
const PRIVATE_ZOOM_PREFIX = "private-class:";
const clean = value => String(value || "").trim();
const safeId = value => typeof value === "string" && value.length > 0 && value.length <= 160 && !value.includes("/");
const deny = () => Object.assign(new Error("Class access denied."), { status: 403 });

function mayManageClass(user, staff, klass) {
  if (!klass || klass.language !== "Swahili") return false;
  if (canAdministerAttendance(user)) return true;
  return user.staff === true && user.staffRole === "teacher" && staff?.active === true &&
    staff.staffRole === "teacher" && user.staffPages?.includes("live-classes") &&
    staff.pages?.includes("live-classes") && user.staffLanguages?.includes("swahili") &&
    staff.languages?.includes("swahili") && klass.tutorId === user.uid;
}
function validateZoom(input = {}) {
  let url;
  try { url = new URL(clean(input.url)); } catch { throw new Error("Enter a valid Zoom meeting URL."); }
  if (url.protocol !== "https:" || url.username || url.password || url.port ||
    !(url.hostname === "zoom.us" || url.hostname.endsWith(".zoom.us")) ||
    !/^\/j\/\d+\/?$/.test(url.pathname) || url.href.length > 2048) throw new Error("Use an HTTPS Zoom join link.");
  const meetingId = clean(input.meetingId).replace(/\s/g, "");
  const passcode = clean(input.passcode);
  if (!/^\d{9,11}$/.test(meetingId) || url.pathname.split("/")[2] !== meetingId || passcode.length > 100) throw new Error("Meeting ID must match the Zoom join link.");
  return { url: url.href, joinUrl: url.href, meetingId, passcode };
}
function draftFields(input = {}, uid) {
  const name = clean(input.name);
  const startDate = clean(input.startDate), endDate = clean(input.endDate);
  const timezone = clean(input.timezone);
  const validDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value+"T00:00:00Z")) && new Date(value+"T00:00:00Z").toISOString().slice(0,10) === value;
  if (name.length < 3 || name.length > 100 || !validDate(startDate) || !validDate(endDate) ||
      endDate < startDate || Date.parse(endDate)-Date.parse(startDate)>366*86400000) throw new Error("Enter a valid class name and date range (up to one year).");
  try { if (!timezone) throw Error(); new Intl.DateTimeFormat("en-GB",{timeZone:timezone}).format(); } catch { throw new Error("Select a valid time zone."); }
  const rules = input.scheduleRules;
  if (!Array.isArray(rules) || !rules.length || rules.length > 14) throw new Error("Add between one and fourteen weekly teaching times.");
  const seen = new Set();
  const scheduleRules = rules.map(row => {
    const day = clean(row.day), startTime = clean(row.startTime), durationMinutes = Number(row.durationMinutes);
    const key = day+":"+startTime;
    if (!["mon","tue","wed","thu","fri","sat","sun"].includes(day) || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(startTime) ||
      !Number.isInteger(durationMinutes) || durationMinutes < 15 || durationMinutes > 360 || seen.has(key)) throw new Error("Check the weekly schedule and remove duplicate teaching times.");
    seen.add(key); return {day,startTime,durationMinutes};
  });
  const slug = "swahili-" + name.toLowerCase().replace(/&/g," and ").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
  return {name,slug,language:"Swahili",levelId:"A1",tutorId:uid,startDate,endDate,timezone,scheduleRules,
    status:"draft",active:false,publicVisible:false,registrationOpen:false,classUrl:"/classes/#"+slug,
    generationStatus:"pending",generationError:"",classReminderEmailEnabled:false,attendanceConfirmationEmailEnabled:false};
}
function authorizedLearner(student, klass, uid) {
  if (!student || student.uid !== uid || !isActiveStudent(student) || !studentBelongsToClass(student, klass)) return false;
  // Self-selected signup class is not sufficient: require a verified institutional or paid enrollment.
  const approved = student.institutionId === "university-hamburg" &&
    student.cohortId === "university-hamburg-kiswahili-a1" &&
    student.institutionVerification === "approved" && student.accessType === "complimentary";
  const placement = student.program === "swahili" ? student : student.secondaryProgram === "swahili" ? student.coursePlacements?.swahili : null;
  if (!placement) return false;
  const explicitIds = [placement.classId, placement.classRecordId, placement.assignedClassId].map(clean).filter(Boolean);
  if (explicitIds.length && explicitIds.some(id=>id!==klass.id)) return false;
  return Boolean(approved || placement.paymentStatus === "paid");
}
async function loadStaff(db,user) {
  if (canAdministerAttendance(user)) return null;
  return (await db.collection("falowenStaffAccess").doc(user.uid).get()).data();
}
async function canReadMeeting(db,user,staff,klass) {
  if (mayManageClass(user,staff,klass)) return true;
  if (user.staff === true || ["staff","tutor"].includes(user.role)) return false;
  if (!["active","upcoming","ongoing"].includes(clean(klass.status).toLowerCase()) || klass.language !== "Swahili") return false;
  const rows = await db.collection("students").where("uid","==",user.uid).limit(10).get();
  return rows.docs.some(row => authorizedLearner(row.data(),klass,user.uid));
}
function registerScopedTutorLiveClasses(app,{admin,db,verifyUser}) {
  const timestamp = () => admin.firestore.FieldValue.serverTimestamp();
  app.post("/staff-live-classes", async (req,res) => {
    res.set("Cache-Control","private, no-store");
    let user;
    try { user = await verifyUser(req); } catch { return res.status(401).json({ok:false,error:"Sign in again."}); }
    try {
      const input=req.body||{}, action=input.action;
      const staff=await loadStaff(db,user);
      const administrator=canAdministerAttendance(user);
      const gate={language:"Swahili",tutorId:user.uid};
      if (!mayManageClass(user,staff,gate)) throw deny();
      if (action==="list") {
        const query = administrator ? db.collection("classes").where("language","==","Swahili") : db.collection("classes").where("tutorId","==",user.uid);
        const docs=await query.get();
        const classes=docs.docs.map(row=>({...row.data(),id:row.id})).filter(row=>mayManageClass(user,staff,row)).map(row=>({
          id:row.id,name:row.name,status:row.status,timezone:row.timezone,startDate:row.startDate,endDate:row.endDate,scheduleRules:row.scheduleRules||[],
          hasPrivateZoom:row.zoomProfileId===PRIVATE_ZOOM_PREFIX+row.id
        }));
        return res.json({ok:true,classes});
      }
      if (action==="create") {
        if (administrator) throw new Error("Use the existing administrator class creation form.");
        const fields=draftFields(input,user.uid);
        const ref=db.collection("classes").doc();
        await db.runTransaction(async tx=>{
          const duplicate=await tx.get(db.collection("classes").where("slug","==",fields.slug).limit(1));
          if (!duplicate.empty) throw new Error("A class with this name already exists. Ask the administrator to assign it to you.");
          tx.create(ref,{...fields,id:ref.id,createdAt:timestamp(),updatedAt:timestamp()});
        });
        return res.json({ok:true,classId:ref.id});
      }
      if (!safeId(input.classId)) throw new Error("Select a class.");
      const classRef=db.collection("classes").doc(input.classId);
      const meetingRef=db.collection("classPrivateZoomProfiles").doc(input.classId);
      if (action==="save-zoom") {
        const zoom=validateZoom(input);
        await db.runTransaction(async tx=>{
          const klass=(await tx.get(classRef)).data();
          if (!mayManageClass(user,staff,klass)) throw deny();
          tx.set(meetingRef,{...zoom,classId:input.classId,updatedAt:timestamp(),updatedBy:user.uid});
          tx.update(classRef,{zoomProfileId:PRIVATE_ZOOM_PREFIX+input.classId,updatedAt:timestamp()});
        });
        return res.json({ok:true});
      }
      return res.status(400).json({ok:false,error:"Unknown class action."});
    } catch(error) { return res.status(error.status||400).json({ok:false,error:error.message}); }
  });
  app.post("/class-private-zoom",async(req,res)=>{
    res.set("Cache-Control","private, no-store");
    let user;
    try { user=await verifyUser(req); } catch { return res.status(401).json({ok:false,error:"Sign in again."}); }
    try {
      const classId=req.body?.classId;
      if(!safeId(classId)) throw deny();
      const [classDoc,staff]=await Promise.all([db.collection("classes").doc(classId).get(),loadStaff(db,user)]);
      const klass={...classDoc.data(),id:classId};
      if(klass.zoomProfileId!==PRIVATE_ZOOM_PREFIX+classId || !await canReadMeeting(db,user,staff,klass)) throw deny();
      const meeting=(await db.collection("classPrivateZoomProfiles").doc(classId).get()).data();
      if(meeting?.classId!==classId) throw deny();
      return res.json({ok:true,zoom:{url:meeting.url,joinUrl:meeting.joinUrl,meetingId:meeting.meetingId,passcode:meeting.passcode}});
    } catch(error) { return res.status(error.status||400).json({ok:false,error:error.status===403?"Class access denied.":"Could not load the meeting."}); }
  });
}
module.exports={registerScopedTutorLiveClasses,mayManageClass,validateZoom,draftFields,authorizedLearner,PRIVATE_ZOOM_PREFIX};
