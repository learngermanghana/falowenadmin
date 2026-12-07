import TeachingVideoExport from "./TeachingVideoExport.jsx";
import { appendVideoExportStage } from "../utils/advancedLectureScenes.js";
import A1ClassroomCards from "./A1ClassroomCards.jsx";
import ClassroomGame from "./ClassroomGame.jsx";
import { withClassroomGameFinale } from "../utils/classroomGameFinale.js";
import PresenterControls, { PresenterActions, PresenterStageJump, usePresenterKeyboard } from "./PresenterControls.jsx";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildTeacherSlideSupport } from "../data/teacherSlideSupport.js";
import { getA1GrammarChecks } from "../data/a1GrammarChecks.js";
import { getA1PresenterUnderstandingChecks } from "../data/a1PresenterUnderstandingChecks.js";
import { buildA1CheckCoaching } from "../data/a1CheckCoaching.js";
import { buildA1SlideReviewChecks } from "../data/a1SlideReview.js";
import { getA1Days1To5QuickChecks } from "../data/a1Days1To5Understanding.js";
import { getA1Days6To10UnderstandingChecks, getA1Days6To10QuickChecks, getA1Days6To10ApplicationChecks } from "../data/a1Days6To10Understanding.js";
import { getA1Days11To15QuickChecks } from "../data/a1Days11To15Understanding.js";
import { getA1Days16To20QuickChecks } from "../data/a1Days16To20Understanding.js";
import { getA1Days21To24QuickChecks } from "../data/a1Days21To24Understanding.js";
import PresenterStudentPicker from "./PresenterStudentPicker.jsx";
import InlineReadingTranslations from "./InlineReadingTranslations.jsx";
import { A1_WORKBOOK_GRAMMAR_TEACHING } from "../data/a1WorkbookGrammarTeaching.js";
import { getA1PresenterReadingLesson } from "../data/a1PresenterReadingLessons.js";
import A1EverydaySpeakingStage from "./A1EverydaySpeakingStage.jsx";
import { getA1EverydaySpeaking } from "../data/a1EverydaySpeaking.js";
import { getPresenterSlidePhoto } from "../utils/presenterSlidePhotos.js";
import PresenterSessionTimer from "./PresenterSessionTimer.jsx";
import PublishedSongLessonStage from "./PublishedSongLessonStage.jsx";
import A1Day12ClassroomStage from "./A1Day12ClassroomStage.jsx";
import A1Day13ClassroomStage from "./A1Day13ClassroomStage.jsx";
import A1Day14ClassroomStage from "./A1Day14ClassroomStage.jsx";
import A1Day15ClassroomStage from "./A1Day15ClassroomStage.jsx";
import A1Day16NegationStage from "./A1Day16NegationStage.jsx";
import A1Day17ClassroomStage from "./A1Day17ClassroomStage.jsx";
import A1Day18ClassroomStage from "./A1Day18ClassroomStage.jsx";
import A1Day19ClassroomStage from "./A1Day19ClassroomStage.jsx";
import A1Day20ClassroomStage from "./A1Day20ClassroomStage.jsx";
import A1Day21ClassroomStage from "./A1Day21ClassroomStage.jsx";
import A1Day22ClassroomStage from "./A1Day22ClassroomStage.jsx";
import A1Day1TeachingStage from "./A1Day1TeachingStage.jsx";
import { A1_DAY1_ASSIGNMENT, A1_DAY1_PAGES, A1_DAY1_EXPORT_LINES } from "../data/a1Day1Classroom.js";
import A1Day2TeachingStage from "./A1Day2TeachingStage.jsx";
import A1Day3TeachingStage from "./A1Day3TeachingStage.jsx";
import A1Day4TeachingStage from "./A1Day4TeachingStage.jsx";
import A1Day5TeachingStage from "./A1Day5TeachingStage.jsx";
import A1Day5MusicReadingStage from "./A1Day5MusicReadingStage.jsx";
import A1Day6TeachingStage from "./A1Day6TeachingStage.jsx";
import A1Day6MusicReadingStage from "./A1Day6MusicReadingStage.jsx";
import A1Day8TeachingStage from "./A1Day8TeachingStage.jsx";
import A1Day9TeachingStage from "./A1Day9TeachingStage.jsx";
import A1Day11TeachingStage from "./A1Day11TeachingStage.jsx";
import A1Day7TeachingStage from "./A1Day7TeachingStage.jsx";
import A1Day7MusicReadingStage from "./A1Day7MusicReadingStage.jsx";
import { A1_DAY2_LESSON_ID, A1_DAY2_CLASSROOM_STAGES } from "../data/a1Day2Classroom.js";
import { A1_DAY3_ASSIGNMENT, A1_DAY3_MUSIC_ASSIGNMENT, A1_DAY3_CLASSROOM_STAGES } from "../data/a1Day3Classroom.js";
import { A1_DAY4_CLASSROOM_STAGES } from "../data/a1Day4Classroom.js";
import { A1_DAY5_ASSIGNMENT, A1_DAY5_CLASSROOM_STAGES } from "../data/a1Day5Classroom.js";
import { A1_DAY6_ASSIGNMENT, A1_DAY6_CLASSROOM_STAGES } from "../data/a1Day6Classroom.js";
import { A1_DAY7_ASSIGNMENT, A1_DAY7_CLASSROOM_STAGES } from "../data/a1Day7Classroom.js";
import { getA1Days1To5UnderstandingChecks } from "../data/a1Days1To5Understanding.js";
import { A1_DAY12_STAGES } from "../data/a1Day12Classroom.js";
import { A1_DAY13_STAGES } from "../data/a1Day13Classroom.js";
import { A1_DAY14_CLASSROOM_STAGES, A1_DAY14_EXIT_STAGE, A1_DAY14_ASSIGNMENT } from "../data/a1Day14Classroom.js";
import { A1_DAY15_ASSIGNMENT, A1_DAY15_WORKBOOK, buildA1Day15ClassroomStages } from "../data/a1Day15Classroom.js";
import { A1_DAY16_NEGATION_ASSIGNMENT, A1_DAY16_NEGATION_WORKBOOK, buildA1Day16NegationStages } from "../data/a1Day16NegationClassroom.js";
import { A1_DAY17_ASSIGNMENT, A1_DAY17_WORKBOOK, buildA1Day17ClassroomStages } from "../data/a1Day17Classroom.js";
import { A1_DAY18_ASSIGNMENT, A1_DAY18_WORKBOOK, buildA1Day18ClassroomStages } from "../data/a1Day18Classroom.js";
import { A1_DAY19_WORKBOOK, buildA1Day19ClassroomStages } from "../data/a1Day19Classroom.js";
import { A1_DAY20_ASSIGNMENT, A1_DAY20_WORKBOOK, buildA1Day20ClassroomStages } from "../data/a1Day20Classroom.js";
import { A1_DAY21_ASSIGNMENT, A1_DAY21_WORKBOOK, buildA1Day21ClassroomStages } from "../data/a1Day21Classroom.js";
import { A1_DAY22_STAGES } from "../data/a1Day22Classroom.js";
import { getCuratedMusicByAssignment } from "../data/curatedLessonMusic.js";
import { getA1PresenterMusicStage } from "../data/a1PresenterMusicStage.js";
import { getA1Teil3ObjectCard } from "../data/a1Teil3ObjectCards.js";
import {
  A1_ACTIVITY_TIMER_PRESETS,
  DEFAULT_A1_ACTIVITY_MINUTES,
  a1ActivityDeadline,
  a1ActivitySecondsLeft,
} from "../utils/a1PresenterActivityTimer.js";
import "./TeachingSlidePresenter.css";
import "./A1GrammarPresenter.css";

const FALOWEN_BASE_URL = "https://www.falowen.app";
const A1_GRAMMAR_CHECK_FLOW_VERSION = 3;

const DAY10_OWNERS = [
  ["ich", "mein", "my", "I"], ["du", "dein", "your (informal singular)", "you"],
  ["er", "sein", "his", "he"], ["sie", "ihr", "her", "she"], ["es", "sein", "its", "it"],
  ["wir", "unser", "our", "we"], ["ihr", "euer", "your (informal plural)", "you all"],
  ["sie", "ihr", "their", "they"], ["Sie", "Ihr", "your (formal)", "you (formal)"],
];
const DAY10_ROOTS = [
  ["ein", "a / an"], ["mein", "my"], ["dein", "your (informal singular)"],
  ["sein", "his / its"], ["ihr", "her / their"], ["unser", "our"],
  ["euer", "your (informal plural)"], ["Ihr", "your (formal)"],
];

function Day10Object({ kind, size = 44 }) {
  const shapes = {
    chair: <><rect x="17" y="7" width="26" height="25" rx="5" fill="#60a5fa" stroke="#1d4ed8"/><path d="M15 32h31v8H15z" fill="#93c5fd" stroke="#1d4ed8"/><path d="M19 40v12m23-12v12" stroke="#1d4ed8" strokeWidth="4" strokeLinecap="round"/></>,
    lamp: <><path d="M20 9h23l9 25H11z" fill="#fbbf24" stroke="#b45309"/><path d="M32 34v14M20 49h24" stroke="#92400e" strokeWidth="4" strokeLinecap="round"/></>,
    book: <><path d="M32 15Q17 7 7 13v31q14-5 25 3 11-8 25-3V13q-12-6-25 2z" fill="#a7f3d0" stroke="#047857" strokeWidth="2"/><path d="M32 15v32M13 21l12 2m-12 6 12 2m14-8 12-2m-12 10 12-2" stroke="#047857" strokeWidth="2" strokeLinecap="round"/></>,
    books: <><rect x="8" y="34" width="47" height="12" rx="3" fill="#a78bfa" stroke="#6d28d9"/><rect x="13" y="22" width="44" height="12" rx="3" fill="#93c5fd" stroke="#1d4ed8"/><rect x="7" y="10" width="44" height="12" rx="3" fill="#fbbf24" stroke="#b45309"/><path d="M16 16h27m-20 12h26M17 40h29" stroke="#fff" strokeWidth="2" strokeLinecap="round"/></>,
  };
  return <svg aria-hidden="true" viewBox="0 0 64 60" width={size} height={size * .94} style={{maxWidth:"100%",flexShrink:0}}>{shapes[kind]}</svg>;
}


const DAY10_ROOM_OBJECTS = [
  ["chair","der Stuhl","chair","blau","blue","#2563eb","mein Stuhl","My chair"],
  ["lamp","die Lampe","lamp","gelb","yellow","#eab308","deine Lampe","Your lamp"],
  ["book","das Buch","book","grün","green","#16a34a","sein Buch","His book"],
  ["table","der Tisch","table","braun","brown","#92400e","unser Tisch","Our table"],
  ["bed","das Bett","bed","weiß","white","#f8fafc","ihr Bett","Her bed"],
  ["bag","die Tasche","bag","rot","red","#dc2626","eure Tasche","Your bag (plural)"],
  ["cupboard","der Schrank","cupboard","grau","gray","#64748b","Ihr Schrank","Your cupboard (formal)"],
  ["books","die Bücher","books","bunt","colorful","#9333ea","meine Bücher","My books"],
];
const DAY10_COLORS = [
  ["rot","red","#dc2626"],["blau","blue","#2563eb"],["gelb","yellow","#eab308"],
  ["grün","green","#16a34a"],["braun","brown","#92400e"],["schwarz","black","#111827"],
  ["weiß","white","#fff"],["grau","gray","#64748b"],["orange","orange","#f97316"],
  ["rosa","pink","#ec4899"],["lila","purple","#9333ea"],["bunt","colorful","linear-gradient(135deg,#dc2626 25%,#eab308 25% 50%,#16a34a 50% 75%,#2563eb 75%)"],
];
function Day10RoomPicture({ kind, size = 96 }) {
  const extra = {
    table: <><rect x="6" y="17" width="52" height="10" rx="3" fill="#a16207" stroke="#78350f" strokeWidth="2"/><path d="M12 27v24M52 27v24" stroke="#78350f" strokeWidth="6" strokeLinecap="round"/></>,
    bed: <><rect x="6" y="11" width="5" height="41" rx="2" fill="#64748b"/><rect x="10" y="30" width="47" height="15" rx="3" fill="#f8fafc" stroke="#64748b" strokeWidth="2"/><rect x="13" y="23" width="13" height="11" rx="4" fill="#fff" stroke="#64748b"/><path d="M31 30h25v15H31z" fill="#e2e8f0" stroke="#64748b"/><path d="M55 45v8" stroke="#64748b" strokeWidth="4"/></>,
    bag: <><rect x="12" y="21" width="40" height="31" rx="7" fill="#dc2626" stroke="#991b1b" strokeWidth="2"/><path d="M23 21V14q0-9 9-9t9 9v7" fill="none" stroke="#991b1b" strokeWidth="4"/><path d="M14 33h36" stroke="#fecaca" strokeWidth="3"/></>,
    cupboard: <><rect x="11" y="6" width="42" height="49" rx="3" fill="#94a3b8" stroke="#475569" strokeWidth="2"/><path d="M32 7v47M27 30v5m10-5v5" stroke="#475569" strokeWidth="2.5" strokeLinecap="round"/></>,
  };
  return extra[kind]
    ? <svg aria-hidden="true" viewBox="0 0 64 60" width={size} height={size * .94} style={{maxWidth:"100%",flexShrink:0}}>{extra[kind]}</svg>
    : <Day10Object kind={kind} size={size}/>;
}

