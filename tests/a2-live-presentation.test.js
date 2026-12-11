import test from "node:test";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {readFileSync} from "node:fs";
import {A2_WORKBOOK_PRESENTATIONS} from "../src/data/a2WorkbookPresentations.js";
import {presentationPrompt,presentationContext,presentationActivityTimer,studentPresentationTimer} from "../src/utils/classPresentation.js";
const require=createRequire(import.meta.url);
const {teacherRole,studentInClass,validateOpen,validateResponse,registerClassPresentationRoutes,mergePresentationResponses}=require("../functions/classPresentationApi.js");

test("all 28 A2 workbook prompts are reused; restaurant and mock choices stay aligned",()=>{
 assert.equal(Object.keys(A2_WORKBOOK_PRESENTATIONS).length,28);
 for(const task of Object.values(A2_WORKBOOK_PRESENTATIONS)){
  const p=presentationPrompt(task);
  assert.ok(p.prompt);
  assert.ok(p.keywords.length||p.questions.length);
  assert.doesNotThrow(()=>validateOpen({...p,classId:"class123",sessionId:"session-1",sessionDate:"2026-11-25",assignmentId:"A2-1.1"}));
 }
 assert.equal(presentationPrompt(A2_WORKBOOK_PRESENTATIONS[8]).prompt,A2_WORKBOOK_PRESENTATIONS[8].presentationPractice.prompt);
 assert.notEqual(presentationPrompt(A2_WORKBOOK_PRESENTATIONS[22],0).choice,presentationPrompt(A2_WORKBOOK_PRESENTATIONS[22],1).choice);
 assert.equal(presentationContext("?classRecordId=abc&sessionId=session-1&sessionDate=2026-11-25","A2-4.10").classId,"abc");
 assert.equal(presentationContext("?classRecordId=abc","A2-4.10"),null);
});
test("student and staff identity checks reject unrelated class and staff without teaching access",()=>{
 const klass={id:"class123",name:"A2 Dortmund Klasse"};
 assert.equal(studentInClass({className:"A2 Dortmund Klasse"},klass),true);
 assert.equal(studentInClass({classId:"class123"},klass),true);
 assert.equal(studentInClass({className:"A2 Berlin Klasse"},klass),false);
 assert.equal(teacherRole({email:"staff@falowen.app",email_verified:false}),"");
 assert.equal(teacherRole({staff:true,staffLanguages:["swahili"]}),"");
 assert.equal(teacherRole({staff:true,staffPages:["marking"]}),"");
 assert.equal(teacherRole({staff:true,staffPages:["teaching-slides"]}),"staff");
 assert.throws(()=>validateResponse(" "));
 assert.throws(()=>validateResponse("x".repeat(3001)));
});
test("authenticated classroom responses are scoped to the session, editable and never expose other students",async()=>{
 const data=new Map([
  ["classes/class123",{name:"A2 Dortmund Klasse",level:"A2"}],
  ["students/one",{name:"One",classId:"class123"}],
  ["students/two",{name:"Two",classId:"class123"}],
  ["students/outsider",{name:"Other",classId:"other"}],
 ]);
 const users={teacher:{uid:"teacher",staff:true,staffPages:["teaching-slides"]},otherTeacher:{uid:"otherTeacher",staff:true},one:{uid:"one"},two:{uid:"two"},outsider:{uid:"outsider"}};
 const snap=p=>({id:p.split("/").at(-1),exists:data.has(p),data:()=>data.get(p)});
 const collection=p=>({doc:id=>ref(p+"/"+id),limit:()=>({get:async()=>({docs:[...data.keys()].filter(k=>k.startsWith(p+"/")&&k.split("/").length===p.split("/").length+1).map(snap)})})});
 const ref=p=>({path:p,get:async()=>snap(p),collection:name=>collection(p+"/"+name),set:async (value,options)=>{data.set(p,options?.merge?{...data.get(p),...value}:value);}});
 const db={collection,runTransaction:async cb=>cb({get:r=>r.get(),create:(r,v)=>data.set(r.path,v),update:(r,v)=>data.set(r.path,{...(data.get(r.path)||{}),...v})})};
 const routes=new Map(),app={get:(p,h)=>routes.set("GET "+p,h),post:(p,h)=>routes.set("POST "+p,h)};
 const admin={auth:()=>({verifyIdToken:async token=>{if(!users[token])throw Error("invalid");return users[token];}})};
 registerClassPresentationRoutes({app,db,admin});
 async function call(method,path,token,body,id){
  let status=200,result;
  const res={set(){},status(n){status=n;return this;},json(value){result=value;}};
  await routes.get(method+" "+path)({headers:{authorization:token?"Bearer "+token:""},params:{id},body},res);
  return {status,...result};
 }
 const payload={classId:"class123",sessionId:"session-1",sessionDate:"2026-11-25",assignmentId:"A2-4.10",prompt:"Welche Stadt möchtest du kennenlernen?",keywords:["Stadt"],questions:["Warum?"]};
 const open=await call("POST","/class-presentation/open","teacher",payload);
 assert.equal(open.status,200);assert.equal(open.canEmail,false);
 const id=open.session.id;
 const points=open.session.notePolicy.points;
 assert.ok(points.length>0);
 const keywordNotes=first=>points.map((_,index)=>index===0?first:"");
 assert.equal((await call("POST","/class-presentation/open","teacher",payload)).session.id,id);
 assert.notEqual((await call("POST","/class-presentation/open","teacher",{...payload,sessionId:"session-2"})).session.id,id);
 assert.equal((await call("POST","/class-presentation/open","one",payload)).status,403);
 assert.equal((await call("GET","/class-presentation/student/:id","outsider",null,id)).status,403);
 assert.equal((await call("GET","/class-presentation/student/:id","",null,id)).status,401);
 assert.equal((await call("POST","/class-presentation/student/:id","one",{answer:"Ich möchte Berlin besuchen."},id)).status,400);
 assert.equal((await call("POST","/class-presentation/student/:id","one",{notes:keywordNotes("Berlin besuchen")},id)).status,200);
 await call("POST","/class-presentation/student/:id","one",{notes:keywordNotes("Hamburg besuchen")},id);
 await call("POST","/class-presentation/student/:id","two",{notes:keywordNotes("Köln besuchen")},id);
 const own=await call("GET","/class-presentation/student/:id","one",null,id);
 assert.equal(own.answer,"Hamburg besuchen");assert.deepEqual(own.notes,keywordNotes("Hamburg besuchen"));assert.equal(own.responses,undefined);
 assert.equal((await call("GET","/class-presentation/teacher/:id","one",null,id)).status,403);
 assert.equal((await call("GET","/class-presentation/teacher/:id","otherTeacher",null,id)).status,403);
 const list=await call("GET","/class-presentation/teacher/:id","teacher",null,id);
 assert.equal(list.responses.length,2);assert.ok(list.responses.every(r=>!r.email&&!r.uid&&!r.legacyAnswer));
});
test("presentation auto refresh is bounded to visible active writing and never grades",()=>{
 const ui=readFileSync(new URL("../src/components/A2LivePresentation.jsx",import.meta.url),"utf8");
 assert.match(ui,/QRCodeCanvas/);assert.match(ui,/Refresh answers/);assert.match(ui,/Copy student link/);assert.match(ui,/navigator\.clipboard\.writeText\(link\)/);
 assert.doesNotMatch(ui,/setInterval|onSnapshot/);
 assert.match(ui,/mode!=="prepare"\|\|!timerRunning\|\|!autoRefresh/);
 assert.match(ui,/document.visibilityState==="visible"/);
 assert.match(ui,/setTimeout\(tick,45000\)/);
 assert.match(ui,/clearTimeout\(timeout\)/);
 const backend=readFileSync(new URL("../functions/classPresentationApi.js",import.meta.url),"utf8");
 assert.doesNotMatch(backend,/collection\("(scores|submissions|classParticipationRecords)"\)/);
 assert.match(readFileSync(new URL("../functions/index.js",import.meta.url),"utf8"),/registerClassPresentationRoutes/);
});

