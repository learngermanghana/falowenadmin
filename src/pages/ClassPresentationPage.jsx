import {useEffect,useRef,useState} from "react";
import {useParams} from "react-router-dom";
import {useAuth} from "../context/AuthContext.jsx";
import {presentationRequest} from "../services/classPresentationService.js";
import GuidedPresentationFields, {speakingNoteIssue} from "../components/GuidedPresentationFields.jsx";
import { studentPresentationTimer } from "../utils/classPresentation.js";
import "./ClassPresentationPage.css";
export default function ClassPresentationPage(){
 const {id}=useParams(),{user,loading,login,logout}=useAuth();
 return <section className="class-presentation-student"><header><strong>FALOWEN</strong><span>German · Classroom activity</span></header>{loading?<p>Loading…</p>:user?<StudentEditor key={id+":"+user.uid} id={id} logout={logout}/>:<SignIn login={login}/>}</section>;
}
function SignIn({login}){
 const [email,setEmail]=useState(""),[password,setPassword]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState("");
 return <form onSubmit={async e=>{e.preventDefault();setBusy(true);setError("");try{await login(email.trim().toLowerCase(),password);}catch{setError("Could not sign in. Check your Falowen email and password.");}finally{setBusy(false);}}}><h1>Sign in to join your classroom activity</h1><label>Email<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>Password<input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required/></label><button disabled={busy}>{busy?"Signing in…":"Sign in"}</button>{error&&<p role="alert">{error}</p>}</form>;
}
function StudentEditor({id,logout}){
 const [session,setSession]=useState(null),[answer,setAnswer]=useState(""),[saved,setSaved]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(true),[retry,setRetry]=useState(0),[secondsRemaining,setSecondsRemaining]=useState(null),[timerState,setTimerState]=useState(null),writingRef=useRef(null);
 const [answers,setAnswers]=useState(null),[savedAnswers,setSavedAnswers]=useState(null);
 const [legacy,setLegacy]=useState("");
 const policy=session?.notePolicy;
 const guided=!!policy&&Array.isArray(answers);
 const combined=guided?answers.map(x=>x.trim()).filter(Boolean).join("\n\n"):answer.trim();
 const dirty=guided?JSON.stringify(answers)!==JSON.stringify(savedAnswers):combined!==saved;
 const valid=guided?answers.some(x=>x.trim())&&answers.every(x=>!speakingNoteIssue(x,policy.level)):session?.activity==="grammar"&&!!combined&&combined.length<=3000;
 useEffect(()=>{let active=true;setBusy(true);setError("");presentationRequest("student/"+encodeURIComponent(id)).then(data=>{if(active){setSession(data.session);setTimerState(studentPresentationTimer(data.session.timer));setAnswer(data.answer||"");setSaved(data.answer||"");const fields=data.session.notePolicy?(data.notes||data.session.notePolicy.points.map(()=>"")):null;setAnswers(fields);setSavedAnswers(fields);setLegacy(data.legacyAnswer||"");}}).catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setBusy(false);});return()=>{active=false;};},[id,retry]);
 useEffect(()=>{if(!timerState){setSecondsRemaining(null);return;}const update=()=>{const remaining=timerState.running&&timerState.endsAt?Math.ceil((timerState.endsAt-Date.now())/1000):Number(timerState.remainingSeconds||0);setSecondsRemaining(Math.max(0,remaining));};update();const clock=window.setInterval(update,1000);return()=>window.clearInterval(clock);},[timerState]);
 useEffect(()=>{
  if(!session?.id)return;
  let active=true,inFlight=false;
  const refresh=async()=>{
   if(inFlight||document.hidden)return;
   inFlight=true;
   try{const data=await presentationRequest("student/"+encodeURIComponent(id)+"/timer");if(active)setTimerState(studentPresentationTimer(data.timer));}
   catch{}finally{inFlight=false;}
  };
  const poll=window.setInterval(refresh,5000);
  document.addEventListener("visibilitychange",refresh);
  return()=>{active=false;window.clearInterval(poll);document.removeEventListener("visibilitychange",refresh);};
 },[id,session?.id]);
 function formatRemaining(value){const minutes=Math.floor(value/60),seconds=value%60;return `${String(minutes).padStart(2,"0")}:${String(seconds).padStart(2,"0")}`;}
 async function save(e){e.preventDefault();if(!valid||busy)return;const text=combined;setBusy(true);setError("");try{const result=await presentationRequest("student/"+encodeURIComponent(id),guided?{notes:answers}:{answer:text});setSaved(text);if(guided){const fields=result.notes||answers.map(x=>x.trim());setAnswers(fields);setSavedAnswers(fields);}}catch(e){setError(e.message);}finally{setBusy(false);}}
 return <><div className="class-presentation-account"><span>Classroom activity · not graded</span><button type="button" onClick={logout}>Sign out</button></div>{!session?<><p>{busy?"Loading your presentation…":error}</p>{!busy&&<button type="button" onClick={()=>setRetry(x=>x+1)}>Try again</button>}</>:<form ref={writingRef} onSubmit={save}><small>{session.className} · {session.assignmentId}</small>{secondsRemaining!==null&&<div className={`class-presentation-timer ${timerState?.finished||timerState?.running&&secondsRemaining===0?"is-finished":""}`} role="timer" aria-live="off"><strong>{timerState?.finished||timerState?.running&&secondsRemaining===0?"Time is up":`Time remaining: ${formatRemaining(secondsRemaining)}`}</strong><span>{!timerState?.hasStarted?"Waiting for your teacher to start the timer.":timerState?.running?"Write and save before the activity timer ends.":"Timer paused. You can continue writing and save when ready."}</span></div>}<h1>{session.prompt}</h1><p>{session.activity==="grammar"?"Beantworte die Aufgabe kurz. Write your own answer and save it for the class correction.":"Write only keywords or short phrases, then speak freely in your own sentences."}</p>{guided?<><GuidedPresentationFields level={policy.level} questions={policy.questions} points={policy.points} answers={answers} onChange={setAnswers} disabled={busy}/>{legacy&&<details><summary>Earlier saved script (reference only)</summary><p>Convert this to notes. Your original script is preserved.</p><p style={{whiteSpace:"pre-wrap"}}>{legacy}</p></details>}</>:session.activity==="grammar"?<>{session.keywords.length>0&&<p><strong>Stichpunkte:</strong> {session.keywords.join(" · ")}</p>}{session.questions.length>0&&<ul>{session.questions.map((q,i)=><li key={i}>{q}</li>)}</ul>}<label>{session.activity==="grammar"?"Meine Antwort":"Meine Präsentation"}<textarea rows={session.activity==="grammar"?4:9} value={answer} onChange={e=>setAnswer(e.target.value)} maxLength={3000} required disabled={busy} placeholder={session.activity==="grammar"?"Schreibe hier deine Antwort …":"Schreibe hier deinen Text …"}/></label></>:<p role="alert">Speaking note policy unavailable. Reload when the new classroom API is available.</p>}{!guided&&session.activity==="grammar"&&<small>{combined.length}/3000 Zeichen</small>}<button disabled={busy||!valid||!dirty}>{busy?"Saving…":session.activity==="grammar"?"Save answer":"Save speaking notes"}</button>{saved&&!dirty&&<p role="status" className="class-presentation-success">✓ Saved. Your teacher can display your saved work. You can edit and save again.</p>}{error&&<p role="alert">{error}</p>}</form>}</>;
}
