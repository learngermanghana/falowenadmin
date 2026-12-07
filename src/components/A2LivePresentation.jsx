import {useEffect,useRef,useState} from "react";
import {QRCodeCanvas} from "qrcode.react";
import {presentationContext,presentationPrompt,presentationActivityTimer} from "../utils/classPresentation.js";
import PresentationFollowUpQuestions from "./PresentationFollowUpQuestions.jsx";
import "./A2LivePresentation.css";

export default function A2LivePresentation({task,choice,assignmentId,children,timerRemaining,timerRunning,timerDurationSeconds,timerControlVersion,presentationSessions,rosterCount}){
 const context=presentationContext(typeof window==="undefined"?"":window.location.search,assignmentId);
 const prompt=presentationPrompt(task,choice);
 const key=[context?.classId,context?.sessionId,assignmentId,prompt.choice].join("|");
 return <LiveSession key={key} context={context} prompt={prompt} task={task} timerRemaining={timerRemaining} timerRunning={timerRunning} timerDurationSeconds={timerDurationSeconds} timerControlVersion={timerControlVersion} rosterCount={rosterCount} savedSession={presentationSessions?.get(key)} rememberSession={value=>presentationSessions?.set(key,value)}>{children}</LiveSession>;
}
function LiveSession({context,prompt,task,children,timerRemaining,timerRunning,timerDurationSeconds,timerControlVersion,rosterCount,savedSession,rememberSession}){
 const [session,setSession]=useState(savedSession?.session||null),[canEmail,setCanEmail]=useState(savedSession?.canEmail===true),[rows,setRows]=useState([]),[selected,setSelected]=useState(""),[busy,setBusy]=useState(""),[notice,setNotice]=useState(""),[error,setError]=useState(""),[showQr,setShowQr]=useState(true),[showTask,setShowTask]=useState(true),[emailPending,setEmailPending]=useState(false),[timerSyncError,setTimerSyncError]=useState("");
 const [individual,setIndividual]=useState(false);
 const [mode,setMode]=useState("prepare");
 const [lastRefresh,setLastRefresh]=useState(null);
 const [autoRefresh,setAutoRefresh]=useState(true);
 const inFlight=useRef(null);
 const activeRef=useRef(true);
 useEffect(()=>{activeRef.current=true;return()=>{activeRef.current=false;};},[]);
 function readSelection(id){
  try{const value=JSON.parse(window.sessionStorage.getItem("falowen:presentation:view:"+id)||"{}");return {selected:typeof value.selected==="string"?value.selected:"",mode:["present","correct"].includes(value.mode)?value.mode:"prepare"};}catch{return {selected:"",mode:"prepare"};}
 }
 function changeView(nextMode,nextSelected=selected){
  setMode(nextMode);setSelected(nextSelected);setShowQr(nextMode==="prepare");
  if(session?.id){try{window.sessionStorage.setItem("falowen:presentation:view:"+session.id,JSON.stringify({mode:nextMode,selected:nextSelected}));}catch{}}
 }
 useEffect(()=>{
  if(!session?.id)return;
  const previous=readSelection(session.id);
  setMode(previous.mode);setSelected(previous.selected);setShowQr(previous.mode==="prepare");
 },[session?.id]);
 const [preparationStatus,setPreparationStatus]=useState("");
 function applyResponses(data){setRows(data.responses||[]);setPreparationStatus(data.preparationStatus||"");setLastRefresh(Date.now());}
 const guided=context?.assignmentId?.startsWith("A2-")&&prompt.questions?.length===4;
 const answer=rows.find(row=>row.id===selected);
 const qrRef=useRef(null);
 const writingFocus=useRef(false);
 const timerQueue=useRef(Promise.resolve());
 const timerControlRef=useRef(null);
 timerControlRef.current=presentationActivityTimer({running:timerRunning,remainingSeconds:timerRemaining,durationSeconds:timerDurationSeconds});
 const link=session?window.location.origin+"/class-presentation/"+session.id:"";
 async function action(name,fn){if(busy)return;setBusy(name);setError("");setNotice("");try{await fn();}catch(e){setError(e.message||"Please try again.");}finally{setBusy("");}}
 const api=async(path,body)=>(await import("../services/classPresentationService.js")).presentationRequest(path,body);
 function loadResponses(id){
  if(inFlight.current?.id===id)return inFlight.current.promise;
  const promise=api("teacher/"+id).then(data=>{if(activeRef.current){applyResponses(data);setError("");}return data;}).finally(()=>{if(inFlight.current?.promise===promise)inFlight.current=null;});
  inFlight.current={id,promise};return promise;
 }
 function syncTimer(id){
  const payload=timerControlRef.current;
  const request=timerQueue.current.catch(()=>{}).then(()=>api("timer/"+id,payload));
  timerQueue.current=request;
  return request;
 }
 useEffect(()=>{
  if(!session?.id)return;
  let active=true;
  setTimerSyncError("");
  syncTimer(session.id).catch(e=>{if(active)setTimerSyncError(e.message||"Could not sync the activity timer.");});
  return()=>{active=false;};
 },[session?.id,timerControlVersion]);
 useEffect(()=>{
  if(!writingFocus.current||!showQr||answer)return;
  writingFocus.current=false;
  qrRef.current?.focus({preventScroll:true});
  qrRef.current?.scrollIntoView({block:"nearest"});
 },[showQr,answer]);
 async function open(){await action("open",async()=>{
  const result=await api("open",{...context,...prompt});
  rememberSession(result);
  setSession(result.session);setCanEmail(result.canEmail===true);setShowQr(true);
  await loadResponses(result.session.id);setNotice("Link ready. Share it with your class.");
 });}
 useEffect(()=>{
  if(!session?.id)return;
  let active=true;
  const loadRows=async()=>{try{await loadResponses(session.id);}catch(e){if(active)setError(e.message||"Could not refresh saved presentations.");}};
  if(savedSession?.session?.id===session.id)void loadRows();
  const onFocus=()=>{if(document.visibilityState==="visible")void loadRows();};
  window.addEventListener("focus",onFocus);
  return()=>{active=false;window.removeEventListener("focus",onFocus);};
 },[session?.id]);
 // Only the visible writing activity polls. No subscription, background job,
 // or repeated reads during student presentations/correction.
 useEffect(()=>{
  if(!session?.id||mode!=="prepare"||!timerRunning||!autoRefresh)return;
  let active=true,timeout;
  async function tick(){
   if(!active)return;
   if(document.visibilityState==="visible"){
    try{await loadResponses(session.id);}catch(e){if(active)setError(e.message||"Could not refresh saved presentations.");}
   }
   if(active)timeout=window.setTimeout(tick,45000);
  }
  timeout=window.setTimeout(tick,45000);
  return()=>{active=false;window.clearTimeout(timeout);};
 },[session?.id,mode,timerRunning,autoRefresh]);
 async function refresh(){await action("refresh",async()=>{await loadResponses(session.id);setNotice("Responses refreshed.");});}
 async function copy(){await action("copy",async()=>{await navigator.clipboard.writeText(link);setNotice("Link copied. Paste into Zoom chat.");});}
 async function email(){if(emailPending||!window.confirm("Send the presentation link to the students in "+session.className+"?"))return;setEmailPending(true);setError("");setNotice("Sending the presentation link to the class…");const pendingNotice=window.setTimeout(()=>setNotice("The email request is still processing. You can keep using the presentation controls."),15000);try{const {emailPresentationLink}=await import("../services/classPresentationService.js");const receipt=await emailPresentationLink(session,link);setNotice((receipt?.sheet?.message||"Email request accepted by the communication service.")+" Check Communication History for delivery updates.");}catch(e){setError(e.message||"Please try again.");}finally{window.clearTimeout(pendingNotice);setEmailPending(false);}}
 function backToWriting(){writingFocus.current=true;changeView("prepare","");setShowTask(true);}
 function nextStudent(){const index=rows.findIndex(row=>row.id===selected);const next=rows[index+1];if(next)changeView("present",next.id);}
 const visibleAnswer=mode!=="prepare"&&answer;
 const nextAvailable=rows.length>0&&rows.findIndex(row=>row.id===selected)<rows.length-1;
 if(!context)return <>{children}<small>Open this lesson from the class schedule to collect saved presentations.</small></>;
 return <section className="a2-live-presentation">
  {!session?<><div className="a2-live-toolbar"><strong>Live-Schreibaufgabe · Schreiben → Speichern → Präsentieren</strong><button type="button" onClick={open} disabled={!!busy}>{busy==="open"?"Opening…":"Schreibaufgabe starten · QR & gespeicherte Präsentationen"}</button></div>{children}</>:
  <>
   <nav className="a2-live-modes" aria-label="Classroom presentation mode">{[["prepare","Preparation"],["present","Presentation"],["correct","Correction"]].map(([value,label])=><button type="button" key={value} aria-pressed={mode===value} onClick={()=>changeView(value,value==="prepare"?"":selected||rows[0]?.id||"")}>{label}</button>)}</nav>
   <div className="a2-live-toolbar"><strong>{session.prompt}</strong><div className="a2-live-actions">
    {mode==="prepare"&&<><button type="button" onClick={copy} disabled={!!busy}>Copy student link</button>
    <button type="button" onClick={()=>setShowQr(v=>!v)} aria-expanded={showQr}>{showQr?"Hide QR":"Show QR"}</button>
    {canEmail&&<button type="button" onClick={email} disabled={!!busy||emailPending}>{emailPending?"Sending…":"Email class"}</button>}
    </>}
    <button type="button" onClick={refresh} disabled={!!busy}>{busy==="refresh"?"Loading…":"Refresh answers"}</button>
   </div></div>
   {mode==="prepare"&&showQr&&<div ref={qrRef} tabIndex={-1} className="a2-live-share"><QRCodeCanvas value={link} size={128} marginSize={4}/><div><strong>Prepare your presentation</strong><p>Scan or open the student page, sign in, write and save. Use the questions below.</p><a href={link} target="_blank" rel="noreferrer">Open student page</a></div></div>}
   <div className="a2-live-readiness" aria-live="polite">
    <strong>{rows.length} saved{Number.isInteger(rosterCount)&&rosterCount>0&&rows.length<=rosterCount?" / "+rosterCount+" in roster":""}</strong>
    <span>{lastRefresh?"Updated "+new Date(lastRefresh).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}):"Not refreshed yet"}</span>
    {mode==="prepare"&&<label><input type="checkbox" checked={autoRefresh} onChange={e=>setAutoRefresh(e.target.checked)}/> Auto-refresh while writing timer runs</label>}
   </div>
   <div className="a2-live-picker"><label>Choose student <select value={selected} onChange={e=>{if(e.target.value)changeView("present",e.target.value);else backToWriting();}}><option value="">No student selected</option>{rows.map(row=><option key={row.id} value={row.id}>{row.studentName}{row.preparedBeforeClass?" · Workbook":" · QR"}</option>)}</select></label>{mode!=="prepare"&&<><button type="button" onClick={backToWriting}>Back to writing</button><button type="button" onClick={nextStudent} disabled={!nextAvailable}>Next student →</button></>}</div>
   {visibleAnswer?<div className="a2-live-answer"><small>{answer.studentName} · {mode==="correct"?"Original saved answer":"Lies deinen Text laut vor."}</small>{guided&&answer.answers?.length===4&&<button type="button" aria-pressed={individual} onClick={()=>setIndividual(v=>!v)}>{individual?"Show combined presentation":"Show individual answers"}</button>}{guided&&individual&&answer.answers?.length===4?<ol>{answer.answers.map((value,i)=><li key={i}><strong>{prompt.questions[i]}</strong><p style={{whiteSpace:"pre-wrap"}}>{value||"—"}</p></li>)}</ol>:<p style={{whiteSpace:"pre-wrap"}}>{answer.answer}</p>}{mode==="correct"?<CorrectionPanel key={answer.id+":"+answer.updatedAt}/>:<PresentationFollowUpQuestions level={context.assignmentId.split("-")[0]} day={task.day}/>}</div>:mode==="prepare"?<p className="a2-live-hint">Students can save in their workbook or using the QR link. Select a saved student to present.</p>:<p className="a2-live-hint">Select a saved presentation first.</p>}
   {mode==="prepare"&&<><button type="button" className="a2-live-task-toggle" onClick={()=>setShowTask(v=>!v)} aria-expanded={showTask}>{showTask?"Hide original workbook task":"Show original workbook task"}</button>{showTask&&children}</>}

  </>}
  {["session-mismatch","topic-mismatch"].includes(preparationStatus)&&<p role="alert" className="a2-live-error">Saved workbook presentations could not be matched to this scheduled lesson. Live QR answers are still available. Check the class and lesson in Attendance, then refresh.</p>}
  {notice&&<p role="status" className="a2-live-notice">{notice}</p>}{timerSyncError&&<p role="alert" className="a2-live-error">{timerSyncError}</p>}{error&&<p role="alert" className="a2-live-error">{error}</p>}
 </section>;
}

function CorrectionPanel(){
 const [original,setOriginal]=useState(""),[corrected,setCorrected]=useState(""),[reason,setReason]=useState("");
 return <section className="a2-live-correction" aria-label="Teacher correction"><h3>Classroom correction</h3><p>Type a sentence from the original and a correction for discussion. This is not a grade and does not change the student's saved text.</p><label>Original sentence<textarea rows={2} value={original} onChange={e=>setOriginal(e.target.value)}/></label><label>Corrected sentence<textarea rows={2} value={corrected} onChange={e=>setCorrected(e.target.value)}/></label><label>Grammar explanation<textarea rows={2} value={reason} onChange={e=>setReason(e.target.value)}/></label>{(original||corrected||reason)&&<div className="a2-live-correction-preview">{original&&<p><del>{original}</del></p>}{corrected&&<p><strong>{corrected}</strong></p>}{reason&&<p>{reason}</p>}</div>}</section>;
}
