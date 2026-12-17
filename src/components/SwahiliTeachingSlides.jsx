import PresenterAnswerReveal from "./PresenterAnswerReveal.jsx";
import SwahiliClassroomGame from "./SwahiliClassroomGame.jsx";
import {withSwahiliGameFinale,gameOnlyLessons} from "../utils/swahiliGameFinale.js";
import LessonExportButton from "./LessonExportButton.jsx";
import { SWAHILI_DAY_ELEVEN_ADMIN_LESSON } from "../data/swahiliDayElevenTeachingSlides.js";
import { SWAHILI_MUSIC_TRACKS } from "../data/swahiliMusicTracks.js";
import { SWAHILI_DAY_FIVE_ADMIN_LESSON } from "../data/swahiliDayFiveTeachingSlides.js";
import SwahiliSlideMusic from "./SwahiliSlideMusic.jsx";
import { useEffect, useRef, useState } from "react";
import InteractiveLessonOpening from "./InteractiveLessonOpening.jsx";
import { readingParagraphChunks } from "../utils/swahiliGuidedClassroom.js";
import { buildSwahiliClassroomStages } from "../utils/swahiliClassroomStages.js";
import { SwahiliClassroomReading, SwahiliClassroomRoleplay, SwahiliClassroomPresentation } from "./SwahiliClassroomActivities.jsx";
import { swahiliAudioChapters } from "../data/swahiliAudioChapters.js";
import { swahiliB1Day26 } from "../data/swahiliB1Day26.js";
import { swahiliB1Day27 } from "../data/swahiliB1Day27.js";
import { swahiliB1Day28 } from "../data/swahiliB1Day28.js";
import { Link, useLocation, useNavigate } from "react-router-dom";
import PresenterControls, { PresenterActions, PresenterStageJump, usePresenterKeyboard, useSlideAnnotations, SlideAnnotationLayer } from "./PresenterControls.jsx";
import SwahiliA2LessonStage from "./SwahiliA2LessonStage.jsx";
import PresenterSessionTimer from "./PresenterSessionTimer.jsx";
import PresenterStudentPicker from "./PresenterStudentPicker.jsx";
import PresenterActivityTimer, { formatActivityTime, usePresenterActivityTimer } from "./PresenterActivityTimer.jsx";
import { SWAHILI_DAY_ONE_ADMIN_LESSON } from "../data/swahiliTeachingSlides.js";
import { SWAHILI_DAY_TWO_ADMIN_LESSON } from "../data/swahiliDayTwoTeachingSlides.js";
import { SWAHILI_DAY_SIX_ADMIN_LESSON } from "../data/swahiliDaySixTeachingSlides.js";
import { SWAHILI_DAY_TEN_ADMIN_LESSON } from "../data/swahiliDayTenTeachingSlides.js";
import "./TeachingSlidePresenter.css";
import "./SwahiliTeachingSlides.css";

import { swahiliCourseRoot as courseRoot, swahiliSlidePacks } from "../data/swahiliSlidePacks.js";
const gameOnlyA1=gameOnlyLessons(swahiliSlidePacks.A1);
const presenterPacks={...swahiliSlidePacks,A1:[...swahiliSlidePacks.A1,...gameOnlyA1].sort((a,b)=>a.dayNumber-b.dayNumber)};
const learnerWorkbook = "https://www.falowen.app/swahili/day-1";
// Keep the shared presenter identity stable across slide navigation, so its
// roster and class clock never reload due to a new object on every render.
const presenterSlide = Object.freeze({
  ...SWAHILI_DAY_ONE_ADMIN_LESSON,
  assignmentId: "SWAHILI-DAY-1",
  workbookConnection: { workbookUrl: learnerWorkbook, subtitle: "Continue Kiswahili Day 1 in your learner workbook." },
});

const daySixPresenterSlide = Object.freeze({
  ...SWAHILI_DAY_SIX_ADMIN_LESSON,
  assignmentId: "SWAHILI-DAY-6",
  workbookConnection: {
    workbookUrl: "https://www.falowen.app/swahili/day-6",
    subtitle: "Continue Kiswahili Day 6 in your learner workbook.",
  },
});

