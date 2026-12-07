import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
const require=createRequire(import.meta.url);
const {speakingNoteFields,speakingNoteView,speakingNoteIssue,responseFields,getTask,germanPlacement,classMatches,sessionTask,canReadSession,createPreparationHandlers}=require("../functions/presentationPreparation.js");
const tasks=require("../functions/presentationPreparationTasks.json");

test("both levels have 28 tasks; A2 regular lessons have four points and B1 retains its outline",()=>{
  execFileSync(process.execPath,["scripts/syncPresentationPreparationTasks.mjs","--check"],{cwd:new URL("..",import.meta.url)});
  for(const level of ["A2","B1"]) assert.equal(Object.keys(tasks[level]).length,28);
  for(let day=1;day<=28;day++) if(day!==22) assert.equal(getTask("A2",day,"default").points.length,4);
  assert.equal(getTask("B1",1,"default").points.length,6);
  for(const [level,day] of [["A2",22],["B1",23]]) {
    assert.ok(tasks[level][day].length>1);
    assert.throws(()=>getTask(level,day,"default"));
  }
  assert.throws(()=>getTask("A1",1,"default"));
});

test("class resolution fails closed for language, level or stale explicit IDs",()=>{
  const placement={program:"german",level:"B1",classId:"class1",className:"B1 Berlin",status:"active"};
  assert.equal(germanPlacement(placement,[],"B1"),placement);
  assert.throws(()=>germanPlacement({...placement,program:"swahili"},[],"B1"));
  assert.throws(()=>germanPlacement({...placement,accountType:"exam_only"},[],"B1"));
  assert.throws(()=>germanPlacement(placement,[{program:"german",level:"B1",status:"cancelled"}],"B1"));
  assert.equal(classMatches({id:"class1",level:"B1",name:"B1 Berlin"}, "B1",placement),true);
  assert.equal(classMatches({id:"class2",level:"B1",name:"B1 Berlin"}, "B1",placement),false);
  assert.equal(classMatches({id:"class1",level:"B1",language:"swahili"}, "B1",placement),false);
  assert.equal(classMatches({id:"class1",level:"A2"}, "B1",placement),false);
});

for (const level of ["A2","B1"]) test(`${level} workbook preparation reaches matching teacher session`,async()=>{
 const task=getTask(level,1,"default");
 const row={id:"one",name:"One",program:"german",level:level,status:"active",classId:"class1"};
 const other={...row,id:"two",name:"Two",classId:"class2"};
 const data=new Map([
  ["students/one",row],["students/two",other],
  ["classes/class1",{name:"B1 Berlin",level:level,tutorId:"tutor"}],
  ["classes/class2",{name:"B1 Hamburg",level:level,tutorId:"other"}],
  ["classSessions/session1",{classRecordId:"class1",assignmentIds:[`${level}-1.1`]}],
  ["classSessions/legacy",{classId:"class1",assignments:[`${level}-1.1`]}],
  ["classSessions/conflicting",{classRecordId:"class1",classId:"class2",assignments:[`${level}-1.1`]}],
  ["classSessions/B1 Berlin_2026-12-02_1900",{classRecordId:"class1",assignmentIds:[`${level}-1.1`]}],
  ["falowenStaffAccess/tutor",{active:true,pages:["teaching-slides"],languages:["german"]}],
 ]);
 const snap=p=>({id:p.split("/").at(-1),exists:data.has(p),data:()=>data.get(p)});
 const collection=p=>({doc:id=>ref(p+"/"+id),get:async()=>({docs:[...data.keys()].filter(k=>k.startsWith(p+"/")&&k.split("/").length===p.split("/").length+1).map(snap)}),limit:()=>({get:()=>collection(p).get()})});
 const ref=p=>({get:async()=>snap(p),collection:n=>collection(p+"/"+n),set:async (value,options)=>data.set(p,options?.merge?{...data.get(p),...value}:value)});
 const db={collection};
 const teacherRole=u=>u.staff?"staff":"";
 const handlers=createPreparationHandlers({db,findStudent:async(_,u)=>{const student=data.get("students/"+u.uid);assert.ok(student,"Student account must be linked");return student;},teacherRole,validateResponse:v=>{if(!v?.trim())throw Error("Empty");return v.trim();}});
 const request=(uid,action,extra={})=>handlers.learner({body:{level:level,day:1,choice:"default",action,...extra}},{uid,staff:true});
 await assert.rejects(request("unlinked","load"), /Student account must be linked/);
 assert.equal((await request("one","load")).answer,"");
 const notes=(...values)=>({notes:task.points.map((_,i)=>values[i]||"")});
 await assert.rejects(request("one","save",{answer:"Erster Entwurf"}));
 assert.equal((await request("one","save",notes("Erster Entwurf"))).saved,true);
 assert.equal((await request("one","load")).answer,"Erster Entwurf");
 await request("one","save",notes("Zweiter Entwurf","Zweiter Punkt"));
 assert.equal((await request("two","load")).answer,"");
 await request("two","save",notes("Andere Klasse"));
 const session={classId:"class1",sessionId:"session1",assignmentId:`${level}-1.1`,choice:"default",prompt:task.prompt};
 const tutor={uid:"tutor",staff:true,staffLanguages:["german"]};
 assert.equal(sessionTask({...session,prompt:"Different question"}),null);
 assert.equal(await canReadSession(db,tutor,{...session,assignmentId:`${level}-1.2`},"staff"),false);
 assert.deepEqual(await handlers.teacherRows({uid:"other",staff:true,staffLanguages:["german"]},session),[]);
 assert.equal((await handlers.teacherRows(tutor,{...session,sessionId:"B1 Berlin_2026-12-02_1900"})).length,1);
 assert.equal(await canReadSession(db,tutor,{...session,sessionId:"bad/path"},"staff"),false);
 const diagnostic={};
 assert.equal((await handlers.teacherRows(tutor,{...session,sessionId:"legacy"},diagnostic)).length,1);
 assert.equal(diagnostic.status,"loaded");
 assert.deepEqual(await handlers.teacherRows(tutor,{...session,sessionId:"conflicting"},diagnostic),[]);
 assert.equal(diagnostic.status,"session-mismatch");
 assert.deepEqual(await handlers.teacherRows(tutor,{...session,prompt:"Different question"},diagnostic),[]);
 assert.equal(diagnostic.status,"topic-mismatch");
 const rows=await handlers.teacherRows(tutor,session);
 assert.equal(rows.length,1);assert.equal(rows[0].answer,"Zweiter Entwurf\n\nZweiter Punkt"); assert.deepEqual(rows[0].notes,notes("Zweiter Entwurf","Zweiter Punkt").notes);
 assert.equal(rows[0].studentId,undefined);assert.equal(rows[0].preparedBeforeClass,true);
 data.set("students/one",{...row,classId:"class2"});
 assert.deepEqual(await handlers.teacherRows(tutor,session),[]);
});

