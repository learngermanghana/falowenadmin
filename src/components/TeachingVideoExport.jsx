import { useState } from "react";
import { buildLectureScenes, videoBrand, videoFilename } from "../utils/advancedLectureScenes.js";
import { buildTeachingPptx, narrationText } from "../utils/teachingVideoExport.js";
import { zipFiles } from "../utils/hoerenExamBundle.js";
import { downloadLessonBlob } from "../utils/lessonVideoStudio.js";
import "./TeachingVideoExport.css";


function drawScene(s,index,total,brand){
 const canvas=document.createElement("canvas");canvas.width=1920;canvas.height=1080;
 const ctx=canvas.getContext("2d");ctx.fillStyle="#101E30";ctx.fillRect(0,0,1920,1080);
 ctx.fillStyle="#5DE0B4";ctx.font="bold 28px Arial";ctx.fillText(brand,86,85);
 function wrap(text,x,y,max,size,color,bold=false){
  ctx.font=(bold?"bold ":"")+size+"px Arial";ctx.fillStyle=color;
  let line="";for(const word of text.split(" ")){const next=line?line+" "+word:word;if(line&&ctx.measureText(next).width>max){ctx.fillText(line,x,y);y+=size*1.22;line=word;}else line=next;}
  if(line)ctx.fillText(line,x,y);return y+size*1.22;
 }
 wrap(s.title,86,235,1748,62,"#FFFFFF",true);
 let y=432;for(const line of s.lines){y=wrap(line,102,y,1716,44,"#E1EDF3")+45;}
 ctx.font="26px Arial";ctx.fillStyle="#5DE0B4";ctx.fillText("FALOWEN · "+(index+1)+" / "+total,86,1020);
 return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error("PNG export failed")),"image/png"));
}
export default function TeachingVideoExport({slide,stages}){
 const [scenes,setScenes]=useState(()=>buildLectureScenes(slide,stages).map(s=>({...s})));
 const [index,setIndex]=useState(0);const [busy,setBusy]=useState(false);const [error,setError]=useState("");
 const brand=videoBrand(slide),filename=videoFilename(slide);
 const scene=scenes[index];if(!scene)return null;
 async function download(kind){
  setBusy(true);setError("");
  try{
   if(kind==="pptx")downloadLessonBlob(await buildTeachingPptx(scenes,brand),filename+".pptx");
   if(kind==="txt")downloadLessonBlob(new Blob([narrationText(scenes)],{type:"text/plain;charset=utf-8"}),filename+"_Sprechertexte.txt");
   if(kind==="png")downloadLessonBlob(await drawScene(scene,index,scenes.length,brand),filename+"_"+(index+1)+".png");
   if(kind==="zip"){
    const entries=[];for(let i=0;i<scenes.length;i++)entries.push(["slide-"+String(i+1).padStart(2,"0")+".png",await drawScene(scenes[i],i,scenes.length,brand)]);
    entries.push(["Sprechertexte.txt",narrationText(scenes)]);downloadLessonBlob(await zipFiles(entries),filename+".zip");
   }
  }catch(err){setError(err.message||"Export failed");}finally{setBusy(false);}
 }
 return <section className="teaching-video-export">
 <div className="video-export-controls"><h1>Video &amp; Export</h1><p>{slide.title}</p><p>German narration draft · review before export. Edits apply to this export only. No AI calls.</p>
 <div className="video-export-actions">
 <button disabled={busy} onClick={()=>download("pptx")}>Export PowerPoint</button>
 <button disabled={busy} onClick={()=>download("txt")}>Sprechertexte (.txt)</button>
 <button disabled={busy} onClick={()=>download("png")}>Current slide PNG</button>
 <button disabled={busy} onClick={()=>download("zip")}>All PNGs + scripts ZIP</button>
 <button disabled={busy} onClick={()=>window.print()}>Print / Save PDF</button>
 </div>{error&&<p role="alert">{error}</p>}{busy&&<p role="status">Preparing export…</p>}
 <label>Scene <select value={index} onChange={e=>setIndex(Number(e.target.value))}>{scenes.map((s,i)=><option key={s.id} value={i}>{i+1}. {s.title}</option>)}</select></label>
 </div>
 <div className="video-export-preview"><small>{brand}</small><h2>{scene.title}</h2>{scene.lines.map((l,i)=><p key={i}>{l}</p>)}<footer>{index+1} / {scenes.length}</footer></div>
 <div className="video-export-controls"><label htmlFor="video-script">German narration</label><textarea id="video-script" rows={5} value={scene.narration} onChange={e=>setScenes(old=>old.map((s,i)=>i===index?{...s,narration:e.target.value}:s))}/>
 <div className="video-export-actions"><button disabled={!index} onClick={()=>setIndex(i=>i-1)}>Previous</button><button disabled={index===scenes.length-1} onClick={()=>setIndex(i=>i+1)}>Next</button></div><a href="https://vids.google.com" target="_blank" rel="noreferrer">Open Google Vids</a></div>
 <div className="video-export-print">{scenes.map((s,i)=><article key={s.id}><small>{brand} · {i+1}/{scenes.length}</small><h2>{s.title}</h2>{s.lines.map((l,j)=><p key={j}>{l}</p>)}</article>)}</div>
 </section>;
}