const dayFiveWorkbook = "https://www.falowen.app/swahili/day-5";
const dayTwoPresenterSlide = Object.freeze({
  ...SWAHILI_DAY_TWO_ADMIN_LESSON,
  assignmentId: "SWAHILI-DAY-2",
  workbookConnection: { workbookUrl: "https://www.falowen.app/campus/course/swahili/day-2", subtitle: "Continue Kiswahili Day 2 in Campus." },
});
const dayFivePresenterSlide = Object.freeze({
  ...SWAHILI_DAY_FIVE_ADMIN_LESSON,
  assignmentId: "SWAHILI-DAY-5",
  workbookConnection: { workbookUrl: dayFiveWorkbook, subtitle: "Continue Kiswahili Day 5 in your learner workbook." },
});

// Convert the existing B1 teaching content to the A1 Day 10 presentation layout.
// Keep every question and model answer, exposing one question at a time.
const b1Day28Stages = swahiliB1Day28.classroomStages.flatMap(stage => {
  const kicker = stage.kicker || "Kiswahili B1 · Somo la 20";
  if (stage.type === "grammar-check") {
    return stage.items.map((item, index) => ({
      id: `${stage.id}-${index + 1}`,
      type: "question",
      kicker,
      title: stage.title,
      content: item.label ? `Swali ${item.label}` : "",
      prompt: item.prompt,
      answer: item.answer,
    }));
  }
  if (stage.type === "swahili-song") {
    return { ...stage, type: "music", kicker: "Muziki · Music" };
  }
  if (stage.id === "radio-dialogue") {
    return {
      ...stage, type: "radio-questions", kicker: "Kusikiliza · Falowen Radio",
      content: stage.items.join("\n"),
    };
  }
  if (stage.type === "intro") {
    return {
      ...stage, kicker: "Utangulizi · Introduction",
      heading: "Kutunza Mazingira · Kiswahili B1",
      content: stage.objective, english: "Protecting the environment in everyday life.",
    };
  }
  if (stage.type === "workbook") {
    return {
      ...stage, type: "writing",
      content: stage.items.map(item => `${item.label}: ${item.detail}`).join("\n"),
      listeningWorkbookUrl: stage.workbookUrl,
    };
  }
  if (stage.type === "numbered-list") {
    const content = stage.items.join("\n");
    return { ...stage, type: stage.id === "presentation" || stage.id === "writing" || stage.id === "pair-plan" ? "presentation" : "reading-text", content };
  }
  return stage;
});
const b1Day28PresenterSlide = Object.freeze({
  ...swahiliB1Day28,
  stages: b1Day28Stages,
  workbookConnection: {
    workbookUrl: "https://www.falowen.app/campus/course/swahili/b1/day-20",
    subtitle: "Continue B1 Day 20 in Campus.",
  },
});
const dayTenWorkbook = "https://www.falowen.app/campus/course/swahili/day-10";
const dayTenPresenterSlide = Object.freeze({
  ...SWAHILI_DAY_TEN_ADMIN_LESSON,
  assignmentId: "SWAHILI-DAY-10",
  workbookConnection: { workbookUrl: dayTenWorkbook, subtitle: "Continue Kiswahili Day 10 in Campus." },
});

const dayElevenPresenterSlide = Object.freeze({
  ...SWAHILI_DAY_ELEVEN_ADMIN_LESSON,
  assignmentId: "SWAHILI-DAY-11",
  workbookConnection: { workbookUrl: "https://www.falowen.app/campus/course/swahili/day-11", subtitle: "Continue Kiswahili Day 11 in Campus." },
});

const calendarRoutinePresenters = Object.freeze(Object.fromEntries(
  swahiliSlidePacks.A1.filter(lesson=>![1,2,5,6,10,11].includes(lesson.dayNumber)).map(lesson => [
    lesson.id,
    Object.freeze({
      ...lesson,
      assignmentId: `SWAHILI-DAY-${lesson.dayNumber}`,
      workbookConnection: {
        workbookUrl: `https://www.falowen.app/campus/course/swahili/day-${lesson.dayNumber}`,
        subtitle: `Continue Kiswahili Day ${lesson.dayNumber} in Campus.`,
      },
    }),
  ]),
));

