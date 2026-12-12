import lessons from "./swahiliB2GuidePreview.json" with { type: "json" };

const chunks=(rows,n)=>Array.from({length:Math.ceil(rows.length/n)},(_,i)=>rows.slice(i*n,i*n+n));
const stage=(id,type,title,content,more={})=>({id,type,title,kicker:"Kiswahili B2 · Tutor-review preview",content,...more});
export const swahiliB2SlidePacks=lessons.map(lesson=>{
 const listening=lesson.skill==="Kusikiliza",reading=lesson.skill==="Kusoma";
 const workbookUrl="https://www.falowen.app/campus/course/swahili/b2/day-"+lesson.day;
 const stages=[
   stage("intro","intro",lesson.title,lesson.goals,{heading:lesson.chapter+" · "+lesson.title,english:"Practice material — tutor review pending."}),
   ...chunks(lesson.vocab,5).map((rows,i)=>stage("vocabulary-"+(i+1),"reading-text","Msamiati "+(i+1)+"/5",rows.map(v=>v.term+" — "+v.gloss+"\n"+v.example).join("\n\n"))),
   stage("grammar","grammar","Sarufi · "+lesson.grammar.focus,lesson.grammar.explanation,{details:[{title:lesson.grammar.focus,body:lesson.grammar.explanation}]}),
   listening?stage("listening","media-pending",lesson.stimulus.title,"Teacher-led practice: read the approved script privately twice. Audio is not yet available. Do not project the transcript."):stage(reading?"reading":"workshop","reading-text",lesson.stimulus.title,lesson.stimulus.text),
   ...lesson.questions.map((q,i)=>stage((listening?"listening":"reading")+"-question-"+(i+1),"reading-text","Swali "+(i+1),q.prompt)),
   stage(lesson.skill==="Kuzungumza"?"presentation":"writing","presentation","Kazi ya mazoezi",lesson.assignmentPrompt),
   stage("summary","summary","Marudio",lesson.vocabPractice+(lesson.checkpoint?"\nCheckpoint "+lesson.checkpoint+" — not released.":"")+"\nPreview only: no official score or submission.")
 ];
 return {id:lesson.lessonId,course:"SWAHILI",language:"Kiswahili",level:"B2",dayNumber:lesson.day,day:"B2 · Sura "+lesson.chapter,title:lesson.title,objective:"Tutor-review preview · "+lesson.goals,assignmentId:lesson.lessonId,previewOnly:true,workbookConnection:{workbookUrl},stages};
});
