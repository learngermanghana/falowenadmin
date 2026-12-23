import A2WritingLesson from "./A2WritingLesson.jsx";
import PresenterAnswerReveal from "./PresenterAnswerReveal.jsx";
import { countdownSeconds } from "../utils/presenterClassroomTools.js";
import orientationPublicTeam from "../data/orientationPublicTeam.json";
import TeachingVideoExport from "./TeachingVideoExport.jsx";
import { lectureLayout } from "../utils/lectureVisualLayout.js";
import { appendVideoExportStage, buildLectureScenes } from "../utils/advancedLectureScenes.js";
import { applyB1GoethePractice } from "../utils/b1GoethePresenter.js";
import A1ClassroomCards from "./A1ClassroomCards.jsx";
import A2GrammarTools from "./A2GrammarTools.jsx";
import B1WorkbookPresentation from "./B1WorkbookPresentation.jsx";
import A2WorkbookPresentation from "./A2WorkbookPresentation.jsx";
import PresenterReadingTranslation from "./PresenterReadingTranslation.jsx";
import InlineReadingTranslations from "./InlineReadingTranslations.jsx";
import useReadingTranslation from "../hooks/useReadingTranslation.js";
import LessonSongStage from "./LessonSongStage.jsx";
import PresenterControls, { PresenterActions, PresenterStageJump, useSlideAnnotations, SlideAnnotationLayer, usePresenterKeyboard } from "./PresenterControls.jsx";
import C2GrammarTeaching from "./C2GrammarTeaching.jsx";
import { getB2CoreTeaching } from "../data/b2CoreTeaching.js";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  buildTeachingPresenterStages,
  clampPresenterIndex,
  getSpeakingQuestionModel,
  isTeachingPresenterV2Slide,
} from "../utils/teachingPresenter.js";
import { splitWarmupQuestionSegments } from "../utils/warmupText.js";
import { numberedPresenterSentences } from "../utils/presenterSentenceNumbering.js";
import { getA2B1AdminLessonProfileForSlide } from "../data/a2B1LessonProfile.js";
import { getPresenterSlidePhoto } from "../utils/presenterSlidePhotos.js";
import { nextB1Day18CareerIndex } from "../data/b1Day18CareerChallenge.js";
import B1HousingChoicePractice from "./B1HousingChoicePractice.jsx";
import B1SustainabilityDecisions from "./B1SustainabilityDecisions.jsx";
import A2SportMatchmaker from "./A2SportMatchmaker.jsx";
import ClassroomGame from "./ClassroomGame.jsx";
import { withClassroomGameFinale } from "../utils/classroomGameFinale.js";
import InteractiveLessonOpening from "./InteractiveLessonOpening.jsx";
import A2ApplicationLab from "./A2ApplicationLab.jsx";
import SwahiliRadioMedia from "./SwahiliRadioMedia.jsx";
import SwahiliSlideMusic from "./SwahiliSlideMusic.jsx";
import { MusicVideoStage, MusicReadingStage } from "./MusicTeachingStages.jsx";
import { isInteractiveOpeningStage } from "../data/interactiveLessonOpenings.js";
import PresenterStudentPicker from "./PresenterStudentPicker.jsx";
import A1Day2TeachingStage from "./A1Day2TeachingStage.jsx";
import { A1_DAY2_LESSON_ID, A1_DAY2_CLASSROOM_STAGES } from "../data/a1Day2Classroom.js";
import PresenterSessionTimer from "./PresenterSessionTimer.jsx";
import { presentationContext } from "../utils/classPresentation.js";
import "./TeachingSlidePresenter.css";
import "./AdvancedClassroomPresenter.css";

const FALOWEN_BASE_URL = "https://www.falowen.app";
const A2_B1_ACTIVITY_TIMER_PRESETS = [7, 5, 3, 2, 1, 0.5];
const DEFAULT_ACTIVITY_TIMER_MINUTES = 5;

