import { A1_STUDY_SUPPORT } from "../data/swahiliA1StudySupport.js";
import { studyClassroomSupport, studyGrammarDetails, studyReadingStage } from "../data/swahiliA1CompletedTeachingSlides.js";
import { SWAHILI_CLASSROOM_SUPPORT } from "../data/swahiliClassroomSupport.js";
import { buildGuidedReading, getSpeakingGuide } from "./swahiliGuidedClassroom.js";
import { standardizeSwahiliStages } from "./swahiliPresenterSequence.js";

const DAY_ONE_PHONICS_RULES = [
  [
    "Each of the five written vowels has a stable sound. Pronounce the vowel clearly.",
    "Name the five vowels.",
    "A · E · I · O · U"
  ],
  [
    "Join b with each vowel to form a syllable. Each combination has one beat.",
    "Combine b and i.",
    "bi"
  ],
  [
    "CH represents one consonant sound; pronounce it with the following vowel.",
    "Combine ch and u.",
    "chu"
  ],
  [
    "Keep l and the vowel together in one syllable.",
    "Combine l and e.",
    "le"
  ],
  [
    "Read each consonant combination together. In ng’ombe, ng’ has the final sound of English ‘sing’.",
    "What letters start shule?",
    "sh"
  ],
  [
    "Word stress usually falls on the penultimate (second-to-last) syllable.",
    "Which syllable is stressed in chakula?",
    "cha-KU-la"
  ]
];

export function isSwahiliRadioStage(stage) {
  return /^radio(?:-|$)/.test(stage.id || "") || stage.type === "radio-questions" ||
    Boolean(stage.radioVideoId || stage.radioUrl) || /Falowen Radio/i.test(stage.title || "");
}

export function buildSwahiliClassroomStages(lesson) {
  const supplemental = /^swahili-day-(1|5)$/.test(lesson.id) ? A1_STUDY_SUPPORT[lesson.dayNumber] : null;
  const support = supplemental ? studyClassroomSupport(supplemental) : lesson.classroomSupport || SWAHILI_CLASSROOM_SUPPORT[lesson.id];
  const isA1 = lesson.level === "A1" || /^swahili-day-\d+$/.test(lesson.id);
  const source = lesson.stages || lesson.classroomStages || [];
  let stages = source.filter(stage => !(isA1 && isSwahiliRadioStage(stage)));
  if (!stages.some(s => s.id === "knowledge" && s.listening || /^(?:listening|teacher-listening)$/.test(s.id))) {
    stages.push({id:"listening",type:"media-pending",title:"Kusikiliza",kicker:"Kusikiliza · Hören",content:"Sauti ya somo itaongezwa baadaye."});
  }
  if (supplemental) {
    stages = stages.map(stage => stage.id === "reading" ? studyReadingStage(supplemental) : stage.id === "grammar" ? {
      ...stage,type:"grammar",title:"Sarufi · " + supplemental.title,
      details:[...(lesson.dayNumber === 1 ? (stage.details || []).map((detail,index)=>{
        const [rule,question,answer]=DAY_ONE_PHONICS_RULES[index] || [];
        return {...detail,rule,question,answer};
      }) : []),...studyGrammarDetails(supplemental)],
      // Existing phonics remain first; each new sentence-building rule has its own model and check.
      ...(lesson.dayNumber === 5 ? {content:undefined,english:undefined} : {}),
    } : stage);
  }
  if (support) {
    const reading = stages.find(s => s.id === "reading");
    const checks = support.checks || stages.filter(s => /^reading-/.test(s.id)).flatMap(s => s.items || (s.prompt && s.answer ? [s] : [])).map(q => [q.prompt,q.answer]);
    if (reading) {
      const text = support.text || reading.content || reading.items?.join("\n\n") || "";
      stages = stages.filter(s => !/^reading-/.test(s.id));
      stages = stages.map(s => s === reading ? {...s,type:"classroom-reading",title:support.readingTitle || s.title,content:text,readingSource:support.readingSource,referenceText:support.readingSource ? reading.content : undefined,glossary:support.glossary,checks,readingGrammar:support.readingGrammar,...buildGuidedReading(lesson.id,text,support),prompt:undefined,answer:undefined,english:undefined}:s);
    }
    const [title,roleA,roleB,phrase] = support.role;
    const guide=getSpeakingGuide(lesson.id,support);
    // Preserve the original restaurant scenario engine, and retain its
    // source material on the dedicated presentation stage.
    const existingScenario = stages.find(s => s.id === "scenario" || s.id === "pair-plan");
    if (existingScenario) {
      stages = stages.map(s => s === existingScenario ? {...s,type:"classroom-roleplay",roleA,roleB,phrase,situations:guide.situations}:s);
    } else {
      stages.push({id:"scenario",type:"classroom-roleplay",kicker:"Kuzungumza · Role-play",title,roleA,roleB,phrase,situations:guide.situations});
    }
    if (!stages.some(s => s.id === "presentation")) {
      stages.push({id:"presentation",type:"presentation",kicker:"Uwasilishaji · Presentation",title:"Uwasilishaji",content:support.presentation || "Eleza ulichojifunza. Tumia maneno ya somo."});
    }
    stages=stages.map(s=>s.id==="presentation"?{...s,type:"classroom-presentation",title:s.title?.replace(/sekunde 60–90/g,"sekunde 90–120"),starters:guide.starters,keywords:support.glossary?.map(([word])=>word)||[],level:lesson.level || (isA1?"A1":"B1")}:s);
  }
  // Role-play comes before the final student presentation, independently
  // of the source array ordering. Writing and workbook follow afterwards.
  const ordered = standardizeSwahiliStages(stages);
  const presentation = ordered.find(s => s.id === "presentation");
  if (presentation) {
    const lastSpeaking = ordered.findIndex(s => s.id === "writing" || s.id === "workbook" || s.id === "summary");
    if (lastSpeaking >= 0 && ordered.indexOf(presentation) < lastSpeaking) {
      ordered.splice(ordered.indexOf(presentation),1);
      const target = ordered.findIndex(s => s.id === "writing" || s.id === "workbook" || s.id === "summary");
      ordered.splice(target,0,presentation);
    }
  }
  return ordered;
}

export function splitSwahiliReading(text, glossary) {
  const terms = [...glossary].sort((a,b)=>b[0].length-a[0].length);
  const tokens = [];
  let i = 0;
  const letters = /[\p{L}\p{N}]/u;
  while (i < text.length) {
    const term = terms.find(([word]) => text.slice(i,i+word.length).toLowerCase() === word.toLowerCase() &&
      (!i || !letters.test(text[i-1])) && (i+word.length === text.length || !letters.test(text[i+word.length])));
    if (term) {
      tokens.push({text:text.slice(i,i+term[0].length),word:term[0],meaning:term[1]});
      i += term[0].length;
    } else {
      if (tokens.length && !tokens[tokens.length-1].word) tokens[tokens.length-1].text += text[i];
      else tokens.push({text:text[i]});
      i++;
    }
  }
  return tokens;
}
