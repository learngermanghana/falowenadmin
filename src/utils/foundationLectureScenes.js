import { A1_WORKBOOK_GRAMMAR_TEACHING } from "../data/a1WorkbookGrammarTeaching.js";
export const isSwahiliLecture = slide => /swahili|kiswahili/i.test([slide?.course,slide?.language,slide?.id].join(" "));
export const lectureLevel = slide => isSwahiliLecture(slide)?(slide.level||"A1"):String(slide.course||"").toUpperCase();
const text = value => typeof value==="string"?value.trim():"";
const list = value => Array.isArray(value)?value:[];
function chunks(value){
 const out=[];for(const paragraph of text(value).split(/\n+/)){
 let line="";for(const word of paragraph.split(/\s+/).filter(Boolean)){
  if(line&&(line+" "+word).length>105){out.push(line);line="";}
  if(word.length>105){if(line)out.push(line);out.push(...word.match(/.{1,105}/gu));line="";}else line+=(line?" ":"")+word;
 }if(line)out.push(line);
 }return out;
}
// Explicit public teaching fields only; never serialize student data, answer keys,
// transcripts, teacher-only notes, or private media URLs.
function fields(item){
 if(typeof item==="string")return [item];
 if(!item||Array.isArray(item))return [];
 return [item.term,item.example,item.label,item.title,item.body,item.prompt,item.question,item.questionDe,item.instruction,item.detail,item.detailEn].filter(v=>text(v));
}
export function buildFoundationLecture(slide,stages,mode="target"){
 const sw=isSwahiliLecture(slide),level=lectureLevel(slide);
 const english=mode==="english"||mode==="bilingual";
 const scenes=[];
 function add(id,title,values,lead){
  const lines=[...new Set(values.map(text).filter(Boolean))].flatMap(chunks);
  for(let i=0;i<lines.length;i+=3){
   const page=lines.slice(i,i+3);
   scenes.push({id:id+"-"+i,title:(text(title)|| (sw?"Somo":"Lektion")).slice(0,105)+(lines.length>3?" · "+(Math.floor(i/3)+1):""),lines:page,narration:[lead,...page].join(" "),language:sw?"sw":"de"});
  }
 }
 const intro=sw?"Leo tunajifunza mada hii.":english?"Today we are learning this topic.":"Heute lernen wir dieses Thema.";
 add("topic",sw?"Utangulizi":"Thema verstehen",[slide.title,slide.topic,slide.objective],intro);
 if(!sw){
  for(const [i,page] of list(A1_WORKBOOK_GRAMMAR_TEACHING[slide.assignmentId]).entries())add("a1-rule-"+i,page.title,list(page.items),english?"Study the rule and examples.":"Achten Sie auf die Regel und die Beispiele.");
  add("vocab","Wortschatz",list(slide.keyPhrasesDe),"Wichtige Wörter und Ausdrücke.");
  add("grammar","Grammatik",list(slide.grammarTeachDe).concat(list(slide.teacherSupport?.modelExamplesDe)),english?"Study the examples.":"Achten Sie auf die Beispiele.");
 }
 for(const [i,stage] of stages.entries()){
  if(/music|song|audio|listening|radio|game|video-export|teacher-lecture|exam/i.test(stage.type||"")||/radio|exam/i.test(stage.id||""))continue;
  if(stage.examMode)continue;
  const values=[stage.content,stage.textDe,stage.reading?.textDe,stage.intro,stage.example,stage.tension,stage.instruction,stage.prompt,stage.roleA,stage.roleB,stage.phrase,...list(stage.details).flatMap(fields),...list(stage.items).flatMap(fields)];
  if(sw&&english)values.push(stage.english);
  add("stage-"+i,stage.title,values,sw?(english?"Review the Kiswahili examples.":"Soma mifano hii kwa makini."):english?"Review these examples and practise.":"Lesen Sie die Beispiele und üben Sie.");
 }
 if(!sw){
  add("speaking","Sprechen",list(slide.studentQuestionsDe),"Sprechen Sie selbst.");
  add("writing","Schreiben",[slide.wrapUpTaskDe],"Bearbeiten Sie die Aufgabe.");
 }
 add("review",sw?"Hitimisho":"Wiederholung",[sw?"Rudia maneno na mifano ya somo.":"Wiederholen Sie die Wörter und Beispiele der Lektion."],sw?"Jizoeze.":english?"Practise again.":"Üben Sie selbst.");
 return scenes;
}
