import { day3VideoTeaching } from "../data/c1Day3VideoTeaching.js";
import { getAdvancedPresenterReadingLesson } from "../data/advancedPresenterReadingLessons.js";
export const supportsVideoExport = slide => ["C1","C2"].includes(slide?.course) && Number(slide?.dayNumber)>0;
export const videoBrand = slide => "FALOWEN / "+slide.course+" / TAG "+slide.dayNumber;
export const videoFilename = slide => "Falowen_"+slide.course+"_Tag"+slide.dayNumber;
const clean = v => typeof v==="string" ? v.trim() : "";
const texts = values => values.map(clean).filter(Boolean);
function splitText(value) {
 const words=clean(value).split(/\s+/).filter(Boolean), out=[];let line="";
 for(const word of words){if(line && (line+" "+word).length>120){out.push(line);line=word;}else line+=(line?" ":"")+word;}
 if(line)out.push(line);return out;
}
export function buildLectureScenes(slide, stages=[]) {
 if(!supportsVideoExport(slide))return [];
 if(slide.course==="C1"&&Number(slide.dayNumber)===3)return day3VideoTeaching;
 const scenes=[];
 function add(section,title,values,lead){
  const lines=[...new Set(texts(values))].flatMap(splitText);
  for(let i=0;i<lines.length;i+=3){
   const page=lines.slice(i,i+3);
   scenes.push({id:section+"-"+i,title:title+(lines.length>3?" · "+(Math.floor(i/3)+1):""),lines:page,narration:[lead,...page].filter(Boolean).join(" ")});
  }
 }
 const canonical=slide.canonicalLearnerLesson||{}, support=slide.teacherSupport||{};
 const foundation=stages.find(s=>s.id==="foundation")||{};
 const topic=canonical.title||String(slide.title||"").split(" · ").slice(1).join(" · ")||slide.topic;
 add("topic","Thema verstehen",[topic,canonical.foundationIntro||foundation.textDe||foundation.german||foundation.de||foundation.introDe||slide.knowledgeTextDe?.split("Auf Deutsch: ").at(-1),canonical.foundationExample||foundation.example,canonical.tension||foundation.tension],"Heute beschäftigen wir uns mit dem folgenden Thema.");
 const vocab=slide.academicPractice?.vocabulary||[];
 add("vocab","Wortschatz",vocab.map(v=>Array.isArray(v)?v[0]:v.term).concat((slide.keyPhrasesDe||[]).filter(v=>typeof v==="string")),"Achten Sie auf die folgenden Ausdrücke und ihre Verwendung.");
 add("grammar","Grammatik · "+(canonical.grammarTitle||slide.skillTarget||"Zielstruktur"),[slide.academicPractice?.rule,...(slide.grammarTeachDe||[]),...(support.modelExamplesDe||[])],"Untersuchen Sie die sprachliche Funktion und die Beispiele.");
 add("collocations","Kollokationen",(slide.keyPhrasesDe||[]).filter(v=>typeof v==="string").slice(0,7),"Lernen Sie die Ausdrücke als feste Verbindungen.");
 add("practice","Grammatik anwenden",[...(slide.grammarCheckQuestions||[]),...(slide.academicPractice?.grammarChecks||[]).map(v=>v[0])],"Bearbeiten Sie die Aufgaben selbstständig, bevor Sie weitergehen.");
 const reading=stages.find(s=>s.id==="reading")||getAdvancedPresenterReadingLesson(slide);
 add("reading","Lesen",[reading?.textDe,...(reading?.items||reading?.checks||[]).map(v=>typeof v==="string"?v:v.question)],"Lesen Sie den Text und begründen Sie Ihre Antworten anhand von Textstellen.");
 add("speaking","Sprechen",[...(slide.studentQuestionsDe||[]),...(slide.runtimePerspectivesDe||[])],"Entwickeln Sie eine begründete Position und berücksichtigen Sie eine Gegenperspektive.");
 add("writing","Schreiben",[slide.canonicalWritingPromptDe||slide.wrapUpTaskDe],"Planen Sie Ihre Antwort und überprüfen Sie anschließend die Zielstruktur.");
 add("review","Wiederholung",["Die Zielstruktur korrekt anwenden.","Eine Position mit Beispiel und Gegenargument begründen.","Die Aufgaben im Course Book selbstständig bearbeiten."],"Überprüfen Sie zum Abschluss Ihre sprachlichen Fortschritte.");
 return scenes;
}
export function appendVideoExportStage(slide,stages){
 return supportsVideoExport(slide)?[...stages,{id:"video-export",type:"video-export",title:"Video & Export",kicker:"Lehrkraft · Produktion",suggestedMinutes:0}]:stages;
}
