import { isSwahiliLecture, lectureLevel } from "./foundationLectureScenes.js";
// Browser-only narration drafts. Bind edits to the original scene content so
// a curriculum revision cannot silently reuse an unrelated script.
export const narrationKey = (slide,mode="target") => ["C1","C2"].includes(slide.course)&&!isSwahiliLecture(slide)&&mode==="target"?"falowen:lecture-narration:v1:"+slide.course+":"+slide.dayNumber:["falowen:lecture-narration:v2",isSwahiliLecture(slide)?"sw":"de",lectureLevel(slide),slide.id||slide.dayNumber,mode].join(":");
const signature = scene => JSON.stringify([scene.title,scene.lines,scene.narration]);
export function restoreNarration(defaults, raw) {
 let saved;try{saved=JSON.parse(raw||"{}");}catch{return defaults;}
 if(!saved||typeof saved!=="object")return defaults;
 return defaults.map(s=>{
  const edit=Object.hasOwn(saved,s.id)?saved[s.id]:null;
  return edit?.source===signature(s)&&typeof edit.text==="string"&&edit.text.length<=4000?{...s,narration:edit.text}:s;
 });
}
export function serializeNarration(defaults,scenes){
 const originals=new Map(defaults.map(s=>[s.id,s]));
 return JSON.stringify(Object.fromEntries(scenes.flatMap(s=>{
  const original=originals.get(s.id);
  return original&&s.narration!==original.narration?[[s.id,{source:signature(original),text:s.narration}]]:[];
 })));
}
export function googleVidsPrompt(slide,mode="target"){
 const topic=String(slide.canonicalLearnerLesson?.title||slide.title||"").replace(/^[BC][12] Day \d+ · /,"").slice(0,110);
 if(isSwahiliLecture(slide))return ("Create a complete Kiswahili "+lectureLevel(slide)+" lesson: "+topic+". Follow all slides in order, teach vocabulary and grammar with examples, then practice and review. "+(mode==="target"?"Use natural Kiswahili narration and Kiswahili subtitles only.":"Explain in English with clearly pronounced Kiswahili examples.")).slice(0,400);
 if(mode!=="target")return ("Create a complete German "+lectureLevel(slide)+" lesson: "+topic+". Follow all slides in order, teach grammar and vocabulary with examples, then practice and review. Explain in English with clear German examples and subtitles matching the speech.").slice(0,400);
 return ("Erstelle ein vollständiges "+slide.course+"-Lehrvideo: "+topic+". Erkläre Thema, Wortschatz, Grammatik mit Beispielen und Kollokationen. Danach Übungen, Lesen, Sprechen, Schreiben und Wiederholung. Nutze alle Folien und deutsche Sprechertexte. Ausschließlich Deutsch, auch für Untertitel. Keine englische Übersetzung.").slice(0,400);
}
export function validateLecture(scenes){
 const errors=[];
 if(!Array.isArray(scenes)||!scenes.length||scenes.length>160)return ["Die Präsentation benötigt 1–160 Folien."];
 const ids=new Set();
 for(const [i,s] of scenes.entries()){
  const prefix="Folie "+(i+1)+": ";
  if(!s.id||ids.has(s.id))errors.push(prefix+"Doppelte oder fehlende Szenen-ID.");
  ids.add(s.id);
  if(!s.title?.trim()||s.title.length>130)errors.push(prefix+"Titel fehlt oder ist zu lang.");
  if(!Array.isArray(s.lines)||!s.lines.length||s.lines.length>4||s.lines.some(l=>typeof l!=="string"||!l.trim()||l.length>140))errors.push(prefix+"Inhalt fehlt oder überschreitet das Folienlayout.");
  if(typeof s.narration!=="string"||!s.narration.trim()||s.narration.length>4000)errors.push(prefix+"Sprechertext fehlt oder ist zu lang.");
 }
 return errors;
}
