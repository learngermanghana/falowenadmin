export function musicClipRange(duration, start=0, length=0){
  const total=Number(duration);
  if(!Number.isFinite(total)||total<=0) return {start:0,length:0};
  if(!Number(length))return {start:0,length:total};
  const from=Math.min(Math.max(0,Number(start)||0),Math.max(0,total-1));
  return {start:from,length:Math.min(Math.max(1,Number(length)||1),total-from)};
}
export function parseLearningWords(text=""){
  return String(text).split(/\r?\n/).map(row=>{
    const i=row.indexOf("=");
    return i<0?null:{word:row.slice(0,i).trim(),meaning:row.slice(i+1).trim()};
  }).filter(row=>row?.word&&row.meaning).slice(0,100);
}
const normalize=v=>String(v||"").normalize("NFC").toLowerCase();
export function learningWordForLine(line,words=[]){
  const tokens=normalize(line).split(/[^\p{L}\p{N}]+/u).filter(Boolean).join(" ");
  return words.find(({word})=>{
    const key=normalize(word).split(/[^\p{L}\p{N}]+/u).filter(Boolean).join(" ");
    return key&&(" "+tokens+" ").includes(" "+key+" ");
  });
}
export function musicVideoChecks({audio,lyrics,cuesComplete,duration,format,allowWebm,showEnglish,englishComplete,artwork,motion,lines=[]}){
  const checks=[];
  const add=(label,ok,blocking=true)=>checks.push({label,ok:Boolean(ok),blocking});
  add("Audio selected",audio);add("Lyrics available",lyrics);add("All line timings marked",cuesComplete);
  add("Audio duration loaded",duration>0&&duration<=600);
  add("Supported recording format",format&& (format.extension!=="webm"||allowWebm));
  add("English subtitles complete (if enabled)",!showEnglish||englishComplete,false);
  add("Artwork or procedural background available",artwork||["story","singer","story-singing","story-only"].includes(motion),false);
  add("Review unusually long lyric lines",lines.every(line=>line.length<=85),false);
  return checks;
}

export const MUSIC_PRODUCTION_PRESETS={
 cinematic:{motion:"story",aspect:"youtube",english:false,learning:false,clip:0,branding:true},
 learning:{motion:"story",aspect:"youtube",english:true,learning:true,clip:0,branding:false},
 social:{motion:"cinematic",aspect:"tiktok",english:true,learning:false,clip:30,branding:false}
};
export function musicVideoQuality(preset,quality="standard"){
 const short=quality==="low"?480:quality==="high"?1080:Math.min(preset.width,preset.height);
 const scale=short/Math.min(preset.width,preset.height);
 const even=n=>Math.round(n/2)*2;
 return {...preset,width:even(preset.width*scale),height:even(preset.height*scale),fps:quality==="low"?15:24,bitrate:quality==="low"?900000:quality==="high"?4500000:1800000};
}
export function subtitleSrt(cues,lines,english,clip){
 const stamp=s=>{const ms=Math.max(0,Math.round(s*1000));return [Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60].map(n=>String(n).padStart(2,"0")).join(":")+","+String(ms%1000).padStart(3,"0");};
 const end=clip.start+clip.length;
 return cues.map((cue,i)=>{
  const from=Math.max(clip.start,cue.start),to=Math.min(end,cue.end??cues[i+1]?.start??end);
  return to>from?{from:from-clip.start,to:to-clip.start,text:[lines[i],english?.[i]].filter(Boolean).join("\n")}:null;
 }).filter(Boolean).map((c,i)=>[i+1,stamp(c.from)+" --> "+stamp(c.to),c.text].join("\n")).join("\n\n")+"\n";
}

// Recorder startup/stop padding is allowed, but reject truncated exports and
// wrong canvas dimensions instead of merely checking the container can decode.
export function verifyRecordedVideo({width,height,duration}, expected){
 if(width!==expected.width||height!==expected.height)return {ok:false,error:"Export dimensions do not match the selected preset."};
 if(!Number.isFinite(duration)||duration<=0)return {ok:true,durationVerified:false};
 if(Math.abs(duration-expected.length)>Math.max(.85,expected.length*.035))return {ok:false,error:"Recorded video duration does not match the selected clip."};
 return {ok:true,durationVerified:true};
}