function Day10RoomScene() {
  const [revealed, setRevealed] = useState(false);
  const labels = [
    ["der Schrank",95,45],["das Bett",85,181],["der Tisch",308,207],
    ["die Lampe",295,96],["das Buch",370,143],["der Stuhl",442,225],
    ["die Tasche",165,272],["die Bücher",409,47]
  ];
  return <section aria-label="Room scene speaking practice" style={{width:"100%",display:"grid",gap:8,color:"#172554"}}>
    <h1 style={{margin:0}}>Was siehst du im Zimmer?</h1>
    <p style={{margin:0}}>Beschreibe Gegenstände, Farben und Besitz. · Describe the objects, colors and ownership.</p>
    <svg role="img" aria-label="A room with a gray cupboard, white bed, brown desk, yellow lamp, green book, blue chair, red bag and colorful books" viewBox="0 0 540 325" style={{width:"100%",maxHeight:"min(44vh,390px)",background:"#fff",border:"1px solid #cbd5e1",borderRadius:14}}>
      <rect x="8" y="8" width="524" height="225" fill="#e2e8f0" rx="12"/>
      <path d="M8 230H532V315H8Z" fill="#d6bca1"/>
      <path d="M8 260H532M8 288H532" stroke="#c0a58b" strokeWidth="2"/>
      <rect x="213" y="24" width="88" height="72" rx="3" fill="#bae6fd" stroke="#64748b" strokeWidth="5"/><path d="M257 25v69M214 60h86" stroke="#64748b" strokeWidth="3"/>
      <rect x="45" y="30" width="105" height="133" rx="4" fill="#94a3b8" stroke="#475569" strokeWidth="3"/><path d="M97 30v133m-8-68v11m16-11v11" stroke="#475569" strokeWidth="4" strokeLinecap="round"/>
      <rect x="27" y="169" width="8" height="82" rx="4" fill="#64748b"/><rect x="35" y="201" width="148" height="44" rx="9" fill="#fff" stroke="#94a3b8" strokeWidth="3"/><rect x="43" y="182" width="45" height="27" rx="7" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2"/><path d="M96 201h87v44H96z" fill="#fff" stroke="#cbd5e1" strokeWidth="2"/><path d="M178 245v14M41 245v14" stroke="#64748b" strokeWidth="6"/>
      <rect x="254" y="164" width="154" height="17" rx="4" fill="#a16207" stroke="#78350f" strokeWidth="2"/><path d="M268 182v78M394 182v78" stroke="#78350f" strokeWidth="10" strokeLinecap="round"/>
      <path d="M282 106h29l11 29h-51z" fill="#facc15" stroke="#a16207" strokeWidth="2"/><path d="M296 136v23m-16 0h32" stroke="#92400e" strokeWidth="4" strokeLinecap="round"/>
      <path d="M342 144q12-8 23-1 10-7 22 1v15q-11-4-22 2-11-6-23-2z" fill="#22c55e" stroke="#047857" strokeWidth="2"/><path d="M365 143v18" stroke="#047857" strokeWidth="2"/>
      <rect x="425" y="189" width="48" height="39" rx="6" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="3"/><path d="M419 229h61v10h-61z" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="3"/><path d="M425 240v43m48-43v43" stroke="#1d4ed8" strokeWidth="6"/>
      <rect x="142" y="267" width="48" height="34" rx="6" fill="#dc2626" stroke="#991b1b" strokeWidth="3"/><path d="M156 267v-9q0-8 10-8t10 8v9" fill="none" stroke="#991b1b" strokeWidth="4"/>
      <rect x="353" y="82" width="130" height="9" rx="3" fill="#92400e"/><rect x="367" y="54" width="14" height="27" rx="2" fill="#dc2626"/><rect x="384" y="48" width="14" height="33" rx="2" fill="#2563eb"/><rect x="401" y="59" width="14" height="22" rx="2" fill="#eab308"/><rect x="419" y="51" width="14" height="30" rx="2" fill="#16a34a"/>
      {revealed && labels.map(([label,x,y])=><g key={label}><rect x={x-43} y={y-15} width="86" height="19" rx="5" fill="#fff" stroke="#94a3b8"/><text x={x} y={y-2} textAnchor="middle" fontSize="11" fontWeight="700" fill="#172554">{label}</text></g>)}
    </svg>
    <div style={{display:"flex",alignItems:"center",flexWrap:"wrap",gap:8}}>
      <button type="button" onClick={()=>setRevealed(value=>!value)} aria-pressed={revealed} style={{background:"#1d4ed8",color:"#fff",border:0,borderRadius:8,padding:"8px 14px",fontWeight:700}}>{revealed?"Wörter ausblenden · Hide labels":"Wörter anzeigen · Reveal labels"}</button>
      <strong>Was ist das? · Welche Farbe hat es? · Wem gehört das?</strong>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(145px,1fr))",gap:6}}>
      {["Das ist mein Stuhl. Er ist blau.","Das ist deine Lampe. Sie ist gelb.","Das ist sein Buch. Es ist grün."].map((sentence,index)=><div key={sentence} style={{padding:8,borderRadius:8,background:"#eff6ff",color:"#172554"}}><strong>{sentence}</strong><small style={{display:"block"}}>{["This is my chair. It is blue.","This is your lamp. It is yellow.","This is his book. It is green."][index]}</small></div>)}
    </div>
  </section>;
}

function Day10RoomLesson({ stage }) {
  if (stage.step === "scene") return <Day10RoomScene/>;
  const card = {display:"grid",justifyItems:"center",alignContent:"center",gap:3,padding:"8px",border:"1px solid #cbd5e1",borderRadius:14,background:"#fff",color:"#172554",textAlign:"center",minWidth:0};
  const grid = {display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(132px,1fr))",gap:8};
  const note = {background:"#eff6ff",borderLeft:"4px solid #2563eb",borderRadius:8,padding:"8px 12px",color:"#172554"};
  const big = {fontSize:"clamp(1rem,2vw,1.65rem)",fontWeight:700};
  const small = {fontSize:"clamp(.78rem,1.1vw,1rem)",color:"#475569"};
  const room = stage.step === "room";
  const colors = stage.step === "colors";
  return <section aria-label="Day 10 room objects, colors and ownership" style={{display:"grid",gap:10,width:"100%",color:"#172554"}}>
    <h1 style={{margin:0,color:"inherit"}}>{stage.title}</h1>
    {room ? <>
      <p style={{margin:0}}>Was ist das? · What is this? Learn each noun with its article.</p>
      <div style={{...grid,background:"#eaf1f8",border:"1px solid #cbd5e1",borderRadius:16,padding:8}}>
        {DAY10_ROOM_OBJECTS.map(([kind,noun,en]) => <div key={kind} style={card}><Day10RoomPicture kind={kind} size={78}/><strong style={big} lang="de">{noun}</strong><span style={small}>{en}</span></div>)}
      </div>
      <div style={note}><strong>Das ist ein Stuhl. Das ist eine Lampe. Das ist ein Buch.</strong><br/><span style={small}>This is a chair / a lamp / a book. · Was siehst du in deinem Zimmer?</span></div>
    </> : colors ? <>
      <p style={{margin:0}}>Welche Farbe hat das? · What color is it?</p>
      <div style={{...grid,gridTemplateColumns:"repeat(auto-fit,minmax(98px,1fr))"}}>
        {DAY10_COLORS.map(([de,en,paint])=><div key={de} style={card}><span aria-hidden="true" style={{width:"100%",height:30,background:paint,border:"1px solid #94a3b8",borderRadius:7}}/><strong style={big} lang="de">{de}</strong><span style={small}>{en}</span></div>)}
      </div>
      <div style={grid}>{DAY10_ROOM_OBJECTS.slice(0,4).map(([kind,noun,en,color,colorEn])=><div key={kind} style={card}><Day10RoomPicture kind={kind} size={64}/><strong lang="de">{noun} ist {color}.</strong><span style={small}>The {en} is {colorEn}.</span></div>)}</div>
      <div style={note}><strong>sein + Farbe:</strong> Der Stuhl ist blau. Die Lampe ist gelb. Die Bücher sind bunt. <span style={small}>After sein, the color has no adjective ending.</span></div>
    </> : <>
      <p style={{margin:0}}>Wem gehört das? Welche Farbe hat es? · Who owns it? What color is it?</p>
      <div style={grid}>{DAY10_ROOM_OBJECTS.map(([kind,noun,en,color,colorEn,poss,possEn]) => <div key={kind} style={card}><Day10RoomPicture kind={kind} size={72}/><strong lang="de" style={big}>{poss.charAt(0).toUpperCase()+poss.slice(1)} {kind==="books"?"sind":"ist"} <span style={{textDecoration:"underline",textDecorationColor:color==="weiß"?"#64748b":undefined}}>{color}.</span></strong><span style={small}>{possEn} {kind==="books"?"are":"is"} {colorEn}.</span></div>)}</div>
      <div style={{...note,display:"grid",gap:4}}>
        <strong>Das ist mein Stuhl. Mein Stuhl ist blau. Ich habe einen blauen Stuhl.</strong>
        <span style={small}>This is my chair. My chair is blue. I have a blue chair.</span>
        <strong>Ich sehe meinen Stuhl. · Ich sehe meine Lampe.</strong>
        <span style={small}>I see my chair / my lamp. The masculine possessive changes to meinen in the accusative.</span>
        <span style={small}>Extra: before a noun the color takes an ending (mein blauer Stuhl, meine gelbe Lampe, mein grünes Buch); after sein it stays unchanged.</span>
      </div>
    </>}
  </section>;
}

function Day10GrammarVisual({ stage }) {
  const objects = [["chair","der Stuhl","chair"],["lamp","die Lampe","lamp"],["book","das Buch","book"],["books","die Bücher","books"]];
  const examples = stage.id === "grammar-topic-2"
    ? [["chair","mein Stuhl","my chair"],["chair","meinen Stuhl","my chair (direct object)"],["lamp","meine Lampe","my lamp"]]
    : stage.id === "grammar-topic-3"
      ? [["lamp","Die Lampe ist gelb.","The lamp is yellow."],["chair","Der Stuhl ist blau.","The chair is blue."],["book","Das Buch ist grün.","The book is green."]]
      : [["chair","mein Stuhl","my chair"],["lamp","deine Lampe","your lamp"],["book","sein Buch","his book"]];
  const card = {display:"flex",alignItems:"center",gap:10,padding:"10px 12px",border:"1px solid #cbd5e1",borderRadius:12,background:"#f8fafc",color:"#172554"};
  return <section aria-label="Day 10 illustrated grammar" style={{display:"grid",gap:12,width:"100%"}}>
    <h1>{stage.title}</h1>
    <div className="presenter-model-support"><p>{stage.items[0]}</p></div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(155px,1fr))",gap:8}}>
      {examples.map(([kind,de,en]) => <div key={de} style={card}><Day10Object kind={kind}/><div><strong lang="de">{de}</strong><small style={{display:"block",color:"#475569"}}>{en}</small></div></div>)}
    </div>
    <ul className="presenter-list">{stage.items.slice(1).map(item => <li key={item}>{item}</li>)}</ul>
    {stage.id === "grammar-topic-3" && <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(125px,1fr))",gap:8}}>{objects.map(([kind,de,en]) => <div key={de} style={card}><Day10Object kind={kind}/><div><strong lang="de">{de}</strong><small style={{display:"block",color:"#475569"}}>{en}</small></div></div>)}</div>}
  </section>;
}


