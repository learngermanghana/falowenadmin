import test from "node:test";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const require=createRequire(import.meta.url);
const {mayManageClass,validateZoom,draftFields,authorizedLearner}=require("../functions/scopedTutorLiveClasses");
const user={uid:"teacher-1",staff:true,staffRole:"teacher",staffLanguages:["swahili"],staffPages:["live-classes"]};
const staff={active:true,staffRole:"teacher",languages:["swahili"],pages:["live-classes"]};
const klass={id:"class-1",tutorId:"teacher-1",language:"Swahili",name:"Kiswahili test"};
test("new class management is assigned-tutor and language scoped",()=>{
 assert.equal(mayManageClass(user,staff,klass),true);
 assert.equal(mayManageClass(user,{...staff,active:false},klass),false);
 assert.equal(mayManageClass(user,{...staff,pages:[]},klass),false);
 assert.equal(mayManageClass(user,staff,{...klass,tutorId:"other"}),false);
 assert.equal(mayManageClass(user,staff,{...klass,language:"German"}),false);
 assert.equal(mayManageClass({...user,staffPages:[]},staff,klass),false);
});
test("draft fields cannot publish or change teacher or language",()=>{
 const draft=draftFields({name:"Example A1",startDate:"2027-01-01",endDate:"2027-05-01",timezone:"Europe/Berlin",scheduleRules:[{day:"mon",startTime:"18:00",durationMinutes:90}],publicVisible:true,registrationOpen:true,tutorId:"other",language:"German",status:"active"},user.uid);
 assert.equal(draft.status,"draft");assert.equal(draft.publicVisible,false);assert.equal(draft.registrationOpen,false);assert.equal(draft.tutorId,user.uid);assert.equal(draft.language,"Swahili");
});
test("Zoom accepts approved join hosts and matching meeting IDs",()=>{
 assert.equal(validateZoom({url:"https://example.zoom.us/j/1234567890?pwd=test",meetingId:"123 456 7890",passcode:"test"}).meetingId,"1234567890");
 assert.throws(()=>validateZoom({url:"https://zoom.us.evil.invalid/j/1234567890",meetingId:"1234567890"}));
 assert.throws(()=>validateZoom({url:"https://zoom.us/j/1234567890",meetingId:"1234567891"}));
});
test("private Zoom requires verified enrollment, matching class and authenticated UID",()=>{
 const student={uid:"student-1",program:"swahili",classId:klass.id,institutionId:"university-hamburg",cohortId:"university-hamburg-kiswahili-a1",institutionVerification:"approved",accessType:"complimentary"};
 assert.equal(authorizedLearner(student,klass,student.uid),true);
 assert.equal(authorizedLearner({...student,institutionVerification:"pending"},klass,student.uid),false);
 assert.equal(authorizedLearner(student,klass,"different"),false);
 assert.equal(authorizedLearner({...student,classId:"other"},klass,student.uid),false);
 assert.equal(authorizedLearner({...student,status:"blocked"},klass,student.uid),false);
});
