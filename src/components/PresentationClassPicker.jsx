import {useState} from "react";
import {auth} from "../firebaseAuth.js";
import {getAdminRole} from "../utils/authRoles.js";
import {matchingPresentationSessions,presentationContext} from "../utils/classPresentation.js";
import {sessionDateInTimezone,toSessionDate} from "../utils/liveClassScheduling.js";
import {resolveCourseDictionaryLevel} from "../data/courseSessionGroups.js";
import {attendanceRequest} from "../services/assignedTutorAttendanceService.js";

export default function PresentationClassPicker({assignmentId,onSelect}){
 const [classes,setClasses]=useState(null),[selected,setSelected]=useState(""),[sessions,setSessions]=useState([]),[klass,setKlass]=useState(null),[sessionId,setSessionId]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState("");
 async function loadClasses(){
  setBusy(true);setError("");
  try{
   const user=auth.currentUser;if(!user)throw Error("Sign in as a teacher.");
   const role=getAdminRole((await user.getIdTokenResult()).claims);
   let rows;
   if(role==="admin"){const {listClassCohorts}=await import("../services/liveClassService.js");rows=await listClassCohorts();}
   else if(role==="staff"){rows=(await attendanceRequest(user,"assigned-tutor-attendance",{action:"presentation-list"})).classes;}
   else throw Error("Teaching access is required.");
   setClasses((rows||[]).filter(row=>String(row.language||"").toLowerCase()!=="swahili"&&resolveCourseDictionaryLevel(row)==="B1"));
  }catch(e){setError(e.message||"Could not load your classes.");}finally{setBusy(false);}
 }
 async function loadSessions(id){
  setSelected(id);setSessionId("");setSessions([]);setKlass(null);setError("");
  if(!id)return;
  setBusy(true);
  try{
   const user=auth.currentUser;if(!user)throw Error("Sign in as a teacher.");
   const role=getAdminRole((await user.getIdTokenResult()).claims);
   let rows,record;
   if(role==="admin"){const {listClassSessions}=await import("../services/liveClassService.js");rows=await listClassSessions(id);record=classes.find(c=>c.id===id);}
   else if(role==="staff"){const data=await attendanceRequest(user,"assigned-tutor-attendance",{action:"presentation-sessions",classId:id});rows=data.sessions;record=data.klass;}
   else throw Error("Teaching access is required.");
   setKlass(record);setSessions(matchingPresentationSessions(rows||[],assignmentId).filter(s=>toSessionDate(s.startsAt)));
  }catch(e){setError(e.message||"Could not load class sessions.");}finally{setBusy(false);}
 }
 function choose(){
  const row=sessions.find(s=>s.id===sessionId);
  if(!row||!klass)return;
  const sessionDate=sessionDateInTimezone(toSessionDate(row.startsAt),klass.timezone||"Africa/Accra");
  const params=new URLSearchParams({classRecordId:klass.id,sessionId:row.id,sessionDate,assignmentId});
  const context=presentationContext(params.toString(),assignmentId);
  if(!context){setError("This session could not be matched to the lesson.");return;}
  const url=new URL(window.location.href);
  for(const [name,value] of params)url.searchParams.set(name,value);
  url.searchParams.set("classId",klass.id);
  window.history.replaceState(window.history.state,"",url);
  onSelect(context);
 }
 return <section className="presentation-class-picker" aria-label="Share presentation QR">
  <strong>Share QR · Saved presentations</strong>
  <p>Select the actual B1 class and lesson session to open the shared preparation link.</p>
  {classes===null?<button type="button" disabled={busy} onClick={loadClasses}>{busy?"Loading classes…":"Choose class to share QR"}</button>:<>
   <label>Class<select value={selected} disabled={busy} onChange={e=>loadSessions(e.target.value)}><option value="">Choose class</option>{classes.map(c=><option key={c.id} value={c.id}>{c.name||c.className||c.id}</option>)}</select></label>
   {!classes.length&&<p>No available B1 classes were found.</p>}
   {selected&&<label>Lesson session<select value={sessionId} disabled={busy} onChange={e=>setSessionId(e.target.value)}><option value="">Choose matching session</option>{sessions.map(s=><option key={s.id} value={s.id}>{sessionDateInTimezone(toSessionDate(s.startsAt),klass?.timezone||"Africa/Accra")} · {s.topic||assignmentId}</option>)}</select></label>}
   {selected&&!busy&&!sessions.length&&<p>No matching lesson session. Check the class schedule.</p>}
   <button type="button" disabled={busy||!sessionId} onClick={choose}>Use session · Share QR</button>
  </>}
  <a href="/live-classes">Open Live Classes</a>
  {error&&<p role="alert" className="a2-live-error">{error}</p>}
 </section>;
}