function lessonUrl(value = "") {
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;
  return `${FALOWEN_BASE_URL}${value.startsWith("/") ? value : `/${value}`}`;
}

function formatFocusTime(totalSeconds = 0) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds || 0)));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function a1TeacherPurpose(stage = {}) {
  if (stage.teacherPurpose?.student && stage.teacherPurpose?.teacher) return stage.teacherPurpose;
  const id = String(stage?.id || "");

  if (stage.teil3ObjectCards) return {
    student: "Sieh dir den Gegenstand an. Formuliere selbst eine höfliche Bitte und reagiere kurz auf die Bitte deines Partners.",
    teacher: "Nur den Gegenstand zeigen, noch kein Verb oder Muster sagen. Hören, ob Bitte und Reaktion passen; dann Antwort anzeigen und Correct oder Needs review markieren.",
  };

  if (id === "intro") return stage.examReadiness
    ? {
        student: "Ablauf und Ziel der A1-Sprechprüfung verstehen.",
        teacher: "Kurz orientieren: Heute wird Prüfungsbereitschaft geprüft; Grammatik nur korrigieren, wenn sie die Sprechaufgabe blockiert.",
      }
    : {
        student: "Lernziel und Ablauf verstehen.",
        teacher: "Kurz orientieren, dann die Regeln und Beispiele auf den Grammatikfolien erklären.",
      };
  if (id === "quick-check") return {
    student: "Die eben gelernte Regel kurz erinnern.",
    teacher: "Nur prüfen, nicht neu erklären. Bei Unsicherheit Needs review markieren.",
  };
  if (id === "grammar-check") return {
    student: stage.examReadiness
      ? "Einen Readiness-Check selbstständig bearbeiten: sprechen oder Prüfungswissen anwenden."
      : "Eine Grammatikfrage selbstständig beantworten.",
    teacher: stage.examReadiness
      ? "Bei Performance-Prompts Aufgaben­erfüllung und Verständlichkeit bewerten; bei Wissensfragen die Antwort mit dem Teacher Guide abgleichen."
      : "Erst vollständig antworten lassen; danach Correct oder Needs review markieren.",
  };
  if (id === "mistake-fix") return {
    student: "Einen typischen Grammatikfehler korrigieren.",
    teacher: "Nur die Zielregel korrigieren; keine neue Nebenregel hinzufügen.",
  };
  if (id === "mistakes") return {
    student: "Typische Fehler erkennen.",
    teacher: "Kurz scannen und nur Fehler hervorheben, die in der Klasse tatsächlich auftreten.",
  };
  if (id === "mini-mission") return {
    student: "Fünf Wörter lernen und in einer echten Mini-Situation sprechen.",
    teacher: "Die Situation lesen, Wörter kurz vorsprechen, dann Partnerantworten hören. Bei Bedarf die kleine Grammatikhilfe öffnen.",
  };
  if (id === "listen-respond") return {
    student: "Der Lehrkraft aufmerksam zuhören und spontan auf Deutsch antworten.",
    teacher: "Die Frage laut vorlesen, Antwort abwarten und erst danach eine mögliche Antwort zeigen. Keine Aufnahme oder Benotung.",
  };
  if (id === "workbook" || id === "mock") return {
    student: id === "mock" ? "Die Prüfungsteile möglichst ohne Hilfe durchführen." : "Prüfe dein Verständnis mit der passenden Falowen-Aufgabe.",
    teacher: id === "mock" ? "Hilfen reduzieren und Prüfungsbereitschaft beobachten." : (stage.reviewLabel || "Zur passenden Falowen-Aufgabe wechseln."),
  };
  if (id === "exit-check") return stage.examReadiness
    ? {
        student: "Einen frischen Readiness-Check ohne Hilfe beantworten.",
        teacher: "Nicht vorsagen; je nach Aufgabentyp entweder die konkrete Antwort oder die selbstständige Sprechleistung prüfen.",
      }
    : {
        student: "Eine frische Aufgabe ohne Hilfe lösen.",
        teacher: "Nicht vorsagen; damit entscheiden, ob die Grammatik sitzt.",
      };
  if (id === "exam-map") return {
    student: "Die drei Teile der A1-Sprechprüfung verstehen.",
    teacher: "Nur das Format klären; noch keine lange Sprachproduktion verlangen.",
  };
  if (id === "teil-1" || id === "teil-3") return {
    student: "Das Prüfungsformat an einem kurzen Beispiel sehen.",
    teacher: "Ein Modell zeigen und danach sofort zur Anwendung wechseln.",
  };
  if (id === "readiness") return {
    student: "Verstehen, was für die Prüfung schon sicher sein muss.",
    teacher: "Anhand der Kriterien entscheiden, was noch Needs review ist.",
  };
  return {
    student: "Die aktuelle Aufgabe bearbeiten.",
    teacher: "Auf das eine Lernziel der Folie fokussieren.",
  };
}


