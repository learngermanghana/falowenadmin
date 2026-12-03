import {useState,useRef,useEffect} from "react";
import {createPortal} from "react-dom";
import {buildLectureScenes,videoBrand,videoFilename} from "../utils/advancedLectureScenes.js";
import {buildTeachingPptx} from "../utils/teachingVideoExport.js";
import {downloadLessonBlob} from "../utils/lessonVideoStudio.js";
import {narrationKey,restoreNarration,validateLecture} from "../utils/lectureNarrationDrafts.js";
import "./LessonExportButton.css";

export default function LessonExportButton({slide,stages}){
 const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(""),[printScenes,setPrintScenes]=useState(null);
 const button=useRef(null),menu=useRef(null),pending=useRef(false);
 useEffect(()=>{if(!open)return;const dismiss=e=>{if(!menu.current?.contains(e.target)&&!button.current?.contains(e.target))setOpen(false);};
 document.addEventListener("pointerdown",dismiss);return()=>document.removeEventListener("pointerdown",dismiss);},[open]);
 useEffect(()=>{if(!printScenes)return;const clear=()=>{setPrintScenes(null);pending.current=false;setBusy(false);};
 window.addEventListener("afterprint",clear);const frame=requestAnimationFrame(()=>{try{window.print();}catch(e){setError(e.message||"PDF export failed");clear();}});
 return()=>{cancelAnimationFrame(frame);window.removeEventListener("afterprint",clear);};},[printScenes]);
 async function download(format){
  if(pending.current)return;pending.current=true;setBusy(true);setOpen(false);setError("");
  try{
   const defaults=buildLectureScenes(slide,stages,"target");
   let scenes=defaults;try{scenes=restoreNarration(defaults,localStorage.getItem(narrationKey(slide,"target")));}catch{}
   const issues=validateLecture(scenes);if(!scenes.length||issues.length)throw new Error(issues.join(" ")||"No teaching slides available.");
   if(format==="pdf"){setPrintScenes(scenes);return;}
   downloadLessonBlob(await buildTeachingPptx(scenes,videoBrand(slide)),videoFilename(slide)+".pptx");
  }catch(e){setError(e.message||"Export failed");}
  pending.current=false;setBusy(false);
 }
 return <div className="lesson-export no-print" onKeyDown={e=>{e.stopPropagation();if(e.key==="Escape"){setOpen(false);button.current?.focus();}}}>
 <button type="button" ref={button} aria-expanded={open} disabled={busy} onClick={()=>setOpen(v=>!v)}>{busy?"Preparing…":"Export slides"}</button>
 {open&&<div className="lesson-export-menu" ref={menu}><button type="button" onClick={()=>download("pdf")}>PDF</button><button type="button" onClick={()=>download("pptx")}>PowerPoint (.pptx)</button></div>}
 {error&&<p role="alert">{error}</p>}
 {printScenes&&createPortal(<div className="lesson-export-print">{printScenes.map((scene,i)=><article key={scene.id}><small>{videoBrand(slide)} · {i+1}/{printScenes.length}</small><h2>{scene.title}</h2>{scene.lines.map((line,j)=><p key={j}>{line}</p>)}</article>)}</div>,document.body)}
 </div>;
}
