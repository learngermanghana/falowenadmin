import {useEffect,useRef,useState} from "react";
import {QRCodeCanvas} from "qrcode.react";
import {presentationContext,presentationPrompt,presentationActivityTimer} from "../utils/classPresentation.js";
import PresentationFollowUpQuestions from "./PresentationFollowUpQuestions.jsx";
import "./A2LivePresentation.css";

export default function A2LivePresentation({task,choice,assignmentId,children,timerRemaining,timerRunning,timerDurationSeconds,timerControlVersion,presentationSessions}){
 const context=presentationContext(typeof window==="undefined"?"":window.location.search,assignmentId);
 const prompt=presentationPrompt(task,choice);
 const key=[context?.classId,context?.sessionId,assignmentId,prompt.choice].join("|");
 return <LiveSession key={key} context={context} prompt={prompt} task={task} timerRemaining={timerRemaining} timerRunning={timerRunning} timerDurationSeconds={timerDurationSeconds} timerControlVersion={timerControlVersion} savedSession={presentationSessions?.get(key)} rememberSession={value=>presentationSessions?.set(key,value)}>{children}</LiveSession>;
}
function LiveSession({context,prompt,task,children,timerRemaining,timerRunning,timerDurationSeconds,timerControlVersion,savedSession,rememberSession}){
 const [session,setSession]=useState(savedSession?.session||null),[canEmail,setCanEmail]=useState(savedSession?.canEmail===true),[rows,setRows]=useState([]),[selected,setSelected]=useState(""),[busy,setBusy]=useState(""),[notice,setNotice]=useState(""),[error,setError]=useState(""),[showQr,setShowQr]=useState(true),[showTask,setShowTask]=useState(false),[emailPending,setEmailPending]=useState(false),[timerSyncError,setTimerSyncError]=useState("");
 const [keywordMode,setKeywordMode]=useState(false),[individual,setIndividual]=useState(false);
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
  await syncTimer(result.session.id);
  rememberSession(result);
  setSession(result.session);setCanEmail(result.canEmail===true);setShowQr(true);
  const data=await api("teacher/"+result.session.id);
  setRows(data.responses||[]);setNotice("Link ready. Share it with your class.");
 });}
 async function refresh(){await action("refresh",async()=>{const data=await api("teacher/"+session.id);setRows(data.responses||[]);setNotice("Responses refreshed.");});}
 async function copy(){await action("copy",async()=>{await navigator.clipboard.writeText(link);setNotice("Link copied. Paste into Zoom chat.");});}
 async function email(){if(emailPending||!window.confirm("Send the presentation link to the students in "+session.className+"?"))return;setEmailPending(true);setError("");setNotice("Sending the presentation link to the class…");const pendingNotice=window.setTimeout(()=>setNotice("The email request is still processing. You can keep using the presentation controls."),15000);try{const {emailPresentationLink}=await import("../services/classPresentationService.js");const receipt=await emailPresentationLink(session,link);setNotice((receipt?.sheet?.message||"Email request accepted by the communication service.")+" Check Communication History for delivery updates.");}catch(e){setError(e.message||"Please try again.");}finally{window.clearTimeout(pendingNotice);setEmailPending(false);}}
 function backToWriting(){writingFocus.current=true;setSelected("");setShowQr(true);setShowTask(true);}
 if(!context)return <>{children}<small>Open this lesson from the class schedule to collect saved presentations.</small></>;
 return <section className="a2-live-presentation">
  {!session?<><div className="a2-live-toolbar"><strong>Live-Schreibaufgabe · Schreiben → Speichern → Präsentieren</strong><button type="button" onClick={open} disabled={!!busy}>{busy==="open"?"Opening…":"Schreibaufgabe starten · QR & gespeicherte Präsentationen"}</button></div>{children}</>:
  <>
   <div className="a2-live-toolbar"><strong>{session.prompt}</strong><div className="a2-live-actions">
    <button type="button" onClick={copy} disabled={!!busy}>Copy Zoom link</button>
    <button type="button" onClick={()=>setShowQr(v=>!v)} aria-expanded={showQr}>{showQr?"Hide QR":"Show QR"}</button>
    {canEmail&&<button type="button" onClick={email} disabled={!!busy||emailPending}>{emailPending?"Sending…":"Email class"}</button>}
    <button type="button" onClick={refresh} disabled={!!busy}>{busy==="refresh"?"Loading…":"Refresh answers"}</button>
   </div></div>
   {showQr&&!answer&&<div ref={qrRef} tabIndex={-1} className="a2-live-share"><QRCodeCanvas value={link} size={180} marginSize={4}/><div><h2>{guided?"Beantworte vier Fragen.":context.assignmentId.startsWith("B1-")?"Bereite deine Präsentation vor.":"Schreibe 5–7 Sätze."}</h2><p>Scan, sign in, write and save. Take 3–5 minutes.</p>{guided?<><div role="group" aria-label="Presentation mode"><button type="button" aria-pressed={!keywordMode} onClick={()=>setKeywordMode(false)}>Question mode</button><button type="button" aria-pressed={keywordMode} onClick={()=>setKeywordMode(true)}>Keyword mode · exam practice</button></div><ol>{(keywordMode?prompt.keywords:prompt.questions).map((q,i)=><li key={i}>{q}</li>)}</ol></>:<p>{session.keywords.join(" · ")}</p>}<a href={link} target="_blank" rel="noreferrer">Open student page</a></div></div>}
   <div className="a2-live-picker"><label>{rows.length} saved · Choose student <select value={selected} onChange={e=>{setSelected(e.target.value);setShowQr(false);}}><option value="">No student selected</option>{rows.map(row=><option key={row.id} value={row.id}>{row.studentName}{row.preparedBeforeClass?" · Prepared before class":""}</option>)}</select></label>{(answer||!showQr)&&<button type="button" onClick={backToWriting}>Back to writing</button>}</div>
   {answer?<div className="a2-live-answer"><small>{answer.studentName} · Lies deinen Text laut vor.</small>{guided&&answer.answers?.length===4&&<button type="button" aria-pressed={individual} onClick={()=>setIndividual(v=>!v)}>{individual?"Show combined presentation":"Show individual answers"}</button>}{guided&&individual&&answer.answers?.length===4?<ol>{answer.answers.map((value,i)=><li key={i}><strong>{prompt.questions[i]}</strong><p style={{whiteSpace:"pre-wrap"}}>{value||"—"}</p></li>)}</ol>:<p style={{whiteSpace:"pre-wrap"}}>{answer.answer}</p>}<PresentationFollowUpQuestions level={context.assignmentId.split("-")[0]} day={task.day}/></div>:<p className="a2-live-hint">Click Refresh answers when students finish. Select one student to display only their text.</p>}
   <button type="button" className="a2-live-task-toggle" onClick={()=>setShowTask(v=>!v)} aria-expanded={showTask}>{showTask?"Hide original workbook task":"Show original workbook task"}</button>{showTask&&children}
  </>}
  {notice&&<p role="status" className="a2-live-notice">{notice}</p>}{timerSyncError&&<p role="alert" className="a2-live-error">{timerSyncError}</p>}{error&&<p role="alert" className="a2-live-error">{error}</p>}
 </section>;
}