export function stageList(slide, topicLabel) {
  // A1 lessons are rendered by A1GrammarPresenter, not TeachingSlidePresenter.
  // Route the combined Day 2 page to its actual twelve teaching stages here.
  if (String(slide?.assignmentId || "").trim().toUpperCase() === A1_DAY1_ASSIGNMENT) {
    const support = buildTeacherSlideSupport(slide);
    const checks = getA1PresenterUnderstandingChecks(slide.assignmentId, getA1GrammarChecks(slide.assignmentId, slide), { slide, support });
    const song = getA1PresenterMusicStage(slide.assignmentId, slide.dayNumber);
    const reading = getA1PresenterReadingLesson(slide.assignmentId);
    const speaking = getA1EverydaySpeaking(slide.assignmentId);
    return [
      ...A1_DAY1_PAGES.map(([step,kicker,title],index)=>({
        id:step==="intro"?"intro":"a1-day1-"+step, type:step==="intro"?"intro":"a1-day1", day1VisualIntro:step==="intro", step, kicker,title,
        items:A1_DAY1_EXPORT_LINES[step], classroomLayout:index===0, grammarTeaching:["greetings","farewells","register","feelings"].includes(step),
        suggestedMinutes:step==="practice"?5:3,
      })),
      {id:"grammar-check",type:"check",kicker:"Live-Quiz",title:"Eine Frage pro Student",items:checks.slice(0,Math.max(1,checks.length-1))},
      ...(song?[song]:[]),
      ...(reading?[{id:"reading",type:"reading",kicker:"Lesen",title:reading.title,reading,items:reading.checks}]:[]),
      ...(speaking ? [
        {id:"mini-mission",type:"speaking-activity",kind:"mission",kicker:"Sprechen · Alltagssituation",words:speaking.words,...speaking.mission,items:[speaking.mission]},
        {id:"listen-respond",type:"speaking-activity",kind:"reaction",kicker:"Sprechen · Reagieren",...speaking.reaction,items:[speaking.reaction]},
      ] : []),
      {id:"exit-check",type:"check",kicker:"Abschluss",title:"Eine letzte Frage",items:checks.slice(-1),exitCheck:true},
    ];
  }
  if (slide?.id === A1_DAY2_LESSON_ID) return A1_DAY2_CLASSROOM_STAGES;
  if (String(slide?.assignmentId || "").trim().toUpperCase() === A1_DAY3_ASSIGNMENT) {
    const musicStage = getA1PresenterMusicStage(A1_DAY3_MUSIC_ASSIGNMENT, slide.dayNumber);
    return [...A1_DAY3_CLASSROOM_STAGES, ...(musicStage ? [{ ...musicStage, musicAssignmentKey:A1_DAY3_MUSIC_ASSIGNMENT }] : [])];
  }
  if (String(slide?.assignmentId || "").trim().toUpperCase() === "A1-2") {
    // Twelve approved Day 4 pages: nine interactive teaching pages, the unchanged
    // published music player, the verified reading stage, and a workbook bridge.
    const song = getA1PresenterMusicStage("A1-2", slide.dayNumber);
    const reading = getA1PresenterReadingLesson("A1-2");
    const workbook = slide.workbookConnection || {};
    return [
      ...A1_DAY4_CLASSROOM_STAGES,
      ...(song ? [song] : []),
      ...(reading ? [{
        id: "reading", type: "reading", kicker: "Lesen", title: reading.title,
        reading, items: reading.checks,
      }] : []),
      {
        id: "a1-day4-workbook", type: "workbook", kicker: "Abschluss · Workbook",
        title: "Abschluss und Workbook",
        items: Array.isArray(workbook.parts) ? workbook.parts : [],
        grammarUrl: workbook.grammarUrl || "",
        workbookUrl: workbook.workbookUrl || "",
        activityKind: "tutor-marked",
        activityInstruction: "Schreibe die fünf Zahlen im Abschlusscheck. Danach: Teil 1 (Zahlen schreiben) und Teil 2 (Fragen) im vorhandenen Workbook bearbeiten.",
        reviewTitle: "Zahlen verstehen · kurze Kontrolle",
        reviewChecks: buildA1SlideReviewChecks(getA1Days1To5UnderstandingChecks("A1-2"), 3),
        day4FinalChallenge: true,
      },
    ];
  }
  if (String(slide?.assignmentId || "").trim().toUpperCase() === A1_DAY5_ASSIGNMENT) {
    // Day 5 uses a single workbook-aligned 11-item sentence-order activity.
    // Music and verified Lesen share a page; the final workbook stays unscored.
    const song = getA1PresenterMusicStage(A1_DAY5_ASSIGNMENT, slide.dayNumber);
    const reading = getA1PresenterReadingLesson(A1_DAY5_ASSIGNMENT);
    const workbook = slide.workbookConnection || {};
    return [
      ...A1_DAY5_CLASSROOM_STAGES,
      {
        ...(song || { id: "music-lesson", type: "published-music",
          kicker: "Falowen Music · Hören", title: "Musik und Lesen", items: [{}] }),
        title: "Musik und Lesen · Schön, dich kennenzulernen",
        reading,
        day5CombinedReading: true,
      },
      {
        id: "a1-day5-workbook", type: "workbook", kicker: "Abschluss · Selbstübung",
        title: "Abschluss und Workbook",
        day5FinalChallenge: true,
        items: (Array.isArray(workbook.parts) ? workbook.parts : [])
          .map((item) => ({ label: item.label, detail: item.detailEn || item.detail || "" })),
        grammarUrl: workbook.grammarUrl || "",
        workbookUrl: workbook.workbookUrl || "",
        activityKind: "self-practice",
        activityInstruction: "Bearbeite die fünf Teile im bestehenden Workbook: Artikel, Adjektive, persönliche Vorstellung, W-Fragen und Satzbau. Das ist Selbstübung, keine tutorbenotete Abgabe.",
        actionLabel: "Open self-practice workbook",
      },
    ];
  }
  if (String(slide?.assignmentId || "").trim().toUpperCase() === A1_DAY6_ASSIGNMENT) {
    // Replace the live-quiz page with the published music activity; keep
    // the verified reading and unscored workbook as separate stages.
    const song = getA1PresenterMusicStage(A1_DAY6_ASSIGNMENT, slide.dayNumber);
    const reading = getA1PresenterReadingLesson(A1_DAY6_ASSIGNMENT);
    const workbook = slide.workbookConnection || {};
    return [
      ...A1_DAY6_CLASSROOM_STAGES.filter(stage => stage.step !== "live-quiz"),
      ...(song ? [song] : []),
      {
        id:"a1-day6-reading", type:"a1-day6-media", items:[],
        kicker:"Lesen",
        title:"Familie und Hobbys · Lesen",
        reading,
      },
      {
        id:"a1-day6-workbook", type:"workbook", kicker:"Abschluss · Selbstübung",
        title:"Abschluss und Workbook",
        day6FinalChallenge:true,
        items:(Array.isArray(workbook.parts)?workbook.parts:[])
          .map(item=>({label:item.label,detail:item.detailEn || item.detail || ""})),
        workbookUrl:workbook.workbookUrl || "",
        activityKind:"self-practice",
        activityInstruction:"Bearbeite die fünf Teile des vorhandenen Workbooks: Familie, 6–8 Sätze, Sprachen, Ja/Nein-Fragen und Hobbys. Dein Text gehört zur Gruppendiskussion, nicht zu einer benoteten Tutor-Abgabe.",
        actionLabel:"Open five-part self-practice workbook",
      },
    ];
  }
  if (String(slide?.assignmentId || "").trim().toUpperCase() === A1_DAY7_ASSIGNMENT) {
    // Twelve approved Day 7 pages. Live marking stays with the existing
    // participation picker and the three-part graded workbook is untouched.
    const song = getA1PresenterMusicStage(A1_DAY7_ASSIGNMENT, slide.dayNumber);
    const reading = getA1PresenterReadingLesson(A1_DAY7_ASSIGNMENT);
    const workbook = slide.workbookConnection || {};
    return [
      ...A1_DAY7_CLASSROOM_STAGES,
      {
        ...(song || { id:"a1-day7-reading", type:"a1-day7-media", items:[] }),
        kicker:"Falowen Music · Lesen",
        title:"Preise und Vorlieben · Musik und Lesen",
        reading,
        day7CombinedReading:true,
        hasMusic:Boolean(song),
      },
      {
        id:"a1-day7-workbook", type:"workbook", kicker:"Abschluss · Workbook",
        title:"Abschluss und Workbook",
        day7FinalChallenge:true,
        items:(Array.isArray(workbook.parts)?workbook.parts:[])
          .map(item=>({label:item.label,detail:item.detailEn || item.detail || ""})),
        grammarUrl:workbook.grammarUrl || "",
        workbookUrl:workbook.workbookUrl || "",
        activityKind:"tutor-marked",
        activityInstruction:"Bearbeite die drei bestehenden Teile: Preise und Kosten (mit Pronomen), Writing About Family und Hobbys. Reiche die Antworten wie gewohnt im Falowen Workbook zur Tutor-Bewertung ein. Es gibt keine zusätzliche Hören-Abgabe.",
        actionLabel:"Open tutor-marked Day 7 workbook",
      },
    ];
  }
  if (String(slide?.assignmentId || "").trim().toUpperCase() === "A1-4" && slide.dayNumber === 8) {
    const song = getA1PresenterMusicStage("A1-4", 8);
    const reading = getA1PresenterReadingLesson("A1-4");
    const workbook = slide.workbookConnection;
    const checks = getA1Days6To10UnderstandingChecks("A1-4");
    return [
      { id: "intro", type: "a1-day8", step: "intro", kicker: "A1 · Day 8", title: "Länder und Sprachen" },
      { id: "countries", type: "a1-day8", step: "countries", kicker: "Wortschatz", title: "Land und Sprache" },
      { id: "places", type: "a1-day8", step: "places", kicker: "Grammatik", title: "Woher, wo oder wohin?" },
      { id: "prepositions", type: "a1-day8", step: "prepositions", kicker: "Grammatik", title: "Nach Deutschland oder in die Schweiz?" },
      { id: "places-drill", type: "a1-day8", step: "places-drill", kicker: "Übung", title: "Aus, in oder nach?" },
      { id: "languages", type: "a1-day8", step: "languages", kicker: "Grammatik", title: "Welche Sprachen sprichst du?" },
      { id: "language-drill", type: "a1-day8", step: "language-drill", kicker: "Übung", title: "Spreche, sprichst oder spricht?" },
      { id: "quick-check", type: "check", kicker: "Kurze Übung", title: "Wende die Regel an",
        items: getA1Days6To10QuickChecks("A1-4") },
      { id: "travel-dialogue", type: "a1-day8", step: "dialogue", kicker: "Sprechen", title: slide.presenterDialogue.title },
      { id: "grammar-check", type: "check", kicker: "Verständnis prüfen", title: "Eine Frage pro Person",
        items: checks.slice(0, -1) },
      ...(song ? [song] : []),
      { id: "reading", type: "reading", kicker: "Lesen", title: reading.title, reading, items: reading.checks },
      { id: "exit-check", type: "check", kicker: "Abschluss", title: "Eine letzte Frage", items: checks.slice(-1), exitCheck: true },
      { id: "a1-day8-workbook", type: "workbook", kicker: "Abschluss · Workbook", title: "Abschluss und Workbook",
        grammarUrl: workbook.grammarUrl, workbookUrl: workbook.workbookUrl,
        items: workbook.parts.map(part => ({ label: part.label, detail: part.detailEn })),
        activityKind: "tutor-marked",
        activityInstruction: "Bearbeite die Übersetzung, den Lesetext und Annas Hörübung im Workbook. Sende deine Antworten zur Tutor-Bewertung." },
    ];
  }
  if (String(slide?.assignmentId || "").trim().toUpperCase() === "A1-5" && slide.dayNumber === 9) {
    const song = getA1PresenterMusicStage("A1-5", 9);
    const reading = getA1PresenterReadingLesson("A1-5");
    const checks = getA1Days6To10UnderstandingChecks("A1-5");
    const workbook = slide.workbookConnection || {};
    const speaking = getA1EverydaySpeaking("A1-5");
    const lessons = [
      ["intro","Einführung","Nominativ und Akkusativ",2],
      ["plural","1 · Plural und Artikel","Einzahl und Mehrzahl",4],
      ["articles","1 · Plural und Artikel","Bestimmt, unbestimmt und Verneinung",4],
      ["cases","2 · Das Kasussystem","Die vier Fälle",3],
      ["nominative","3 · Nominativ","Wer oder was?",4],
      ["sein-werden","3 · Nominativ","Sein und werden",4],
      ["accusative","4 · Akkusativ","Wen oder was?",4],
      ["compare","4 · Artikelvergleich","der → den · ein → einen",3],
      ["verbs","5 · Verben","Verben helfen dir",3],
      ["identify","6 · Wissenstest","Welcher Fall?",5],
      ["article-quiz","6 · Wissenstest","Welcher Artikel passt?",5],
    ];
    return [
      ...lessons.map(([step,kicker,title,suggestedMinutes])=>({
        id:step==="intro"?"intro":"a1-day9-"+step,type:"a1-day9",step,kicker,title,suggestedMinutes,
        grammarTeaching:["plural","articles","cases","nominative","sein-werden","accusative","compare","verbs"].includes(step),
        grammarUrl:workbook.grammarUrl,
      })),
      {id:"grammar-check",type:"check",kicker:"Live-Quiz",title:"Eine Frage pro Student",items:checks.slice(0,-1)},
      ...(song?[song]:[]),
      ...(reading?[{id:"reading",type:"reading",kicker:"Lesen",title:reading.title,reading,items:reading.checks}]:[]),
      ...(speaking?[
        {id:"mini-mission",type:"speaking-activity",kind:"mission",kicker:"Sprechen · Alltagssituation",words:speaking.words,...speaking.mission,items:[speaking.mission]},
        {id:"listen-respond",type:"speaking-activity",kind:"reaction",kicker:"Sprechen · Reagieren",...speaking.reaction,items:[speaking.reaction]},
      ]:[]),
      {id:"exit-check",type:"check",kicker:"Abschluss",title:"Eine letzte Frage · ohne Hilfe",items:checks.slice(-1),exitCheck:true},
      {id:"a1-day9-workbook",type:"workbook",kicker:"7 · Was kommt als Nächstes?",title:"Abschluss und Workbook",
        grammarUrl:workbook.grammarUrl,workbookUrl:workbook.workbookUrl,
        items:(workbook.parts||[]).map(part=>({label:part.label,detail:part.detailEn})),
        activityKind:"tutor-marked",
        activityInstruction:"Bearbeite die drei Teile: Wortschatz (vollständige englische Bedeutungen), Nominativ und Akkusativ. Reiche die Antworten im Workbook ein. Am nächsten Tag lernst du mein/meine und dein/deine; Dativ und Genitiv kommen später.",
        actionLabel:"Open Day 9 tutor-marked workbook"},
    ];
  }
  if (String(slide?.assignmentId || "").trim().toUpperCase() === "A1-8") return A1_DAY12_STAGES;
  if (String(slide?.assignmentId || "").trim().toUpperCase() === "A1-3.5") return A1_DAY13_STAGES;
  if (String(slide?.assignmentId || "").trim().toUpperCase() === A1_DAY14_ASSIGNMENT) {
    // Approved Day 14 structure: ten interactive travel/hotel teaching pages,
    // one existing published "Einsteigen" music page, and a fresh speaking
    // challenge with a link to the original workbook. No new scored sections.
    const song = getA1PresenterMusicStage(A1_DAY14_ASSIGNMENT, slide.dayNumber);
    const musicPage = song || {
      id: "a1-day14-music",
      type: "published-music",
      kicker: "11 · Falowen Music",
      title: "Einsteigen – Wir fahren los!",
      items: [{}],
    };
    return [
      ...A1_DAY14_CLASSROOM_STAGES,
      {
        ...musicPage,
        id: "a1-day14-music",
        kicker: "11 · Falowen Music",
        title: "Einsteigen – Wir fahren los!",
      },
      {
        ...A1_DAY14_EXIT_STAGE,
        workbookUrl: slide.workbookConnection?.workbookUrl || "/campus/course/modal-verbs-day-14-3-6",
      },
    ];
  }

  if (String(slide?.assignmentId || "").trim().toUpperCase() === A1_DAY15_ASSIGNMENT) {
    // Twelve purpose-built pages: brief exam map, imperative with Sie,
    // polite requests with können/könnten, ten hidden-answer object checks,
    // reactions, approved music and an independent fresh picture card.
    const song = getA1PresenterMusicStage(A1_DAY15_ASSIGNMENT, slide.dayNumber);
    return buildA1Day15ClassroomStages({
      song, workbookUrl: slide.workbookConnection?.workbookUrl || A1_DAY15_WORKBOOK,
    });
  }

  if (String(slide?.assignmentId || "").trim().toUpperCase() === A1_DAY16_NEGATION_ASSIGNMENT) {
    // A1-9: exactly twelve food/negation pages including existing published
    // music, evidence-based Lesen, per-student understanding and workbook.
    // A1-10 is the separate daily-routine block and stays unchanged.
    return buildA1Day16NegationStages({
      song: getA1PresenterMusicStage(A1_DAY16_NEGATION_ASSIGNMENT, slide.dayNumber),
      reading: getA1PresenterReadingLesson(A1_DAY16_NEGATION_ASSIGNMENT),
      workbookUrl: slide.workbookConnection?.workbookUrl || A1_DAY16_NEGATION_WORKBOOK,
    });
  }

  if (String(slide?.assignmentId || "").trim().toUpperCase() === A1_DAY17_ASSIGNMENT) {
    return buildA1Day17ClassroomStages({
      song: getA1PresenterMusicStage(A1_DAY17_ASSIGNMENT, slide.dayNumber),
      workbookUrl: slide.workbookConnection?.workbookUrl || A1_DAY17_WORKBOOK,
    });
  }

  if (String(slide?.assignmentId || "").trim().toUpperCase() === A1_DAY18_ASSIGNMENT) {
    return buildA1Day18ClassroomStages({
      song: getA1PresenterMusicStage(A1_DAY18_ASSIGNMENT, slide.dayNumber),
      workbookUrl: slide.workbookConnection?.workbookUrl || A1_DAY18_WORKBOOK,
    });
  }

  if (String(slide?.assignmentId || "").trim().toUpperCase() === A1_DAY20_ASSIGNMENT) {
    return buildA1Day20ClassroomStages({
      song: getA1PresenterMusicStage(A1_DAY20_ASSIGNMENT, slide.dayNumber),
      workbookUrl: slide.workbookConnection?.workbookUrl || A1_DAY20_WORKBOOK,
    });
  }

  if (String(slide?.assignmentId || "").trim().toUpperCase() === A1_DAY21_ASSIGNMENT) {
    return buildA1Day21ClassroomStages({
      song: getA1PresenterMusicStage(A1_DAY21_ASSIGNMENT, slide.dayNumber),
      workbookUrl: slide.workbookConnection?.workbookUrl || A1_DAY21_WORKBOOK,
    });
  }

  if (String(slide?.assignmentId || "").trim().toUpperCase() === "A1-14.1") return A1_DAY22_STAGES;
  const isSpeakingReadiness = String(slide?.assignmentId || "").trim().toUpperCase() === "A1-5.9";
  const isDay15ObjectLesson = String(slide?.assignmentId || "").trim().toUpperCase() === "A1-4.7";
  const support = buildTeacherSlideSupport(slide);
  const grammarChecks = getA1GrammarChecks(slide.assignmentId, slide);
  const checks = getA1PresenterUnderstandingChecks(
    slide.assignmentId,
    grammarChecks,
    { slide, support },
  );
  const mainChecks = checks.slice(0, Math.max(1, checks.length - 1));
  const exitChecks = checks.slice(Math.max(1, checks.length - 1));
  const a1SongStage = getA1PresenterMusicStage(slide.assignmentId, slide.dayNumber);
  const assignmentId = String(slide.assignmentId || "").trim().toUpperCase();
  const sections = slide.grammarTeachingSections || A1_WORKBOOK_GRAMMAR_TEACHING[assignmentId] || [];
  const grammarStages = sections.map((section, index) => ({
    id: "grammar-topic-" + (index + 1),
    type: "list",
    kicker: `Grammatik · ${index + 1}/${sections.length}`,
    grammarTeaching: true,
    title: section.title,
    items: section.items,
  }));
  if (assignmentId === "A1-6") {
    grammarStages.unshift(
      { id:"a1-day10-room", type:"a1-day10-room", step:"room", grammarTeaching:true, kicker:"Wortschatz · Im Zimmer", title:"Was ist in deinem Zimmer?", items:DAY10_ROOM_OBJECTS.map(([,noun,en])=>noun+" – "+en) },
      { id:"a1-day10-colors", type:"a1-day10-room", step:"colors", grammarTeaching:true, kicker:"Wortschatz · Farben", title:"Welche Farbe hat das?", items:DAY10_COLORS.map(([de,en])=>de+" – "+en) }
    );
    grammarStages.push(...["owners", "nominativ", "akkusativ"].map(step => ({
      id: "a1-day10-" + step, type: "a1-day10-possessives", step, grammarTeaching: true,
      kicker: "Grammatik · Possessivartikel",
      title: step === "owners" ? "Wer besitzt was?" : step === "nominativ" ? "Nominativ · wie ein" : "Akkusativ · wie einen",
      items: step === "owners" ? DAY10_OWNERS.map(([person, root, en, personEn]) => ({
        label: person + " → " + root, detail: personEn + " → " + en,
      })) : DAY10_ROOTS.map(([root, en]) => {
        const stem = root === "euer" ? "eur" : root;
        return { label: root + " (" + en + ")", detail: [step === "akkusativ" ? stem + "en" : root, stem + "e", root, root === "ein" ? "—" : stem + "e"].join(" · ") };
      }),
    })));
    grammarStages.push({ id:"a1-day10-room-ownership", type:"a1-day10-room", step:"combined", grammarTeaching:true, kicker:"Anwendung · Gegenstände, Farben, Besitz", title:"Mein Zimmer · Wem gehört das?", items:DAY10_ROOM_OBJECTS.map(([kind,,,color,,,poss])=>poss+" "+(kind==="books"?"sind":"ist")+" "+color+".") });
    grammarStages.push({ id:"a1-day10-room-scene", type:"a1-day10-room", step:"scene", grammarTeaching:true, kicker:"Sprechen · Bildbeschreibung", title:"Was siehst du im Zimmer?", items:["Was ist das? Das ist mein Stuhl. Er ist blau.","Welche Farbe hat die Lampe? Sie ist gelb.","Wem gehört das Buch? Das ist sein Buch. Es ist grün."] });
  }
  const reading = getA1PresenterReadingLesson(assignmentId);
  const readingStages = reading ? [{
    id: "reading",
    type: "reading",
    kicker: "Lesen",
    title: reading.title,
    reading,
    items: reading.checks,
  }] : [];

  if (isSpeakingReadiness) {
    return buildA1Day19ClassroomStages({
      song: a1SongStage,
      workbookUrl: slide.workbookConnection?.workbookUrl || A1_DAY19_WORKBOOK,
    });
  }

  const quickChecks = getA1Days1To5QuickChecks(slide.assignmentId)
    || getA1Days6To10QuickChecks(slide.assignmentId)
    || getA1Days11To15QuickChecks(slide.assignmentId)
    || getA1Days16To20QuickChecks(slide.assignmentId)
    || getA1Days21To24QuickChecks(slide.assignmentId)
    || grammarChecks.slice(0, 2);
  // A1 Day 10 has two newly authored error-correction questions which must
  // not duplicate the individual check assigned to a student earlier in class.
  const correctionChecks = String(slide?.assignmentId || "").trim().toUpperCase() === "A1-6"
    ? getA1Days6To10ApplicationChecks("A1-6")
    : mainChecks
      .filter((item) => /mistake|correct|avoid this/i.test(String(item?.questionDe || "")))
      .slice(0, 2);
  const speaking = getA1EverydaySpeaking(assignmentId === "A1-0.2_1.1" ? "A1-1.1" : assignmentId);
  const approvedSong = getCuratedMusicByAssignment(slide.assignmentId);
  const isA1HealthMusic = approvedSong?.assignmentKey === "A1-14.1";
  const mistakeItems = Array.isArray(support.commonMistakesEn) ? support.commonMistakesEn : [];

  return [
    {
      id: "intro",
      type: "intro",
      kicker: `${slide.course || "A1"}${slide.day ? ` · ${slide.day}` : ""}`,
      title: slide.title || "A1 grammar check",
      classroomLayout: true,
      topic: topicLabel || slide.topic || "",
      objective: slide.objective || "",
      duration: slide.estimatedDuration || "",
    },
    ...grammarStages,
    {
      id: "quick-check",
      type: "check",
      kicker: isDay15ObjectLesson ? "Goethe A1 · Teil 3" : "Quick check",
      title: isDay15ObjectLesson ? "Eine höfliche Bitte bilden" : "Apply the grammar rule",
      items: quickChecks,
    },
    {
      id: "grammar-check",
      type: "check",
      kicker: isDay15ObjectLesson ? "Bildkarten · Sprechen Teil 3" : "Verständnis prüfen",
      title: isDay15ObjectLesson ? "Eine Bildkarte pro Student · Bitte und Reaktion" : "One understanding question per student",
      teil3ObjectCards: isDay15ObjectLesson,
      items: mainChecks,
    },
    {
      id: "mistake-fix",
      type: "check",
      kicker: "Wrong → Correct",
      title: "Fix the grammar mistake",
      items: correctionChecks,
    },
    ...(!isA1HealthMusic ? [{
      id: "mistakes",
      type: "list",
      kicker: "Teacher scan",
      title: "Common mistakes to watch",
      items: mistakeItems,
    }] : []),
    ...(a1SongStage ? [a1SongStage] : []),
    ...(isA1HealthMusic ? [{
      id: "music-lesson",
      type: "published-music",
      kicker: "Falowen Music",
      title: `${approvedSong.title} · Hören · Lesen · Sprechen`,
      items: [{}],
    }] : []),
    ...readingStages,
    ...(speaking ? [
      {
        id: "mini-mission",
        type: "speaking-activity",
        kind: "mission",
        kicker: "Sprechen · Alltagssituation",
        words: speaking.words,
        ...speaking.mission,
        items: [speaking.mission],
      },
      {
        id: "listen-respond",
        type: "speaking-activity",
        kind: "reaction",
        kicker: "Sprechen · Reagieren",
        ...speaking.reaction,
        items: [speaking.reaction],
      },
    ] : []),
    {
      id: "exit-check",
      type: "check",
      kicker: isDay15ObjectLesson ? "Teil 3 · Abschluss" : "Exit check",
      title: isDay15ObjectLesson ? "Neue Bildkarte · ohne Hilfe" : "One fresh grammar check · no help",
      teil3ObjectCards: isDay15ObjectLesson,
      items: exitChecks,
      exitCheck: true,
    },
  ].filter((stage) => {
    if (stage.type === "intro") return true;
    return Array.isArray(stage.items) && stage.items.length > 0;
  });
}

