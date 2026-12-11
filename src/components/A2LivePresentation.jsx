import {useEffect,useRef,useState} from "react";
import {QRCodeCanvas} from "qrcode.react";
import {presentationContext,presentationPrompt,presentationActivityTimer} from "../utils/classPresentation.js";
import PresentationFollowUpQuestions from "./PresentationFollowUpQuestions.jsx";
import "./A2LivePresentation.css";
import PresentationClassPicker from "./PresentationClassPicker.jsx";

export default function A2LivePresentation({task,choice,assignmentId,children,timerRemaining,timerRunning,timerDurationSeconds,timerControlVersion,presentationSessions,rosterCount}){
 const [selectedContext,setSelectedContext]=useState(null);
 const context=selectedContext?.assignmentId===assignmentId?selectedContext:presentationContext(typeof window==="undefined"?"":window.location.search,assignmentId);
 const prompt=presentationPrompt(task,choice);
 const key=[context?.classId,context?.sessionId,assignmentId,prompt.choice].join("|");
 return <LiveSession key={key} assignmentId={assignmentId} context={context} onSelectContext={setSelectedContext} prompt={prompt} task={task} timerRemaining={timerRemaining} timerRunning={timerRunning} timerDurationSeconds={timerDurationSeconds} timerControlVersion={timerControlVersion} rosterCount={rosterCount} savedSession={presentationSessions?.get(key)} rememberSession={value=>presentationSessions?.set(key,value)}>{children}</LiveSession>;
}
function LiveSession({assignmentId,context,onSelectContext,prompt,task,children,timerRemaining,timerRunning,timerDurationSeconds,timerControlVersion,rosterCount,savedSession,rememberSession}){
 const sampleCard=task.classPresentation||task.presentationPractice||task;
 const isB1=String(assignmentId||"").startsWith("B1-");
 const isA2=String(assignmentId||"").startsWith("A2-");
 const hasSample=(isA2&&task.day!==22&&sampleCard.branches?.length===4||isB1&&task.day!==23&&sampleCard.branches?.length>=5)&&sampleCard.branches.every(point=>point.practicePhrases?.length===3&&point.modelSentence);
 const thirdMode=hasSample?"sample":"correct";
 const [session,setSession]=useState(savedSession?.session||null),[canEmail,setCanEmail]=useState(savedSession?.canEmail===true),[rows,setRows]=useState([]),[selected,setSelected]=useState(""),[busy,setBusy]=useState(""),[notice,setNotice]=useState(""),[error,setError]=useState(""),[showQr,setShowQr]=useState(true),[showTask,setShowTask]=useState(true),[emailPending,setEmailPending]=useState(false),[timerSyncError,setTimerSyncError]=useState("");
 const [mode,setMode]=useState("prepare");
 const [lastRefresh,setLastRefresh]=useState(null);
 const [autoRefresh,setAutoRefresh]=useState(true);
 const inFlight=useRef(null);
 const activeRef=useRef(true);
 useEffect(()=>{activeRef.current=true;return()=>{activeRef.current=false;};},[]);
 function readSelection(id){
  try{const value=JSON.parse(window.sessionStorage.getItem("falowen:presentation:view:"+id)||"{}");return {selected:typeof value.selected==="string"?value.selected:"",mode:value.mode==="present"?"present":["correct","sample"].includes(value.mode)?thirdMode:"prepare"};}catch{return {selected:"",mode:"prepare"};}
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
 const notePoints=session?.notePolicy?.points||prompt.keywords||[];
 const readyRows=rows.filter(row=>Array.isArray(row.notes)&&row.notes.some(Boolean)&&!row.needsNotes);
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
 function nextStudent(){const index=readyRows.findIndex(row=>row.id===selected);const next=readyRows[index+1];if(next)changeView("present",next.id);}
 const visibleAnswer=(mode==="present"||mode==="correct")&&answer;
 const nextAvailable=readyRows.length>0&&readyRows.findIndex(row=>row.id===selected)<readyRows.length-1;
 if(!context)return <>{isB1&&<PresentationClassPicker assignmentId={assignmentId} onSelect={onSelectContext}/>} {children}{hasSample&&<details className="a2-live-sample"><summary>Key points &amp; sample answer</summary><SamplePanel card={sampleCard}/></details>}{!isB1&&<small>Open this lesson from the class schedule to collect saved presentations.</small>}</>;
 return <section className="a2-live-presentation">
  {!session?<><div className="a2-live-toolbar"><strong>Live-Schreibaufgabe · Schreiben → Speichern → Präsentieren</strong><button type="button" onClick={open} disabled={!!busy}>{busy==="open"?"Opening…":"Share QR · Prepare & saved presentations"}</button></div>{children}{hasSample&&<details className="a2-live-sample"><summary>Key points &amp; sample answer</summary><SamplePanel card={sampleCard}/></details>}</>:
  <>
   <nav className="a2-live-modes" aria-label="Classroom presentation mode">{[["prepare","Preparation"],["present","Presentation"],[thirdMode,hasSample?"Key points & sample answer":"Correction"]].map(([value,label])=><button type="button" key={value} aria-pressed={mode===value} onClick={()=>changeView(value,value==="prepare"?"":selected||readyRows[0]?.id||"")}>{label}</button>)}</nav>
   {isB1&&<><div className="a2-live-toolbar"><strong>Share presentation</strong><div className="a2-live-actions"><button type="button" onClick={copy} disabled={!!busy}>Copy student link</button>
    <button type="button" onClick={()=>setShowQr(v=>!v)} aria-expanded={showQr}>{showQr?"Hide QR":"Show QR"}</button>
    {canEmail&&<button type="button" onClick={email} disabled={!!busy||emailPending}>{emailPending?"Sending…":"Email class"}</button>}</div></div>
   {showQr&&<div ref={qrRef} tabIndex={-1} className="a2-live-share"><QRCodeCanvas value={link} size={128} marginSize={4}/><div><strong>Prepare your presentation</strong><p>Scan or open the student page, sign in and save short keywords. Speak freely using the notes.</p><a href={link} target="_blank" rel="noreferrer">Open student page</a></div></div>}</>}
   {mode==="sample"&&hasSample?<SamplePanel card={sampleCard}/>:<>
   <div className="a2-live-toolbar"><strong>{session.prompt}</strong><div className="a2-live-actions">
    {!isB1&&mode==="prepare"&&<><button type="button" onClick={copy} disabled={!!busy}>Copy student link</button>
    <button type="button" onClick={()=>setShowQr(v=>!v)} aria-expanded={showQr}>{showQr?"Hide QR":"Show QR"}</button>
    {canEmail&&<button type="button" onClick={email} disabled={!!busy||emailPending}>{emailPending?"Sending…":"Email class"}</button>}
    </>}
    <button type="button" onClick={refresh} disabled={!!busy}>{busy==="refresh"?"Loading…":"Refresh answers"}</button>
   </div></div>
   {!isB1&&mode==="prepare"&&showQr&&<div ref={qrRef} tabIndex={-1} className="a2-live-share"><QRCodeCanvas value={link} size={128} marginSize={4}/><div><strong>Prepare your presentation</strong><p>Scan or open the student page, sign in and save short keywords. Speak freely using the notes.</p><a href={link} target="_blank" rel="noreferrer">Open student page</a></div></div>}
   <div className="a2-live-readiness" aria-live="polite">
    <strong>{readyRows.length} notes ready{Number.isInteger(rosterCount)&&rosterCount>0&&readyRows.length<=rosterCount?" / "+rosterCount+" in roster":""}</strong>
    {rows.length>readyRows.length&&<span>{rows.length-readyRows.length} need keyword notes</span>}<span>{lastRefresh?"Updated "+new Date(lastRefresh).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}):"Not refreshed yet"}</span>
    {mode==="prepare"&&<label><input type="checkbox" checked={autoRefresh} onChange={e=>setAutoRefresh(e.target.checked)}/> Auto-refresh while writing timer runs</label>}
   </div>
   <div className="a2-live-picker"><label>Choose student <select value={selected} onChange={e=>{if(e.target.value)changeView("present",e.target.value);else backToWriting();}}><option value="">No student selected</option>{rows.map(row=><option key={row.id} value={row.id}>{row.studentName}{!Array.isArray(row.notes)||row.needsNotes?" · Needs keyword notes":row.preparedBeforeClass?" · Workbook":" · QR"}</option>)}</select></label>{mode!=="prepare"&&<><button type="button" onClick={backToWriting}>Back to writing</button><button type="button" onClick={nextStudent} disabled={!nextAvailable}>Next student →</button></>}</div>
   {visibleAnswer?<div className="a2-live-answer"><small>{answer.studentName} · {mode==="correct"?"Saved speaking notes":"Sprich frei. Bilde eigene Sätze."}</small>
    {!Array.isArray(answer.notes)||answer.needsNotes?<p role="status">Earlier script preserved. Ask this student to save short keyword notes before presenting. Full scripts are not shown.</p>:<>
     <ol className="a2-live-keyword-grid">{notePoints.map((point,i)=><li key={i}><strong>{point}</strong><p>{answer.notes[i]||"—"}</p></li>)}</ol>
     {mode==="correct"?<CorrectionPanel key={answer.id+":"+answer.updatedAt}/>:<PresentationFollowUpQuestions level={context.assignmentId.split("-")[0]} day={task.day}/>}
    </>}
   </div>:mode==="prepare"?<p className="a2-live-hint">Students can save keywords in their workbook or using the QR link. Select a student to speak freely.</p>:<p className="a2-live-hint">Select a student's saved notes first.</p>}

   {mode==="prepare"&&<><button type="button" className="a2-live-task-toggle" onClick={()=>setShowTask(v=>!v)} aria-expanded={showTask}>{showTask?"Hide original workbook task":"Show original workbook task"}</button>{showTask&&children}</>}
   </>}

  </>}
  {["session-mismatch","topic-mismatch"].includes(preparationStatus)&&<p role="alert" className="a2-live-error">Saved workbook presentations could not be matched to this scheduled lesson. Live QR answers are still available. Check the class and lesson in Attendance, then refresh.</p>}
  {notice&&<p role="status" className="a2-live-notice">{notice}</p>}{timerSyncError&&<p role="alert" className="a2-live-error">{timerSyncError}</p>}{error&&<p role="alert" className="a2-live-error">{error}</p>}
 </section>;
}

