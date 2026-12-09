import React, {useEffect,useState} from "react";
import {Link} from "react-router-dom";
import {useAuth} from "../context/AuthContext";
import {attendanceRequest} from "../services/assignedTutorAttendanceService";

const initialDraft=()=>({name:"",startDate:"",endDate:"",timezone:"Europe/Berlin",scheduleRules:[{day:"mon",startTime:"18:00",durationMinutes:90}]});
const initialZoom=()=>({url:"",meetingId:"",passcode:""});
const DAYS=["mon","tue","wed","thu","fri","sat","sun"];
const zones=[...new Set(["Europe/Berlin","Africa/Accra","Africa/Dar_es_Salaam","Africa/Nairobi","Europe/London",...(Intl.supportedValuesOf?.("timeZone")||[])])];

export default function TutorLiveClassesPage(){
 const {user,role}=useAuth();
 const [classes,setClasses]=useState([]),[selected,setSelected]=useState("");
 const [draft,setDraft]=useState(initialDraft),[zoom,setZoom]=useState(initialZoom);
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState(""),[error,setError]=useState("");
 const load=async()=>{const data=await attendanceRequest(user,"staff-live-classes",{action:"list"});setClasses(data.classes||[]);return data.classes||[];};
 useEffect(()=>{if(!user)return;let active=true;attendanceRequest(user,"staff-live-classes",{action:"list"}).then(data=>{if(active)setClasses(data.classes||[]);}).catch(()=>{if(active)setError("Could not load your assigned Kiswahili classes.");});return()=>{active=false;};},[user]);
 const selectedClass=classes.find(row=>row.id===selected);
 const patchDraft=(key,value)=>setDraft(old=>({...old,[key]:value}));
 const patchRule=(index,key,value)=>setDraft(old=>({...old,scheduleRules:old.scheduleRules.map((row,i)=>i===index?{...row,[key]:value}:row)}));
 async function submit(action,event){
  event.preventDefault();setBusy(true);setError("");setNotice("");
  try{
   const data=await attendanceRequest(user,"staff-live-classes",action==="create"?{action,...draft}:{action,classId:selected,...zoom});
   if(action==="create"){setDraft(initialDraft());setSelected(data.classId);setNotice("Private class draft created. An administrator must generate and publish the timetable.");}
   else{setZoom(initialZoom());setNotice("Private Zoom details saved for this class.");}
   await load();
  }catch(e){setError(e?.message||"Could not save your changes.");}finally{setBusy(false);}
 }
 const inputStyle={display:"block",width:"100%",boxSizing:"border-box",padding:8};
 return <main style={{display:"grid",gap:16,maxWidth:1000,margin:"auto",padding:12}}>
  <header><h1>{role==="admin"?"Kiswahili tutor class workspace":"My live classes"}</h1><p>Manage assigned Kiswahili classes and class-specific Zoom meetings. Class credentials are not included in public brochures.</p>{role==="admin"&&<Link to="/live-classes">Back to administrator Live Classes</Link>}</header>
  {notice&&<p role="status">{notice}</p>}{error&&<p role="alert">{error}</p>}
  {role!=="admin"&&<form onSubmit={e=>submit("create",e)} className="card" style={{display:"grid",gap:10,padding:16}}>
   <h2>Create a private Kiswahili A1 class</h2><p>Drafts are not open for registration. Your administrator will review and generate the timetable.</p>
   <label>Class name<input style={inputStyle} value={draft.name} minLength={3} maxLength={100} required onChange={e=>patchDraft("name",e.target.value)}/></label>
   <label>Class time zone<select style={inputStyle} value={draft.timezone} onChange={e=>patchDraft("timezone",e.target.value)}>{zones.map(zone=><option key={zone}>{zone}</option>)}</select></label>
   <label>First teaching date<input style={inputStyle} type="date" required value={draft.startDate} onChange={e=>patchDraft("startDate",e.target.value)}/></label>
   <label>Last teaching date<input style={inputStyle} type="date" required min={draft.startDate} value={draft.endDate} onChange={e=>patchDraft("endDate",e.target.value)}/></label>
   <fieldset><legend>Weekly teaching times (class time zone)</legend>{draft.scheduleRules.map((row,i)=><div key={i} style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:8}}>
    <label>Day<select value={row.day} onChange={e=>patchRule(i,"day",e.target.value)}>{DAYS.map(day=><option key={day}>{day}</option>)}</select></label>
    <label>Start<input type="time" required value={row.startTime} onChange={e=>patchRule(i,"startTime",e.target.value)}/></label>
    <label>Minutes<input type="number" min={15} max={360} step={1} required value={row.durationMinutes} onChange={e=>patchRule(i,"durationMinutes",e.target.value)}/></label>
    <button type="button" disabled={draft.scheduleRules.length===1} onClick={()=>patchDraft("scheduleRules",draft.scheduleRules.filter((_,index)=>index!==i))}>Remove</button>
   </div>)}<button type="button" disabled={draft.scheduleRules.length>=14} onClick={()=>patchDraft("scheduleRules",[...draft.scheduleRules,{day:"wed",startTime:"18:00",durationMinutes:90}])}>Add teaching time</button></fieldset>
   <button disabled={busy} type="submit">Create private draft</button>
  </form>}
  <section className="card" style={{display:"grid",gap:10,padding:16}}>
   <h2>Assigned classes</h2>
   {!classes.length?<p>No classes assigned yet.</p>:<label>Choose class<select style={inputStyle} value={selected} onChange={e=>{setSelected(e.target.value);setZoom(initialZoom());setNotice("");setError("");}}><option value="">Select a class</option>{classes.map(row=><option value={row.id} key={row.id}>{row.name} · {row.status}</option>)}</select></label>}
   {selectedClass&&<><p>{selectedClass.startDate} – {selectedClass.endDate} · {selectedClass.timezone||"Africa/Accra"}</p><ul>{selectedClass.scheduleRules.map((rule,i)=><li key={i}>{rule.day} · {rule.startTime} · {rule.durationMinutes} minutes</li>)}</ul>{role==="admin"&&<Link to={"/live-classes?classId="+encodeURIComponent(selectedClass.id)}>Review timetable and publication settings</Link>}
   <form onSubmit={e=>submit("save-zoom",e)} style={{display:"grid",gap:10}}>
    <h3>Private Zoom meeting</h3><p>{selectedClass.hasPrivateZoom?"A private meeting is configured. Enter new details to replace it.":"No private meeting configured yet."}</p>
    <label>Zoom join URL<input style={inputStyle} required type="url" autoComplete="off" value={zoom.url} onChange={e=>setZoom(old=>({...old,url:e.target.value}))}/></label>
    <label>Meeting ID<input style={inputStyle} required inputMode="numeric" value={zoom.meetingId} onChange={e=>setZoom(old=>({...old,meetingId:e.target.value}))}/></label>
    <label>Passcode<input style={inputStyle} type="password" autoComplete="new-password" value={zoom.passcode} onChange={e=>setZoom(old=>({...old,passcode:e.target.value}))}/></label>
    <button disabled={busy} type="submit">Save private Zoom meeting</button>
   </form></>}
  </section>
 </main>;
}