test("A2 guiding questions match four canonical cues for every lesson and mock topic",()=>{
 for(const [day,options] of Object.entries(tasks.A2)) for(const task of options){
  assert.equal(task.questions.length,4,day);
  assert.equal(task.points.length,4,day);
  assert.equal(new Set(task.questions).size,4,day);
  assert.ok(task.questions.every(q=>q.endsWith("?")&&!q.endsWith("??")&&/^(Wie|Was|Wer|Wo|Wohin|Wann|Welche[rns]?|Welchem|Wen|Bei|Mit|Seit|Um|Warum|Wofür|In|Kaufst)\b/u.test(q)&&q.split(" ").length>=3),day);
 }
 const validate=v=>{if(!v||v.length>3000)throw Error("invalid");return v;};
 const qs=tasks.A2[1][0].questions;
 assert.deepEqual(responseFields({answers:[" Ich heiße Ama. ","Ich wohne in Accra.","",""]},qs,validate),{answer:"Ich heiße Ama.\n\nIch wohne in Accra.",answers:["Ich heiße Ama.","Ich wohne in Accra.","",""]});
 assert.deepEqual(responseFields({answer:"Existing text"},qs,validate),{answer:"Existing text"});
 assert.throws(()=>responseFields({answers:["x"]},qs,validate));
 assert.throws(()=>responseFields({answers:["x","","",""]},[],validate));
 assert.throws(()=>responseFields({answers:["x".repeat(3001),"","",""]},qs,validate));
});

test("notes are limited per point and historical scripts are masked without being erased",()=>{
 const points=["a","b","c","d"];
 assert.throws(()=>speakingNoteFields({answer:"Ich bin Lehrer."},points,"A2"));
 assert.throws(()=>speakingNoteFields({notes:["eins zwei drei vier fünf sechs sieben acht neun","","",""]},points,"A2"));
 assert.throws(()=>speakingNoteFields({notes:["Ich bin Lehrer","","",""]},points,"A2"));
 assert.throws(()=>speakingNoteFields({notes:["","","",""]},points,"A2"));
 assert.equal(speakingNoteIssue("Kunden beraten · Waren verkaufen","A2"),"");
 const old={answer:"Ich bin Lehrer.",updatedAt:123};
 assert.equal(speakingNoteView(old,points,"A2").answer,"");
 assert.equal(speakingNoteView(old,points,"A2").needsNotes,true);
 assert.equal(speakingNoteView(old,points,"A2",true).legacyAnswer,old.answer);
 const notes=speakingNoteFields({notes:["Lehrer · Accra","","",""]},points,"A2");
 assert.deepEqual(speakingNoteView({...old,...notes},points,"A2").notes,notes.noteAnswers);
 assert.equal(speakingNoteView({...old,...notes},points,"A2",true).legacyAnswer,old.answer);
});