function SamplePanel({card}){
 return <section className="a2-live-sample" aria-label="Key points and sample answer" lang="de">
  <h2>{card.prompt}</h2>
  <ol className="a2-live-sample-grid">{card.branches.map(point=><li key={point.id}><h3>{point.label}</h3><ul>{point.practicePhrases.map(phrase=><li key={phrase}>{phrase}</li>)}</ul></li>)}</ol>
  <details className="a2-live-sample-answer"><summary lang="en">Show sample answer</summary><p>{card.modelAnswer||card.branches.map(point=>point.modelSentence).join(" ")}</p></details>
 </section>;
}

function CorrectionPanel(){
 const [original,setOriginal]=useState(""),[corrected,setCorrected]=useState(""),[reason,setReason]=useState("");
 return <section className="a2-live-correction" aria-label="Teacher correction"><h3>Classroom correction</h3><p>Record a sentence the student actually said, then correct it together. This does not change the saved notes or grade.</p><label>Original sentence<textarea rows={2} value={original} onChange={e=>setOriginal(e.target.value)}/></label><label>Corrected sentence<textarea rows={2} value={corrected} onChange={e=>setCorrected(e.target.value)}/></label><label>Grammar explanation<textarea rows={2} value={reason} onChange={e=>setReason(e.target.value)}/></label>{(original||corrected||reason)&&<div className="a2-live-correction-preview">{original&&<p><del>{original}</del></p>}{corrected&&<p><strong>{corrected}</strong></p>}{reason&&<p>{reason}</p>}</div>}</section>;
}
