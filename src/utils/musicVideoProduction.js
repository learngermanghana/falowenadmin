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
  add("Artwork or procedural background available",artwork||motion==="story",false);
  add("Review unusually long lyric lines",lines.every(line=>line.length<=85),false);
  return checks;
}
