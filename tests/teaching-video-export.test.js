import test from "node:test";
import assert from "node:assert/strict";
import { getVideoTeaching, day3VideoTeaching } from "../src/data/c1Day3VideoTeaching.js";
import { buildTeachingPptx, narrationText } from "../src/utils/teachingVideoExport.js";

test("C1 Day 3 pilot has complete ordered teaching scenes, not only speaking",()=>{
 const scenes=getVideoTeaching({course:"C1",dayNumber:3});
 assert.equal(scenes.length,19);assert.equal(new Set(scenes.map(s=>s.id)).size,19);
 for(const s of scenes){assert.ok(s.narration.length>30);assert.ok(s.lines.length<=4);}
 const index=term=>scenes.findIndex(s=>s.title.includes(term));
 assert.ok(index("Konjunktiv I")<index("Lesen"));assert.ok(index("Lesen")<index("Sprechen"));assert.ok(index("Sprechen")<index("Schreiben"));
 assert.deepEqual(getVideoTeaching({course:"C2",dayNumber:3}),[]);
 assert.deepEqual(getVideoTeaching({course:"C1",dayNumber:4}),[]);
});
test("export produces real stored OPC entries and edited German narration",async()=>{
 const scenes=[{...day3VideoTeaching[0],narration:"Überprüfen Sie die Quelle & den Beleg."}];
 const blob=await buildTeachingPptx(scenes);
 assert.equal(blob.type,"application/vnd.openxmlformats-officedocument.presentationml.presentation");
 const bytes=new Uint8Array(await blob.arrayBuffer());const view=new DataView(bytes.buffer);const dec=new TextDecoder();const files=new Map();
 let pos=0;
 while(view.getUint32(pos,true)===0x04034b50){
  const len=view.getUint16(pos+26,true),extra=view.getUint16(pos+28,true),size=view.getUint32(pos+18,true),start=pos+30+len+extra;
  files.set(dec.decode(bytes.slice(pos+30,pos+30+len)),dec.decode(bytes.slice(start,start+size)));pos=start+size;
 }
 assert.ok(files.has("[Content_Types].xml"));assert.ok(files.has("_rels/.rels"));
 assert.match(files.get("ppt/presentation.xml"),/cx="12192000" cy="6858000"/);
 assert.match(files.get("ppt/notesSlides/notesSlide1.xml"),/Quelle &amp; den Beleg/);
 assert.match(narrationText(scenes),/Quelle & den Beleg/);
 assert.ok(files.has("ppt/slides/_rels/slide1.xml.rels"));
});

import { buildLectureScenes, appendVideoExportStage, videoBrand } from "../src/utils/advancedLectureScenes.js";
import { c1PresenterSlides } from "../src/data/c1PresenterSlides.js";
import { c2PresenterSlides } from "../src/data/c2PresenterSlides.js";
import { buildTeachingPresenterStages } from "../src/utils/teachingPresenter.js";
test("every C1/C2 lesson has ordered export scenes and optional final page",()=>{
 for(const slide of [...c1PresenterSlides,...c2PresenterSlides]){
  const stages=buildTeachingPresenterStages(slide);
  const pages=appendVideoExportStage(slide,stages);
  assert.deepEqual(pages.slice(0,-1),stages);
  assert.equal(pages.at(-1).id,"video-export");
  const scenes=buildLectureScenes(slide,stages);
  for(const title of ["Thema verstehen","Wortschatz","Grammatik","Kollokationen","Lesen","Sprechen","Schreiben","Wiederholung"]) assert.ok(scenes.some(s=>s.title.includes(title)),slide.id+" "+title);
  assert.ok(scenes.every(s=>s.narration&&s.lines.length<=4));
  assert.ok(videoBrand(slide).includes(slide.course));
 }
 const stages=[{id:"intro"}];assert.equal(appendVideoExportStage({course:"A2",dayNumber:3},stages).at(-1).id,"video-export");
});

