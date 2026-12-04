import { useEffect, useState } from "react";
import { isSwahiliLecture, lectureLevel } from "../utils/foundationLectureScenes.js";
import { lectureLayout } from "../utils/lectureVisualLayout.js";
import { narrationKey, restoreNarration, serializeNarration, googleVidsPrompt, validateLecture } from "../utils/lectureNarrationDrafts.js";
import { buildLectureScenes, videoBrand, videoFilename } from "../utils/advancedLectureScenes.js";
import { buildTeachingPptx, narrationText } from "../utils/teachingVideoExport.js";
import { zipFiles } from "../utils/hoerenExamBundle.js";

import "./TeachingVideoExport.css";


function drawScene(s,index,total,brand){
 const canvas=document.createElement("canvas");canvas.width=1920;canvas.height=1080;
 const ctx=canvas.getContext("2d");ctx.fillStyle="#101E30";ctx.fillRect(0,0,1920,1080);
 const layout=lectureLayout(s);
 ctx.fillStyle="#"+layout.accent;ctx.font="bold 28px Arial";ctx.fillText(brand+" · "+layout.label,86,85);
 function wrap(text,x,y,max,size,color,bold=false){
  ctx.font=(bold?"bold ":"")+size+"px Arial";ctx.fillStyle=color;
  let line="";for(const word of text.split(" ")){const next=line?line+" "+word:word;if(line&&ctx.measureText(next).width>max){ctx.fillText(line,x,y);y+=size*1.22;line=word;}else line=next;}
  if(line)ctx.fillText(line,x,y);return y+size*1.22;
 }
 wrap(s.title,86,190,1748,54,"#FFFFFF",true);
 const rowHeight=Math.min(205,Math.floor(650/Math.max(1,layout.rows.length)));
 layout.rows.forEach((row,i)=>{const y=320+i*rowHeight;ctx.fillStyle="#"+layout.fill;ctx.fillRect(86,y,1748,rowHeight-12);ctx.fillStyle="#"+layout.accent;ctx.fillRect(86,y,8,rowHeight-12);ctx.font="bold 23px Arial";ctx.fillText(row.label,118,y+34);const bottom=wrap(row.text,118,y+75,1680,layout.rows.length===4?30:36,"#E1EDF3");if(bottom>y+rowHeight+5)throw new Error("Slide text exceeds PNG layout: "+s.title);});
 ctx.font="26px Arial";ctx.fillStyle="#5DE0B4";ctx.fillText("FALOWEN · "+(index+1)+" / "+total,86,1020);
 return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error("PNG export failed")),"image/png"));
}
export default function TeachingVideoExport({slide,stages}){
 const [mode,setMode]=useState("target");
 const sw=isSwahiliLecture(slide);
 const selectable=sw||["A1","A2","B1","B2"].includes(lectureLevel(slide));
 return <div className="video-export-workspace"><div className="video-export-controls">{selectable&&<label>Narration language <select value={mode} onChange={e=>setMode(e.target.value)}><option value="target">{sw?"Kiswahili":"German"} teaching draft</option><option value="english">English guidance with {sw?"Kiswahili":"German"} examples</option></select></label>}</div><ExportPanel key={narrationKey(slide,mode)} slide={slide} stages={stages} mode={mode}/></div>;
}
function ExportPanel({slide,stages,mode}){
 const sw=isSwahiliLecture(slide);
 const [defaults]=useState(()=>buildLectureScenes(slide,stages,mode));
 const key=narrationKey(slide,mode);
 const [scenes,setScenes]=useState(()=>{try{return restoreNarration(defaults,localStorage.getItem(key));}catch{return defaults;}});
 const [saveStatus,setSaveStatus]=useState("");
 const [copyStatus,setCopyStatus]=useState("");
 const prompt=googleVidsPrompt(slide,mode);
 const issues=validateLecture(scenes);
 function save(next){setScenes(next);try{localStorage.setItem(key,serializeNarration(defaults,next));setSaveStatus("Saved on this browser.");}catch{setSaveStatus("Browser storage unavailable. Download the narration before leaving.");}}
 const [index,setIndex]=useState(0);const [busy,setBusy]=useState(false);const [error,setError]=useState("");
 const [prepared,setPrepared]=useState(null);
 useEffect(()=>()=>{if(prepared)URL.revokeObjectURL(prepared.url);},[prepared]);
 useEffect(()=>{setPrepared(null);},[scenes,index]);
 const brand=videoBrand(slide),filename=videoFilename(slide);
 const scene=scenes[index];if(!scene)return null;
 const layout=lectureLayout(scene);
 async function download(kind){
  if(issues.length){setError(issues.join(" "));return;}
  setBusy(true);setError("");setPrepared(null);
  try{
   let blob,name;
   if(kind==="pptx"){blob=await buildTeachingPptx(scenes,brand);name=filename+".pptx";}
   if(kind==="txt"){blob=new Blob([narrationText(scenes)],{type:"text/plain;charset=utf-8"});name=filename+"_Narration.txt";}
   if(kind==="png"){blob=await drawScene(scene,index,scenes.length,brand);name=filename+"_"+(index+1)+".png";}
   if(kind==="zip"){
    const entries=[];for(let i=0;i<scenes.length;i++)entries.push(["slide-"+String(i+1).padStart(2,"0")+".png",await drawScene(scenes[i],i,scenes.length,brand)]);
    entries.push(["Narration.txt",narrationText(scenes)]);blob=await zipFiles(entries);name=filename+".zip";
   }
   if(!blob?.size)throw new Error("The export file is empty.");
   setPrepared({url:URL.createObjectURL(blob),name});
  }catch(err){setError(err.message||"Export failed");}finally{setBusy(false);}
 }
 return <section className="teaching-video-export">
 <div className="video-export-controls"><h1>Video &amp; Export</h1><p>{slide.title}</p><p>Lesson narration draft · review language and content before export. Edits are saved on this browser only. No AI calls.</p>
 <div className="video-export-actions">
 <button disabled={busy||issues.length>0} onClick={()=>download("pptx")}>Prepare PowerPoint</button>
 <button disabled={busy||issues.length>0} onClick={()=>download("txt")}>Narration (.txt)</button>
 <button disabled={busy||issues.length>0} onClick={()=>download("png")}>Current slide PNG</button>
 <button disabled={busy||issues.length>0} onClick={()=>download("zip")}>All PNGs + scripts ZIP</button>
 <button disabled={busy||issues.length>0} onClick={async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();window.print();}catch(err){setError(err.message||"Print failed");}}}>Print / Save PDF</button>
 </div>{issues.length>0&&<div role="alert"><strong>Export checks</strong><ul>{issues.map(issue=><li key={issue}>{issue}</li>)}</ul></div>}{error&&<p role="alert">{error}</p>}{busy&&<p role="status">Preparing export…</p>}{prepared&&<div className="video-export-ready" role="status"><strong>File ready</strong><a href={prepared.url} download={prepared.name}>Download {prepared.name}</a><small>Click the download link to save the file to your device.</small></div>}
 <label>Scene <select value={index} onChange={e=>setIndex(Number(e.target.value))}>{scenes.map((s,i)=><option key={s.id} value={i}>{i+1}. {s.title}</option>)}</select></label>
 </div>
 <div className={"video-export-preview lecture-layout-"+layout.kind} style={{"--lecture-accent":"#"+layout.accent,"--lecture-fill":"#"+layout.fill}}><small>{brand} · {layout.label}</small><h2>{scene.title}</h2><div className="lecture-rows">{layout.rows.map((row,i)=><article key={i}><strong>{row.label}</strong><p>{row.text}</p></article>)}</div><footer>{index+1} / {scenes.length}</footer></div>
 <div className="video-export-controls"><label htmlFor="video-script">{mode==="english"?"English-guided":sw?"Kiswahili":"German"} narration</label><textarea id="video-script" rows={5} value={scene.narration} maxLength={4000} onChange={e=>save(scenes.map((s,i)=>i===index?{...s,narration:e.target.value}:s))}/>
 <p role="status">{saveStatus}</p><button type="button" onClick={()=>save(scenes.map((s,i)=>i===index?defaults[i]:s))}>Reset this narration</button>
 <div className="video-export-actions"><button disabled={!index} onClick={()=>setIndex(i=>i-1)}>Previous</button><button disabled={index===scenes.length-1} onClick={()=>setIndex(i=>i+1)}>Next</button></div><label htmlFor="video-prompt">Google Vids prompt ({prompt.length}/400)</label><textarea id="video-prompt" readOnly value={prompt} rows={4}/><button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(prompt);setCopyStatus("Copied.");}catch{setCopyStatus("Select and copy the prompt manually.");}}}>Copy Google Vids prompt</button><p role="status">{copyStatus}</p><a href="https://vids.google.com" target="_blank" rel="noreferrer">Open Google Vids</a></div>
 <div className="video-export-print">{scenes.map((s,i)=><article key={s.id}><small>{brand} · {i+1}/{scenes.length}</small><h2>{s.title}</h2>{s.lines.map((l,j)=><p key={j}>{l}</p>)}</article>)}</div>
 </section>;
}
