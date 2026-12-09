import {useEffect,useRef,useState} from "react";
import {chooseSocialVideoFormat} from "../utils/socialMp4Export.js";
import {recordSocialPosterVideo} from "../utils/socialVideoFormats.js";

const PRESETS={
 challenges:{label:"Kiswahili Challenges",heading:"WORD OF THE DAY",title:"Habari za asubuhi!",body:"What does this greeting mean?",answer:"Good morning!\nUse it when greeting someone in the morning.",caption:"Practise this greeting and try it with a friend."},
 ads:{label:"Ads & Motivation",heading:"JIFUNZE KISWAHILI",title:"Jifunze Kiswahili",body:"Learn a new word every day.\nPractise speaking with confidence.",answer:"",caption:"Learn Kiswahili with Falowen."},
 books:{label:"Book Promotions",heading:"KISWAHILI LEARNING RESOURCES",title:"Your resource title",body:"Describe the verified learning resource here.",answer:"",caption:"Add the actual resource details and link before sharing."},
 reviews:{label:"Student Reviews",heading:"LEARNING JOURNEY",title:"Learner feedback",body:"",answer:"",caption:"Share only genuine feedback with the learner's permission."}
};
const SIZES={portrait:[1080,1350],square:[1080,1080],story:[1080,1920]};
const THEMES={green:["#10332d","#f3d09a","#ffffff"],blue:["#10284d","#8bd6ff","#ffffff"],light:["#f8f5ed","#176b57","#153b30"]};
const field={display:"grid",gap:5};
function download(blob,name){
 const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function lines(ctx,text,maxWidth){
 return String(text||"").split("\n").flatMap(paragraph=>{
  const result=[];let line="";
  for(const word of paragraph.split(/\s+/).filter(Boolean)){
   const candidate=line?line+" "+word:word;
   if(ctx.measureText(candidate).width>maxWidth&&line){result.push(line);line=word;}else line=candidate;
  }
  result.push(line);return result;
 });
}
function draw(canvas,post,size,theme,reveal){
 const [w,h]=SIZES[size], [bg,accent,ink]=THEMES[theme];canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext("2d");if(!ctx)return false;
 ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 ctx.fillStyle=accent;ctx.fillRect(76,76,92,10);
 ctx.font="700 36px Arial";ctx.fillText("FALOWEN · KISWAHILI",76,140);
 ctx.font="700 30px Arial";ctx.fillText(post.heading.toUpperCase().slice(0,44),76,207);
 const title=String(post.title||"");const body=reveal&&post.answer?post.answer:post.body;
 const max=w-152;let font=70, titleLines, bodyLines, titleHeight, bodyHeight;
 for(;font>=36;font-=2){
  ctx.font="700 "+font+"px Arial";titleLines=lines(ctx,title,max);const titleFits=titleLines.every(v=>ctx.measureText(v).width<=max);
  titleHeight=titleLines.length*font*1.22;
  ctx.font="400 "+Math.round(font*.72)+"px Arial";bodyLines=lines(ctx,body,max);bodyHeight=bodyLines.length*font*.98;
  if(titleFits&&bodyLines.every(v=>ctx.measureText(v).width<=max)&&titleHeight+bodyHeight+72<=h-365)break;
 }
 if(font<36)return false;
 let y=285;ctx.fillStyle=ink;ctx.font="700 "+font+"px Arial";
 for(const line of titleLines){ctx.fillText(line,76,y);y+=font*1.22;}
 y+=30;ctx.font="400 "+Math.round(font*.72)+"px Arial";
 for(const line of bodyLines){ctx.fillText(line,76,y);y+=font*.98;}
 ctx.fillStyle=accent;ctx.fillRect(76,h-132,w-152,3);ctx.font="700 34px Arial";ctx.fillText("Learn Kiswahili · falowen.app",76,h-76);
 return true;
}
export default function SocialKiswahiliPosts({category}){
 const preset=PRESETS[category]||PRESETS.challenges;
 const [post,setPost]=useState(()=>({...preset})),[size,setSize]=useState("portrait"),[theme,setTheme]=useState("green"),[reveal,setReveal]=useState(false),[consent,setConsent]=useState(false);
 const [fits,setFits]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState("");
 const canvasRef=useRef(null);
 useEffect(()=>{setFits(draw(canvasRef.current,post,size,theme,reveal));},[post,size,theme,reveal]);
 const caption=[post.title,post.body,post.caption,"https://www.falowen.app/","#Falowen #Kiswahili #LearnSwahili"].filter(Boolean).join("\n\n");
 const canExport=fits&&post.title.trim()&&post.body.trim()&&(category!=="reviews"||consent);
 const update=(key,value)=>setPost(p=>({...p,[key]:value}));
 const makeCanvas=answer=>{const canvas=document.createElement("canvas");if(!draw(canvas,post,size,theme,answer))throw Error("Shorten the text to fit the design.");return canvas;};
 async function exportPng(answer){
  try{const canvas=makeCanvas(answer);const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));if(!blob)throw Error("Could not render image.");download(blob,"falowen-kiswahili-"+category+(answer?"-answer":"")+".png");setNotice("PNG exported.");}catch(e){setNotice(e.message);}
 }
 async function exportVideo(){
  setBusy(true);setNotice("");
  try{const format=chooseSocialVideoFormat(mime=>typeof MediaRecorder!=="undefined"&&MediaRecorder.isTypeSupported(mime),"auto");
   if(!format)throw Error("Video recording is not supported by this browser.");
   const posters=[makeCanvas(false)];if(category==="challenges"&&post.answer.trim())posters.push(makeCanvas(true));
   const {blob,extension}=await recordSocialPosterVideo({posters,format,aspect:"tiktok",seconds:12,musicSelection:{id:"none"}});
   download(blob,"falowen-kiswahili-"+category+"."+extension);setNotice("Video exported.");
  }catch(e){setNotice(e.message);}finally{setBusy(false);}
 }
 return <section className="social-poster-workspace" style={{display:"grid",gap:16}}>
  <header><h2>{preset.label}</h2><p>Create editable Kiswahili content. Review all information before sharing; nothing is published automatically.</p></header>
  <div style={{display:"grid",gap:16,gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,320px),1fr))"}}>
   <div className="social-panel" style={{display:"grid",gap:12}}>
    {category==="books"&&<p>Use only a real, approved resource. No Kiswahili book catalogue is assumed.</p>}
    {category==="reviews"&&<p>Enter a real review manually. No student records are loaded.</p>}
    <label style={field}>Heading<input maxLength={44} value={post.heading} onChange={e=>update("heading",e.target.value)}/></label>
    <label style={field}>Title<input maxLength={120} value={post.title} onChange={e=>update("title",e.target.value)}/></label>
    <label style={field}>{category==="reviews"?"Exact review":"Post text / question"}<textarea rows={5} maxLength={600} value={post.body} onChange={e=>update("body",e.target.value)}/></label>
    {category==="challenges"&&<><label style={field}>Answer and explanation<textarea rows={4} maxLength={600} value={post.answer} onChange={e=>update("answer",e.target.value)}/></label><label><input type="checkbox" checked={reveal} onChange={e=>setReveal(e.target.checked)}/> Preview answer</label></>}
    <label style={field}>Caption notes<textarea rows={3} maxLength={800} value={post.caption} onChange={e=>update("caption",e.target.value)}/></label>
    <label style={field}>Size<select value={size} onChange={e=>setSize(e.target.value)}>{Object.keys(SIZES).map(s=><option key={s}>{s}</option>)}</select></label>
    <label style={field}>Theme<select value={theme} onChange={e=>setTheme(e.target.value)}>{Object.keys(THEMES).map(t=><option key={t}>{t}</option>)}</select></label>
    {category==="reviews"&&<label><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/> I have permission to share this genuine review.</label>}
    <button disabled={!canExport||busy} onClick={()=>exportPng(false)}>Export {category==="challenges"?"question ":""}PNG</button>
    {category==="challenges"&&<button disabled={!canExport||busy||!post.answer.trim()} onClick={()=>exportPng(true)}>Export answer PNG</button>}
    <button disabled={!canExport||busy} onClick={exportVideo}>{busy?"Recording…":"Export 12-second vertical video"}</button>
    <small>Video export uses this browser, without AI or background music.</small>
   </div>
   <div className="social-panel" style={{display:"grid",gap:12,alignContent:"start"}}>
    <canvas ref={canvasRef} aria-label="Kiswahili social post preview" style={{width:"100%",height:"auto",borderRadius:10}}/>
    {!fits&&<p role="alert">Shorten the text to fit the selected size.</p>}
    <label style={field}>Ready caption<textarea readOnly rows={7} value={caption}/></label>
    <button disabled={!canExport} onClick={async()=>{try{await navigator.clipboard.writeText(caption);setNotice("Caption copied.");}catch{setNotice("Select and copy the caption manually.");}}}>Copy caption + hashtags</button>
    {notice&&<p role="status">{notice}</p>}
   </div>
  </div>
 </section>;
}