import { narrationKey, restoreNarration, serializeNarration, googleVidsPrompt, validateLecture } from "../src/utils/lectureNarrationDrafts.js";
test("narration edits survive reload but not unrelated curriculum revisions",()=>{
 const defaults=[{id:"one",title:"Grammatik",lines:["Ein Beispiel"],narration:"Originaler Text"}];
 const edited=[{...defaults[0],narration:"Neuer deutscher Text"}];
 const saved=serializeNarration(defaults,edited);
 assert.deepEqual(restoreNarration(defaults,saved),edited);
 const revised=[{...defaults[0],lines:["Ein anderes Beispiel"]}];
 assert.deepEqual(restoreNarration(revised,saved),revised);
 assert.deepEqual(restoreNarration(defaults,"invalid"),defaults);
 assert.notEqual(narrationKey({course:"C1",dayNumber:3}),narrationKey({course:"C2",dayNumber:3}));
});
test("German prompts fit Vids limit and invalid scenes cannot export",()=>{
 const prompt=googleVidsPrompt({course:"C1",title:"C1 Day 3 · Fake News"});
 assert.ok(prompt.length<=400);
 assert.match(prompt,/Ausschließlich Deutsch/);
 assert.deepEqual(validateLecture(day3VideoTeaching),[]);
 assert.ok(validateLecture([{...day3VideoTeaching[0],narration:""}]).length);
 assert.ok(validateLecture([day3VideoTeaching[0],day3VideoTeaching[0]]).length);
 assert.ok(validateLecture([{...day3VideoTeaching[0],lines:["x".repeat(141)]}]).length);
});

import { lectureLayout } from "../src/utils/lectureVisualLayout.js";
test("teaching layouts preserve content and distinguish skill sections",()=>{
 const grammar=lectureLayout({title:"Konjunktiv I",lines:["Direkt: Er ist hier.","Indirekt: Er sei hier."]});
 assert.equal(grammar.kind,"grammar");assert.deepEqual(grammar.rows,[{label:"Direkt",text:"Er ist hier."},{label:"Indirekt",text:"Er sei hier."}]);
 for(const [title,kind] of [["Wortschatz","vocabulary"],["Lesen","reading"],["Sprechen","speaking"],["Schreiben","writing"],["Wiederholung","review"]]){const layout=lectureLayout({title,lines:["Beispiel"]});assert.equal(layout.kind,kind);assert.equal(layout.rows[0].text,"Beispiel");}
});

import { swahiliSlidePacks } from "../src/data/swahiliSlidePacks.js";
import { buildSwahiliClassroomStages } from "../src/utils/swahiliClassroomStages.js";
import { videoFilename } from "../src/utils/advancedLectureScenes.js";
test("all existing Kiswahili packs have language-specific exports",()=>{
 for(const [level,lessons] of Object.entries(swahiliSlidePacks))for(const lesson of lessons){const slide={...lesson,level};const stages=buildSwahiliClassroomStages(lesson);const scenes=buildLectureScenes(slide,stages);assert.ok(scenes.length>1);assert.ok(scenes.every(s=>s.language==="sw"));assert.match(videoFilename(slide),/Kiswahili/);assert.equal(appendVideoExportStage(slide,stages).at(-1).id,"video-export");assert.match(googleVidsPrompt(slide),/Kiswahili narration/);}
});
test("A1 to B2 exports retain teaching stages and omit answer fields",()=>{
 for(const course of ["A1","A2","B1","B2"]){const slide={course,dayNumber:1,id:course+"-day-1",title:"Test lesson"};const stages=[{id:"grammar",type:"list",title:"Grammatik",items:[{prompt:"Beispiel",answer:"PRIVATE-KEY"}]}];const scenes=buildLectureScenes(slide,stages);assert.ok(scenes.some(s=>s.lines.includes("Beispiel")));assert.doesNotMatch(JSON.stringify(scenes),/PRIVATE-KEY/);assert.equal(appendVideoExportStage(slide,stages).at(-1).id,"video-export");assert.notEqual(narrationKey(slide,"target"),narrationKey(slide,"english"));}
});