export default function A1GrammarPresenter({
  slide,
  topicLabel,
  onExit,
  nextLessonHref = "",
  nextLessonLabel = "",
  lessonBlockPosition = 1,
  lessonBlockTotal = 1,
}) {
  const teachingStages = useMemo(() => withClassroomGameFinale(slide, stageList(slide, topicLabel), { grammarPresenter: true }), [slide, topicLabel]);
  const stages = useMemo(() => appendVideoExportStage(slide, teachingStages), [slide, teachingStages]);
  const presenterShellRef = useRef(null);
  const [reportOpen, setReportOpen] = useState(false);
  useEffect(() => setReportOpen(false), [slide]);
  const [stageIndex, setStageIndex] = useState(0);
  const [itemIndex, setItemIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [participationQuestion, setParticipationQuestion] = useState(null);
  // The picker uses this callback in its restore/reset effects. Keep it stable
  // when answer/hint/timer state changes so those effects do not restart.
  const handleParticipationQuestionChange = useCallback((question) => {
    setParticipationQuestion(question);
    setShowAnswer(false);
    setShowHint(false);
  }, []);
  const contentRef = useRef(null);
  const lastContentSizeRef = useRef({ width: 0, height: 0 });
  const [fitMode, setFitMode] = useState("normal");
  const [focusMode, setFocusMode] = useState(false);
  const [activityTimerMinutes, setActivityTimerMinutes] = useState(DEFAULT_A1_ACTIVITY_MINUTES);
  const [activityRemainingSeconds, setActivityRemainingSeconds] = useState(DEFAULT_A1_ACTIVITY_MINUTES * 60);
  const [activityDeadlineMs, setActivityDeadlineMs] = useState(0);
  const activitySoundRef = useRef(null);
  const activityAlarmPlayedRef = useRef(false);
  const activityTimerRunning = activityDeadlineMs > 0;
  const activityTimerExpired = !activityTimerRunning && activityRemainingSeconds === 0;
  const [classTimeState, setClassTimeState] = useState({
    remainingSeconds: 0,
    durationSeconds: 0,
    running: false,
    expired: false,
  });
  const stage = stages[stageIndex] || stages[0];
  const classroomLayout = stages[0]?.classroomLayout === true;
  const isMusicStage = stage?.type === "published-music" || stage?.id === "a1-day16-negation-music-reading";
  const stagePhoto = getPresenterSlidePhoto(slide, stage);
  const teacherPurpose = a1TeacherPurpose(stage);

  const checkMode = stage?.type === "check";
  const participationCheckMode = stage?.id === "grammar-check";
  const manualCheckMode = checkMode && !participationCheckMode;
  const activeCheck = participationCheckMode
    ? participationQuestion
    : checkMode
      ? stage.items[itemIndex]
      : null;
  const activeExamPerformance = Boolean(stage?.examReadiness && activeCheck?.responseMode === "performance");
  const activeTeil3Card = stage?.teil3ObjectCards
    ? getA1Teil3ObjectCard(activeCheck?.sourceQuestion || activeCheck?.questionDe)
    : null;
  const activeCoaching = stage?.examReadiness || stage?.teil3ObjectCards ? null : buildA1CheckCoaching(activeCheck, slide);
  // Do not give hints during the scored one-question-per-student diagnostic
  // or the final unaided exit check. Teacher checks appear after reveal only.
  const canShowHint = Boolean(activeCoaching && !participationCheckMode && !stage?.exitCheck);

  function resetQuestionState() {
    setItemIndex(0);
    setShowAnswer(false);
    setShowHint(false);
    setParticipationQuestion(null);
  }

  function goTo(index) {
    const last = Math.max(0, stages.length - 1);
    setStageIndex(Math.min(last, Math.max(0, index)));
    resetQuestionState();
  }

  function next() {
    if (manualCheckMode && itemIndex < stage.items.length - 1) {
      setItemIndex((current) => current + 1);
      setShowAnswer(false);
      setShowHint(false);
      return;
    }
    if (stageIndex === stages.length - 1) { setReportOpen(true); return; }
    goTo(stageIndex + 1);
  }

  function previous() {
    if (manualCheckMode && itemIndex > 0) {
      setItemIndex((current) => current - 1);
      setShowAnswer(false);
      setShowHint(false);
      return;
    }
    goTo(stageIndex - 1);
  }

  // Independent of PresenterSessionTimer: never start, stop or reset the class clock.
  function setActivityMinutes(minutes) {
    if (!A1_ACTIVITY_TIMER_PRESETS.includes(minutes)) return;
    setActivityTimerMinutes(minutes);
    setActivityRemainingSeconds(minutes * 60);
    setActivityDeadlineMs(0);
    activityAlarmPlayedRef.current = false;
  }

  function resetActivityTimer() {
    setActivityRemainingSeconds(activityTimerMinutes * 60);
    setActivityDeadlineMs(0);
    activityAlarmPlayedRef.current = false;
  }

  function primeActivitySound() {
    if (typeof window === "undefined") return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    try {
      if (!activitySoundRef.current) activitySoundRef.current = new AudioContextClass();
      if (activitySoundRef.current.state === "suspended") {
        activitySoundRef.current.resume().catch(() => {});
      }
    } catch {
      // Timers remain usable when the browser blocks audio.
    }
  }

  function playActivityTimeUp() {
    const context = activitySoundRef.current;
    if (!context || context.state !== "running") return;
    try {
      const startedAt = context.currentTime;
      // Match the six-second repeating A2/B1 presenter timer alarm.
      const alertDurationSeconds = 6;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(920, startedAt);
      gain.gain.setValueAtTime(0.0001, startedAt);
      for (let offset = 0; offset < alertDurationSeconds; offset += 0.72) {
        const pulseStart = startedAt + offset;
        const pulsePeak = Math.min(startedAt + alertDurationSeconds, pulseStart + 0.05);
        const pulseHold = Math.min(startedAt + alertDurationSeconds, pulseStart + 0.34);
        const pulseEnd = Math.min(startedAt + alertDurationSeconds, pulseStart + 0.56);
        gain.gain.setValueAtTime(0.0001, pulseStart);
        gain.gain.exponentialRampToValueAtTime(0.24, pulsePeak);
        gain.gain.setValueAtTime(0.24, pulseHold);
        gain.gain.exponentialRampToValueAtTime(0.0001, pulseEnd);
      }
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(startedAt);
      oscillator.stop(startedAt + alertDurationSeconds);
    } catch {
      // Visual time-up indication still works without sound.
    }
  }

  function toggleActivityTimer() {
    if (activityTimerRunning) {
      setActivityRemainingSeconds(a1ActivitySecondsLeft(activityDeadlineMs));
      setActivityDeadlineMs(0);
    } else if (activityRemainingSeconds > 0) {
      primeActivitySound();
      setActivityDeadlineMs(a1ActivityDeadline(activityRemainingSeconds));
    }
  }

  useEffect(() => {
    // The next activity begins ready to start, never already counting down.
    setActivityDeadlineMs(0);
    setActivityRemainingSeconds(activityTimerMinutes * 60);
    activityAlarmPlayedRef.current = false;
  }, [stage?.id, slide?.assignmentId]);

  useEffect(() => {
    if (!activityDeadlineMs) return undefined;
    const update = () => {
      const secondsLeft = a1ActivitySecondsLeft(activityDeadlineMs);
      setActivityRemainingSeconds(secondsLeft);
      if (secondsLeft === 0) {
        setActivityDeadlineMs(0);
        if (!activityAlarmPlayedRef.current) {
          activityAlarmPlayedRef.current = true;
          playActivityTimeUp();
        }
      }
    };
    const timer = window.setInterval(update, 250);
    update();
    return () => window.clearInterval(timer);
  }, [activityDeadlineMs]);

  useEffect(() => () => {
    try {
      activitySoundRef.current?.close?.().catch?.(() => {});
    } catch {
      // Browsers may not expose an AudioContext close method.
    }
  }, []);

  async function presentFullscreen() {
    setFitMode("normal");
    setFocusMode(true);
    try {
      if (!document.fullscreenElement) await presenterShellRef.current?.requestFullscreen?.();
    } catch {
      // Presentation view still fills the dynamic viewport when native fullscreen is blocked.
    }
  }

  async function exitPresentationView() {
    setFitMode("normal");
    setFocusMode(false);
    try {
      if (document.fullscreenElement) await document.exitFullscreen?.();
    } catch {
      // Restoring presenter controls must still work when fullscreen exit is blocked.
    }
  }

  useEffect(() => {
    setShowAnswer(false);
  }, [participationQuestion?.id]);

  useEffect(() => {
    function handleFullscreenChange() {
      if (!document.fullscreenElement) setFocusMode(false);
    }

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  useEffect(() => {
    const node = contentRef.current;
    if (!node || typeof ResizeObserver === "undefined") return undefined;

    let frame = 0;
    const measure = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const currentSize = { width: node.clientWidth, height: node.clientHeight };
        const previousSize = lastContentSizeRef.current;
        const viewportGrew = currentSize.width > previousSize.width + 8
          || currentSize.height > previousSize.height + 8;
        lastContentSizeRef.current = currentSize;

        if (viewportGrew && fitMode !== "normal") {
          setFitMode("normal");
          return;
        }

        const overflow = node.scrollHeight > node.clientHeight + 6;
        if (!overflow) return;
        if (fitMode === "normal") {
          setFitMode("compact");
          return;
        }
        if (fitMode === "compact") setFitMode("tight");
      });
    };

    const observer = new ResizeObserver(measure);
    observer.observe(node);
    measure();
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [stage?.id, stage?.type, stage?.title, stage?.items, fitMode, focusMode]);

  usePresenterKeyboard({ previous, next, first: () => goTo(0), last: () => goTo(stages.length - 1),
    blocked: reportOpen, preventNext: participationCheckMode });

  if (!stage) return null;

  const atStart = stageIndex === 0 && (!manualCheckMode || itemIndex === 0);
  const atEnd = stageIndex === stages.length - 1 && (!manualCheckMode || itemIndex === stage.items.length - 1);

  const nextTitle = participationCheckMode
    ? stage.examReadiness
      ? "This leaves the exam-readiness live check. Use Next student above to test the rest of the class."
      : "This leaves the class understanding check. Use Next student above to test the rest of the class."
    : "";

  return (
    <div ref={presenterShellRef} className={`presenter-shell ${focusMode ? "is-presentation-mode" : ""}`} role="dialog" aria-modal="true" aria-label="A1 teaching presenter">
      <div className={`presenter-stage ${focusMode ? "is-focus-mode" : ""} ${focusMode ? "presenter-has-focus-stage-timer presenter-a1-stacked-controls" : ""} ${String(stage.title || "").length > 58 ? "presenter-title-long" : String(stage.title || "").length > 38 ? "presenter-title-medium" : ""}`}>
        {focusMode && !isMusicStage ? (
          <div className={`presenter-focus-stage-timer ${activityTimerExpired ? "is-expired" : ""}`} aria-label="A1 activity timer">
            <span>Activity timer</span>
            <strong>{formatFocusTime(activityRemainingSeconds)}</strong>
            <div className="presenter-focus-stage-timer-actions">
              {A1_ACTIVITY_TIMER_PRESETS.map((minutes) => (
                <button key={minutes} type="button" className={activityTimerMinutes === minutes ? "is-active" : ""}
                  aria-pressed={activityTimerMinutes === minutes} onClick={() => setActivityMinutes(minutes)}>
                  {minutes < 1 ? `${minutes * 60}s` : `${minutes}m`}
                </button>
              ))}
              <button type="button" onClick={toggleActivityTimer} disabled={activityRemainingSeconds <= 0}>
                {activityTimerRunning ? "Pause" : "Start"}
              </button>
              <button type="button" onClick={resetActivityTimer}>Reset</button>
            </div>
          </div>
        ) : null}
        {focusMode && classTimeState.durationSeconds > 0 ? (
          <div className={`presenter-focus-time ${classTimeState.expired ? "is-expired" : ""}`} aria-label="Class time remaining">
            <strong>{formatFocusTime(classTimeState.remainingSeconds)}</strong>
            <span>{classTimeState.expired ? "Time up" : "left"}</span>
          </div>
        ) : null}
        {focusMode ? (
          <PresenterControls focus index={stageIndex} total={stages.length} atStart={atStart} atEnd={atEnd}
            onPrevious={previous} onNext={next} onRestore={exitPresentationView} onReport={() => setReportOpen(true)} nextTitle={nextTitle} nextLabel={participationCheckMode ? "Continue lesson →" : manualCheckMode && itemIndex < stage.items.length - 1 ? "Next question →" : "Next slide →"} />
        ) : null}
        <header className="presenter-topbar">
          <div>
            <span className="presenter-kicker">{stage.kicker}</span>
            <span className="presenter-lesson-label">
              {isMusicStage ? "A1 · Falowen Music" : (stage.examReadiness ? "A1 · Exam-readiness" : String(slide?.assignmentId || "").trim().toUpperCase() === "A1-4.7" ? "A1 · Sprechen Teil 3" : "A1 · Unterricht")}
              {lessonBlockTotal > 1 ? ` · Day ${slide.dayNumber} · Block ${lessonBlockPosition}/${lessonBlockTotal}` : ""}
            </span>
          </div>

          <PresenterSessionTimer
            slide={slide}
            stage={stage}
            onTimeStateChange={setClassTimeState}
            toolbarActions={<PresenterActions onPresent={presentFullscreen} onExit={onExit} onReport={() => setReportOpen(true)} />}
          />

          <div className="presenter-v2-tools presenter-a1-tools">
            <PresenterStageJump stages={stages} index={stageIndex} onChange={goTo} />
            {!isMusicStage ? <details className="presenter-a1-activity-disclosure">
              <summary>Activity timer · {formatFocusTime(activityRemainingSeconds)}</summary>
              <div className={`presenter-timer ${activityTimerExpired ? "presenter-timer-expired" : ""}`} role="group" aria-label="A1 activity timer controls">
              <span className="presenter-timer-mode">Activity timer</span>
              <strong>{formatFocusTime(activityRemainingSeconds)}</strong>
              <div className="presenter-timer-presets" role="group" aria-label="Activity timer duration">
                {A1_ACTIVITY_TIMER_PRESETS.map((minutes) => (
                  <button key={minutes} type="button" className={activityTimerMinutes === minutes ? "is-active" : ""}
                    aria-pressed={activityTimerMinutes === minutes} onClick={() => setActivityMinutes(minutes)}>
                    {minutes < 1 ? `${minutes * 60}s` : `${minutes}m`}
                  </button>
                ))}
              </div>
              <button type="button" onClick={toggleActivityTimer} disabled={activityRemainingSeconds <= 0}>
                {activityTimerRunning ? "Pause" : "Start"}
              </button>
              <button type="button" onClick={resetActivityTimer}>Reset</button>
              </div>
            </details> : null}
          </div>

        </header>

        <div className="presenter-participation-dock" aria-label="Class participation controls">
          <PresenterStudentPicker
            reportOpen={reportOpen} onReportClose={() => setReportOpen(false)}
            responseContext={{ question: activeCheck?.questionDe || stage.title, stageId: stage.id }}
            slide={slide}
            questions={participationCheckMode ? stage.items : []}
            questionContext={participationCheckMode ? stage.id : "class-participation"}
            onQuestionChange={handleParticipationQuestionChange}
            renderQuestionExternally={participationCheckMode}
          />
        </div>

        <main ref={contentRef} className={`presenter-content presenter-content-${stage.type} presenter-fit-${fitMode} ${classroomLayout ? "a1-classroom-layout" : ""} ${stagePhoto ? `presenter-has-photo presenter-photo-${stagePhoto.density}` : ""}`}>
          {stagePhoto ? (
            <figure className="presenter-slide-photo" aria-hidden="true">
              <img src={stagePhoto.src} alt="" width="640" height="420" loading="lazy" decoding="async" draggable="false" />
            </figure>
          ) : null}
          {!focusMode && teacherPurpose ? (
            <details className="presenter-a1-teacher-details" aria-label="Teacher notes">
              <summary>Teacher notes · optional</summary>
              <aside className="presenter-teacher-purpose" aria-label="Teacher purpose">
              <div>
                <strong>Student</strong>
                <span>{teacherPurpose.student}</span>
              </div>
              <div>
                <strong>Teacher</strong>
                <span>{teacherPurpose.teacher}</span>
              </div>
              </aside>
            </details>
          ) : null}
          {stage.type === "video-export" ? <TeachingVideoExport key={slide.id} slide={slide} stages={teachingStages}/> : stage.type === "classroom-game" ? <ClassroomGame key={stage.game.id} game={stage.game}/> : (stage.type === "a1-day1" || stage.day1VisualIntro) ? (
            <A1Day1TeachingStage key={stage.id} step={stage.step} />
          ) : stage.type === "a1-day2" ? (
            <A1Day2TeachingStage key={stage.id} step={stage.step} />
          ) : stage.type === "a1-day3" ? (
            <A1Day3TeachingStage key={stage.id} step={stage.step} />
          ) : stage.type === "a1-day4" ? (
            <A1Day4TeachingStage key={stage.id} step={stage.step}
              question={stage.id === "grammar-check" ? activeCheck : null} questions={stage.items} />
          ) : stage.type === "a1-day5" ? (
            <A1Day5TeachingStage key={stage.id} step={stage.step} />
          ) : stage.type === "a1-day6" ? (
            <A1Day6TeachingStage key={stage.id} step={stage.step}
              question={stage.id === "grammar-check" ? activeCheck : null} />
          ) : stage.type === "a1-day7" ? (
            <A1Day7TeachingStage key={stage.id} step={stage.step}
              question={stage.id === "grammar-check" ? activeCheck : null} />
          ) : stage.type === "a1-day8" ? (
            <A1Day8TeachingStage key={stage.id} step={stage.step} dialogue={slide.presenterDialogue} />
          ) : stage.type === "a1-day9" ? (
            <A1Day9TeachingStage key={stage.id} step={stage.step} notesUrl={stage.grammarUrl ? lessonUrl(stage.grammarUrl) : ""} />
          ) : stage.type === "a1-day10-room" ? (
            <Day10RoomLesson key={stage.id} stage={stage} />
          ) : stage.type === "a1-day10-possessives" ? (
            <section aria-label="Bilingual possessive articles" style={{ display: "grid", gap: 10, width: "100%", color: "#172554" }}>
              <h1 style={{margin:0,color:"inherit"}}>{stage.title}</h1>
              {stage.step === "owners" ? (
                <>
                  <p style={{margin:0,color:"inherit"}}>Who owns the object? Choose the possessive article for the owner.</p>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(145px,1fr))", gap: 8 }}>
                    {DAY10_OWNERS.map(([person, root, en, personEn]) => <div key={personEn + person} style={{ padding: "10px 12px", background: "#f8fafc", border: "1px solid #cbd5e1", borderLeft:"4px solid #2563eb", borderRadius: 12 }}>
                      <div lang="de" style={{fontSize:"clamp(1.15rem,2.1vw,1.7rem)",fontWeight:700}}>{person} → <span style={{color:"#1d4ed8"}}>{root}</span></div>
                      <div style={{color:"#475569",fontSize:"clamp(.82rem,1.15vw,1.05rem)"}}>{personEn} → <strong>{en}</strong></div>
                    </div>)}
                  </div>
                  <div style={{display:"flex",gap:12,flexWrap:"wrap",alignItems:"center",background:"#eff6ff",borderRadius:12,padding:"8px 12px"}}>
                    <Day10Object kind="book"/><div><strong>Das ist mein Buch.</strong><small style={{display:"block",color:"#475569"}}>This is my book.</small></div>
                    <Day10Object kind="lamp"/><div><strong>Das ist ihre Lampe.</strong><small style={{display:"block",color:"#475569"}}>This is her / their lamp.</small></div>
                  </div>
                </>
              ) : (
                <div style={{ overflowX: "auto", border:"1px solid #cbd5e1",borderRadius:12,background:"#fff" }}>
                  <table style={{ width: "100%", minWidth:480, borderCollapse: "collapse", fontSize: "clamp(.95rem,1.65vw,1.45rem)",lineHeight:1.18 }}>
                    <thead><tr style={{background:"#e0e7ff"}}><th scope="col" style={{padding:"7px 10px",textAlign:"left"}}>Artikel <small style={{display:"block"}}>English meaning</small></th>
                      {[["Maskulin","chair","der Stuhl"],["Feminin","lamp","die Lampe"],["Neutrum","book","das Buch"],["Plural","books","die Bücher"]].map(([label,kind,noun],i) => <th scope="col" key={label} style={{padding:"5px 8px",textAlign:"left",background:stage.step === "akkusativ" && i===0?"#fee2e2":undefined}}><div style={{display:"flex",alignItems:"center",gap:4}}><Day10Object kind={kind}/><div>{label}<small style={{display:"block",fontWeight:400,fontSize:".75em"}}>{noun}</small></div></div></th>)}
                    </tr></thead>
                    <tbody>{DAY10_ROOTS.map(([root,en],index) => {
                      const stem = root === "euer" ? "eur" : root;
                      const ending = (suffix) => <>{stem}<strong style={{ color: suffix === "en" ? "#b91c1c" : "#047857", textDecoration: "underline" }}>{suffix}</strong></>;
                      return <tr key={root} style={{ borderTop: "1px solid #e2e8f0",background:index%2?"#f8fafc":"#fff" }}><th scope="row" style={{ padding: "5px 10px", textAlign: "left" }}><span lang="de">{root}</span><small style={{display:"block",color:"#475569",fontSize:".72em",fontWeight:400}}>{en}</small></th><td style={{padding:"5px 8px",background:stage.step === "akkusativ"?"#fef2f2":undefined}}>{stage.step === "akkusativ" ? ending("en") : root}</td><td style={{padding:"5px 8px"}}>{ending("e")}</td><td style={{padding:"5px 8px"}}>{root}</td><td style={{padding:"5px 8px"}}>{root === "ein" ? "—" : ending("e")}</td></tr>;
                    })}</tbody>
                  </table>
                </div>
              )}
              <div style={{background:"#eff6ff",borderLeft:"4px solid #2563eb",borderRadius:8,padding:"8px 12px",fontSize:"clamp(.85rem,1.3vw,1.15rem)"}}>
                {stage.step === "owners" ? <><strong>Remember:</strong> ihr = her / their; Ihr = formal your. Before a verb, ihr can mean you all.</> : <><strong>Remember:</strong> Use the same endings as <em>ein</em>. Only masculine changes in the accusative (mein → meinen). Ein has no plural. Euer becomes eure or euren.</>}
              </div>
            </section>
          ) : stage.type === "a1-day12" ? (
            <A1Day12ClassroomStage key={stage.id} step={stage.step} />
          ) : stage.type === "a1-day13" ? (
            <A1Day13ClassroomStage key={stage.id} step={stage.step} />
          ) : stage.type === "a1-day14" ? (
            <A1Day14ClassroomStage key={stage.id} step={stage.step}
              question={stage.id === "grammar-check" ? activeCheck : null}
              workbookUrl={stage.workbookUrl ? lessonUrl(stage.workbookUrl) : ""} />
          ) : stage.type === "a1-day15" ? (
            <A1Day15ClassroomStage key={stage.id} step={stage.step} />
          ) : stage.type === "a1-day16-negation" ? (
            <A1Day16NegationStage key={stage.id} step={stage.step}
              assignmentKey={slide.assignmentId} courseDay={slide.dayNumber} reading={stage.reading} />
          ) : stage.type === "a1-day17" ? (
            <A1Day17ClassroomStage key={stage.id} step={stage.step}
              hasMusic={stage.hasMusic} assignmentKey={slide.assignmentId} courseDay={slide.dayNumber} />
          ) : stage.type === "a1-day18" ? (
            <A1Day18ClassroomStage key={stage.id} step={stage.step} hasMusic={stage.hasMusic}
              assignmentKey={slide.assignmentId} courseDay={slide.dayNumber}
              workbookUrl={stage.workbookUrl ? lessonUrl(stage.workbookUrl) : ""} />
          ) : stage.type === "a1-day19" ? (
            <A1Day19ClassroomStage key={stage.id} step={stage.step} hasMusic={stage.hasMusic}
              assignmentKey={slide.assignmentId} courseDay={slide.dayNumber}
              workbookUrl={stage.workbookUrl ? lessonUrl(stage.workbookUrl) : ""} />
          ) : stage.type === "a1-day20" ? (
            <A1Day20ClassroomStage key={stage.id} step={stage.step} hasMusic={stage.hasMusic}
              assignmentKey={slide.assignmentId} courseDay={slide.dayNumber}
              workbookUrl={stage.workbookUrl ? lessonUrl(stage.workbookUrl) : ""} />
          ) : stage.type === "a1-day21" ? (
            <A1Day21ClassroomStage key={stage.id} step={stage.step} hasMusic={stage.hasMusic}
              assignmentKey={slide.assignmentId} courseDay={slide.dayNumber}
              workbookUrl={stage.workbookUrl ? lessonUrl(stage.workbookUrl) : ""} />
          ) : stage.type === "a1-day22" ? (
            <A1Day22ClassroomStage key={stage.id} step={stage.step} />
          ) : stage.type === "a1-day6-media" ? (
            <A1Day6MusicReadingStage reading={stage.reading} assignmentKey={slide.assignmentId}
              courseDay={slide.dayNumber} hasMusic={false}/>
          ) : stage.type === "a1-day7-media" ? (
            <A1Day7MusicReadingStage reading={stage.reading} assignmentKey={slide.assignmentId}
              courseDay={slide.dayNumber} hasMusic={false}/>
          ) : stage.type === "published-music" ? (
            stage.day7CombinedReading
              ? <A1Day7MusicReadingStage reading={stage.reading} assignmentKey={slide.assignmentId}
                  courseDay={slide.dayNumber} hasMusic={stage.hasMusic}/>
              : stage.day6CombinedReading
              ? <A1Day6MusicReadingStage reading={stage.reading} assignmentKey={slide.assignmentId}
                  courseDay={slide.dayNumber} hasMusic={stage.hasMusic}/>
              : stage.day5CombinedReading
              ? <A1Day5MusicReadingStage reading={stage.reading} assignmentKey={slide.assignmentId} courseDay={slide.dayNumber}/>
              : <PublishedSongLessonStage assignmentKey={stage.musicAssignmentKey || slide.assignmentId} courseDay={slide.dayNumber} compact nextLyricOnly />
          ) : stage.type === "intro" && stage.day5VisualIntro ? (
            <A1Day5TeachingStage key={stage.id} step="intro" />
          ) : stage.type === "intro" && stage.day6VisualIntro ? (
            <A1Day6TeachingStage key={stage.id} step="intro" />
          ) : stage.type === "intro" && stage.day7VisualIntro ? (
            <A1Day7TeachingStage key={stage.id} step="intro" />
          ) : stage.type === "intro" && classroomLayout ? (
            <section className="a1-day6-page">
              <span className="a1-day6-eyebrow">{stage.kicker}</span>
              <h1>{stage.title}</h1>
              {stage.objective && <p className="a1-day6-lead">{stage.objective}</p>}
              {slide.keyPhrasesDe?.length > 0 && <A1ClassroomCards items={slide.keyPhrasesDe.slice(0, 3)} />}
              {stage.duration && <small className="a1-day6-note">{stage.duration}</small>}
            </section>
          ) : stage.type === "intro" ? (
            <>
              <h1>{stage.title}</h1>
              {stage.topic ? <p className="presenter-topic">{stage.topic}</p> : null}
              {stage.objective ? <p className="presenter-objective">{stage.objective}</p> : null}
              {stage.duration ? <p className="presenter-duration">{stage.duration}</p> : null}
              <div className="presenter-model-support">
                <strong>Unterrichtsablauf</strong>
                <p>{stage.examReadiness
                  ? "Grammatik wiederholen → Lesen → Prüfungsformat und kurze mündliche Aufgaben → Abschlusscheck."
                  : "Grammatik und Beispiele → Verständnis prüfen → Falowen Music → Lesen → Alltagssituationen im Gespräch → Abschlusscheck."}</p>
              </div>
            </>
          ) : stage.type === "check" ? (
            <section className={classroomLayout ? "presenter-question-reveal a1-day6-page" : "presenter-question-reveal"}>
              <div className="presenter-question-counter">
                {participationCheckMode
                  ? activeCheck
                    ? stage.examReadiness
                      ? `${activeExamPerformance ? "Performance" : "Knowledge"} check ${activeCheck.poolPosition} of ${activeCheck.poolSize} · one check per student`
                      : `Student question ${activeCheck.poolPosition} of ${activeCheck.poolSize} · one question per student`
                    : stage.examReadiness
                      ? "Exam-readiness live check · one mixed check per student"
                      : "Class understanding check · one question per student"
                  : `Aufgabe ${itemIndex + 1} von ${stage.items.length}`}
              </div>
              <h1>{stage.title}</h1>
              {stage.exitCheck && stage.teil3ObjectCards ? (
                <>
                  <p>Mini-Prüfung: Bilde eine höfliche Bitte im Imperativ oder mit Können Sie / Könnten Sie.
                    Reagiere danach auf die Bitte deines Partners – ohne Hilfe.</p>
                  {stage.workbookUrl ? <p><a href={lessonUrl(stage.workbookUrl)} target="_blank" rel="noreferrer">
                    Danach das bestehende Day-15-Workbook öffnen
                  </a></p> : null}
                </>
              ) : null}
              {stage.exitCheck && stage.workbookUrl && !stage.teil3ObjectCards ? (
                <p><a href={lessonUrl(stage.workbookUrl)} target="_blank" rel="noreferrer">
                  Nach dem Abschlusscheck das bestehende Course Book öffnen
                </a></p>
              ) : null}
              {participationCheckMode && !activeCheck ? (
                <div className="presenter-model-support">
                  <strong>Pick the first student above</strong>
                  <p>{stage.examReadiness
                    ? "Falowen assigns a different unused readiness check to each learner. Some checks require an A1 speaking performance; others check exam strategy or factual readiness knowledge."
                    : stage.teil3ObjectCards
                      ? "Wähle einen Studenten aus. Falowen zeigt nur die Bildkarte – ohne Verb oder Lösung. Es gibt zehn unterschiedliche Gegenstände für die ersten zehn Studenten."
                      : "Falowen assigns a different unused understanding question to each learner. For 10 students, the class receives 10 distinct lesson questions before any generated extension is needed."}</p>
                  <small>{stage.examReadiness
                    ? "Follow the selected check type: Performance = judge task fulfilment and understandable A1 language. Knowledge = compare the response with the supplied factual Teacher Guide."
                    : "Record Correct, Needs review, Skip or Absent, then click Next student → above to test another learner."}</small>
                </div>
              ) : (
                <>
                  {activeTeil3Card ? (
                    <div className="presenter-a1-teil3-object-card" aria-label={`Bildkarte: ${activeTeil3Card.objectDe}`}>
                      <span className="presenter-a1-teil3-object-symbol" role="img" aria-label={activeTeil3Card.objectEn}>{activeTeil3Card.symbol}</span>
                      <strong>{activeTeil3Card.objectDe}</strong>
                      <span className="presenter-a1-teil3-object-translation">{activeTeil3Card.objectEn}</span>
                      <p>Welche höfliche Bitte passt zu diesem Gegenstand?</p>
                      <small>1. Imperativ oder Können Sie / Könnten Sie? 2. Bilde eine Bitte. 3. Reagiere auf die Bitte deines Partners.</small>
                    </div>
                  ) : <p className="presenter-question">{activeCheck?.questionDe}</p>}
                  <div className="presenter-question-actions">
                    {canShowHint && !showAnswer ? (
                      <button type="button" aria-expanded={showHint} onClick={() => setShowHint((current) => !current)}>
                        {showHint ? "A1-Lernhilfe ausblenden" : "A1-Lernhilfe · vor der Antwort"}
                      </button>
                    ) : null}
                    <button type="button" onClick={() => {
                      setShowAnswer((current) => !current);
                      setShowHint(false);
                    }} disabled={!activeCheck}>
                      {showAnswer ? "Antwort ausblenden" : "Antwort anzeigen"}
                    </button>
                  </div>
                  {showHint && canShowHint && !showAnswer ? (
                    <aside className="presenter-a1-check-hint">
                      <strong>Lernhilfe · ein kleiner Schritt</strong>
                      <p>{activeCoaching.hintDe}</p>
                      <small>Keine fertige Antwort. Antworte selbst in einfachem Deutsch.</small>
                    </aside>
                  ) : null}
                  {showAnswer ? (
                    <div className="presenter-model-support">
                      <strong>{stage.teil3ObjectCards ? "Mögliche Antwort · Teil 3" : activeCoaching?.flexibleAnswer ? "Mögliche Antwort / teacher guide" : "Richtige Antwort / teacher guide"}</strong>
                      <p>{activeCheck?.answerDe}</p>
                      {activeTeil3Card ? <small>Passendes Verb: {activeTeil3Card.verb}. Andere sinnvolle und höfliche A1-Bitten sowie kurze passende Reaktionen gelten ebenfalls.</small> : null}
                      {participationCheckMode ? (
                        <small>{stage.examReadiness
                          ? activeExamPerformance
                            ? "Performance check: use the model only as a reference. Accept another understandable A1 response that fulfils the speaking task."
                            : "Knowledge check: compare the student's answer with this Teacher Guide. Do not mark an unrelated answer Correct just because the German is understandable."
                          : stage.teil3ObjectCards
                            ? "Teacher guide only. Accept any clear, polite request that fits the pictured object and a suitable partner reaction. Do not require the exact model wording."
                            : "Accept a short correct explanation or a suitable simple German example. Record the result, then use Next student → above for another distinct question."}</small>
                      ) : null}
                      {activeCheck?.noteEn ? <small>{activeCheck.noteEn}</small> : null}
                      {activeCoaching ? (
                        <aside className="presenter-a1-check-feedback">
                          <strong>Lehrerfeedback · nach der Antwort</strong>
                          <p>{activeCoaching.feedbackQuestionDe}</p>
                          <p><b>Prüfe:</b> {activeCoaching.checkDe}</p>
                          {activeCoaching.lessonGrammarEn || activeCoaching.lessonPitfallEn ? (
                            <details>
                              <summary>Grammatik und mögliche Fehler dieser Lektion</summary>
                              {activeCoaching.lessonGrammarEn ? (
                                <p><b>Grammatikziel (falls relevant):</b> {activeCoaching.lessonGrammarEn}</p>
                              ) : null}
                              {activeCoaching.lessonPitfallEn ? (
                                <p><b>Nur wenn tatsächlich gehört:</b> {activeCoaching.lessonPitfallEn}</p>
                              ) : null}
                            </details>
                          ) : null}
                          <p><b>Zweiter Versuch:</b> {activeCoaching.retryDe}</p>
                          <small>Vergleiche die echte Antwort mit der Aufgabe. Eigene richtige A1-Antworten gelten auch. Keine automatische Bewertung.</small>
                        </aside>
                      ) : null}
                    </div>
                  ) : (
                    <div className="presenter-model-support presenter-teacher-instruction" style={{ opacity: 0.8 }}>
                      <strong>{stage.exitCheck ? "Exit rule" : "Teacher instruction"}</strong>
                      <p>{stage.exitCheck
                        ? (stage.examReadiness
                          ? activeExamPerformance
                            ? "The student completes the fresh performance prompt first. Do not help; judge task fulfilment before revealing the guide."
                            : "The student answers the factual readiness question first. Do not help; compare the answer with the Teacher Guide before marking."
                          : "The student answers first. Reveal only after the answer is complete.")
                        : (stage.examReadiness
                          ? activeExamPerformance
                            ? "Let the selected student complete the speaking performance first. Judge task fulfilment and clarity, then record Correct or Needs review."
                            : "This is a knowledge/strategy check. Listen to the answer, then compare it with the Teacher Guide before recording Correct or Needs review."
                          : stage.teil3ObjectCards
                            ? "Show this object without saying the action verb. Listen for a full polite request and appropriate reaction, then record Correct or Needs review. Reveal the model only after the attempt."
                            : "Let the selected student answer first. Record Correct or Needs review above, then click Next student → to check another learner.")}</p>
                    </div>
                  )}
                </>
              )}
            </section>
          ) : slide.assignmentId === "A1-7" && stage.grammarTeaching && stage.type === "list" && /^grammar-topic-[1-5]$/.test(stage.id) ? (
            <A1Day11TeachingStage key={stage.id} stage={stage} />
          ) : slide.assignmentId === "A1-6" && stage.grammarTeaching && stage.type === "list" && /^grammar-topic-[123]$/.test(stage.id) ? (
            <Day10GrammarVisual stage={stage} />
          ) : classroomLayout && stage.type === "list" ? (
            <section className="a1-day6-page">
              <span className="a1-day6-eyebrow">{stage.kicker}</span>
              <h1>{stage.title}</h1>
              {stage.grammarTeaching && <p className="a1-day6-rule">{stage.items[0]}</p>}
              <A1ClassroomCards items={stage.grammarTeaching ? stage.items.slice(1) : stage.items} />
            </section>
          ) : stage.grammarTeaching ? (
            <section aria-label="Workbook grammar">
              <h1>{stage.title}</h1>
              <div className="presenter-model-support"><p>{stage.items[0]}</p></div>
              <ul className="presenter-list">
                {stage.items.slice(1).map(item => <li key={item}>{item}</li>)}
              </ul>
            </section>
          ) : stage.type === "reading" ? (
            <section className={(classroomLayout || (slide.assignmentId === "A1-4" && slide.dayNumber === 8) || (slide.assignmentId === "A1-5" && slide.dayNumber === 9)) ? "a1-day6-page" : "presenter-knowledge"} aria-label="A1 reading practice">
              <h1>{stage.title}</h1>
              <p>{stage.reading.readingPurpose}</p>
              <div className={classroomLayout ? "a1-day6-reading-text" : "presenter-model-support"} lang="de">
                <InlineReadingTranslations text={stage.reading.textDe} level="A1" day={slide.dayNumber} assignmentId={slide.assignmentId} />
              </div>
              <ol className={classroomLayout ? "a1-day6-reading-checks" : "presenter-list"}>
                {stage.items.map((question, index) => (
                  <li key={question}>
                    <details>
                      <summary>{question}</summary>
                      <p>{stage.reading.answers[index]}</p>
                    </details>
                  </li>
                ))}
              </ol>
            </section>
          ) : stage.type === "speaking-activity" ? (
            <A1EverydaySpeakingStage key={`${slide.assignmentId}-${stage.id}`} stage={stage} />
          ) : stage.type === "workbook" ? (
            <>
              <h1>{stage.title}</h1>
              {stage.day4FinalChallenge ? <A1Day4TeachingStage step="wrapup" /> : null}
              {stage.day5FinalChallenge ? <A1Day5TeachingStage step="wrapup" /> : null}
              {stage.day6FinalChallenge ? <A1Day6TeachingStage step="wrapup" /> : null}
              {stage.day7FinalChallenge ? <A1Day7TeachingStage step="wrapup" /> : null}
              {stage.activityInstruction ? (
                <div className="presenter-a1-learning-route" data-a1-learning-mode={stage.activityKind}>
                  <strong>{stage.activityKind === "self-practice" ? "Self-practice · no marking" :
                    stage.activityKind === "tutor-marked" ? "Tutor-marked · submit for review" :
                    "Check the learner-page instructions"}
                  </strong>
                  <p>{stage.activityInstruction}</p>
                  {stage.reviewLabel ? <small>{stage.reviewLabel}</small> : null}
                </div>
              ) : null}
              <div className="presenter-workbook-list">
                {stage.items.map((item) => (
                  <article key={`${item.label}-${item.detail}`}>
                    <strong>{item.label}</strong>
                    <p>{item.detail}</p>
                  </article>
                ))}
              </div>
              {stage.reviewChecks?.length ? (
                <section className="presenter-a1-review-checks" aria-label="Lesson-specific understanding review">
                  <h2>{stage.reviewTitle}</h2>
                  <p>Versuche zuerst selbst zu antworten. Die Lehrkraft kann die Lösung danach öffnen.</p>
                  <div className="presenter-a1-review-checks-grid">
                    {stage.reviewChecks.map((item) => (
                      <details key={item.questionDe} className="presenter-a1-review-check">
                        <summary>{item.questionDe}</summary>
                        <p><b>Richtige Antwort:</b> {item.answerDe}</p>
                        {item.noteEn ? <small><b>Erklärung:</b> {item.noteEn}</small> : null}
                      </details>
                    ))}
                  </div>
                </section>
              ) : null}
              <div className="presenter-workbook-actions">
                {stage.grammarUrl ? <a href={lessonUrl(stage.grammarUrl)} target="_blank" rel="noreferrer">Open grammar notes</a> : null}
                {stage.workbookUrl ? <a href={lessonUrl(stage.workbookUrl)} target="_blank" rel="noreferrer">{stage.actionLabel || "Open workbook"}</a> : null}
              </div>
            </>
          ) : (
            <>
              <h1>{stage.title}</h1>
              <ul className="presenter-list">
                {stage.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </>
          )}
        </main>

        <PresenterControls compact={!focusMode} index={stageIndex} total={stages.length} atStart={atStart} atEnd={atEnd}
            onPrevious={previous} onNext={next} onRestore={exitPresentationView} onReport={() => setReportOpen(true)} nextTitle={nextTitle} nextLabel={participationCheckMode ? "Continue lesson →" : manualCheckMode && itemIndex < stage.items.length - 1 ? "Next question →" : "Next slide →"}
          nextLessonHref={nextLessonHref} nextLessonLabel={nextLessonLabel} />
      </div>
    </div>
  );
}