function formatTimer(totalSeconds = 0) {
  const safeSeconds = Math.max(0, Number(totalSeconds || 0));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function lessonUrl(value = "") {
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;
  return `${FALOWEN_BASE_URL}${value.startsWith("/") ? value : `/${value}`}`;
}

function c2NextStepLabel(value = "") {
  const label = String(value || "");
  if (/Grammar/i.test(label)) return "1. Grammatik";
  if (/Speak/i.test(label)) return "2. Sprechen";
  if (/Write/i.test(label)) return "3. Schreiben";
  if (/Workbook|Submit/i.test(label)) return "4. Workbook / Abgeben";
  return label;
}

function renderWarmupQuestion(question = "", keywords = []) {
  return splitWarmupQuestionSegments(question, keywords).map((segment, index) => (
    segment.highlighted
      ? <mark className="presenter-warmup-keyword" key={segment.text + "-" + index}>{segment.text}</mark>
      : segment.text
  ));
}
function buildB1CorrectionTeacherGuide(questionDe = "", modelAnswerDe = "") {
  const question = String(questionDe || "").trim();
  const answer = String(modelAnswerDe || "").trim();
  const text = `${question} ${answer}`;

  if (/Während wir wanderten/i.test(question)) {
    return [
      "The error is in the main clause, not in the während-clause. während introduces a subordinate clause (Nebensatz), so the conjugated verb is at the end: während wir wanderten.",
      "Because the während-clause comes first, it occupies position 1 of the whole sentence. After the comma, the main clause begins with the conjugated verb: begann es ..., not es begann ....",
      "Board pattern: Während + subject + ... + verb, verb + subject + ....",
      "Correct sentence: Während wir wanderten, begann es zu regnen.",
      "Meaning: While we were hiking, it began to rain. Then ask the learner to make one new sentence with a während-clause first.",
    ];
  }

  if (/Nachdem wir (?:sind )?angekommen/i.test(question)) {
    return [
      "In this past narrative, nachdem marks the earlier completed action. Use Plusquamperfekt for that earlier action: angekommen waren.",
      "The later action stays in Präteritum here: bauten ... auf.",
      "nachdem introduces a subordinate clause, so the finite auxiliary goes to the end: Nachdem wir angekommen waren, ....",
      "sind angekommen = have arrived — Perfekt. waren angekommen = had arrived — Plusquamperfekt.",
      "Correct sentence: Nachdem wir angekommen waren, bauten wir das Zelt auf. Meaning: After we had arrived, we put up the tent.",
    ];
  }

  const guide = [];

  if (/\b(weil|obwohl|wenn|während|nachdem|bevor|dass|ob|damit|indem)\b/i.test(text)) {
    guide.push("This connector introduces a subordinate clause (Nebensatz): the conjugated verb normally goes to the end of that clause.");
    guide.push("If the subordinate clause comes first, it occupies position 1; the following main clause begins with its conjugated verb before the subject.");
  }

  if (/\b(deshalb|trotzdem|daher|darum)\b/i.test(text)) {
    guide.push("deshalb/trotzdem/daher/darum can occupy position 1; the conjugated verb then stays in position 2, before the subject.");
  }

  if (/um .* zu|um\s+zu|damit/i.test(text)) {
    guide.push("Use um ... zu when the subject is the same in both actions; use damit when the subjects are different or when a full subordinate clause is needed.");
  }

  if (/\b(wegen|trotz)\b/i.test(text)) {
    guide.push("In standard/formal German, wegen and trotz are commonly taught with the genitive. Check the article and noun ending as well as the preposition.");
  }

  if (/je .* desto|desto/i.test(text)) {
    guide.push("With je ... desto, the je-clause behaves like a subordinate clause; in the desto-clause, the conjugated verb follows the fronted comparative phrase.");
  }

  if (/\bwie\b|\bwann\b|\bwoher\b|\bob\b/i.test(question) && /wissen|sagen|fragen|erklären/i.test(text)) {
    guide.push("In an indirect question, keep the W-word or ob and place the conjugated verb at the end of the embedded clause.");
  }

  if (/\b(der|die|das|den|dem|deren|dessen)\b/i.test(text) && /wohnung|vermieter|person|partner|jemand|film/i.test(text)) {
    guide.push("For a relative clause, choose the relative pronoun by gender/number and by its grammatical role inside the relative clause; the finite verb goes to the end.");
  }

  if (/\b(muss|müssen|kann|können|soll|sollen|darf|dürfen|möchte|wollen|will)\b/i.test(text)) {
    guide.push("With a modal verb in a main clause, conjugate the modal in position 2 and put the second verb as an infinitive at the end, normally without zu.");
  }

  if (/könnt|würde|hätte|wäre/i.test(text)) {
    guide.push("Konjunktiv II forms such as könnten/würden/hätten/wären make requests, suggestions and hypothetical statements more polite or less direct.");
  }

  if (/\bwie\b/i.test(question) && /ruhiger|persönlicher|schneller|größer|besser|mehr|weniger/i.test(text)) {
    guide.push("For an unequal comparison, use the comparative + als: größer als, besser als, ruhiger als.");
  }

  if (answer) guide.push(`Board model: ${answer}`);
  guide.push("After explaining the correction, ask the learner to make one new sentence with the same rule. This checks understanding instead of memorisation.");

  return [...new Set(guide)].slice(0, 6);
}

export default function TeachingSlidePresenter({ slide, topicLabel, onExit, nextLessonHref = "", nextLessonLabel = "" }) {
  const originalStages = useMemo(() => {
    if (["a1-tutorial", "a2-orientation", "b1-orientation"].includes(slide.id)) return [
  {
    "id": "orientation-1",
    "type": "numbered-list",
    "title": "Welcome to Falowen",
    "kicker": "Willkommen!",
    "items": [
      slide.course === "A1" ? "Your German learning journey starts here." : `Welcome back! Continue your German learning journey at ${slide.course}.`
    ],
    "suggestedMinutes": 2
  },
  {
    "id": "orientation-2",
    "type": "numbered-list",
    "title": "Meet our team",
    "kicker": "Your academy and teachers",
    "items": [
      "Meet the people supporting your learning. Open the academy website for current staff profiles."
    ],
    "suggestedMinutes": 2
  },
  {
    "id": "orientation-3",
    "type": "numbered-list",
    "title": "Introduce yourself",
    "kicker": "Let's get to know each other",
    "items": [
      "What is your name?",
      "Where are you from?",
      "What do you do?",
      "Why are you learning German?"
    ],
    "suggestedMinutes": 2
  },
  {
    "id": "orientation-4",
    "type": "numbered-list",
    "title": `What is German ${slide.course}?`,
    "kicker": "Four core skills",
    "items": [
      ...(slide.course === "B1" ? ["Speaking: discuss experiences, express opinions and give reasons", "Listening: understand main points of clear everyday speech", "Reading: understand everyday and work-related texts", "Writing: produce connected texts and structured messages"] : slide.course === "A2" ? ["Speaking: exchange everyday information and describe experiences", "Listening: understand short everyday announcements and conversations", "Reading: find information in everyday texts", "Writing: compose short personal and practical messages"] : ["Speaking: introduce yourself", "Listening: understand simple conversations", "Reading: understand short texts", "Writing: complete forms and short messages"])
    ],
    "suggestedMinutes": 2
  },
  {
    "id": "orientation-5",
    "type": "numbered-list",
    "title": "Your learning journey",
    "kicker": "From beginner to proficiency",
    "items": [
      "A1 · Beginner",
      "A2 · Elementary",
      "B1 · Intermediate",
      "B2 · Upper intermediate",
      "C1 · Advanced",
      "C2 · Proficiency"
    ],
    "suggestedMinutes": 2
  },
  {
    "id": "orientation-6",
    "type": "numbered-list",
    "title": "Your class information",
    "kicker": "Your actual class schedule",
    "items": [],
    "suggestedMinutes": 2
  },
  {
    "id": "orientation-7",
    "type": "numbered-list",
    "title": "Explore Falowen",
    "kicker": "Your digital classroom",
    "items": [
      "Course Book",
      "Music",
      "Games",
      "Books",
      "Attendance",
      "Results",
      "Vocabulary",
      "Class Members",
      "Account"
    ],
    "suggestedMinutes": 2
  },
  {
    "id": "orientation-8",
    "type": "numbered-list",
    "title": "Your daily lesson",
    "kicker": "Build a routine",
    "items": [
      "Prepare with music and grammar",
      ...(slide.course === "A1" ? [] : ["Prepare Teil 1 (Group Practice) in the workbook before class; save your speaking points for the classroom presentation"]),
      "Attend class",
      "Practise with games",
      "Complete required assignments",
      "Review feedback"
    ],
    "suggestedMinutes": 2
  },
  {
    "id": "orientation-9",
    "type": "numbered-list",
    "title": "Live classroom",
    "kicker": "Take an active part",
    "items": [
      "Join on time",
      "Participate in speaking and reading",
      "Ask questions",
      "Respect your classmates"
    ],
    "suggestedMinutes": 2
  },
  {
    "id": "orientation-10",
    "type": "numbered-list",
    "title": "Independent learning",
    "kicker": "Practise outside class",
    "items": [
      "Study Buddy",
      "ChatGPT",
      "Vocabulary",
      "Books",
      "Optional music and games"
    ],
    "suggestedMinutes": 2
  },
  {
    "id": "orientation-11",
    "type": "numbered-list",
    "title": "Assignments and feedback",
    "kicker": "Learn from your mistakes",
    "items": [
      "Submit required work in the Course Book",
      ...(slide.course === "A1" ? [] : ["Teil 1 is classroom practice, not a graded submission", "Complete the required assignment parts and review AI or tutor feedback as indicated"]),
      "Review feedback",
      "Ask your teacher when you need help"
    ],
    "suggestedMinutes": 2
  },
  {
    "id": "orientation-12",
    "type": "numbered-list",
    "title": "Attendance and progress",
    "kicker": "Stay on track",
    "items": [
      "Attend scheduled lessons",
      "Check Attendance and Results",
      ...(slide.course === "A1" ? [] : ["Review your weekly progress email"]),
      "Tell your teacher if you need support"
    ],
    "suggestedMinutes": 2
  },
  {
    "id": "orientation-13",
    "type": "numbered-list",
    "title": "Exams Room",
    "kicker": "Prepare for the examination",
    "items": [
      "Hören · Listening",
      "Lesen · Reading",
      "Schreiben · Writing",
      "Sprechen · Speaking",
      "Mock examinations"
    ],
    "suggestedMinutes": 2
  },
  {
    "id": "orientation-14",
    "type": "numbered-list",
    "title": "Course completion",
    "kicker": "Your next milestone",
    "items": [
      "Complete required coursework",
      "Prepare for the final mock",
      "Ask about certificate eligibility and progression"
    ],
    "suggestedMinutes": 2
  },
  {
    "id": "orientation-15",
    "type": "numbered-list",
    "title": "Communication and support",
    "kicker": "We are here to help",
    "items": [
      "Use the academy's established support channels",
      "Ask your teacher about academic questions"
    ],
    "suggestedMinutes": 2
  },
  {
    "id": "orientation-16",
    "type": "numbered-list",
    "title": "Ready to begin?",
    "kicker": "Willkommen bei Falowen!",
    "items": [
      "I can log in",
      "I know my class schedule",
      "I can join class",
      "I can open my Course Book",
      "I know how to submit assignments",
      "I know where to get help"
    ],
    "suggestedMinutes": 2
  }
];
    if (slide.classroomStages?.length) return applyB1GoethePractice(slide, slide.classroomStages);
    if (slide.id === A1_DAY2_LESSON_ID) return A1_DAY2_CLASSROOM_STAGES;
    const curriculumStages = applyB1GoethePractice(slide, buildTeachingPresenterStages(slide, topicLabel));
    // Keep every original A1 curriculum stage in the source contract for
    // teacher audits, but project the three music stages and the redundant
    // trailing summary as ONE interactive stage in the actual presentation.
    // The A1 grammar presenter has the equivalent one-slide finale.
    if (String(slide.assignmentId || "").toUpperCase() !== "A1-14.1") return curriculumStages;
    const existingSong = curriculumStages.find(stage => stage.type === "lesson-music" && stage.song);
    if (!existingSong) return curriculumStages;
    return [
      ...curriculumStages.filter(stage => stage.type !== "lesson-music" && stage.id !== "lesson-summary"),
      { ...existingSong, id: "music-finale", mode: "all", title: existingSong.song.title, suggestedMinutes: 9 },
    ];
  }, [slide, topicLabel]);
  const teachingStages = useMemo(() => withClassroomGameFinale(slide, originalStages), [slide, originalStages]);
  const lectureScenes = useMemo(() => buildLectureScenes(slide, teachingStages), [slide, teachingStages]);
  const stages = useMemo(() => appendVideoExportStage(slide, teachingStages), [slide, teachingStages]);
  const presenterShellRef = useRef(null);
  const presenterV2 = Boolean(slide.classroomStages?.length) || isTeachingPresenterV2Slide(slide);
  const advancedClassroom = ["B2", "C1"].includes(String(slide.course || "").toUpperCase());
  const lessonContract = useMemo(() => getA2B1AdminLessonProfileForSlide(slide), [slide]);
  const [reportOpen, setReportOpen] = useState(false);
  useEffect(() => setReportOpen(false), [slide]);
  const recoveryContext = typeof window!=="undefined" ? presentationContext(window.location.search,slide.assignmentId) : null;
  const recoveryKey = recoveryContext ? "falowen:presenter:recovery:"+JSON.stringify(recoveryContext) : "";
  const recovery = useRef(null);
  const recoveryInitialized = useRef(false);
  const [stageIndex, setStageIndex] = useState(()=>{
    if(!recoveryKey)return 0;
    try{
      const value=JSON.parse(window.sessionStorage.getItem(recoveryKey)||"null");
      const index=stages.findIndex(item=>item.id===value?.stageId);
      if(index>=0){recovery.current=value;return index;}
    }catch{}
    return 0;
  });
  const [questionIndex, setQuestionIndex] = useState(0);
  const [showQuestionSupport, setShowQuestionSupport] = useState(false);
  const [showSpeakingHint, setShowSpeakingHint] = useState(false);
  const [showSpeakingFeedback, setShowSpeakingFeedback] = useState(false);
  const [timerRemaining, setTimerRemaining] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerMode, setTimerMode] = useState("activity");
  const [timerControlVersion, setTimerControlVersion] = useState(0);
  const [activityTimerMinutes, setActivityTimerMinutes] = useState(DEFAULT_ACTIVITY_TIMER_MINUTES);
  // The teacher can change this while staying on the same lesson stage. Keep
  // the latest choice available when a different stage is initialized, without
  // making preset changes themselves retrigger the stage initialization effect.
  const activityTimerMinutesRef = useRef(DEFAULT_ACTIVITY_TIMER_MINUTES);
  const presentationSessionsRef = useRef(new Map());
  const [rosterCount, setRosterCount] = useState(0);
  const [presentationRoster, setPresentationRoster] = useState(null);
  const [orientationClass, setOrientationClass] = useState(null);
  const [orientationTeamIndex, setOrientationTeamIndex] = useState(0);
  const [orientationStudentIndex, setOrientationStudentIndex] = useState(0);
  useEffect(() => setOrientationStudentIndex(0), [orientationClass?.name]);
  const [warmupQuestionCount, setWarmupQuestionCount] = useState(4);
  const [warmupSupportOpen, setWarmupSupportOpen] = useState({});
  const [warmupAnswered, setWarmupAnswered] = useState({});
  const [revealedFlowRole, setRevealedFlowRole] = useState("");
  const [showC2TeacherInfo, setShowC2TeacherInfo] = useState(false);
  const [c2AnalysisStep, setC2AnalysisStep] = useState(0);
  const [c2RubricChecks, setC2RubricChecks] = useState({});
  const [examSolutionUnlocked, setExamSolutionUnlocked] = useState(false);
  const warmupAudioContextRef = useRef(null);
  const contentRef = useRef(null);
  const lastContentSizeRef = useRef({ width: 0, height: 0 });
  const [fitMode, setFitMode] = useState("normal");
  const [contentPage, setContentPage] = useState(0);
  const [contentPageSize, setContentPageSize] = useState(0);
  const [focusMode, setFocusMode] = useState(false);
  const [focusPeople, setFocusPeople] = useState(null);
  const timerDeadline = useRef(0);
  const stageTimers = useRef(new Map());
  const timerLesson = useRef(slide.assignmentId);
  const timerTouched = useRef(false);
  const [advancedToolsOpen, setAdvancedToolsOpen] = useState(false);
  const [lecturePage, setLecturePage] = useState(null);
  const [classTimeState, setClassTimeState] = useState({
    remainingSeconds: 0,
    durationSeconds: 0,
    running: false,
    expired: false,
  });
  const [knowledgeAnswersOpen, setKnowledgeAnswersOpen] = useState({});
  const [careerCaseIndex, setCareerCaseIndex] = useState(0);
  const [careerCaseSelections, setCareerCaseSelections] = useState({});
  const [careerCaseModelsOpen, setCareerCaseModelsOpen] = useState({});
  const [activeKnowledgeSentence, setActiveKnowledgeSentence] = useState(0);
  const [knowledgeChecksVisible, setKnowledgeChecksVisible] = useState(false);
  const [vocabChallengeMode, setVocabChallengeMode] = useState(false);
  const [vocabChallengeIndex, setVocabChallengeIndex] = useState(0);
  const [showVocabAnswer, setShowVocabAnswer] = useState(false);
  const [selectedVocabOption, setSelectedVocabOption] = useState(null);
  const [careerChallengeIndex, setCareerChallengeIndex] = useState(0);
  const [careerStepIndex, setCareerStepIndex] = useState(0);
  const [careerAnswerVisible, setCareerAnswerVisible] = useState(false);
  const [careerMissionComplete, setCareerMissionComplete] = useState(false);
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [scenarioStepIndex, setScenarioStepIndex] = useState(0);
  const [scenarioAnswerVisible, setScenarioAnswerVisible] = useState(false);
  const [scenarioFinished, setScenarioFinished] = useState(false);
  const [readingModeActive, setReadingModeActive] = useState(false);
  const [readingPhase, setReadingPhase] = useState("idle");
  const [activeReadingAssignment, setActiveReadingAssignment] = useState(null);
  const stage = stages[stageIndex] || stages[0];
  const annotations = useSlideAnnotations(JSON.stringify([slide.id, stageIndex, stage?.id, stage?.type === 'question-reveal' ? questionIndex : 0, contentPage, lecturePage]), slide.id);
  const readingTranslation=useReadingTranslation(slide.assignmentId,JSON.stringify([
    stage?.id,stage?.textDe,stage?.intro,stage?.example,stage?.tension,stage?.question,
    activeReadingAssignment?.chunk?.text || ""
  ]));
  const translatableReading=["A1","A2","B1","B2","C1","C2"].includes(String(slide.course||"").toUpperCase()) && stage?.variant==="lesson-reading";
  const presenterReadingDay = Number(slide.dayNumber || String(slide.day || "").match(/\d+$/)?.[0] || String(slide.assignmentId || "").match(/\.(\d+)$/)?.[1] || 0);
  const b2CoreTeaching = String(slide.course || "").toUpperCase() === "B2" ? getB2CoreTeaching(presenterReadingDay) : null;
  const isLessonMusicStage = stage?.type === "lesson-music";
  const isMusicVideoStage = stage?.variant === "interactive-music-video" || isLessonMusicStage;
  // The Day 25 oral challenge has a taller sequence of cards than a normal
  // slide. Give it a dedicated scroll-safe layout without altering other days.
  const isDay25ScenarioStage = stage?.type === "scenario-challenge" && String(slide?.assignmentId || "").toUpperCase() === "B1-8.25";
  const isMusicReadingStage = stage?.variant === "interactive-music-reading";
  const isDay19TabletLab = slide.assignmentId === "A2-7.19" && stage?.variant === "a2-application-lab";
  // Selected A2/B1 chapters use the same interactive renderer, but only
  // verified Hören chapters replace the ordinary Wissensimpuls.
  const interactiveOpening = isInteractiveOpeningStage(slide.assignmentId, stage?.id);
  useEffect(() => {
    // Stage content is a persistent scroll container. Without resetting its
    // scroll position, the next interactive card can start beneath the floating
    // class controls even when the safe-top layout padding is correct.
    if (interactiveOpening && contentRef.current) contentRef.current.scrollTop = 0;
  }, [interactiveOpening, slide?.assignmentId, stage?.id]);
  const a1Orientation = ["a1-tutorial", "a2-orientation", "b1-orientation"].includes(slide.id);
  const presenterLevel = String(slide.course || "").trim().toUpperCase();
  const advancedDesign = ["C1", "C2"].includes(presenterLevel);
  const readingEligible = (["A2", "B1"].includes(presenterLevel) || (["A1", "B2", "C1", "C2"].includes(presenterLevel) && stage?.variant === "lesson-reading"))
    && stage?.type === "knowledge"
    && stage?.variant !== "interactive-listening" && stage?.variant !== "interactive-music" && !isMusicReadingStage && stage?.type !== "lesson-song"
    && Boolean(String(stage?.textDe || "").trim());
  const numberedKnowledgeSentences = useMemo(
    () => numberedPresenterSentences(stage?.textDe || ""),
    [stage?.textDe],
  );
  const a2B1ActivityTimer = ["A2", "B1"].includes(presenterLevel);
  const warmupPerStudent = stage?.id === "warmup" && stage?.timingMode === "per-student";
  const showPresenterTimer = (presenterV2 || warmupPerStudent) && !isMusicVideoStage;
  const availableWarmupQuestions = Array.isArray(stage?.items) ? stage.items.length : 0;
  const visibleWarmupQuestionCount = warmupPerStudent ? Math.min(warmupQuestionCount, availableWarmupQuestions) : availableWarmupQuestions;
  const visibleStageItems = warmupPerStudent ? stage.items.slice(0, visibleWarmupQuestionCount) : stage?.items;
  const largeClassWarmup = warmupPerStudent && rosterCount >= 8;
  const enhancedWarmup = warmupPerStudent;
  const warmupHasSupport = Array.isArray(stage?.questionSupport) && stage.questionSupport.length > 0;
  const visibleWarmupAnsweredCount = warmupPerStudent
    ? Array.from({ length: visibleWarmupQuestionCount }, (_, index) => Boolean(warmupAnswered[index])).filter(Boolean).length
    : 0;
  const visibleWarmupMissedCount = Math.max(0, visibleWarmupQuestionCount - visibleWarmupAnsweredCount);

  const pageableItems = Array.isArray(stage?.items) ? stage.items : [];
  const contentPageCount = contentPageSize > 0 ? Math.ceil(pageableItems.length / contentPageSize) : 1;
  const presenterItems = contentPageSize > 0
    ? pageableItems.slice(contentPage * contentPageSize, (contentPage + 1) * contentPageSize)
    : pageableItems;
  const presenterItemOffset = contentPageSize > 0 ? contentPage * contentPageSize : 0;
  const careerDecisionCases = stage?.type === "flow" && Array.isArray(stage?.items?.[0]?.decisionCases)
    ? stage.items[0].decisionCases : [];
  const activeCareerDecisionCase = careerDecisionCases[careerCaseIndex] || null;
  const vocabChallenges = Array.isArray(stage?.challengeItems) ? stage.challengeItems : [];
  const activeVocabChallenge = vocabChallenges[vocabChallengeIndex] || vocabChallenges[0] || null;
  const activeCareer = stage?.type === "career-challenge"
    ? stage.items[careerChallengeIndex] || stage.items[0] || null
    : null;
  const careerSteps = Array.isArray(activeCareer?.steps) ? activeCareer.steps : [];
  const activeCareerStep = careerSteps[careerStepIndex] || null;

  const activeScenario = stage?.type === "scenario-challenge"
    ? stage.items[scenarioIndex] || stage.items[0] || null : null;
  const scenarioSteps = Array.isArray(activeScenario?.steps) ? activeScenario.steps : [];
  const activeScenarioStep = scenarioSteps[scenarioStepIndex] || null;

  function newRandomScenario() {
    if (stage?.type !== "scenario-challenge" || !stage.items.length) return;
    setScenarioIndex((current) => nextB1Day18CareerIndex(current, stage.items.length));
    setScenarioStepIndex(0);
    setScenarioAnswerVisible(false);
    setScenarioFinished(false);
  }

  function nextScenarioStep() {
    if (stage?.type !== "scenario-challenge" || scenarioFinished) return;
    setScenarioAnswerVisible(false);
    if (scenarioStepIndex < scenarioSteps.length - 1) {
      setScenarioStepIndex((current) => current + 1);
    } else {
      setScenarioFinished(true);
    }
  }

  function newRandomCareer() {
    if (stage?.type !== "career-challenge" || !stage.items.length) return;
    setCareerChallengeIndex((current) => nextB1Day18CareerIndex(current, stage.items.length));
    setCareerStepIndex(0);
    setCareerAnswerVisible(false);
    setCareerMissionComplete(false);
  }

  function advanceCareerStep() {
    if (stage?.type !== "career-challenge" || careerMissionComplete) return;
    setCareerAnswerVisible(false);
    if (careerStepIndex < careerSteps.length - 1) {
      setCareerStepIndex((current) => current + 1);
    } else {
      setCareerMissionComplete(true);
    }
  }

  function toggleWarmupSupport(questionIndexValue, supportType) {
    const key = questionIndexValue + ":" + supportType;
    setWarmupSupportOpen((current) => ({ ...current, [key]: !current[key] }));
  }

  function toggleWarmupAnswered(questionIndexValue) {
    setWarmupAnswered((current) => ({
      ...current,
      [questionIndexValue]: !current[questionIndexValue],
    }));
  }

  function toggleKnowledgeAnswer(questionIndexValue) {
    setKnowledgeAnswersOpen((current) => ({
      ...current,
      [questionIndexValue]: !current[questionIndexValue],
    }));
  }

  function goTo(index) {
    setShowQuestionSupport(false);
    if (index !== stageIndex && stage?.id && timerTouched.current) {
      stageTimers.current.set(stage.id, { stageId: stage.id, duration: activityTimerMinutes * 60,
        remaining: timerRunning ? countdownSeconds(timerDeadline.current) : timerRemaining,
        running: timerRunning, endsAt: timerDeadline.current, mode: timerMode });
    }
    setLecturePage(null);
    setShowSpeakingHint(false);
    setShowSpeakingFeedback(false);
    setRevealedFlowRole("");
    setC2AnalysisStep(0);
    setC2RubricChecks({});
    setExamSolutionUnlocked(false);
    setShowC2TeacherInfo(false);
    const targetIndex = clampPresenterIndex(index, stages.length);
    setStageIndex(targetIndex);
  }

  function toggleFocus() {
    setFocusPeople(null);
    if (focusMode) void exitPresentationView();
    else setFocusMode(true);
  }

  function addPresenterTime() {
    const seconds = timerRunning ? countdownSeconds(timerDeadline.current) : timerRemaining;
    if (timerRunning) timerDeadline.current = Math.max(Date.now(), timerDeadline.current) + 30000;
    timerTouched.current = true;
    setTimerRemaining(seconds + 30);
    setTimerControlVersion(version => version + 1);
  }

  async function exitPresentationView() {
    setFocusMode(false);
    setFitMode("normal");
    setContentPageSize(0);
    setContentPage(0);
    try {
      if (document.fullscreenElement) await document.exitFullscreen?.();
    } catch {
      // Restoring presenter controls must still work when fullscreen exit is blocked.
    }
  }

  function next() {
    if (stage?.type === "c2-analysis" && c2AnalysisStep < 2) {
      setC2AnalysisStep((current) => Math.min(2, current + 1));
      return;
    }
    if (stage?.type === "question-reveal" && questionIndex < stage.items.length - 1) {
      setQuestionIndex((current) => current + 1);
      setShowQuestionSupport(false);
    setShowSpeakingHint(false);
    setShowSpeakingFeedback(false);
      return;
    }
    if (stageIndex === stages.length - 1) { setReportOpen(true); return; }
    goTo(stageIndex + 1);
  }

  function previous() {
    if (stage?.type === "c2-analysis" && c2AnalysisStep > 0) {
      setC2AnalysisStep((current) => Math.max(0, current - 1));
      return;
    }
    if (stage?.type === "question-reveal" && questionIndex > 0) {
      setQuestionIndex((current) => current - 1);
      setShowQuestionSupport(false);
    setShowSpeakingHint(false);
    setShowSpeakingFeedback(false);
      return;
    }
    const previousIndex = clampPresenterIndex(stageIndex - 1, stages.length);
    goTo(previousIndex);
  }

  function setTimerMinutes(minutes, mode = "activity") {
    const safeMinutes = Math.max(0, Number(minutes || 0));
    const seconds = safeMinutes * 60;
    timerDeadline.current = 0;
    timerTouched.current = true;
    if (a2B1ActivityTimer && safeMinutes) {
      activityTimerMinutesRef.current = safeMinutes;
      setActivityTimerMinutes(safeMinutes);
    }
    setTimerMode(mode);
    setTimerRemaining(seconds);
    setTimerRunning(false);
    setTimerControlVersion(version => version + 1);
  }

  function ensureWarmupAudioContext() {
    if (typeof window === "undefined") return null;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!warmupAudioContextRef.current) warmupAudioContextRef.current = new AudioContextClass();
    const context = warmupAudioContextRef.current;
    if (context.state === "suspended") context.resume().catch(() => {});
    return context;
  }

  function playPresenterTimerAlarm() {
    try {
      const context = ensureWarmupAudioContext();
      if (!context) return;
      const startedAt = context.currentTime;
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
      // The visual timer still reaches Time up when browser audio is blocked.
    }
  }

  function togglePresenterTimer() {
    if (timerRemaining <= 0) return;
    timerTouched.current = true;
    if (!timerRunning) {
      ensureWarmupAudioContext();
      timerDeadline.current = Date.now() + timerRemaining * 1000;
    } else {
      setTimerRemaining(countdownSeconds(timerDeadline.current));
      timerDeadline.current = 0;
    }
    setTimerRunning((current) => !current);
    setTimerControlVersion(version => version + 1);
  }

  function startReadingMode() {
    if (!readingEligible) return;
    setReadingModeActive(true);
    setReadingPhase("silent");
    setActiveReadingAssignment(null);
  }

  function shareReadingNow() {
    if (!readingModeActive) return;
    setReadingPhase("share");
  }

  function stopReadingMode() {
    setReadingModeActive(false);
    setReadingPhase("idle");
    setActiveReadingAssignment(null);
    setC2AnalysisStep(0);
    setC2RubricChecks({});
    setExamSolutionUnlocked(false);
    setShowC2TeacherInfo(false);
    setKnowledgeChecksVisible(true);
  }

  function selectKnowledgeSentence(number) {
    const next=activeKnowledgeSentence===number?0:number;
    setActiveKnowledgeSentence(next);
    if(translatableReading){
      const sentence=numberedKnowledgeSentences.find(row=>row.number===next);
      readingTranslation.select(sentence?{section:"reading",index:next-1,text:sentence.text,label:"sentence "+next}:null);
    }
  }

  function resetPresenterTimer() {
    timerDeadline.current = 0;
    timerTouched.current = true;
    setTimerMode("activity");
    setTimerRemaining(activityTimerMinutes * 60);
    setTimerRunning(false);
    setTimerControlVersion(version => version + 1);
  }

  function resetWarmupStudent() {
    resetPresenterTimer();
    setWarmupSupportOpen({});
    setWarmupAnswered({});
  }

  function applyCompactWarmup() {
    setWarmupQuestionCount(2);
  }

  function restoreStandardWarmup() {
    setWarmupQuestionCount(4);
  }

  function randomQuestion() {
    if (stage?.type !== "question-reveal" || stage.items.length < 2) return;
    let nextIndex = questionIndex;
    while (nextIndex === questionIndex) {
      nextIndex = Math.floor(Math.random() * stage.items.length);
    }
    setQuestionIndex(nextIndex);
    setShowQuestionSupport(false);
    setShowSpeakingHint(false);
    setShowSpeakingFeedback(false);
  }

  async function presentFullscreen() {
    setFocusMode(true);
    setFitMode("normal");
    setContentPageSize(0);
    setContentPage(0);
    try {
      if (!document.fullscreenElement) await presenterShellRef.current?.requestFullscreen?.();
    } catch {
      // Presentation view still fills the dynamic viewport when native fullscreen is blocked.
    }
  }

  useEffect(() => {
    function handleFullscreenChange() {
      if (document.fullscreenElement) return;
      setFocusMode(false);
      setFitMode("normal");
      setContentPageSize(0);
      setContentPage(0);
    }

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  useEffect(() => {
    if (stage?.type === "career-challenge" && stage.items.length) {
      setCareerChallengeIndex(Math.floor(Math.random() * stage.items.length));
    }
    setCareerStepIndex(0);
    setCareerAnswerVisible(false);
    setCareerMissionComplete(false);
    if (stage?.type === "scenario-challenge" && stage.items.length) {
      setScenarioIndex(Math.floor(Math.random() * stage.items.length));
    }
    setScenarioStepIndex(0);
    setScenarioAnswerVisible(false);
    setScenarioFinished(false);
  }, [stage?.id]);

  // Teacher may change the activity timer without losing the current career choice.
  useEffect(() => {
    setCareerCaseIndex(0);
    setCareerCaseSelections({});
    setCareerCaseModelsOpen({});
  }, [stage?.id, slide?.assignmentId]);

  useEffect(() => {
    setQuestionIndex(0);
    if (timerLesson.current !== slide.assignmentId) {
      stageTimers.current.clear();
      timerLesson.current = slide.assignmentId;
    }
    timerTouched.current = false;
    timerDeadline.current = 0;
    setShowQuestionSupport(false);
    setShowSpeakingHint(false);
    setShowSpeakingFeedback(false);
    setWarmupSupportOpen({});
    setWarmupAnswered({});
    setTimerRunning(false);
    setTimerControlVersion(version => version + 1);
    setFitMode("normal");
    setContentPage(0);
    setContentPageSize(0);
    setKnowledgeAnswersOpen({});
    setActiveKnowledgeSentence(0);
    setKnowledgeChecksVisible(false);
    setVocabChallengeMode(false);
    setVocabChallengeIndex(0);
    setShowVocabAnswer(false);
    setSelectedVocabOption(null);
    setReadingModeActive(false);
    setReadingPhase("idle");
    setActiveReadingAssignment(null);
    if (stage?.id === "warmup" && stage?.timingMode === "per-student") {
      setWarmupQuestionCount(4);
    }
    const previous = stageTimers.current.get(stage?.id) || recovery.current;
    recovery.current = null;
    if (previous?.stageId === stage?.id && Number.isFinite(previous.duration) && previous.duration > 0 &&
      Number.isFinite(previous.remaining) && previous.remaining >= 0) {
      const remaining = previous.running && Number.isFinite(previous.endsAt)
        ? countdownSeconds(previous.endsAt) : previous.remaining;
      timerTouched.current = true;
      timerDeadline.current = previous.running && remaining > 0 ? previous.endsAt : 0;
      setTimerMode(previous.mode || "activity");
      activityTimerMinutesRef.current = previous.duration / 60;
      setActivityTimerMinutes(previous.duration / 60);
      setTimerRemaining(remaining);
      setTimerRunning(Boolean(timerDeadline.current));
      return;
    }
    if (a2B1ActivityTimer) {
      setTimerMode("activity");
      if (stage?.variant === "interactive-warmup" || stage?.variant === "interactive-listening" || stage?.variant === "interactive-music") {
        const minutes = stage?.variant === "interactive-warmup" ? 10 : Number(stage?.suggestedMinutes || 6);
        activityTimerMinutesRef.current = minutes;
        setActivityTimerMinutes(minutes);
        setTimerRemaining(minutes * 60);
      } else {
        setTimerRemaining(activityTimerMinutesRef.current * 60);
      }
      return;
    }
    setTimerMode("stage");
    setTimerRemaining(stage?.suggestedMinutes ? stage.suggestedMinutes * 60 : 0);
  }, [slide?.assignmentId, stage?.id, stage?.variant, stage?.suggestedMinutes, stage?.timingMode, a2B1ActivityTimer]);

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

        if (viewportGrew && (fitMode !== "normal" || contentPageSize > 0)) {
          setFitMode("normal");
          setContentPageSize(0);
          setContentPage(0);
          return;
        }

        const overflow = node.scrollHeight > node.clientHeight + 6;
        if (!overflow) return;

        if (fitMode === "normal") {
          setFitMode("compact");
          return;
        }
        if (fitMode === "compact") {
          setFitMode("tight");
          return;
        }

        const paginatableTypes = new Set([
          "knowledge",
          "vocabulary",
          "grammar-check",
          "workbook-grammar",
          "b1-grammar",
          "b2-grammar",
          "c1-grammar",
          "correction-list",
          "flow",
          "workbook",
        ]);
        const canPaginate = paginatableTypes.has(stage?.type)
          && Array.isArray(stage?.items)
          && stage.items.length > 1;
        if (fitMode === "tight" && canPaginate && contentPageSize === 0) {
          setContentPageSize(Math.max(1, Math.ceil(stage.items.length / 2)));
          setContentPage(0);
        }
      });
    };

    const observer = new ResizeObserver(measure);
    observer.observe(node);
    measure();
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [stage?.id, stage?.type, stage?.items, fitMode, contentPageSize, contentPage, readingTranslation.open, readingTranslation.target?.text]);

  useEffect(()=>{
    if(!recoveryKey||!stage?.id)return;
    // Skip the initial render before the stage initialization has restored its timer.
    if(!recoveryInitialized.current){recoveryInitialized.current=true;return;}
    if(timerControlVersion===0)return;
    try{window.sessionStorage.setItem(recoveryKey,JSON.stringify({stageId:stage.id,duration:activityTimerMinutes*60,remaining:timerRemaining,running:timerRunning,endsAt:timerRunning?timerDeadline.current:null,mode:timerMode}));}catch{}
  },[recoveryKey,stage?.id,timerRemaining,timerRunning,activityTimerMinutes,timerControlVersion,timerMode]);

  useEffect(() => {
    if (!timerRunning) return undefined;
    const tick = () => setTimerRemaining(countdownSeconds(timerDeadline.current));
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [timerRunning, timerControlVersion]);

  useEffect(() => {
    if (!showPresenterTimer || !timerRunning || timerRemaining !== 0) return undefined;
    playPresenterTimerAlarm();

    setTimerRunning(false);
    return undefined;
  }, [
    showPresenterTimer,
    timerRemaining,
    timerRunning,
    warmupPerStudent,
    a2B1ActivityTimer,
    stages.length,
  ]);

  useEffect(() => () => {
    try {
      warmupAudioContextRef.current?.close?.();
    } catch {
      // Nothing to clean up when browser audio is unavailable.
    }
  }, []);

  usePresenterKeyboard({ scope: presenterShellRef, focus: toggleFocus, previous, next, first: () => goTo(0), last: () => goTo(stages.length - 1),
    blocked: annotations.whiteboard || reportOpen, preventNext: false });

  if (!stage) return null;

  const atStart = stageIndex === 0 && questionIndex === 0 && c2AnalysisStep === 0;
  const atEnd = stageIndex === stages.length - 1 && (stage.type !== "question-reveal" || questionIndex === stage.items.length - 1) && (stage.type !== "c2-analysis" || c2AnalysisStep === 2);
  const stagePhoto = getPresenterSlidePhoto(slide, stage);
  const lectureScene = lecturePage == null ? null : lectureScenes[lecturePage];
  const lectureStyle = lectureScene ? lectureLayout(lectureScene) : null;
  const activeQuestion = stage.type === "question-reveal" ? stage.items[questionIndex] : "";
  const activeQuestionLevel = stage.type === "question-reveal" && Array.isArray(stage.questionLevels)
    ? String(stage.questionLevels[questionIndex] || "")
    : "";
  const activeModel = getSpeakingQuestionModel(stage, activeQuestion);
  const activeCoaching = ["A2", "B1"].includes(presenterLevel) && stage.id === "questions"
    ? (Array.isArray(stage.coachingItems) ? stage.coachingItems[questionIndex] : null)
    : null;
  const directAnswerMode = stage.requiresQuestionModel || Boolean(activeModel);
  const b1CorrectionGuide = String(slide.course || "").toUpperCase() === "B1" && stage.id === "b1-grammar-check" && activeModel?.modelAnswerDe
    ? buildB1CorrectionTeacherGuide(activeQuestion, activeModel.modelAnswerDe)
    : [];
  const timerExpired = showPresenterTimer && timerRemaining === 0 && !timerRunning;
  const timerPresets = a2B1ActivityTimer
    ? (stage?.variant === "interactive-warmup" || stage?.variant === "interactive-listening"
      ? [...new Set([stage?.suggestedMinutes, 10, 7, 6, 5, 3, 2, 1, 0.5].filter(Boolean))] : A2_B1_ACTIVITY_TIMER_PRESETS)
    : [...new Set([stage.suggestedMinutes, 0.5, 1, 2, 3, 5, 10].filter(Boolean))];
  const warmupTimerTotalSeconds = Math.max(1, activityTimerMinutes * 60);
  const warmupTimerRatio = timerRemaining / warmupTimerTotalSeconds;
  const warmupCoachingPrompts = [
    { label: "Think", text: "Decide your main answer before you speak." },
    { label: "Build", text: "Turn it into one complete German sentence." },
    { label: "Add detail", text: "Give one reason, example or extra detail." },
    { label: "Check", text: "Check word order and the polite form." },
    { label: "Say it", text: "Answer clearly and naturally." },
  ];
  const warmupElapsedSeconds = Math.max(0, warmupTimerTotalSeconds - timerRemaining);
  const warmupCoachingIndex = Math.floor(warmupElapsedSeconds / 8) % warmupCoachingPrompts.length;
  const warmupCoachingPrompt = warmupCoachingPrompts[warmupCoachingIndex];
  const warmupBottomCue = timerRemaining <= 0
    ? "Time up · finish this turn"
    : !timerRunning
      ? "Ready"
      : warmupCoachingPrompt.label;
  const warmupBottomProgress = visibleWarmupQuestionCount
    ? `${visibleWarmupAnsweredCount}/${visibleWarmupQuestionCount} answered`
    : "";

  return (
    <div ref={presenterShellRef} className={`presenter-shell ${focusMode ? "is-presentation-mode" : ""} ${advancedDesign ? "advanced-classroom-shell" : ""}`} role="dialog" aria-modal="true" aria-label="Teaching slide presenter">
      <div data-focus-people={reportOpen || (focusPeople ?? Boolean(readingModeActive || warmupPerStudent || interactiveOpening))} className={`presenter-stage ${focusMode ? "is-focus-mode" : ""} ${focusMode && showPresenterTimer ? "presenter-has-focus-stage-timer" : ""} ${interactiveOpening ? "presenter-has-interactive-opening" : ""} ${isMusicVideoStage ? "presenter-has-music-video" : ""} ${isDay25ScenarioStage ? "presenter-has-day25-scenario" : ""} ${isDay19TabletLab ? "presenter-a2-day19-tablet-controls" : ""} ${stage?.examMode ? "is-c2-exam-mode" : ""} ${String(stage.title || "").length > 58 ? "presenter-title-long" : String(stage.title || "").length > 38 ? "presenter-title-medium" : ""}`}>
        {focusMode && showPresenterTimer ? (
          <div
            className={`presenter-focus-stage-timer ${timerExpired ? "is-expired" : ""}`}
            aria-label="Active stage timer"
          >
            <span>{a2B1ActivityTimer ? "Activity timer" : (stage?.title || "Stage")}</span>
            <strong>{formatTimer(timerRemaining)}</strong>
            <div className="presenter-focus-stage-timer-actions">
              {a2B1ActivityTimer ? timerPresets.map((minutes) => (
                <button
                  key={minutes}
                  type="button"
                  className={activityTimerMinutes === minutes ? "is-active" : ""}
                  aria-pressed={activityTimerMinutes === minutes}
                  onClick={() => setTimerMinutes(minutes, "activity")}
                >
                  {minutes < 1 ? `${minutes * 60}s` : `${minutes}m`}
                </button>
              )) : null}
              <button type="button" onClick={togglePresenterTimer} disabled={timerRemaining <= 0}>
                {timerRunning ? "Pause" : timerTouched.current && timerRemaining !== activityTimerMinutes * 60 ? "Resume" : "Start"}
              </button>
              <button type="button" onClick={addPresenterTime}>+30s</button>
                <button type="button" onClick={resetPresenterTimer}>Reset</button>
            </div>
          </div>
        ) : null}
        {focusMode && !isMusicVideoStage && classTimeState.durationSeconds > 0 ? (
          <div className={`presenter-focus-time ${classTimeState.expired ? "is-expired" : ""}`} aria-label="Class time remaining">
            <strong>{formatTimer(classTimeState.remainingSeconds)}</strong>
            <span>{classTimeState.expired ? "Time up" : "left"}</span>
          </div>
        ) : null}
        {focusMode && warmupPerStudent && a2B1ActivityTimer ? (
          <div
            className={`presenter-warmup-bottom-timer ${timerRemaining <= 20 && timerRunning ? "is-ending" : ""} ${timerExpired ? "is-expired" : ""}`}
            aria-live="polite"
            aria-label="Warm-up time remaining"
          >
            <span className="presenter-warmup-bottom-label">Warm-up</span>
            <strong>{formatTimer(timerRemaining)}</strong>
            <span className="presenter-warmup-bottom-cue">{warmupBottomCue}</span>
            <span className="presenter-warmup-bottom-progress">{warmupBottomProgress}</span>
          </div>
        ) : null}
        {focusMode ? (
          <PresenterControls focus peopleOpen={focusPeople ?? Boolean(readingModeActive || warmupPerStudent || interactiveOpening)} onTogglePeople={() => setFocusPeople(!(focusPeople ?? Boolean(readingModeActive || warmupPerStudent || interactiveOpening)))} dockAnnotations annotations={annotations} index={stageIndex} total={stages.length} atStart={atStart} atEnd={atEnd}
            onPrevious={previous} onNext={next} onRestore={toggleFocus} onReport={() => setReportOpen(true)} nextLabel={stage.type === "c2-analysis" && c2AnalysisStep < 2 ? (c2AnalysisStep === 0 ? "Check →" : "Decide →") : stage.type === "question-reveal" && questionIndex < stage.items.length - 1 ? "Next question →" : "Next slide →"} />
        ) : null}
        <header className={`presenter-topbar ${advancedDesign && !advancedToolsOpen ? "advanced-tools-collapsed" : ""}`}>
          <div>
            <span className="presenter-kicker">{stage.kicker}</span>
            <span className="presenter-lesson-label">{slide.course} · {slide.day}</span>
            {advancedDesign && <button type="button" className="advanced-tools-toggle" aria-expanded={advancedToolsOpen} onClick={() => setAdvancedToolsOpen(value => !value)}>{advancedToolsOpen ? "Hide teacher tools" : "Teacher tools"}</button>}
          </div>

          <PresenterSessionTimer
            slide={slide}
            stage={stage}
            onTimeStateChange={setClassTimeState}
            toolbarActions={<PresenterActions onPresent={presentFullscreen} onExit={onExit} onReport={() => setReportOpen(true)} />}
          />

          <div className="presenter-v2-tools">
            <PresenterStageJump stages={stages} index={stageIndex} onChange={goTo} />

              {showPresenterTimer && <div className={`presenter-timer ${timerExpired ? "presenter-timer-expired" : ""}`}>
                <span className="presenter-timer-mode">Activity timer</span>
                <strong>{formatTimer(timerRemaining)}</strong>
                <div className="presenter-timer-presets" role="group" aria-label="Activity timer duration">
                  {timerPresets.map((minutes) => (
                    <button
                      key={minutes}
                      type="button"
                      className={a2B1ActivityTimer && activityTimerMinutes === minutes ? "is-active" : ""}
                      aria-pressed={a2B1ActivityTimer ? activityTimerMinutes === minutes : undefined}
                      onClick={() => setTimerMinutes(minutes, a2B1ActivityTimer ? "activity" : "stage")}
                    >
                      {minutes < 1 ? `${minutes * 60}s` : `${minutes}m`}
                    </button>
                  ))}
                </div>
                <button type="button" onClick={togglePresenterTimer} disabled={timerRemaining <= 0}>
                  {timerRunning ? "Pause" : timerTouched.current && timerRemaining !== activityTimerMinutes * 60 ? "Resume" : "Start"}
                </button>
                <button type="button" onClick={addPresenterTime}>+30s</button>
                <button type="button" onClick={resetPresenterTimer}>Reset</button>
              </div>}
          </div>

        </header>

        <PresenterStudentPicker
            reportOpen={reportOpen} onReportClose={() => setReportOpen(false)}
            responseContext={{ question: activeQuestion || stage.title, stageId: stage.id }}
          slide={slide}
          onRosterCountChange={setRosterCount}
          onPresentationRosterChange={setPresentationRoster}
          onOrientationClassChange={a1Orientation ? setOrientationClass : undefined}
          responseTimerEnabled={!warmupPerStudent}
          readingShare={readingEligible ? {
            active: readingModeActive,
            phase: readingPhase,
            text: stage.textDe,
            level: presenterLevel,
            stageId: stage.id,
            signature: `${slide.assignmentId || slide.id || "lesson"}:${stage.id}`,
          } : null}
          onReadingAssignmentChange={setActiveReadingAssignment}
        />

        <main ref={contentRef} className={`presenter-content presenter-content-${stage.type} presenter-stage-${stage.id} presenter-fit-${fitMode} ${a1Orientation ? "a1-classroom-orientation" : ""} ${interactiveOpening ? "presenter-content-interactive" : ""} ${isMusicVideoStage ? "presenter-content-music-video" : ""} ${isDay25ScenarioStage ? "presenter-content-day25-scenario" : ""} ${stagePhoto ? `presenter-has-photo presenter-photo-${stagePhoto.density}` : ""}`}>
          {stagePhoto ? (
            <figure className="presenter-slide-photo" aria-hidden="true">
              <img src={stagePhoto.src} alt="" width="640" height="420" loading="lazy" decoding="async" draggable="false" />
            </figure>
          ) : null}
          {contentPageCount > 1 ? (
            <div className="presenter-content-pager" aria-label="Slide content pages">
              <span>{contentPage + 1}/{contentPageCount}</span>
              <button type="button" onClick={() => setContentPage((page) => Math.max(0, page - 1))} disabled={contentPage === 0}>Previous</button>
              <button type="button" onClick={() => setContentPage((page) => Math.min(contentPageCount - 1, page + 1))} disabled={contentPage >= contentPageCount - 1}>Next</button>
            </div>
          ) : null}
          {!focusMode && stage.teacherPurpose && presenterLevel === "C2" ? (
            <details
              className="presenter-c2-teacher-info"
              open={showC2TeacherInfo}
              onToggle={(event) => setShowC2TeacherInfo(event.currentTarget.open)}
            >
              <summary>Lehrerinfo</summary>
              <div className="presenter-c2-teacher-info-grid">
                <p><strong>Schülerfokus</strong><span>{stage.teacherPurpose.student}</span></p>
                <p><strong>Lehrerfokus</strong><span>{stage.teacherPurpose.teacher}</span></p>
                {stage.id === "intro" && slide.teacherSupport?.lessonObjectiveEn ? (
                  <p><strong>Teacher objective</strong><span>{slide.teacherSupport.lessonObjectiveEn}</span></p>
                ) : null}
                {stage.application?.teacherHint ? (
                  <p><strong>Hinweis zur Aufgabe</strong><span>{stage.application.teacherHint}</span></p>
                ) : null}
                {stage.id === "intro" && stage.studentReference ? (
                  <p><strong>Curriculum</strong><span>{stage.studentReference.courseBookLabel} · {stage.studentReference.title} · {stage.studentReference.statusLabel}</span></p>
                ) : null}
              </div>
            </details>
          ) : !focusMode && stage.teacherPurpose ? (
            <aside className="presenter-teacher-purpose" aria-label="Teacher purpose">
              <div>
                <strong>Student</strong>
                <span>{stage.teacherPurpose.student}</span>
              </div>
              <div>
                <strong>Teacher</strong>
                <span>{stage.teacherPurpose.teacher}</span>
              </div>
            </aside>
          ) : null}
          {advancedDesign && stage.type !== "video-export" && lectureScenes.length > 0 && <div className="advanced-lecture-switch"><button type="button" aria-pressed={lecturePage != null} onClick={() => setLecturePage(value => value == null ? 0 : null)}>{lecturePage == null ? "Teach full lesson" : "Back to interactive slide"}</button>{lectureScene && <><button type="button" onClick={() => setLecturePage(i => Math.max(0,i-1))} disabled={lecturePage===0}>←</button><span>{lecturePage+1} / {lectureScenes.length}</span><button type="button" onClick={() => setLecturePage(i => Math.min(lectureScenes.length-1,i+1))} disabled={lecturePage===lectureScenes.length-1}>→</button></>}</div>}
          {lectureScene && stage.type !== "video-export" ? <section className="advanced-classroom-lecture" style={{"--lecture-accent":"#"+lectureStyle.accent,"--lecture-fill":"#"+lectureStyle.fill}} lang="de"><small>FALOWEN · {slide.course} · {slide.day} · {lectureStyle.label}</small><h1>{lectureScene.title}</h1>{lectureStyle.rows.map((row,i)=><article key={i}><strong>{row.label}</strong><p>{row.text}</p></article>)}</section> : stage.type === "video-export" ? <TeachingVideoExport key={slide.id} slide={slide} stages={teachingStages} /> : stage.type === "classroom-game" ? <ClassroomGame key={stage.game.id} game={stage.game}/> : stage.type === "a1-day2" ? (
            <A1Day2TeachingStage key={stage.id} step={stage.step} />
          ) : ["b1-goethe-practice", "a2-curriculum-practice"].includes(stage.type) ? (
            <section className="presenter-knowledge" lang="de">
              <h1>{stage.title}</h1>
              {stage.focus && <p>{stage.focus}</p>}
              <div className="presenter-workbook-list">
                {stage.items.map(task => <article key={task.label}>
                  <strong>{task.label}</strong><p>{task.prompt}</p>
                </article>)}
              </div>
              {stage.listening && !focusMode && (
                <details>
                  <summary>Hörtext und Lösungen · Lehrkraft</summary>
                  <p>{stage.listening.script}</p>
                  <ol>{stage.listening.answers.map(answer => <li key={answer}>{answer}</li>)}</ol>
                </details>
              )}
              {stage.url && <a href={stage.url} target="_blank" rel="noreferrer">Goethe-Institut · Modellsatz und Audio</a>}
            </section>
          ) : stage.type === "teacher-lecture" ? (
            <section aria-label="Teacher lecture video" style={{width:"min(100%,1000px)",margin:"auto",display:"grid",gap:"16px"}}>
              <h1>{stage.title}</h1>
              <p>Lehrervideo · Hör zu und notiere zwei neue Ausdrücke.</p>
              <div style={{width:"100%",aspectRatio:"16 / 9",borderRadius:"16px",overflow:"hidden",background:"#0f274a"}}>
                <iframe
                  title={stage.title}
                  src={`https://www.youtube-nocookie.com/embed/${stage.videoId}`}
                  style={{width:"100%",height:"100%",border:"0"}}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
              <a href={`https://www.youtube.com/watch?v=${stage.videoId}`} target="_blank" rel="noopener noreferrer">Lehrervideo auf YouTube öffnen</a>
            </section>
          ) : a1Orientation && ["numbered-list", "task"].includes(stage.type) ? (
            <section className="a1-day6-page">
              <span className="a1-day6-eyebrow">{stage.kicker}</span>
              <h1>{stage.title}</h1>
              {stage.id === "orientation-2" ? <div style={{display:"grid",gridTemplateColumns:"minmax(100px, 25%) 1fr",gap:"clamp(12px, 2vw, 28px)",alignItems:"center"}}><img src={orientationPublicTeam[orientationTeamIndex].image} alt={orientationPublicTeam[orientationTeamIndex].name} style={{width:"100%",maxHeight:"28vh",objectFit:"contain",borderRadius:16}}/><div><h2>{orientationPublicTeam[orientationTeamIndex].name}</h2><strong>{orientationPublicTeam[orientationTeamIndex].role}</strong><p style={{fontSize:"clamp(14px, 1.5vw, 22px)"}}>{orientationPublicTeam[orientationTeamIndex].bio}</p><button type="button" onClick={() => setOrientationTeamIndex(i => Math.max(0,i-1))} disabled={orientationTeamIndex===0}>Previous</button> {orientationTeamIndex+1}/{orientationPublicTeam.length} <button type="button" onClick={() => setOrientationTeamIndex(i => Math.min(orientationPublicTeam.length-1,i+1))} disabled={orientationTeamIndex===orientationPublicTeam.length-1}>Next</button></div></div> : stage.id === "orientation-3" ? <div><h2>{orientationClass?.names?.[orientationStudentIndex] || "Select a class to introduce students"}</h2><A1ClassroomCards items={stage.items} ordered/><button type="button" onClick={() => setOrientationStudentIndex(i => Math.max(0,i-1))} disabled={orientationStudentIndex===0}>Previous student</button> <button type="button" onClick={() => setOrientationStudentIndex(i => Math.min((orientationClass?.names?.length || 1)-1,i+1))} disabled={orientationStudentIndex+1 >= (orientationClass?.names?.length || 0)}>Next student</button></div> : stage.id === "orientation-6" ? <A1ClassroomCards items={[
                "Class: " + (orientationClass?.name || "Select your class"),
                "Start date: " + (orientationClass?.startDate || "Not yet scheduled"),
                "End date: " + (orientationClass?.endDate || "Not yet scheduled"),
                "Weekly timetable: " + (orientationClass?.schedule || "Not yet scheduled"),
                "Time zone: " + (orientationClass?.timezone || "Not yet scheduled"),
                "Class members: " + (orientationClass?.count ?? "Loading or not selected"),
              ]} /> : stage.type === "task"
                ? <p className="presenter-task">{stage.body}</p>
                : <A1ClassroomCards items={stage.items} ordered />}
              {stage.id === "orientation-2" && <a href="https://www.falowen.app" target="_blank" rel="noreferrer">Open Falowen website</a>}
              {stage.id === "orientation-7" && <a href="https://www.falowen.app/campus" target="_blank" rel="noreferrer">Open student Campus</a>}
            </section>
          ) : stage.type === "intro" ? (
            <>
              {stage.skillTarget ? (
                <div className="presenter-c2-skill-target">
                  <span>{stage.progressionLabel || "C2-Fokus"}</span>
                  <strong>Heute trainieren wir: {stage.skillTarget}</strong>
                </div>
              ) : null}
              <h1>{stage.title}</h1>
              {stage.topic ? <p className="presenter-topic">{stage.topic}</p> : null}
              {stage.objective ? <p className="presenter-objective">{stage.objective}</p> : null}
              {stage.duration ? <p className="presenter-duration">{stage.duration}</p> : null}
              {stage.studentReference && presenterLevel !== "C2" ? (
                <section className={`presenter-student-reference is-${stage.studentReference.status}`}>
                  <div>
                    <span>Student lesson</span>
                    <strong>{stage.studentReference.courseBookLabel} · {stage.studentReference.title}</strong>
                  </div>
                  <div className="presenter-student-reference-status">
                    <strong>{stage.studentReference.statusLabel}</strong>
                    <small>{stage.studentReference.canonicalId}</small>
                  </div>
                  <p>{stage.studentReference.note}</p>
                </section>
              ) : null}
              {lessonContract && presenterLevel !== "C2" ? (
                <section className="presenter-workbook-contract" aria-label="Workbook lesson contract">
                  <div className="presenter-workbook-contract-heading">
                    <span>Workbook contract</span>
                    <strong>{lessonContract.assignmentKey}</strong>
                  </div>
                  <div className="presenter-workbook-contract-grid">
                    <p><b>Submit</b><span>{lessonContract.teacherContract.submission}</span></p>
                    <p><b>Sprechen</b><span>{lessonContract.teacherContract.speaking}</span></p>
                    <p><b>Schreiben</b><span>{lessonContract.teacherContract.writing}</span></p>
                    <p><b>Teil 4</b><span>{lessonContract.teacherContract.part4}</span></p>
                  </div>
                </section>
              ) : null}
            </>
          ) : stage.type === "swahili-song" ? (
            <SwahiliSlideMusic key={stage.audio.id} track={stage.audio} />
          ) : isLessonMusicStage ? (
            <LessonSongStage key={`${slide.assignmentId}:${stage.id}`} song={{ ...stage.song, objectKey: stage.song.audioKey }} mode={stage.mode === "speaking" ? "speak" : stage.mode} />
          ) : isMusicVideoStage ? (
            <MusicVideoStage music={stage.musicVideo} />
          ) : isMusicReadingStage ? (
            <MusicReadingStage key={`${slide.assignmentId}:${stage.id}`} music={stage.musicReading} />
          ) : interactiveOpening ? (
            <InteractiveLessonOpening key={`${slide.assignmentId}:${stage.id}`} stage={stage} slide={slide} />
          ) : stage.type === "scenario-challenge" ? (
            <section className="presenter-career-challenge" aria-label="Teacher-led scenario challenge">
              <div className="presenter-career-challenge-heading">
                <span>{stage.kicker}</span>
                <h1>{stage.title}</h1>
                <p>Sprich mit der Zielstruktur: <strong>{stage.grammar}</strong></p>
              </div>
              {activeScenario ? (
                <>
                  <div className="presenter-career-hero">
                    <span className="presenter-career-emoji" role="img" aria-label="Scenario icon">{activeScenario.icon}</span>
                    <div>
                      <span className="presenter-career-eyebrow">DEINE ZUFÄLLIGE SITUATION</span>
                      <h2>{activeScenario.label}</h2>
                      <p>{activeScenario.context}</p>
                    </div>
                  </div>
                  <div className="presenter-career-roadmap" aria-label="Challenge progress">
                    {scenarioSteps.map((item, index) => (
                      <div key={item.actionDe} className={`presenter-career-milestone ${index === scenarioStepIndex ? "is-current" : ""} ${index < scenarioStepIndex || scenarioFinished ? "is-complete" : ""}`}>
                        <span>{index < scenarioStepIndex || scenarioFinished ? "✓" : index + 1}</span>
                        <strong>{item.actionDe}</strong>
                      </div>
                    ))}
                  </div>
                  {scenarioFinished ? (
                    <div className="presenter-career-completion" role="status">
                      <span aria-hidden="true">🏆</span>
                      <h2>Mission geschafft!</h2>
                      <p>Drei Antworten wurden besprochen. Wähle jetzt eine neue Situation.</p>
                    </div>
                  ) : activeScenarioStep ? (
                    <div className="presenter-career-question">
                      <span className="presenter-career-eyebrow">SCHRITT {scenarioStepIndex + 1} VON {scenarioSteps.length} · MÜNDLICHE ANTWORT</span>
                      <h2>{activeScenarioStep.questionDe}</h2>
                      {scenarioAnswerVisible ? (
                        <div className="presenter-career-model" role="status">
                          <span>Mögliche Modellantwort</span>
                          <strong>{activeScenarioStep.modelDe}</strong>
                          <small>Andere richtige Antworten sind möglich.</small>
                        </div>
                      ) : (
                        <p className="presenter-career-waiting">Pick student: Lernende antworten zuerst laut. Die Modellantwort bleibt verborgen.</p>
                      )}
                    </div>
                  ) : null}
                  <div className="presenter-career-controls">
                    <button type="button" className="presenter-career-new" onClick={newRandomScenario}>↻ Neue zufällige Situation</button>
                    {!scenarioFinished && activeScenarioStep ? (
                      <>
                        <button type="button" className="presenter-career-reveal" onClick={() => setScenarioAnswerVisible((current) => !current)}>
                          {scenarioAnswerVisible ? "Modellantwort verbergen" : "Modellantwort zeigen"}
                        </button>
                        <button type="button" className="presenter-career-next" onClick={nextScenarioStep}>
                          {scenarioStepIndex === scenarioSteps.length - 1 ? "Mission abschließen ✓" : "Nächster Schritt →"}
                        </button>
                      </>
                    ) : null}
                  </div>
                </>
              ) : null}
              <p className="presenter-career-teacher-note">Nur für die Lehrkraft: Bildschirm teilen, Pick student nutzen, Antworten anhören und die Modellantwort bei Bedarf zeigen. Kein Schülerzugang und keine automatische Bewertung.</p>
            </section>
          ) : stage.type === "career-challenge" ? (
            <section className="presenter-career-challenge" aria-label="Teacher-led random career activity">
              <div className="presenter-career-challenge-heading">
                <span>{stage.kicker}</span>
                <h1>{stage.title}</h1>
                <p>Ich mache etwas, <strong>um ... zu + Infinitiv</strong>.</p>
              </div>
              {activeCareer ? (
                <>
                  <div className="presenter-career-hero">
                    <span className="presenter-career-emoji" role="img" aria-label="Career icon">{activeCareer.icon}</span>
                    <div>
                      <span className="presenter-career-eyebrow">DEIN ZUFÄLLIGER BERUF</span>
                      <h2>{activeCareer.careerDe}</h2>
                      <p>Was machst du, um diesen Beruf zu erreichen?</p>
                    </div>
                  </div>
                  <div className="presenter-career-roadmap" aria-label="Career roadmap progress">
                    {careerSteps.map((item, index) => (
                      <div
                        key={item.actionDe}
                        className={`presenter-career-milestone ${index === careerStepIndex ? "is-current" : ""} ${index < careerStepIndex || careerMissionComplete ? "is-complete" : ""}`}
                        aria-current={index === careerStepIndex && !careerMissionComplete ? "step" : undefined}
                      >
                        <span>{index < careerStepIndex || careerMissionComplete ? "✓" : index + 1}</span>
                        <strong>{item.actionDe}</strong>
                      </div>
                    ))}
                  </div>
                  {careerMissionComplete ? (
                    <div className="presenter-career-completion" role="status">
                      <span aria-hidden="true">🏆</span>
                      <h2>Mission geschafft!</h2>
                      <p>Drei Karriereschritte wurden mündlich besprochen. Wähle jetzt einen neuen Beruf.</p>
                    </div>
                  ) : activeCareerStep ? (
                    <div className="presenter-career-question">
                      <span className="presenter-career-eyebrow">SCHRITT {careerStepIndex + 1} VON {careerSteps.length} · MÜNDLICHE ANTWORT</span>
                      <h2>{activeCareerStep.questionDe}</h2>
                      <p>Antworte mit <strong>um ... zu</strong>. Beispielmuster: „Ich ..., um ... zu ...“</p>
                      {careerAnswerVisible ? (
                        <div className="presenter-career-model" role="status">
                          <span>Mögliche Modellantwort</span>
                          <strong>{activeCareerStep.modelDe}</strong>
                          <small>Andere richtige Antworten sind möglich.</small>
                        </div>
                      ) : (
                        <p className="presenter-career-waiting">Die Lernenden antworten zuerst laut. Die Modellantwort bleibt verborgen.</p>
                      )}
                    </div>
                  ) : null}
                  <div className="presenter-career-controls">
                    <button type="button" className="presenter-career-new" onClick={newRandomCareer}>
                      ↻ Neuer zufälliger Beruf
                    </button>
                    {!careerMissionComplete && activeCareerStep ? (
                      <>
                        <button type="button" className="presenter-career-reveal" onClick={() => setCareerAnswerVisible((current) => !current)}>
                          {careerAnswerVisible ? "Modellantwort verbergen" : "Modellantwort zeigen"}
                        </button>
                        <button type="button" className="presenter-career-next" onClick={advanceCareerStep}>
                          {careerStepIndex === careerSteps.length - 1 ? "Mission abschließen ✓" : "Nächster Schritt →"}
                        </button>
                      </>
                    ) : null}
                  </div>
                </>
              ) : null}
              <p className="presenter-career-teacher-note">Nur für die Lehrkraft: Bildschirm teilen, Frage stellen, Antworten anhören und die Modellantwort bei Bedarf zeigen. Kein Schülerzugang und keine automatische Bewertung.</p>
            </section>
          ) : stage.type === "b1-workbook-presentation" ? (
            <B1WorkbookPresentation key={`${slide.id}:${stage.id}`} stage={stage} assignmentId={slide.assignmentId} timerRemaining={timerRemaining} timerRunning={timerRunning} timerDurationSeconds={activityTimerMinutes * 60} timerControlVersion={timerControlVersion} presentationSessions={presentationSessionsRef.current} rosterCount={presentationRoster?.classIds?.includes(recoveryContext?.classId) ? presentationRoster.count : undefined}/>
          ) : stage.type === "workbook-presentation" ? (
            <A2WorkbookPresentation key={`${slide.id}:${stage.id}`} stage={stage} assignmentId={slide.assignmentId} timerRemaining={timerRemaining} timerRunning={timerRunning} timerDurationSeconds={activityTimerMinutes * 60} timerControlVersion={timerControlVersion} presentationSessions={presentationSessionsRef.current} rosterCount={presentationRoster?.classIds?.includes(recoveryContext?.classId) ? presentationRoster.count : undefined}/>
          ) : (stage.variant === "a2-application-lab" || stage.variant === "b1-application-lab") ? (
            <A2ApplicationLab key={`${slide.assignmentId}:${stage.id}`} lab={stage.lab} level={presenterLevel} />
          ) : (stage.type === "grammar-check" || stage.type === "common-mistakes" || stage.type === "workbook-grammar") ? (
            <section key={`${slide.assignmentId}:${stage.id}`} className="presenter-grammar-check">
              <div className="presenter-grammar-check-heading">
                <span>{stage.kicker}</span>
                <h1>{stage.title}</h1>
                {stage.instruction ? <p>{stage.instruction}</p> : null}
              </div>
              {stage.grammarTeacherNote && (
                <details className="presenter-grammar-teacher-note" key={stage.id}>
                  <summary>Erklärung &amp; Satzbau · {stage.grammarTeacherNote[0]}</summary>
                  <p>{stage.grammarTeacherNote[1]}</p>
                  <p className="presenter-grammar-teacher-example"><strong>Beispiel:</strong> {stage.grammarTeacherNote[2]}</p>
                  <A2GrammarTools assignmentId={slide.assignmentId} stage={stage} />
                </details>
              )}
              <div className="presenter-grammar-check-grid">
                {presenterItems.map((item, index) => (
                  <article key={item.id || index} className="presenter-grammar-check-card">
                    <span className="presenter-grammar-check-label">{item.label || String(index + 1)}</span>
                    <p className="presenter-grammar-check-prompt">{item.prompt}</p>
                    {item.example ? <blockquote>{item.example}</blockquote> : null}
                    {item.answer ? (
                      <details>
                        <summary>{item.revealLabel || (stage.type === "grammar-check" ? "Teacher answer anzeigen" : "Lösung zeigen")}</summary>
                        <div className="presenter-grammar-check-answer">
                          <strong>{item.answerLabel || "Teacher key"}</strong>
                          <p>{item.answer}</p>
                          {item.note ? <small>{item.note}</small> : null}
                        </div>
                      </details>
                    ) : null}
                  </article>
                ))}
              </div>
            </section>
          ) : stage.type === "b2-grammar" ? (
            <section className="presenter-b2-grammar">
              <div className="presenter-b2-grammar-heading">
                <span>{stage.kicker}</span>
                <h1>{stage.title}</h1>
                <p>German first. Use the short English note only to confirm the logical function of the structure.</p>
              </div>
              {b2CoreTeaching ? <section data-b2-core-teaching={b2CoreTeaching.number} className="presenter-b2-grammar-support">
                <h2>Kapitel {b2CoreTeaching.number} · {b2CoreTeaching.topic}</h2>
                <p><strong>{b2CoreTeaching.grammar}</strong> – {b2CoreTeaching.explanation}</p>
                <p><strong>Beispiel:</strong> {b2CoreTeaching.example}</p>
                <p><strong>Satztraining:</strong> {b2CoreTeaching.exercise}</p>
                <PresenterAnswerReveal key={stage.id} hint={b2CoreTeaching.grammar} model={b2CoreTeaching.solution} />
                <details><summary>Wortschatz, Sprechen und Schreiben</summary>
                  <ul>{b2CoreTeaching.vocabulary.map(term => <li key={term}>{term}</li>)}</ul>
                  <p><strong>{b2CoreTeaching.question}</strong></p>
                  <ul>{b2CoreTeaching.ideas.map(idea => <li key={idea}>{idea}</li>)}</ul>
                  <p>{b2CoreTeaching.writing}</p>
                  <p>{b2CoreTeaching.summary}</p>
                </details>
              </section> : null}
              <div className="presenter-b2-grammar-rules">
                {presenterItems.map((item, index) => (
                  <article key={item + index}>
                    <span>{index + 1}</span>
                    <p>{item}</p>
                  </article>
                ))}
              </div>
              {stage.supportEn ? (
                <aside className="presenter-b2-grammar-support">
                  <strong>Brief English support</strong>
                  <p>{stage.supportEn}</p>
                </aside>
              ) : null}
              {stage.attentionEn ? (
                <aside className="presenter-b2-grammar-attention">
                  <strong>Watch out</strong>
                  <p>{stage.attentionEn}</p>
                </aside>
              ) : null}
              {Array.isArray(stage.modelItems) && stage.modelItems.length ? (
                <details className="presenter-advanced-models">
                  <summary>2 Modellsätze anzeigen</summary>
                  <ul>{stage.modelItems.map((item) => <li key={item}>{item}</li>)}</ul>
                </details>
              ) : null}
            </section>
          ) : stage.type === "c1-grammar" ? (
            <section className="presenter-c1-grammar">
              <div className="presenter-c1-grammar-heading">
                <span>{stage.kicker}</span>
                <h1>{stage.title}</h1>
                <p>Deutsch bleibt die Hauptsprache. Die englische Notiz klärt nur die Funktion der schwierigen Struktur.</p>
              </div>
              <div className="presenter-c1-grammar-rules">
                {presenterItems.map((item, index) => (
                  <article key={item + index}>
                    <span>{index + 1}</span>
                    <p>{item}</p>
                  </article>
                ))}
              </div>
              {stage.supportEn ? (
                <aside className="presenter-c1-grammar-support">
                  <strong>Brief English support</strong>
                  <p>{stage.supportEn}</p>
                </aside>
              ) : null}
              {stage.attentionDe ? (
                <aside className="presenter-c1-grammar-attention">
                  <strong>Achtung</strong>
                  <p>{stage.attentionDe}</p>
                </aside>
              ) : null}
              {Array.isArray(stage.modelItems) && stage.modelItems.length ? (
                <details className="presenter-advanced-models">
                  <summary>2 Modellsätze anzeigen</summary>
                  <ul>{stage.modelItems.map((item) => <li key={item}>{item}</li>)}</ul>
                </details>
              ) : null}
            </section>
          ) : stage.type === "c2-grammar" ? (
            <section className="presenter-c2-grammar">
              <div className="presenter-c2-grammar-heading">
                <span>{stage.kicker}</span>
                <h1>{stage.title}</h1>
                <p className="presenter-c2-grammar-skill">
                  <strong>Heute trainieren wir:</strong> {stage.skillTarget || "Die Zielstruktur kontrolliert und funktional einsetzen."}
                </p>
              </div>
              <C2GrammarTeaching day={slide.dayNumber} compact />
              <details className="presenter-advanced-models"><summary>Weitere Beispiele aus der Lektion</summary>
              <div className="presenter-c2-grammar-rules">
                {presenterItems.map((item, index) => (
                  <article key={item + index}>
                    <span>{index + 1}</span>
                    <p>{item}</p>
                  </article>
                ))}
              </div>
              </details>
              {stage.application ? (
                <article className="presenter-c2-grammar-application">
                  <span className="presenter-c2-grammar-application-label">AUFTRAG</span>
                  <h2>{stage.application.title || "Jetzt anwenden"}</h2>
                  <p className="presenter-c2-grammar-application-intro">{stage.application.instruction}</p>
                  {stage.application.prompt ? (
                    <div className="presenter-c2-grammar-prompt">
                      <span>AUSGANGSSATZ</span>
                      <blockquote>{stage.application.prompt}</blockquote>
                    </div>
                  ) : null}
                  <div className="presenter-c2-grammar-task">
                    <strong>Deine Aufgabe</strong>
                    <p>{stage.application.task}</p>
                  </div>
                  {stage.application.answer ? (
                    stage.examMode && !examSolutionUnlocked ? (
                      <button
                        type="button"
                        className="presenter-c2-exam-unlock"
                        onClick={() => setExamSolutionUnlocked(true)}
                      >
                        Antwort abgeschlossen · Musterlösung freigeben
                      </button>
                    ) : (
                      <details className="presenter-advanced-models presenter-c2-solution">
                        <summary>Musterlösung nach der Antwort</summary>
                        <p>{stage.application.answer}</p>
                      </details>
                    )
                  ) : null}
                </article>
              ) : null}
              {Array.isArray(stage.modelItems) && stage.modelItems.length ? (
                <details className="presenter-advanced-models">
                  <summary>Modellsätze vergleichen</summary>
                  <ul>{stage.modelItems.slice(0, 2).map((item) => <li key={item}>{item}</li>)}</ul>
                </details>
              ) : null}
            </section>
          ) : stage.type === "b1-grammar" ? (
            <section className="presenter-b1-grammar">
              <div className="presenter-b1-grammar-heading">
                <span>{stage.kicker}</span>
                <h1>{stage.title}</h1>
                <p>Short English support for the rule. Keep the German examples as the main language.</p>
              </div>
              <div className="presenter-b1-grammar-grid">
                {presenterItems.map((item, index) => (
                  <article key={(item.label || "rule") + index} className="presenter-b1-grammar-card">
                    <strong>{item.label || `Rule ${index + 1}`}</strong>
                    <p>{item.supportEn}</p>
                    {item.attentionEn ? (
                      <small><b>Watch out:</b> {item.attentionEn}</small>
                    ) : null}
                  </article>
                ))}
              </div>
            </section>
          ) : stage.type === "knowledge" ? (
            <section className={`presenter-knowledge${translatableReading ? " has-saved-translations" : ""}`}>
              <div className="presenter-knowledge-heading">
                <span>{stage.kicker || "Wissensimpuls"}</span>
                <h1>{stage.title}</h1>
                {stage.instruction ? <p>{stage.instruction}</p> : null}
              </div>
              {readingEligible ? (
                <div className="presenter-reading-mode-controls">
                  <button type="button" onClick={startReadingMode}>
                    {readingModeActive ? "Restart reading mode" : "Start reading mode"}
                  </button>
                  {readingModeActive && readingPhase === "silent" ? (
                    <button type="button" className="is-secondary" onClick={shareReadingNow}>Share reading</button>
                  ) : null}
                  {readingModeActive ? (
                    <button type="button" className="is-secondary" onClick={stopReadingMode}>End reading mode</button>
                  ) : null}
                  <span>
                    Use the Activity timer for silent reading, then share the text when you are ready.
                  </span>
                </div>
              ) : null}

              {readingModeActive && readingPhase === "share" ? (
                activeReadingAssignment ? (
                  <article className="presenter-reading-current">
                    <div className="presenter-reading-current-roles">
                      <span><b>Reader</b> {activeReadingAssignment.reader?.name}</span>
                      {activeReadingAssignment.listener ? (
                        <span><b>Listener check</b> {activeReadingAssignment.listener.name}</span>
                      ) : null}
                    </div>
                    <strong>{activeReadingAssignment.chunk?.label}</strong>
                    <p>{activeReadingAssignment.chunk?.text}</p>
                    {activeReadingAssignment.listener ? (
                      <aside>
                        <b>After the reader:</b> {activeReadingAssignment.listenerQuestion}
                      </aside>
                    ) : null}
                    <details>
                      <summary>Show full text</summary>
                      <p className="presenter-knowledge-numbered-text is-compact">
                        {numberedKnowledgeSentences.map(({ number, text }) => (
                          <span
                            key={`${number}-${text}`}
                            className={`presenter-knowledge-inline-sentence${activeKnowledgeSentence === number ? " is-active" : ""}`}
                      >
                            <button
                              type="button"
                              className="presenter-knowledge-inline-number"
                              aria-pressed={activeKnowledgeSentence === number}
                              aria-label={`Highlight sentence ${number}`}
                              onClick={() => selectKnowledgeSentence(number)}
                            >
                              {number}.
                            </button>{" "}{translatableReading ? <InlineReadingTranslations text={text} level={presenterLevel} day={presenterReadingDay} assignmentId={slide.assignmentId} /> : text}
                      </span>
                        ))}
                      </p>
                    </details>
                  </article>
                ) : (
                  <article className="presenter-knowledge-text"><p>Preparing fair reading assignments…</p></article>
                )
              ) : (
                <article className="presenter-knowledge-text">
                  <p className="presenter-knowledge-numbered-text" aria-label="Numbered Wissensimpuls sentences">
                    {numberedKnowledgeSentences.map(({ number, text }) => (
                      <span
                        key={`${number}-${text}`}
                        className={`presenter-knowledge-inline-sentence${activeKnowledgeSentence === number ? " is-active" : ""}`}
                      >
                        <button
                          type="button"
                          className="presenter-knowledge-inline-number"
                          aria-pressed={activeKnowledgeSentence === number}
                          aria-label={`Highlight sentence ${number}`}
                          onClick={() => selectKnowledgeSentence(number)}
                        >
                          {number}.
                        </button>{" "}{translatableReading ? <InlineReadingTranslations text={text} level={presenterLevel} day={presenterReadingDay} assignmentId={slide.assignmentId} /> : text}
                      </span>
                    ))}
                  </p>
                </article>
              )}
              {translatableReading && presenterLevel !== "A1" && <PresenterReadingTranslation translation={readingTranslation}/>}
              {!knowledgeChecksVisible ? (
                <button
                  type="button"
                  className="presenter-knowledge-checks-reveal"
                  onClick={() => setKnowledgeChecksVisible(true)}
                >
                  Kurz prüfen anzeigen
                </button>
              ) : (
              <div className="presenter-knowledge-checks">
                <strong>Kurz prüfen · mündlich</strong>
                <ol>
                  {presenterItems.map((item, index) => {
                    const questionIndexValue = presenterItemOffset + index;
                    const answer = stage.answerItems?.[questionIndexValue] || "";
                    const answerOpen = Boolean(knowledgeAnswersOpen[questionIndexValue]);
                    return (
                      <li key={item} className="presenter-knowledge-check">
                        <div className="presenter-knowledge-question-row">
                          <span>{item}</span>
                          {answer ? (
                            <button
                              type="button"
                              onClick={() => toggleKnowledgeAnswer(questionIndexValue)}
                              aria-expanded={answerOpen}
                            >
                              {answerOpen ? "Lehrerantwort ausblenden" : "Lehrerantwort anzeigen"}
                            </button>
                          ) : null}
                        </div>
                        {answerOpen && answer ? (
                          <div className="presenter-knowledge-answer">
                            <strong>Lehrerantwort</strong>
                            <span>{answer}</span>
                          </div>
                        ) : null}
                      </li>
                    );
                  })}
                </ol>
              </div>
              )}
            </section>
          ) : stage.type === "foundation" ? (
            <section className={`presenter-foundation presenter-foundation-${String(stage.level || "").toLowerCase()}`}>
              <div className="presenter-foundation-heading">
                <span>{stage.kicker}</span>
                <h1>{stage.title}</h1>
              </div>
              {stage.simpleEnglish ? (
                <article className="presenter-foundation-card presenter-foundation-card-simple">
                  <strong>{stage.simpleEnglishLabel || "Simple English"}</strong>
                  <p>{stage.simpleEnglish}</p>
                </article>
              ) : null}
              {stage.intro ? <p className="presenter-foundation-intro">{stage.intro}</p> : null}
              <div className="presenter-foundation-grid">
                {stage.example ? (
                  <article className="presenter-foundation-card">
                    <strong>{stage.exampleLabel || "Beispiel"}</strong>
                    <p>{stage.example}</p>
                  </article>
                ) : null}
                {stage.tension ? (
                  <article className="presenter-foundation-card presenter-foundation-card-tension">
                    <strong>{stage.tensionLabel || "Abwägung"}</strong>
                    <p>{stage.tension}</p>
                  </article>
                ) : null}
                {stage.question ? (
                  <article className="presenter-foundation-card presenter-foundation-card-question">
                    <strong>{stage.questionLabel || "Leitfrage"}</strong>
                    <p>{stage.question}</p>
                  </article>
                ) : null}
              </div>
              {stage.teacherNote ? (
                <details className="presenter-foundation-teacher-note">
                  <summary>Teacher note (EN)</summary>
                  <p>{stage.teacherNote}</p>
                </details>
              ) : null}
            </section>
          ) : stage.type === "vocabulary" ? (
            <section className="presenter-vocabulary">
              {!vocabChallengeMode ? (
                <>
                  <div className="presenter-vocabulary-heading">
                    <h1>{stage.title}</h1>
                    <p>Wörter zuerst sehen, dann direkt im Satz erkennen.</p>
                  </div>
                  <div className="presenter-vocabulary-grid">
                    {presenterItems.map((item, index) => (
                      <article key={`${item.term}-${index}`} className="presenter-vocabulary-card">
                        <span className="presenter-vocabulary-number">{item.number || index + 1}</span>
                        <div>
                          <strong>{item.term}</strong>
                          {item.example ? (
                            <p><span>Beispiel:</span> {item.example}</p>
                          ) : null}
                        </div>
                      </article>
                    ))}
                  </div>
                  {stage.instruction ? (
                    <p className="presenter-vocabulary-task"><strong>Sprich:</strong> {stage.instruction}</p>
                  ) : null}
                  {vocabChallenges.length ? (
                    <button
                      type="button"
                      className="presenter-vocabulary-challenge-start"
                      onClick={() => {
                        setVocabChallengeMode(true);
                        setVocabChallengeIndex(0);
                        setShowVocabAnswer(false);
                        setSelectedVocabOption(null);
                      }}
                    >
                      {["A2", "B1"].includes(presenterLevel) ? "Redemittel-Fragen starten" : "Welches Wort passt? starten"}
                    </button>
                  ) : null}
                </>
              ) : (
                <div className="presenter-vocabulary-challenge">
                  <div className="presenter-vocabulary-challenge-heading">
                    <span>{presenterLevel === "C2"
                      ? "Präzisions- & Registercheck"
                      : (["A2", "B1"].includes(presenterLevel) ? "Redemittel-Check" : "Wortschatz-Check")} · {vocabChallengeIndex + 1}/{vocabChallenges.length}</span>
                    <h1>{presenterLevel === "A2"
                      ? "Was sagst du in dieser Situation?"
                      : (presenterLevel === "B1"
                        ? "Wie drückst du das passend aus?"
                        : (presenterLevel === "C2" ? "Welche Kollokation ist hier am präzisesten?" : "Welches Wort passt?"))}</h1>
                    <p>{presenterLevel === "A2"
                      ? "Lies die Frage vor. Die Lernenden wählen A, B oder C und antworten mit dem passenden Ausdruck. Zeige die Lösung erst danach."
                      : (presenterLevel === "B1"
                        ? "Lies die konkrete Frage vor. Die Lernenden wählen A, B oder C und antworten mündlich mit dem passenden Ausdruck. Lass sie die Wahl begründen, bevor du die Lösung zeigst."
                        : (presenterLevel === "C2"
                          ? "Lies den Satz mit der Lücke. Der Student wählt die präziseste Kollokation und begründet kurz, warum sie in diesem Register passt."
                          : "Wählt den Ausdruck, der am besten zum Beispiel oder in die Lücke passt."))}</p>
                  </div>
                  {activeVocabChallenge ? (
                    <article className="presenter-vocabulary-cloze-card">
                      {activeVocabChallenge.promptLabel ? (
                        <strong className="presenter-vocabulary-prompt-label">{activeVocabChallenge.promptLabel}</strong>
                      ) : null}
                      <p className="presenter-vocabulary-cloze-sentence">{activeVocabChallenge.sentence}</p>
                      <div className="presenter-vocabulary-options" role="group" aria-label="Drei Wortschatzoptionen">
                        {(activeVocabChallenge.options || []).map((option, optionIndex) => (
                          <button
                            key={option}
                            type="button"
                            aria-pressed={selectedVocabOption === option}
                            className={showVocabAnswer && option === activeVocabChallenge.answer
                              ? "is-correct"
                              : (showVocabAnswer && selectedVocabOption === option ? "is-incorrect" : "")}
                            onClick={() => {
                              setSelectedVocabOption(option);
                              setShowVocabAnswer(true);
                            }}
                          >
                            {["A2", "B1"].includes(presenterLevel) ? `${String.fromCharCode(65 + optionIndex)}. ${option}` : option}
                          </button>
                        ))}
                      </div>
                      {showVocabAnswer ? (
                        <div className="presenter-vocabulary-answer" role="status">
                          {selectedVocabOption ? (
                            <p>{selectedVocabOption === activeVocabChallenge.answer
                              ? "Richtig!"
                              : "Noch nicht richtig. Die passende Formulierung ist unten markiert."}</p>
                          ) : null}
                          <strong>Passende Formulierung</strong>
                          <span>{activeVocabChallenge.answer}</span>
                          {activeVocabChallenge.followUp ? <p>{activeVocabChallenge.followUp}</p> : null}
                          {activeVocabChallenge.modelExample ? (
                            <small>Beispiel danach: {activeVocabChallenge.modelExample}</small>
                          ) : null}
                        </div>
                      ) : null}
                    </article>
                  ) : null}
                  <div className="presenter-vocabulary-challenge-actions">
                    <button
                      type="button"
                      onClick={() => setVocabChallengeMode(false)}
                    >
                      Wortliste
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowVocabAnswer((current) => !current)}
                    >
                      {showVocabAnswer ? "Antwort ausblenden" : "Antwort anzeigen"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVocabChallengeIndex((current) => Math.max(0, current - 1));
                        setShowVocabAnswer(false);
                        setSelectedVocabOption(null);
                      }}
                      disabled={vocabChallengeIndex === 0}
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVocabChallengeIndex((current) => Math.min(vocabChallenges.length - 1, current + 1));
                        setShowVocabAnswer(false);
                        setSelectedVocabOption(null);
                      }}
                      disabled={vocabChallengeIndex >= vocabChallenges.length - 1}
                    >
                      →
                    </button>
                  </div>
                </div>
              )}
            </section>
          ) : stage.type === "question-reveal" ? (
            <section className="presenter-question-reveal">
              <div className="presenter-question-counter">
                {advancedClassroom ? "Frage" : "Question"} {questionIndex + 1} {advancedClassroom ? "von" : "of"} {stage.items.length}
                {activeQuestionLevel ? <span className="presenter-question-level">{activeQuestionLevel}</span> : null}
              </div>
              <h1>{stage.title}</h1>
              {stage.instruction ? <p className="presenter-question-instruction">{stage.instruction}</p> : null}
              <p className="presenter-question">{activeQuestion}</p>
              {advancedClassroom && stage.ideaItems?.length ? (
                <div className="presenter-speaking-ideas">
                  <strong>Ideen zur Vorbereitung</strong>
                  <ul>{stage.ideaItems.slice(0, 5).map((idea, index) => <li key={idea}><span>{index + 1}.</span> {idea}</li>)}</ul>
                  <small>Die Stichpunkte helfen bei der Antwort. Sie sind keine zusätzlichen Fragen.</small>
                </div>
              ) : null}
              <div className="presenter-question-actions">
                {activeCoaching ? (
                  <>
                    <button type="button" aria-expanded={showSpeakingHint} onClick={() => setShowSpeakingHint((current) => !current)}>
                      {showSpeakingHint ? "Sprachhilfe ausblenden" : "Sprachhilfe · vor der Antwort"}
                    </button>
                    <button type="button" aria-expanded={showSpeakingFeedback} onClick={() => setShowSpeakingFeedback((current) => !current)}>
                      {showSpeakingFeedback ? "Feedback ausblenden" : "Lehrerfeedback · nach der Antwort"}
                    </button>
                  </>
                ) : null}
                <button type="button" onClick={randomQuestion}>{advancedClassroom ? "Zufallsfrage" : "Random question"}</button>
              </div>
              {showSpeakingHint && activeCoaching ? (
                <aside className="presenter-speaking-coaching-hint">
                  <strong>Sprachhilfe</strong>
                  <p>{activeCoaching.hintDe}</p>
                  <small>Ein Vorschlag, keine Musterlösung. Beantworte die Frage mit eigenen Informationen.</small>
                </aside>
              ) : null}
              {showSpeakingFeedback && activeCoaching ? (
                <aside className="presenter-speaking-coaching-feedback">
                  <strong>Lehrerfeedback · nach der mündlichen Antwort</strong>
                  <p><b>Aufgabe prüfen:</b></p>
                  <ul className="presenter-speaking-checks">
                    {(activeCoaching.taskChecksDe || []).map((check) => <li key={check}>{check}</li>)}
                  </ul>
                  <p><b>Passendes Modellbeispiel:</b> {activeCoaching.referenceIdeaDe}</p>
                  {activeCoaching.supportingIdeaDe ? <p><b>Weitere mögliche Information:</b> {activeCoaching.supportingIdeaDe}</p> : null}
                  {activeCoaching.lessonGrammarFocusEn ? (
                    <p><b>Grammatikziel dieser Lektion (falls in der Antwort relevant):</b> {activeCoaching.lessonGrammarFocusEn}</p>
                  ) : null}
                  {activeCoaching.lessonPitfallEn ? (
                    <p><b>Möglichen Fehler nur korrigieren, wenn tatsächlich gehört:</b> {activeCoaching.lessonPitfallEn}</p>
                  ) : null}
                  <p><b>Gezielter zweiter Versuch:</b> {activeCoaching.retryDe}</p>
                  <small>Die Modellbeispiele sind keine Pflichtformulierungen. Erst die echte mündliche Antwort anhören, dann passende Kriterien auswählen. Keine automatische Bewertung.</small>
                </aside>
              ) : null}
              {(directAnswerMode ? Boolean(activeModel?.modelAnswerDe) : Boolean(stage.supportItems?.length)) &&
                <PresenterAnswerReveal key={JSON.stringify([stage.id, questionIndex])}
                  hint={activeCoaching?.hintDe} starter={activeModel?.sentenceStarterDe} modelOpen={showQuestionSupport} onModelOpenChange={setShowQuestionSupport}
                  model={directAnswerMode ? activeModel?.modelAnswerDe : stage.supportItems?.[0]}>
                {directAnswerMode ? (
                <div className="presenter-model-support">
                  <strong>Possible model answer</strong>
                  <p>{activeModel?.modelAnswerDe || "A model answer has not been added for this question yet."}</p>
                  {b1CorrectionGuide.length ? (
                    <div style={{ marginTop: "0.85rem", borderTop: "1px solid #cbd5e1", paddingTop: "0.75rem" }}>
                      <strong>What to explain to students</strong>
                      <ul style={{ margin: "0.45rem 0 0.65rem", paddingLeft: "1.25rem" }}>
                        {b1CorrectionGuide.map((item) => <li key={item} style={{ marginBottom: "0.35rem" }}>{item}</li>)}
                      </ul>
                    </div>
                  ) : null}
                  {activeModel?.modelAnswerDe ? (
                    <small>{b1CorrectionGuide.length
                      ? "Teacher guide: explain the rule, point to the corrected word order/form, then ask for one new example."
                      : "Example only — adapt the details to your own experience."}</small>
                  ) : null}
                </div>
              ) : (
                <div className="presenter-model-support">
                  <strong>{advancedClassroom ? "Modellsprache" : "Model language"}</strong>
                  <ul>{stage.supportItems.slice(0, 4).map((item) => <li key={item}>{item}</li>)}</ul>
                </div>
                )}</PresenterAnswerReveal>}
            </section>
          ) : stage.type === "correction-list" ? (
            <section className="presenter-corrections">
              <div className="presenter-corrections-heading">
                <span>{stage.kicker}</span>
                <h1>{stage.title}</h1>
              </div>
              <div className="presenter-corrections-grid">
                {presenterItems.map((item, index) => (
                  <article key={item.id || index} className="presenter-correction-card">
                    <div className="presenter-correction-line is-wrong">
                      <strong>Wrong</strong>
                      <p>{item.wrong}</p>
                    </div>
                    <div className="presenter-correction-line is-correct">
                      <strong>Correct</strong>
                      <p>{item.correct}</p>
                    </div>
                    <div className="presenter-correction-line is-why">
                      <strong>Why</strong>
                      <p>{item.why}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ) : stage.type === "c2-analysis" ? (
            <section className={`presenter-c2-analysis${stage.examMode ? " is-exam-mode" : ""}`}>
              <div className="presenter-c2-analysis-heading">
                <span>{stage.kicker}</span>
                <h1>{stage.title}</h1>
                {stage.instruction ? <p>{stage.instruction}</p> : null}
              </div>
              <div className="presenter-c2-analysis-steps">
                <article className="presenter-c2-analysis-step is-case">
                  <span>FALL</span>
                  <p>{String(stage.casePrompt || "").replace(/^Fall:\s*/i, "")}</p>
                </article>
                {c2AnalysisStep >= 1 ? (
                  <article className="presenter-c2-analysis-step is-check">
                    <span>PRÜFE</span>
                    <p>{stage.checkPrompt}</p>
                  </article>
                ) : null}
                {c2AnalysisStep >= 2 ? (
                  <article className="presenter-c2-analysis-step is-decide">
                    <span>ENTSCHEIDE</span>
                    <p>{stage.decisionPrompt}</p>
                  </article>
                ) : null}
              </div>
              {stage.seminarCoaching ? (
                <details className="presenter-advanced-models">
                  <summary>Sprachhilfe zur Seminarfrage</summary>
                  <p>{stage.seminarCoaching.hintDe}</p>
                </details>
              ) : null}
              {c2AnalysisStep >= 2 && stage.seminarCoaching ? (
                <details className="presenter-advanced-models">
                  <summary>Lehrerfeedback nach der Antwort</summary>
                  <ul>{stage.seminarCoaching.taskChecksDe.map((check) => <li key={check}>{check}</li>)}</ul>
                  <p><strong>Modellgedanke:</strong> {stage.seminarCoaching.referenceIdeaDe}</p>
                  <p><strong>Zweiter Versuch:</strong> {stage.seminarCoaching.retryDe}</p>
                  <small>Erst die Antwort anhören. Das ist eine Lehrhilfe, keine automatische Bewertung.</small>
                </details>
              ) : null}
              {c2AnalysisStep < 2 ? (
                <button
                  type="button"
                  className="presenter-c2-analysis-next"
                  onClick={() => setC2AnalysisStep((current) => Math.min(2, current + 1))}
                >
                  {c2AnalysisStep === 0 ? "Prüfkriterien zeigen →" : "Entscheidung zeigen →"}
                </button>
              ) : (
                <div className="presenter-c2-rubric" aria-label="C2 response rubric">
                  <strong>Kurzfeedback</strong>
                  <div>
                    {(stage.rubric || ["Logik", "Evidenz", "Sprache / Register"]).map((label) => (
                      <label key={label}>
                        <input
                          type="checkbox"
                          checked={Boolean(c2RubricChecks[label])}
                          onChange={() => setC2RubricChecks((current) => ({ ...current, [label]: !current[label] }))}
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </section>
          ) : stage.type === "dialogue" ? (
            <section data-testid="a1-day8-travel-dialogue" className="presenter-travel-dialogue">
              <div className="presenter-practice-heading">
                <div>
                  <h1>{stage.title}</h1>
                  {stage.subtitle ? <p>{stage.subtitle}</p> : null}
                </div>
                <span className="presenter-travel-dialogue-badge">SHORT DIALOGUE</span>
              </div>
              {stage.instruction ? <p className="presenter-travel-dialogue-instruction">{stage.instruction}</p> : null}
              <div className="presenter-travel-dialogue-turns">
                {(stage.turns || []).map((turn, index) => (
                  <article key={index} className="presenter-travel-dialogue-turn">
                    <div className="presenter-travel-dialogue-utterance">
                      <span className="presenter-travel-dialogue-speaker">A</span>
                      <div>
                        <strong lang="de">{turn.questionDe}</strong>
                        {turn.questionEn ? <p lang="en">{turn.questionEn}</p> : null}
                      </div>
                    </div>
                    <div className="presenter-travel-dialogue-utterance">
                      <span className="presenter-travel-dialogue-speaker is-b">B</span>
                      <strong lang="de">{turn.answerDe}</strong>
                    </div>
                  </article>
                ))}
              </div>
              <p className="presenter-travel-dialogue-footer">
                Paararbeit: Tauscht die Rollen und ersetzt Ghana, Deutschland und die Sprachen durch eigene Beispiele.
              </p>
            </section>
          ) : stage.type === "sport-matchmaker" ? (<A2SportMatchmaker />)
            : stage.type === "flow" && Array.isArray(stage.items?.[0]?.sustainabilityCases) && stage.items[0].sustainabilityCases.length ? (
              <B1SustainabilityDecisions
                key={`${slide.assignmentId}:${stage.id}`}
                cases={stage.items[0].sustainabilityCases}
                onSetMinutes={setTimerMinutes}
              />
            ) : stage.type === "flow" ? (
            <div className={presenterLevel === "B1" ? "presenter-career-challenge presenter-b1-standard-scenario" : "presenter-flow-wrapper"}>
              {presenterLevel === "B1" && <div className="presenter-career-hero"><span className="presenter-career-emoji" aria-hidden="true">💬</span><div><span className="presenter-career-eyebrow">B1 · DEINE SITUATION</span><h2>{stage.title}</h2><p>{stage.items?.[0]?.instruction || stage.items?.[0]?.detail}</p></div></div>}
              <div className="presenter-practice-heading">
                <div>
                  <h1>{stage.title}</h1>
                  {stage.weekFamily ? <p>{`Week ${stage.weekNumber} · ${stage.weekFamily}`}</p> : null}
                </div>
                {stage.variantLabel ? <span className={`presenter-practice-variant-badge is-${stage.variant || "standard"}`}>{stage.variantLabel}</span> : null}
              </div>
              <div className={`presenter-flow-grid ${stage.variant ? `is-${stage.variant}` : ""} ${presenterLevel === "B1" ? "presenter-b1-scenario-grid" : ""}`}>
                {presenterItems.map((item, itemIndex) => (
                  <article key={`${item.title}-${item.detail || item.instruction || itemIndex}`} className={`presenter-flow-card ${stage.variant ? `is-${stage.variant}` : ""}`}>
                    <div className="presenter-flow-card-main">
                      <strong>{item.title}</strong>
                      {item.instruction ? <p className="presenter-practice-instruction">{item.instruction}</p> : <p>{item.detail}</p>}
                      {Array.isArray(item.jumbles) && item.jumbles.length ? (
                        <div className="presenter-jumble-list">
                          {item.jumbles.map((jumble, jumbleIndex) => (
                            <article className="presenter-jumble-card" key={jumble.id || jumbleIndex}>
                              <span className="presenter-jumble-label">Satz {jumbleIndex + 1} · ordne die Wörter</span>
                              <div className="presenter-jumble-words">
                                {jumble.words.map((word, wordIndex) => (
                                  <span key={`${word}-${wordIndex}`}>{word}</span>
                                ))}
                              </div>
                              <details className="presenter-practice-details">
                                <summary>Lösung anzeigen</summary>
                                <p>{jumble.answer}</p>
                              </details>
                            </article>
                          ))}
                        </div>
                      ) : null}
                      {Array.isArray(item.roleCards) && item.roleCards.length ? (
                        <div className="presenter-role-gap">
                          <div className="presenter-role-gap-actions" role="group" aria-label="Private role cards">
                            {item.roleCards.map((card) => (
                              <button
                                key={card.id}
                                type="button"
                                className={revealedFlowRole === card.id ? "is-active" : ""}
                                onClick={() => setRevealedFlowRole((current) => current === card.id ? "" : card.id)}
                              >
                                {revealedFlowRole === card.id ? `Hide Role ${card.id}` : `Show Role ${card.id}`}
                              </button>
                            ))}
                          </div>
                          <div className="presenter-role-gap-teacher-flow">
                            <strong>Teacher flow</strong>
                            <ol>
                              <li>Choose two students: Partner A and Partner B.</li>
                              <li>Show Role A only. Partner B looks away. Then hide it.</li>
                              <li>Show Role B only. Partner A looks away. Then hide it.</li>
                              <li>Close both cards. The partners ask each other for the missing information and complete the shared task from memory.</li>
                              <li>Listen for the language targets listed below; do not let either student read the other role card.</li>
                            </ol>
                          </div>
                          {item.roleCards.map((card) => (
                            revealedFlowRole === card.id ? (
                              <article className="presenter-role-gap-card" key={card.id}>
                                <span>Private card</span>
                                <strong>{card.title}</strong>
                                <p>{card.content}</p>
                                {card.task ? <p className="presenter-role-gap-task">{card.task}</p> : null}
                              </article>
                            ) : null
                          ))}
                        </div>
                      ) : null}
                      {activeCareerDecisionCase && item.decisionCases?.length ? (
                        <section className="presenter-career-coach" aria-label="Karriere-Coach: Fallbeispiele">
                          <div className="presenter-career-case">
                            <span className="presenter-career-progress">Fall {careerCaseIndex + 1} von {careerDecisionCases.length}</span>
                            <h2>{activeCareerDecisionCase.name}</h2>
                            <p>{activeCareerDecisionCase.situation}</p>
                            <strong>{activeCareerDecisionCase.question}</strong>
                          </div>
                          <div className="presenter-career-options" role="group" aria-label="Wähle den besten nächsten Schritt">
                            {activeCareerDecisionCase.options.map((option, optionIndex) => (
                              <button
                                key={option}
                                type="button"
                                className={careerCaseSelections[activeCareerDecisionCase.id] === optionIndex ? "is-selected" : ""}
                                aria-pressed={careerCaseSelections[activeCareerDecisionCase.id] === optionIndex}
                                onClick={() => setCareerCaseSelections((current) => ({
                                  ...current,
                                  [activeCareerDecisionCase.id]: optionIndex,
                                }))}
                              >
                                <span>{String.fromCharCode(65 + optionIndex)}</span>
                                {option}
                              </button>
                            ))}
                          </div>
                          <button
                            type="button"
                            className="presenter-career-model-toggle"
                            aria-expanded={Boolean(careerCaseModelsOpen[activeCareerDecisionCase.id])}
                            onClick={() => setCareerCaseModelsOpen((current) => ({
                              ...current,
                              [activeCareerDecisionCase.id]: !current[activeCareerDecisionCase.id],
                            }))}
                          >
                            {careerCaseModelsOpen[activeCareerDecisionCase.id] ? "Modell ausblenden" : "Modell anzeigen"}
                          </button>
                          {careerCaseModelsOpen[activeCareerDecisionCase.id] ? (
                            <aside className="presenter-career-model" aria-live="polite">
                              <strong>Beste Antwort: {String.fromCharCode(65 + activeCareerDecisionCase.correctIndex)} · {activeCareerDecisionCase.options[activeCareerDecisionCase.correctIndex]}</strong>
                              <p>{activeCareerDecisionCase.explanation}</p>
                              <p><strong>Modellsatz mit „um … zu“:</strong> {activeCareerDecisionCase.model}</p>
                            </aside>
                          ) : null}
                          <nav className="presenter-career-nav" aria-label="Karriere-Coach Fälle">
                            <button type="button" onClick={() => setCareerCaseIndex((index) => Math.max(0, index - 1))} disabled={careerCaseIndex === 0}>Zurück</button>
                            <span>{careerCaseIndex + 1} / {careerDecisionCases.length}</span>
                            <button type="button" onClick={() => setCareerCaseIndex((index) => Math.min(careerDecisionCases.length - 1, index + 1))} disabled={careerCaseIndex === careerDecisionCases.length - 1}>Nächster Fall</button>
                          </nav>
                          {careerCaseIndex === careerDecisionCases.length - 1 && item.transferPrompt ? (
                            <div className="presenter-career-transfer">
                              <strong>Jetzt du!</strong>
                              <p>{item.transferPrompt}</p>
                              {item.transferModel ? <details><summary>Modell anzeigen</summary><p>{item.transferModel}</p></details> : null}
                            </div>
                          ) : null}
                        </section>
                      ) : null}
                      {!item.decisionCases?.length && Array.isArray(item.housingOptions) && item.housingOptions.length ? (
                        <B1HousingChoicePractice
                          prompts={item.prompts}
                          housingOptions={item.housingOptions}
                          sentenceStarter={item.housingSentenceStarter}
                        />
                      ) : !item.decisionCases?.length && Array.isArray(item.prompts) && item.prompts.length ? (
                        <ol className="presenter-practice-prompts">
                          {item.prompts.map((prompt) => <li key={prompt}>{prompt}</li>)}
                        </ol>
                      ) : null}
                      {!item.decisionCases?.length && Array.isArray(item.modelItems) && item.modelItems.length ? (
                        <details className="presenter-practice-details">
                          <summary>Modell anzeigen</summary>
                          <ul>{item.modelItems.map((model) => <li key={model}>{model}</li>)}</ul>
                        </details>
                      ) : null}
                      {item.teacherNote ? (
                        <details className="presenter-practice-details presenter-teacher-note">
                          <summary>Teacher note (EN)</summary>
                          <p>{item.teacherNote}</p>
                        </details>
                      ) : null}
                    </div>
                    {item.minutes ? <button type="button" onClick={() => setTimerMinutes(item.minutes)}>Set {item.minutes} min</button> : null}
                  </article>
                ))}
              </div>
            </div>
          ) : stage.type === "summary" ? (
            <section className={`presenter-lesson-summary${presenterLevel === "C2" ? " is-c2" : ""}`}>
              <div className="presenter-lesson-summary-heading">
                <span>{stage.kicker}</span>
                <h1>{stage.title}</h1>
                {stage.subtitle ? <p>{stage.subtitle}</p> : null}
              </div>
              <div className="presenter-lesson-summary-grid">
                {stage.items.map((item) => (
                  <article key={item.label}>
                    <strong>{item.label}</strong>
                    <p>{item.detail}</p>
                  </article>
                ))}
              </div>
              {Array.isArray(stage.nextSteps) && stage.nextSteps.length ? (
                <div className="presenter-lesson-summary-next">
                  <strong>{presenterLevel === "C2" ? "Weiter in Falowen" : "Continue in Falowen"}</strong>
                  <div>
                    {stage.nextSteps.map((item) => (
                      item.url
                        ? <a key={item.label} href={lessonUrl(item.url)} target="_blank" rel="noreferrer">{presenterLevel === "C2" ? c2NextStepLabel(item.label) : item.label}</a>
                        : <span key={item.label}>{presenterLevel === "C2" ? c2NextStepLabel(item.label) : item.label}</span>
                    ))}
                  </div>
                </div>
              ) : null}
            </section>
          ) : stage.type === "bridge" ? (
            <section className="presenter-coursebook-bridge">
              <div className="presenter-coursebook-bridge-heading">
                <span>{stage.kicker}</span>
                <h1>{stage.title}</h1>
                {stage.studentReference ? <p>{stage.studentReference.courseBookLabel} · {stage.studentReference.title}</p> : null}
              </div>
              <div className="presenter-coursebook-bridge-grid">
                {stage.items.map((item) => (
                  <article key={item.label}>
                    <strong>{item.label}</strong>
                    <p>{item.detail}</p>
                    {item.url ? <a href={lessonUrl(item.url)} target="_blank" rel="noreferrer">Open in Falowen</a> : null}
                  </article>
                ))}
              </div>
            </section>
          ) : stage.type === "clarification" ? (
            <WritingOrQuestions key={slide.assignmentId} lesson={stage.writingLesson}>
            <section className="presenter-clarification">
              <h1>{stage.title}</h1>
              <p>{stage.instruction}</p>
              <div className="presenter-workbook-list">
                {stage.items.map((item) => (
                  <article key={item.label}>
                    <strong>{item.label}</strong>
                    <p>{item.detail}</p>
                  </article>
                ))}
              </div>
              <p className="presenter-duration">30 Sekunden nachdenken · Fragen laut oder im Chat stellen</p>
            </section>
            </WritingOrQuestions>
          ) : stage.type === "workbook" ? (
            <>
              <h1>{stage.title}</h1>
              <div className="presenter-workbook-list">
                {presenterItems.map((item) => (
                  <article key={`${item.label}-${item.detail}`}>
                    <strong>{item.label}</strong>
                    <p>{item.detail}</p>
                  </article>
                ))}
              </div>
              <div className="presenter-workbook-actions">
                {stage.grammarUrl ? <a href={lessonUrl(stage.grammarUrl)} target="_blank" rel="noreferrer">Open grammar notes</a> : null}
                {stage.workbookUrl ? <a href={lessonUrl(stage.workbookUrl)} target="_blank" rel="noreferrer">Open workbook</a> : null}
              </div>
            </>
          ) : (
            <>
              <h1>{stage.title}</h1>
              {"radioVideoId" in stage && <SwahiliRadioMedia stage={stage} />}
              {stage.type === "numbered-list" ? (
                <ol className="presenter-list">
                  {stage.items.map((item) => <li key={item}>{item}</li>)}
                </ol>
              ) : stage.type === "list" ? (
                <>
                  {stage.timingLabel ? <p className="presenter-duration">{warmupPerStudent ? `${visibleWarmupQuestionCount} warm-up question${visibleWarmupQuestionCount === 1 ? "" : "s"} · choose 7, 5, 3, 2 or 1 min on the Activity timer` : stage.timingLabel}</p> : null}
                  {warmupPerStudent ? (
                    <div className="presenter-warmup-controls">
                      <div className="presenter-warmup-question-count" role="group" aria-label="Warm-up questions per student">
                        <span>Questions per student</span>
                        {[1, 2, 3, 4].map((count) => (
                          <button
                            key={count}
                            type="button"
                            className={warmupQuestionCount === count ? "is-active" : ""}
                            aria-pressed={warmupQuestionCount === count}
                            aria-label={`Show ${count} warm-up question${count === 1 ? "" : "s"} per student`}
                            onClick={() => setWarmupQuestionCount(count)}
                          >
                            {count === 4 && availableWarmupQuestions < 4 ? `All (${availableWarmupQuestions})` : count}
                          </button>
                        ))}
                        <span className="presenter-warmup-coverage" aria-live="polite">
                          Covered {visibleWarmupAnsweredCount}/{visibleWarmupQuestionCount}
                          {visibleWarmupMissedCount > 0 ? ` · ${visibleWarmupMissedCount} still to answer` : " · all covered"}
                        </span>
                      </div>
                      {largeClassWarmup ? (
                        <div className="presenter-warmup-warning">
                          <strong>{rosterCount} students in this class</strong>
                          <span>Use fewer questions if needed and choose 7, 5, 3, 2 or 1 minutes on the Activity timer to control the pace.</span>
                          {warmupQuestionCount !== 2 ? (
                            <button type="button" onClick={applyCompactWarmup}>Use 2 questions</button>
                          ) : (
                            <button type="button" onClick={restoreStandardWarmup}>Restore 4 questions</button>
                          )}
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                  {enhancedWarmup ? (
                    <>
                    <ol className="presenter-warmup-question-list">
                      {(visibleStageItems || []).map((item, itemIndex) => {
                        const support = stage.questionSupport?.[itemIndex] || null;
                        const hasSupport = warmupHasSupport && Boolean(support);
                        const hintOpen = hasSupport && Boolean(warmupSupportOpen[itemIndex + ":hint"]);
                        const starterOpen = hasSupport && Boolean(warmupSupportOpen[itemIndex + ":starter"]);
                        const followUpOpen = hasSupport && Boolean(warmupSupportOpen[itemIndex + ":followup"]);
                        const difficultyClass = hasSupport ? String(support.difficulty || "Extend").toLowerCase() : "";

                        return (
                          <li key={item} className={`presenter-warmup-question-card ${warmupAnswered[itemIndex] ? "is-answered" : ""}`}>
                            <div className="presenter-warmup-question-heading">
                              {hasSupport ? (
                                <span className={"presenter-warmup-difficulty is-" + difficultyClass}>{support.difficulty || "Extend"}</span>
                              ) : null}
                              <p>{hasSupport ? renderWarmupQuestion(item, support.keywords) : item}</p>
                              <label className="presenter-warmup-answer-check">
                                <input
                                  type="checkbox"
                                  checked={Boolean(warmupAnswered[itemIndex])}
                                  onChange={() => toggleWarmupAnswered(itemIndex)}
                                  aria-label={`Mark warm-up question ${itemIndex + 1} as answered`}
                                />
                                <span>{warmupAnswered[itemIndex] ? "Answered" : "Tick when answered"}</span>
                              </label>
                            </div>
                            {hasSupport ? (
                              <>
                                <div className="presenter-warmup-support-actions">
                                  <button
                                    type="button"
                                    aria-expanded={hintOpen}
                                    onClick={() => toggleWarmupSupport(itemIndex, "hint")}
                                  >
                                    {hintOpen ? "Hide hint" : "Hint"}
                                  </button>
                                  <button
                                    type="button"
                                    aria-expanded={starterOpen}
                                    onClick={() => toggleWarmupSupport(itemIndex, "starter")}
                                  >
                                    {starterOpen ? "Hide starter" : "Answer starter"}
                                  </button>
                                  <button
                                    type="button"
                                    aria-expanded={followUpOpen}
                                    onClick={() => toggleWarmupSupport(itemIndex, "followup")}
                                  >
                                    {followUpOpen ? "Hide follow-up" : "Follow-up"}
                                  </button>
                                </div>
                                {hintOpen ? (
                                  <div className="presenter-warmup-support-line">
                                    <strong>Hint (EN)</strong>
                                    <span>{support.hintEn}</span>
                                  </div>
                                ) : null}
                                {starterOpen ? (
                                  <div className="presenter-warmup-support-line">
                                    <strong>Start</strong>
                                    <span>{support.answerStarterDe}</span>
                                  </div>
                                ) : null}
                                {followUpOpen ? (
                                  <div className="presenter-warmup-support-line">
                                    <strong>Follow-up</strong>
                                    <span>{support.followUpDe}</span>
                                  </div>
                                ) : null}
                              </>
                            ) : null}
                          </li>
                        );
                      })}
                    </ol>
                    {warmupPerStudent && a2B1ActivityTimer ? (
                      <section
                        className={`presenter-warmup-coaching-card ${timerRunning ? "is-running" : ""} ${timerExpired ? "is-expired" : ""}`}
                        aria-live="polite"
                        aria-label="Warm-up coaching prompt"
                      >
                        <span>{timerExpired ? "Time" : warmupCoachingPrompt.label}</span>
                        <strong>{timerExpired ? "Finish the answer you are giving." : warmupCoachingPrompt.text}</strong>
                        <small>{timerRunning ? "This prompt changes automatically while the Activity timer runs." : "Start the Activity timer to rotate speaking prompts."}</small>
                      </section>
                    ) : null}
                    </>
                  ) : a1Orientation ? (
                    <A1ClassroomCards items={visibleStageItems || []} />
                  ) : (
                    <ul className="presenter-list">
                      {(visibleStageItems || []).map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  )}
                </>
              ) : (
                <p className="presenter-task">{stage.body}</p>
              )}
            </>
          )}
          <SlideAnnotationLayer key={annotations.slideKey} board={annotations} />
        </main>

        <PresenterControls onFocus={toggleFocus} dockAnnotations annotations={annotations} index={stageIndex} total={stages.length} atStart={atStart} atEnd={atEnd}
            onPrevious={previous} onNext={next} onRestore={toggleFocus} onReport={() => setReportOpen(true)} nextLabel={stage.type === "c2-analysis" && c2AnalysisStep < 2 ? (c2AnalysisStep === 0 ? "Check →" : "Decide →") : stage.type === "question-reveal" && questionIndex < stage.items.length - 1 ? "Next question →" : "Next slide →"}
          nextLessonHref={nextLessonHref} nextLessonLabel={nextLessonLabel} />
      </div>
    </div>
  );
}

function WritingOrQuestions({lesson, children}) {
  return lesson ? <A2WritingLesson lesson={lesson}>{children}</A2WritingLesson> : children;
}