test("the writing page uses only the selected activity countdown",()=>{
 const selected = {running:true,durationSeconds:300,remainingSeconds:291};
 assert.deepEqual(presentationActivityTimer(selected),selected);
 assert.deepEqual(presentationActivityTimer({...selected,remainingSeconds:4114}),
   {running:false,durationSeconds:300,remainingSeconds:300});
 const updatedAt=1000000;
 const activity={...selected,updatedAt,endsAt:updatedAt+291000};
 assert.equal(studentPresentationTimer(activity),activity);
 assert.equal(studentPresentationTimer({...activity,endsAt:updatedAt+4114000}),null);
 assert.equal(studentPresentationTimer({...activity,durationSeconds:4200}),null);
 assert.equal(studentPresentationTimer({...activity,updatedAt:0}),null);
});

test("latest confirmed save wins across workbook and QR, ties retain live precedence",()=>{
 const workbook={id:"one",studentName:"One",answer:"Latest workbook",updatedAt:20,preparedBeforeClass:true};
 const older={id:"one",studentName:"One",answer:"Old QR",updatedAt:10};
 assert.deepEqual(mergePresentationResponses([workbook],[older]),[workbook]);
 const live={...older,updatedAt:30};
 assert.deepEqual(mergePresentationResponses([workbook],[live]),[live]);
 const tied={...older,updatedAt:20};
 assert.deepEqual(mergePresentationResponses([workbook],[tied]),[tied]);
});

test("regular A2 sample mode is separate from the selected student's saved notes",()=>{
 const ui=readFileSync(new URL("../src/components/A2LivePresentation.jsx",import.meta.url),"utf8");
 assert.match(ui,/isA2&&task.day!==22/);
 assert.match(ui,/isB1&&task.day!==23/);
 assert.match(ui,/hasSample\?"Key points & sample answer":"Correction"/);
 assert.match(ui,/mode==="sample"&&hasSample\?<SamplePanel card=\{sampleCard\}\/>/);
 assert.match(ui,/const visibleAnswer=\(mode==="present"\|\|mode==="correct"\)&&answer/);
 assert.match(ui,/point.practicePhrases.map/);
 assert.match(ui,/point.modelSentence\).join\(" "\)/);
 assert.match(ui,/<details className="a2-live-sample-answer">/);
 assert.doesNotMatch(ui,/<details className="a2-live-sample-answer" open/);
 assert.match(ui,/\["correct","sample"\].includes\(value.mode\)\?thirdMode/);
});