export default function SwahiliTeachingSlides({ slideId, present = false }) {
  const navigate = useNavigate();
  const { search } = useLocation();
  const selectedLevel = new URLSearchParams(search).get("level");
  const groups = Object.entries(presenterPacks);
  // Preserve shared links to the former game-only lessons; they now open the complete deck.
  const canonicalSlideId = slideId?.replace(/^swahili-game-(\d+)$/, "swahili-day-$1");
  const resolvedSlideId = calendarRoutinePresenters[canonicalSlideId] ? canonicalSlideId : slideId;
  const lessonLevel = groups.find(([, lessons]) => lessons.some(entry => entry.id === resolvedSlideId))?.[0];
  const backToPack = lessonLevel ? courseRoot + "?level=" + lessonLevel : courseRoot;
  const isDayFive = slideId === SWAHILI_DAY_FIVE_ADMIN_LESSON.id;
  const isDayTwo = slideId === SWAHILI_DAY_TWO_ADMIN_LESSON.id;
  const isDaySix = slideId === SWAHILI_DAY_SIX_ADMIN_LESSON.id;
  const isDayTen = slideId === SWAHILI_DAY_TEN_ADMIN_LESSON.id;
  const isB1Day26 = slideId === swahiliB1Day26.id;
  const isB1Day27 = slideId === swahiliB1Day27.id;
  const isB1Day28 = slideId === swahiliB1Day28.id;
  const existingPresenterSlide = isDaySix ? daySixPresenterSlide : presenterSlide;
  const selectedPresenterSlide = swahiliSlidePacks.B2?.find(entry=>entry.id===slideId) || gameOnlyA1.find(entry=>entry.id===slideId) || calendarRoutinePresenters[slideId] || calendarRoutinePresenters[resolvedSlideId] || (isB1Day26 ? swahiliB1Day26 : isB1Day27 ? swahiliB1Day27 : slideId === SWAHILI_DAY_ELEVEN_ADMIN_LESSON.id ? dayElevenPresenterSlide : isB1Day28 ? b1Day28PresenterSlide : isDayTen ? dayTenPresenterSlide : isDayFive ? dayFivePresenterSlide : isDayTwo ? dayTwoPresenterSlide : existingPresenterSlide);
  const lesson = selectedPresenterSlide;
  const selectedWorkbook = selectedPresenterSlide.workbookConnection.workbookUrl;
  const teachingStages = withSwahiliGameFinale(lesson,lesson.gameOnly||lesson.previewOnly?lesson.stages:buildSwahiliClassroomStages(lesson));
  const exportLesson = {...lesson, level:lessonLevel || lesson.level || "A1"};
  const stages = teachingStages;
  const activityTimer = usePresenterActivityTimer(7);
  const [readingPhase,setReadingPhase] = useState("idle");
  const [readingAssignment,setReadingAssignment] = useState(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [notesVisible, setNotesVisible] = useState(false);
  const [grammarPage, setGrammarPage] = useState(0);
  const [presenting, setPresenting] = useState(Boolean(slideId) && present);
  const [focusMode, setFocusMode] = useState(false);
  const [classTimeState, setClassTimeState] = useState({durationSeconds:0,remainingSeconds:0,expired:false});
  const [focusPeople, setFocusPeople] = useState(null);
  const classroomShellRef = useRef(null);
  const stage = stages[index] ?? stages[0];
  const annotations = useSlideAnnotations(JSON.stringify([slideId, index, stage?.id, grammarPage]), slideId);
  const contentRef = useRef(null);
  useEffect(() => {
    if (contentRef.current) contentRef.current.scrollTop = 0;
  }, [slideId, index]);
  const atStart = index === 0;
  const atEnd = index === stages.length - 1;

  // React Router reuses the course component across index, lesson and
  // ?present=1 navigations. Reset the lesson, not just the initial state.
  useEffect(() => {
    setPresenting(Boolean(slideId) && present);
    setIndex(0);
    setNotesVisible(false);
    setGrammarPage(0);
    setFocusMode(false);
    setReportOpen(false);
    setReadingPhase("idle");
    setReadingAssignment(null);
  }, [slideId, present]);

  const goTo = (position) => {
    setIndex(Math.max(0, Math.min(stages.length - 1, position)));
    setReadingPhase("idle");
    setReadingAssignment(null);
    setNotesVisible(false);
    setGrammarPage(0);
  };

  async function restorePresenterControls() {
    setFocusMode(false);
    try {
      if (document.fullscreenElement === classroomShellRef.current) await document.exitFullscreen?.();
    } catch { /* Keep the viewport presenter usable if the browser rejects fullscreen exit. */ }
  }
  function toggleFocus() {
    setFocusPeople(null);
    setNotesVisible(false);
    if (focusMode) void restorePresenterControls();
    else { setPresenting(true); setFocusMode(true); }
  }
  async function presentFullscreen() {
    setFocusPeople(null);
    setNotesVisible(false);
    setPresenting(true);
    setFocusMode(true);
    try {
      if (!document.fullscreenElement) await classroomShellRef.current?.requestFullscreen?.();
    } catch { /* Same viewport-filling focus mode remains available. */ }
  }
  function exitPresenter() {
    void restorePresenterControls();
    setPresenting(false);
  }
  useEffect(() => {
    function handleFullscreenChange() {
      if (!document.fullscreenElement) setFocusMode(false);
    }
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  usePresenterKeyboard({ scope: classroomShellRef, previous: () => goTo(index - 1),
    next: () => goTo(index + 1), first: () => goTo(0), last: () => goTo(stages.length - 1),
    focus: toggleFocus, exit: () => { if (focusMode) void restorePresenterControls(); else exitPresenter(); }, blocked: !slideId || !presenting || annotations.whiteboard || reportOpen });


  if (slideId && !lessonLevel) {
    return <section className="slides-index"><h1>Lesson not found</h1><Link to={courseRoot}>Back to Swahili</Link></section>;
  }

  if (!slideId) {
    const packs = selectedLevel ? groups.filter(([level]) => level === selectedLevel) : groups;
    return <section className="slides-index">
      <Link to="/teaching-slides?language=swahili">← All Swahili courses</Link>
      <h1>Swahili {selectedLevel} Teaching Slides</h1>
      {!packs.length && <p>No slide pack found.</p>}
      {packs.map(([level, lessons]) => <section key={level}>
        {!selectedLevel && <h2>{level} Teaching Pack</h2>}
        <div className="slide-card-grid">
          {(level === "B1" ? swahiliAudioChapters.B1.map(chapter => lessons.find(entry => entry.id === chapter.assignment_id) || { id: chapter.assignment_id, dayNumber: chapter.day ?? Number(chapter.assignment_id.split("-").at(-1)), title: chapter.en, unavailable: true }) : lessons).map(entry => {
            const href = courseRoot + "/" + entry.id;
            return <article key={entry.id} className="slide-card slide-card-lesson">
              <div className="slide-card-topline">
                <p className="slide-meta">Kiswahili · {level}</p>
                <span className="slide-day-badge">Day {entry.dayNumber}</span>
              </div>
              <h2>{entry.title}</h2><p>{entry.unavailable ? "Teaching slides not yet available." : entry.objective}</p>
              <div className="slide-card-actions">
                {entry.unavailable ? <span>Not yet built</span> : <><Link to={href}>{entry.gameOnly?"Open game":"Open lesson"}</Link><Link to={href + "?present=1"}>{entry.gameOnly?"Present game":"Present"}</Link></>}
              </div>
            </article>;
          })}
        </div>
      </section>)}
    </section>;
  }

  const grammar = stage.type === "grammar" ? stage.details?.[grammarPage] : null;
  const stageQuestion = grammar?.question || stage.prompt;
  const stageAnswer = grammar?.answer || stage.answer;
  const stageEnglish = grammar?.english || stage.english;
  return (
    <div ref={classroomShellRef} className={presenting ? `falowen-presenter presenter-shell swahili-a2-shell ${focusMode ? "is-presentation-mode" : ""}` : "falowen-presenter swahili-a2-inline-shell"}>
    <main data-focus-people={reportOpen || (focusPeople ?? readingPhase === "share")} className={`presenter-stage swahili-a2-presenter is-a2-classroom-style ${presenting ? "is-presenting" : ""} ${focusMode ? "is-focus-mode" : ""}`} lang="sw">
        <header className="presenter-topbar swahili-a2-presenter__topbar no-print" hidden={focusMode}>
          <div className="swahili-a2-presenter__identity">
            <Link to={backToPack}>← Kiswahili</Link>
            <strong>{lesson.title}</strong>
            <span>{lesson.day}</span>
          </div>
          {!lesson.gameOnly && !lesson.previewOnly && <PresenterSessionTimer
            slide={selectedPresenterSlide}
            stage={stage}
            onTimeStateChange={setClassTimeState}
            toolbarActions={
              <PresenterActions
                onPresent={presentFullscreen}
                onExit={exitPresenter}
                onReport={() => setReportOpen(true)}
              />
            }
          />}
          <div className="presenter-v2-tools">
            <PresenterStageJump stages={stages} index={index} onChange={goTo} />
            <PresenterActivityTimer
              remaining={activityTimer.remaining}
              running={activityTimer.running}
              minutes={activityTimer.minutes}
              onDurationChange={activityTimer.chooseDuration}
              onToggle={activityTimer.toggle}
              onReset={activityTimer.reset}
              onAddTime={activityTimer.addTime}
              expired={activityTimer.remaining === 0}
            />
            <div className="swahili-a2-presenter__actions">
              {!lesson.gameOnly && <LessonExportButton key={lesson.id} slide={exportLesson} stages={teachingStages}/>}
              <button type="button" onClick={() => setNotesVisible(v => !v)} aria-expanded={notesVisible}>Teacher notes</button>
            </div>
          </div>
        </header>

      {focusMode && !lesson.gameOnly && !lesson.previewOnly && <div className="swahili-focus-timers no-print">
        <PresenterActivityTimer focus remaining={activityTimer.remaining} running={activityTimer.running} minutes={activityTimer.minutes}
          onDurationChange={activityTimer.chooseDuration} onToggle={activityTimer.toggle} onAddTime={activityTimer.addTime} onReset={activityTimer.reset}
          expired={activityTimer.remaining === 0} />
        {classTimeState.durationSeconds > 0 && <div className={`presenter-focus-time ${classTimeState.expired ? "is-expired" : ""}`} aria-label="Class time remaining"><strong>{formatActivityTime(classTimeState.remainingSeconds)}</strong><span>{classTimeState.expired ? "Time up" : "left"}</span></div>}
      </div>}
      {!lesson.gameOnly && !lesson.previewOnly && <PresenterStudentPicker
        slide={selectedPresenterSlide}
        reportOpen={reportOpen}
        onReportClose={() => setReportOpen(false)}
        readingShare={stage.type==="classroom-reading" && readingPhase!=="idle" ? {active:true,language:"sw",level:lessonLevel,phase:readingPhase,text:stage.content,signature:lesson.id+":"+stage.id,chunks:readingParagraphChunks(stage.units||[])} : null}
        onReadingAssignmentChange={setReadingAssignment}
        responseContext={{ question: stageQuestion || stage.title, stageId: `${lesson.id}-${stage.id}${grammar ? `-${grammarPage + 1}` : ""}` }}
      />}

      <div ref={contentRef} className="presenter-content swahili-a2-presenter__content" aria-live="polite" tabIndex={0} role="region" aria-label="Lesson content">
        <div className="swahili-a2-presenter__meta">
          <span>{stage.kicker}</span>
          <span>{index + 1} / {stages.length}</span>
        </div>
        {!["classroom-listening","classroom-game"].includes(stage.type) && <h1>{stage.title}</h1>}
        {stage.type === "grammar" && grammar && (
          <div className="swahili-a2-presenter__grammar-head">
            <span>Sarufi · {grammarPage + 1} / {stage.details.length}</span>
            <div className="swahili-a2-presenter__actions">
              <button type="button" disabled={grammarPage === 0} onClick={() => {setGrammarPage(n => n - 1);}}>← Previous rule</button>
              <button type="button" disabled={grammarPage === stage.details.length - 1} onClick={() => {setGrammarPage(n => n + 1);}}>Next rule →</button>
            </div>
          </div>
        )}
        {stage.type === "classroom-game" ? <SwahiliClassroomGame key={lesson.id+":"+stage.day} day={stage.day}/> : stage.type === "classroom-reading" ? <SwahiliClassroomReading key={`${lesson.id}-${stage.id}`} stage={stage} readingPhase={readingPhase} onReadingPhase={setReadingPhase} assignment={readingAssignment}>{isDaySix ? <SwahiliA2LessonStage stage={{...stage,type:"reading"}} isDaySix={true} /> : null}</SwahiliClassroomReading> : stage.type === "classroom-roleplay" ? <SwahiliClassroomRoleplay key={`${lesson.id}-${stage.id}`} stage={stage} /> : stage.type === "classroom-presentation" ? <SwahiliClassroomPresentation key={`${lesson.id}-${stage.id}`} stage={stage}>{isDaySix && stage.scenarios ? <SwahiliA2LessonStage stage={{...stage,type:"scenario"}} isDaySix={true} /> : null}</SwahiliClassroomPresentation> : stage.type === "classroom-listening" ? <InteractiveLessonOpening key={`${lesson.id}-${stage.id}`} stage={stage} slide={lesson} /> : isDaySix && stage.type === "music" ? <SwahiliSlideMusic track={SWAHILI_MUSIC_TRACKS.find(track => track.id === "swahili-a1-day-06")} /> : (stage.audio || (isDayFive && stage.type === "day-five")) ? <section className="swahili-a2-presenter__media-stage">
          {stage.audio ? <SwahiliSlideMusic track={stage.audio} /> : <p style={{ whiteSpace: "pre-line" }}>{stage.content}</p>}
        </section> : <SwahiliA2LessonStage stage={stage} grammar={grammar} isDaySix={isDaySix} level={lessonLevel || (isB1Day26 || isB1Day27 || isB1Day28 ? "B1" : "A1")} />}

        {stage.teacherScript && <details className="swahili-classroom-check"><summary>Teacher script · Read aloud twice (open privately)</summary><p style={{whiteSpace:"pre-line"}}>{stage.notes}</p></details>}
        {stage.listeningWorkbookUrl && <a href={stage.listeningWorkbookUrl} target="_blank" rel="noreferrer">{stage.teacherScript ? "Open the separate recorded listening exercise in Campus" : "Open the related exercise in Campus"}</a>}
        {stage.comprehension?.length > 0 && <section className="swahili-classroom-check" aria-label="Comprehension questions"><h2>Maswali ya ufahamu · {stage.comprehension.length}</h2><ol key={stage.id}>{stage.comprehension.map((q,i)=><li key={i}><p>{q.prompt}</p>{q.choices?.length > 0 && <ol type="A" className="swahili-classroom-choices">{q.choices.map((choice,j)=><li key={j}>{choice}</li>)}</ol>}<details key={`${stage.id}-${i}`}><summary>Onyesha jibu · Show answer</summary><p className="swahili-a2-presenter__answer">{q.choices?.includes(q.answer) ? `${String.fromCharCode(65+q.choices.indexOf(q.answer))}. ${q.answer}` : q.answer}</p></details></li>)}</ol></section>}
        {stageEnglish && <p className="swahili-a2-presenter__english" lang="en">{stageEnglish}</p>}

        {stageQuestion && (
          <section className="swahili-a2-presenter__question" aria-label="Classroom question">
            <span>Classroom question</span>
            <h2>{stageQuestion}</h2>
            {stageAnswer && <PresenterAnswerReveal key={JSON.stringify([lesson.id, stage.id, grammarPage])}
              language="sw" hint={grammar?.hint || stage.hint} starter={grammar?.sentenceStarter || stage.sentenceStarter}
              model={stageAnswer} />}
          </section>
        )}

        {notesVisible && !focusMode && <aside className="swahili-a2-presenter__notes"><strong>Teacher notes</strong><p>{stage.notes}</p></aside>}
          <SlideAnnotationLayer key={annotations.slideKey} board={annotations} />
      </div>

      <PresenterControls onFocus={toggleFocus} dockAnnotations annotations={annotations}
        focus={focusMode}
        index={index}
        total={stages.length}
        atStart={atStart}
        atEnd={atEnd}
        onPrevious={() => goTo(index - 1)}
        onNext={() => goTo(index + 1)}
        onRestore={toggleFocus}
        peopleOpen={focusPeople ?? readingPhase === "share"}
        onTogglePeople={lesson.gameOnly || lesson.previewOnly ? undefined : () => setFocusPeople(!(focusPeople ?? readingPhase === "share"))}
        onReport={lesson.previewOnly ? () => navigate(backToPack) : () => setReportOpen(true)}
        nextLabel="Next slide →"
        previewOnly={lesson.previewOnly}
      />
      {!focusMode && <footer className="swahili-a2-presenter__foot no-print">
        <a href={selectedWorkbook} target="_blank" rel="noreferrer">Open {lesson.day} learner workbook</a>
        <span>{lesson.previewOnly ? "Kiswahili B2 · Tutor-review preview (no attendance or grades)" : isB1Day26 ? "B1 · Matatizo ya safari" : isB1Day27 ? "B1 · Uchafuzi wa mazingira" : isB1Day28 ? "B1 · Kutunza Mazingira" : isDayTen ? "A1 · Sokoni" : isDayTwo ? "A1 · Salamu" : isDayFive ? "A1 · Day 5 practice" : isDaySix ? "Restaurant lesson · Music and listening" : lesson.id === "swahili-day-13" ? "A1 · Kutaja Saa na Shughuli za Kila Siku" : lesson.id === "swahili-day-15" ? "A1 · Shughuli za Kila Siku" : lessonLevel === "A1" ? `A1 · ${lesson.title}` : "Music and recorded Hören will be linked after upload."}</span>
      </footer>}
    </main>
    </div>
  );
}
