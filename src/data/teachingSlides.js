import { courseDictionary, retiredCourseDictionary } from "./courseDictionary.js";
import { enhanceA1GenericLessonSlide } from "./a1GenericLessonUpgrades.js";
import { getSlideQuestionSet } from "./teachingSlideQuestionDictionary.js";
import { getCourseTaskDay } from "./courseSessionGroups.js";
import { a1WorkbookAlignedSlidesDays1To5 } from "./a1WorkbookAlignedSlidesDays1To5.js";
import { a1WorkbookAlignedSlidesDays6To10 } from "./a1WorkbookAlignedSlidesDays6To10.js";
import { a1LaterTeachingSlides } from "./a1LaterTeachingSlides.js";
import { a2WorkbookAlignedSlides } from "./a2WorkbookAlignedSlides.js";
import { a2WorkbookAlignedSlidesDays6To10 } from "./a2WorkbookAlignedSlidesDays6To10.js";
import { a2WorkbookAlignedSlidesDays11To15 } from "./a2WorkbookAlignedSlidesDays11To15.js";
import { a2WorkbookAlignedSlidesDays16To20 } from "./a2WorkbookAlignedSlidesDays16To20.js";
import { a2WorkbookAlignedSlidesDays21To24 } from "./a2WorkbookAlignedSlidesDays21To24.js";
import { a2WorkbookAlignedSlidesDays25To28 } from "./a2WorkbookAlignedSlidesDays25To28.js";
import { b1WorkbookAlignedSlidesDays1To10 } from "./b1WorkbookAlignedSlidesDays1To10.js";
import { b1WorkbookAlignedSlidesDays11To20 } from "./b1WorkbookAlignedSlidesDays11To20.js";
import { b1WorkbookAlignedSlidesDays21To28 } from "./b1WorkbookAlignedSlidesDays21To28.js";
import { b2PresenterSlides } from "./b2PresenterSlides.js";
import { c1PresenterSlides } from "./c1PresenterSlides.js";
import { c2PresenterSlides } from "./c2PresenterSlides.js";

const curatedSlides = [
  {
    id: "a2-day-1-small-talk",
    course: "A2",
    day: "Day 1",
    dayNumber: 1,
    assignmentId: "A2-1.1",
    title: "A2 Day 1 · Small Talk",
    topic: "1.1 Small Talk",
    objective: "Students confidently start, continue, and close short conversations in German.",
    estimatedDuration: "45–60 minutes",
    warmupQuestionsDe: ["Wie geht's dir heute?", "Was war heute Morgen dein erster Gedanke?", "Sprichst du lieber morgens oder abends mit Freunden? Warum?"],
    keyPhrasesDe: ["Hallo! Wie geht's?", "Woher kommst du?", "Was machst du beruflich / Was studierst du?", "Was machst du gern in deiner Freizeit?", "War schön, mit dir zu sprechen!"],
    studentQuestionsDe: ["Wie heißt du und woher kommst du?", "Was machst du beruflich oder was studierst du?", "Was machst du gern am Wochenende?", "Trinkst du lieber Kaffee oder Tee? Warum?", "Welche Musik hörst du zurzeit gern?"],
    teacherNotesEn: ["Model the first dialogue with one volunteer before pair work.", "Push follow-up language: Warum?, Echt?, Und du?, Interessant!", "Focus on confidence and fluency over perfect grammar."],
    interactionFlow: [
      { phase: "Demo", detailEn: "5 min: teacher + volunteer conversation with opening, follow-up, and closing." },
      { phase: "Pair Round A", detailEn: "8 min: students ask guided questions with one follow-up each." },
      { phase: "Wrap-up", detailEn: "5 min: learners write one sentence on what they learned today." },
    ],
    wrapUpTaskDe: "Schreibe: 'Heute habe ich gelernt, wie man ein Gespräch beginnt und weiterführt.'",
  },
  {
    id: "a2-day-2-personen-beschreiben",
    course: "A2",
    day: "Day 2",
    dayNumber: 2,
    assignmentId: "A2-1.2",
    title: "A2 Day 2 · Personen beschreiben",
    topic: "1.2 Personen beschreiben",
    objective: "Students describe people using appearance, personality, and habits.",
    estimatedDuration: "45–60 minutes",
    warmupQuestionsDe: ["Welche drei Wörter beschreiben dich heute?", "Ist es wichtiger: freundlich oder pünktlich?", "Kennst du eine sehr humorvolle Person?"],
    keyPhrasesDe: ["Er/Sie ist sehr ...", "Er/Sie hat ... Haare.", "Er/Sie wirkt ...", "Ich finde, dass ..."],
    studentQuestionsDe: ["Wie sieht dein bester Freund / deine beste Freundin aus?", "Welche Eigenschaften sind dir wichtig?", "Bist du eher ruhig oder offen? Warum?"],
    teacherNotesEn: ["Give one model with sentence frames before asking free production.", "Encourage adjectives with reasons, not single-word answers."],
    interactionFlow: [
      { phase: "Vocabulary activation", detailEn: "8 min: brainstorm adjectives (positive + neutral)." },
      { phase: "Guided pairs", detailEn: "10 min: students ask first 3 questions with sentence frames." },
      { phase: "Mini-presentations", detailEn: "10 min: each learner describes one person for 30-45 seconds." },
    ],
    wrapUpTaskDe: "Nenne 3 Adjektive über eine Person in deiner Klasse und begründe sie kurz.",
  },
  {
    id: "a2-day-3-vergleichen",
    course: "A2",
    day: "Day 3",
    dayNumber: 3,
    assignmentId: "A2-1.3",
    title: "A2 Day 3 · Dinge und Personen vergleichen",
    topic: "1.3 Vergleichen",
    objective: "Students compare people/things using Komparativ and simple opinions.",
    estimatedDuration: "45–60 minutes",
    warmupQuestionsDe: ["Ist Reisen mit dem Zug besser als mit dem Bus?", "Was ist interessanter: Filme oder Bücher?", "Wer ist sportlicher in deiner Familie?"],
    keyPhrasesDe: ["... ist größer/schneller/interessanter als ...", "Im Vergleich zu ...", "Meiner Meinung nach ..."],
    studentQuestionsDe: ["Was ist einfacher: online lernen oder im Kurs lernen?", "Welche Stadt ist teurer als deine Heimatstadt?", "Was ist gesünder: selbst kochen oder bestellen?"],
    teacherNotesEn: ["Keep a visible board list of comparative forms learners produce.", "Ask for justification after each comparison: Warum?"],
    interactionFlow: [
      { phase: "Board race", detailEn: "7 min: teams create comparative sentences from prompts." },
      { phase: "Pair interviews", detailEn: "12 min: students ask all guided questions and add one follow-up." },
      { phase: "Wrap-up", detailEn: "6 min: class shares best comparative sentence heard today." },
    ],
    wrapUpTaskDe: "Schreibe 3 Sätze mit '... als ...' über dein Leben.",
  },
  {
    id: "a2-day-4-treffen",
    course: "A2",
    day: "Day 4",
    dayNumber: 4,
    assignmentId: "A2-2.4",
    title: "A2 Day 4 · Wo möchten wir uns treffen?",
    topic: "2.4 Treffen vereinbaren",
    objective: "Students suggest meeting places/times and agree on a plan.",
    estimatedDuration: "45–60 minutes",
    warmupQuestionsDe: ["Wo triffst du normalerweise Freunde?", "Wann hast du diese Woche Zeit?", "Lieber Café oder Park?"],
    keyPhrasesDe: ["Hast du am ... Zeit?", "Wollen wir uns um ... treffen?", "Passt dir das?", "Tut mir leid, da kann ich nicht."],
    studentQuestionsDe: ["Wann hast du am Wochenende Zeit?", "Welcher Ort ist für dich am besten?", "Was können wir dort machen?"],
    teacherNotesEn: ["Teach accepting and rejecting politely as equal skills.", "Use role-cards with constraints (busy schedule, low budget, distance)."],
    interactionFlow: [
      { phase: "Prompted dialogue", detailEn: "8 min: teacher models planning with one student." },
      { phase: "Role-play", detailEn: "20 min: partners negotiate place/time and present final plan." },
      { phase: "Wrap-up", detailEn: "5 min: learners say one phrase they will reuse in real life." },
    ],
    wrapUpTaskDe: "Schreibe eine kurze Nachricht: Ort, Uhrzeit und Aktivität für ein Treffen.",
  },
  {
    id: "a2-day-5-freizeit",
    course: "A2",
    day: "Day 5",
    dayNumber: 5,
    assignmentId: "A2-2.5",
    title: "A2 Day 5 · Was machst du in deiner Freizeit?",
    topic: "2.5 Freizeit",
    objective: "Students discuss hobbies, frequency, and preferences in extended turns.",
    estimatedDuration: "45–60 minutes",
    warmupQuestionsDe: ["Was machst du am liebsten nach der Arbeit / nach dem Kurs?", "Wie oft machst du Sport?", "Was möchtest du neu ausprobieren?"],
    keyPhrasesDe: ["In meiner Freizeit ...", "Ich mache das einmal/zweimal pro Woche.", "Am liebsten ...", "Ich würde gern ..."],
    studentQuestionsDe: ["Welche Hobbys hast du?", "Wie oft machst du dieses Hobby?", "Warum gefällt dir dieses Hobby?"],
    teacherNotesEn: ["Push adverbs of frequency (oft, manchmal, selten, nie).", "Require one follow-up question after each answer."],
    interactionFlow: [
      { phase: "Warm-up mingle", detailEn: "8 min: students ask warm-up questions to three classmates." },
      { phase: "Pair interview", detailEn: "12 min: complete all guided questions in pairs." },
      { phase: "Spotlight share", detailEn: "10 min: introduce partner's hobby profile to class." },
    ],
    wrapUpTaskDe: "Schreibe 4 Sätze über deine Freizeit mit Häufigkeit (z. B. zweimal pro Woche).",
  },
];

function compareChapter(a, b) {
  const aParts = String(a).split(".").map((part) => Number(part));
  const bParts = String(b).split(".").map((part) => Number(part));
  const maxLength = Math.max(aParts.length, bParts.length);

  for (let index = 0; index < maxLength; index += 1) {
    const left = aParts[index] ?? 0;
    const right = bParts[index] ?? 0;
    if (left !== right) return left - right;
  }

  return 0;
}

function createTemplateSlide(level, entry, lessonNumber) {
  const levelLabel = level.toUpperCase();
  const topicContext = {
    topicDe: entry.de,
    topicEn: entry.en,
    level: levelLabel,
    assignmentId: entry.assignment_id,
  };
  const questionSet = getSlideQuestionSet(entry.assignment_id, topicContext);

  return {
    id: entry.assignment_id.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    course: levelLabel,
    day: `Lesson ${lessonNumber}`,
    dayNumber: lessonNumber,
    assignmentId: entry.assignment_id,
    title: `${levelLabel} Lesson ${lessonNumber} · ${entry.de}`,
    topic: `${entry.chapter} ${entry.de}`,
    objective: `Students can communicate about ${entry.en.toLowerCase()} with clear ${levelLabel} sentence patterns.`,
    estimatedDuration: "45–60 minutes",
    warmupQuestionsDe: questionSet.warmupQuestionsDe,
    keyPhrasesDe: [
      `${entry.de}: wichtige Redemittel`,
      "Ich denke, dass ...",
      "Kannst du das bitte wiederholen?",
      "Ich brauche ein Beispiel.",
    ],
    studentQuestionsDe: questionSet.studentQuestionsDe,
    teacherNotesEn: [
      `Keep the lesson focused on high-frequency ${levelLabel} language for ${entry.en}.`,
      "Model one full exchange before pair speaking.",
      "Use short correction slots after each speaking phase.",
    ],
    interactionFlow: [
      { phase: "Input", detailEn: "8 min: activate vocabulary and useful sentence frames." },
      { phase: "Guided pairs", detailEn: "12 min: students use prompts with controlled answers." },
      { phase: "Free practice", detailEn: "12 min: switch partners and expand answers." },
      { phase: "Reflection", detailEn: "8 min: class feedback + correction recap." },
    ],
    wrapUpTaskDe: `Schreibe 3 Sätze zum Thema „${entry.de}“ und nutze neue Wörter von heute.`,
  };
}

function enhanceA1Day2PronounSlide(slide) {
  const assignmentId = String(slide.assignmentId || "").trim().toUpperCase();
  if (assignmentId !== "A1-1.1") return slide;

  return {
    ...slide,
    objective: "Students recognise all German subject pronouns and choose the correct regular present-tense verb ending for each pronoun.",
    estimatedDuration: "40–50 minutes",
    warmupQuestionsDe: [
      "Welche Personalpronomen gibt es im Deutschen?",
      "Wenn du ich siehst, welche Verbendung erwartest du?",
      "Wenn du wir siehst, welche Verbendung erwartest du?",
      "Wenn du ihr siehst, welche Verbendung erwartest du?",
      "Was ist der Unterschied zwischen sie und Sie?",
    ],
    keyPhrasesDe: [
      "ich → -e",
      "du → -st",
      "er / sie / es → -t",
      "wir → -en",
      "ihr → -t",
      "sie / Sie → -en",
      "lernen: ich lerne · du lernst · er/sie/es lernt · wir lernen · ihr lernt · sie/Sie lernen",
    ],
    studentQuestionsDe: [
      "Welche Endung hat ein regelmäßiges Verb bei ich?",
      "Welche Endung hat ein regelmäßiges Verb bei du?",
      "Welche Endung hat ein regelmäßiges Verb bei er, sie oder es?",
      "Welche Endung hat ein regelmäßiges Verb bei wir?",
      "Welche Endung hat ein regelmäßiges Verb bei ihr?",
      "Welche Endung hat ein regelmäßiges Verb bei sie im Plural?",
      "Welche Endung hat ein regelmäßiges Verb bei Sie als höfliche Anrede?",
      "Wie unterscheidest du sie und Sie?",
      "Korrigiere: Wir lernt Deutsch.",
      "Korrigiere: Ihr lernen Deutsch.",
      "Korrigiere: Sie lernt Deutsch. wenn Sie die höfliche Anrede meinen.",
      "Konjugiere lernen vollständig.",
    ],
    teacherNotesEn: [
      "Use the full pronoun table in this lesson: ich, du, er, sie, es, wir, ihr, sie, Sie.",
      "Ask ending-recognition questions directly: if you see wir, what ending should the verb have? If you see ihr, what ending?",
      "Make the two uses of sie visible: lowercase sie can be she or they; capital Sie is formal you.",
      "For regular verbs, drill the pattern -e, -st, -t, -en, -t, -en.",
      "Use correction items after the rule: Wir lernt → Wir lernen; Ihr lernen → Ihr lernt; formal Sie lernt → Sie lernen.",
      "Keep this lesson on pronouns and conjugation, not self-introduction.",
    ],
    interactionFlow: [
      { phase: "Full pronoun map", detailEn: "8 min: build ich, du, er, sie, es, wir, ihr, sie, Sie on the board and identify what each one means." },
      { phase: "Ending recognition", detailEn: "10 min: teacher points to a pronoun; students answer only with the expected ending: -e, -st, -t, -en, -t or -en." },
      { phase: "sie versus Sie", detailEn: "8 min: compare sie lernt, sie lernen and Sie lernen and identify the meaning from capitalization and verb form." },
      { phase: "Error detective", detailEn: "10 min: correct Wir lernt, Ihr lernen, Sie lernt and explain why." },
      { phase: "Full conjugation", detailEn: "8 min: conjugate lernen, wohnen and kommen across all pronouns." },
    ],
    wrapUpTaskDe: "Konjugiere lernen vollständig mit ich, du, er/sie/es, wir, ihr, sie und Sie.",
    teacherSupport: {
      ...(slide.teacherSupport || {}),
      lessonOverviewEn: "Day 2 Chapter 1.1 is a full pronoun-and-ending recognition lesson. Students should be able to see a pronoun and immediately predict the regular present-tense verb ending.",
      grammarFocusEn: [
        "ich → -e",
        "du → -st",
        "er/sie/es → -t",
        "wir → -en",
        "ihr → -t",
        "sie/Sie → -en",
        "Lowercase sie can mean she or they; capital Sie is formal you. The verb form helps distinguish singular sie (-t) from plural sie (-en), while capitalization distinguishes formal Sie.",
      ],
      modelExamplesDe: [
        "Ich lerne Deutsch.",
        "Du lernst Deutsch.",
        "Er lernt Deutsch. / Sie lernt Deutsch. / Es lernt.",
        "Wir lernen Deutsch.",
        "Ihr lernt Deutsch.",
        "sie lernen Deutsch.",
        "Sie lernen Deutsch.",
      ],
      commonMistakesEn: [
        "Using -t with wir: wir lernt instead of wir lernen.",
        "Using -en with ihr: ihr lernen instead of ihr lernt.",
        "Using singular sie with a plural ending when one woman is meant: sie lernen instead of sie lernt.",
        "Using formal Sie with a singular -t ending: Sie lernt instead of Sie lernen.",
        "Ignoring capitalization when distinguishing sie from Sie.",
      ],
    },
  };
}

function buildLevelSlides(level, dictionary = courseDictionary[level]) {
  const entries = Object.values(dictionary || {}).sort((left, right) => compareChapter(left.chapter, right.chapter));
  return entries.map((entry, index) => {
    const lessonNumber = String(level || "").toUpperCase() === "A1"
      ? getCourseTaskDay("A1", entry.assignment_id, index)
      : index + 1;
    return createTemplateSlide(level, entry, lessonNumber);
  });
}

function normalizeA1SlideDay(slide, fallbackIndex = 0) {
  slide = enhanceA1GenericLessonSlide(slide);
  const assignmentId = String(slide?.assignmentId || "").trim();
  if (!assignmentId) return slide;

  const dayNumber = getCourseTaskDay("A1", assignmentId, fallbackIndex);
  const normalizedAssignmentId = assignmentId.toUpperCase();
  if (normalizedAssignmentId === "A1-TUTORIAL") {
    return {
      ...slide,
      day: `Day ${dayNumber}`,
      dayNumber,
    };
  }

  const titleBody = String(slide.title || "")
    .replace(/^A1\s+(?:Day|Lesson)\s+\d+\s*·\s*/i, "")
    .replace(/^A1\s*·\s*/i, "")
    .trim();

  return {
    ...slide,
    day: `Day ${dayNumber}`,
    dayNumber,
    title: titleBody ? `A1 Day ${dayNumber} · ${titleBody}` : slide.title,
  };
}

// The published Day 2 combines material previously split between A1-0.2
// (alphabet) and A1-1.1 (pronouns and regular verb endings). It must not fall
// through to the generic template or inherit links for retired assignments.
const combinedA1Day2TeachingSlide = {
  id: "a1-0-2-1-1",
  course: "A1",
  day: "Day 2",
  dayNumber: 2,
  assignmentId: "A1-0.2_1.1",
  title: "A1 Day 2 · Alphabet, Personalpronomen und erste Verben",
  topic: "0.2 Alphabet, Personalpronomen und erste Verben",
  objective: "Students spell German words clearly, recognise umlauts and ß, and select correct present-tense verb endings for ich, du, er, wir, ihr and Sie.",
  estimatedDuration: "45–60 minutes",
  warmupQuestionsDe: [
    "Welche drei Umlautbuchstaben kennst du?",
    "Wie heißt das Zeichen ß?",
    "Wie buchstabierst du das Wort Haus?",
    "Wie sagt man lernen mit ich und du?",
  ],
  keyPhrasesDe: [
    "A, B, C … Ä, Ö, Ü und ß",
    "Ich lerne Deutsch.",
    "Du lernst Deutsch.",
    "Er lernt Deutsch.",
    "Wir lernen Deutsch.",
    "Ihr lernt Deutsch.",
    "Sie lernen Deutsch.",
  ],
  studentQuestionsDe: [
    "Wie viele Buchstaben hat das deutsche Standardalphabet?",
    "Buchstabiere bitte das Wort Bus.",
    "Welche Endung hat lernen bei ich?",
    "Wie heißt lernen bei du und er?",
    "Was ist richtig: wir lernt oder wir lernen?",
  ],
  teacherNotesEn: [
    "Distinguish the 26 standard letters from the additional characters Ä, Ö, Ü and ß; model clear letter names before spelling.",
    "Write the complete pronoun-and-ending pattern on the board: ich -e, du -st, er/sie/es -t, wir -en, ihr -t, sie/Sie -en.",
    "Correct only the specific subject–verb mismatch: wir lernt becomes wir lernen and ihr lernen becomes ihr lernt.",
    "Connect alphabet practice to short written words before introducing simple spoken subject–verb sentences.",
  ],
  interactionFlow: [
    { phase: "Alphabet and spelling", detailEn: "8 min: identify umlauts, Eszett and spell short words letter by letter." },
    { phase: "Pronouns and endings", detailEn: "10 min: match subject pronouns with -e, -st, -t and -en." },
    { phase: "Controlled sentence practice", detailEn: "12 min: complete and correct ich/du/er/wir/ihr/Sie sentences with lernen." },
    { phase: "Individual understanding checks", detailEn: "10 min: use the ten distinct lesson-specific alphabet and verb questions." },
  ],
  wrapUpTaskDe: "Buchstabiere Bus und ergänze: ich lerne, du lernst, wir lernen.",
  workbookConnection: {
    workbookUrl: "/campus/course/a1-day-2-foundations-workbook",
    subtitle: "One combined assignment · Five sections · 100 marks. Historical chapter submissions stay separate.",
    parts: [
      { label: "Teil 1 · Alphabet und Buchstabieren", detailEn: "Identify spelled words and special German letters." },
      { label: "Teil 2 · du, ihr oder Sie?", detailEn: "Choose the correct form of address for the situation." },
      { label: "Teil 3 · Personalpronomen", detailEn: "Choose the correct subject pronoun." },
      { label: "Teil 4 · Verbkonjugation", detailEn: "Complete the present-tense verb forms." },
      { label: "Teil 5 · Erste Sätze", detailEn: "Write four short personal-information sentences and spell a name." },
    ],
  },
  teacherSupport: {
    lessonOverviewEn: "Day 2 combines the first German spelling system with recognising subject pronouns and conjugating the regular verb lernen.",
    grammarFocusEn: [
      "Identify Ä, Ö, Ü as umlauts and ß as Eszett, distinct from the 26 standard alphabet letters.",
      "Match ich → -e, du → -st, er/sie/es → -t, wir → -en, ihr → -t, sie/Sie → -en.",
      "Choose verb endings from the subject; do not leave the infinitive after ich or du.",
    ],
    modelExamplesDe: [
      "Haus: H-A-U-S.",
      "Ich lerne Deutsch. Du lernst Deutsch. Er lernt Deutsch.",
      "Wir lernen Deutsch. Ihr lernt Deutsch. Sie lernen Deutsch.",
    ],
    commonMistakesEn: [
      "Confusing ß (Eszett) with B or grouping it with the three umlaut letters.",
      "Saying wir lernt rather than wir lernen.",
      "Saying ihr lernen rather than ihr lernt.",
      "Treating formal Sie as singular sie when choosing the verb ending.",
    ],
  },
};

const upgradedA1WorkbookAlignedSlidesDays1To5 = a1WorkbookAlignedSlidesDays1To5.map(enhanceA1Day2PronounSlide);

const curatedSlidesByAssignment = Object.fromEntries(
  [
    ...curatedSlides,
    combinedA1Day2TeachingSlide,
    ...upgradedA1WorkbookAlignedSlidesDays1To5,
    ...a1WorkbookAlignedSlidesDays6To10,
    ...a1LaterTeachingSlides,
    ...a2WorkbookAlignedSlides,
    ...a2WorkbookAlignedSlidesDays6To10,
    ...a2WorkbookAlignedSlidesDays11To15,
    ...a2WorkbookAlignedSlidesDays16To20,
    ...a2WorkbookAlignedSlidesDays21To24,
    ...a2WorkbookAlignedSlidesDays25To28,
    ...b1WorkbookAlignedSlidesDays1To10,
    ...b1WorkbookAlignedSlidesDays11To20,
    ...b1WorkbookAlignedSlidesDays21To28,
  ].map((slide) => [slide.assignmentId, slide]),
);

const a1Slides = [...buildLevelSlides("A1"), ...buildLevelSlides("A1", retiredCourseDictionary.A1)].map((slide, index) =>
  normalizeA1SlideDay(curatedSlidesByAssignment[slide.assignmentId] || slide, index),
);
const generatedA2Slides = buildLevelSlides("A2").map((slide) => curatedSlidesByAssignment[slide.assignmentId] || slide);
const b1Slides = buildLevelSlides("B1").map((slide) => curatedSlidesByAssignment[slide.assignmentId] || slide);

export const teachingSlides = [...a1Slides, ...generatedA2Slides, ...b1Slides, ...b2PresenterSlides, ...c1PresenterSlides, ...c2PresenterSlides];

export const teachingSlideIdAliases = Object.freeze({
  "a2-day-10-tourismus-feste": "a2-day-10-stadt-entdecken",
});

export function getCanonicalTeachingSlideId(id = "") {
  const normalized = String(id || "").trim();
  return teachingSlideIdAliases[normalized] || normalized;
}

export function getTeachingSlideById(id) {
  const canonicalId = getCanonicalTeachingSlideId(id);
  return teachingSlides.find((slide) => slide.id === canonicalId) || null;
}

export function getTeachingSlideByAssignmentId(assignmentId) {
  const normalized = String(assignmentId || "").trim().toUpperCase();
  if (!normalized) return null;
  return teachingSlides.find((slide) => String(slide.assignmentId || "").trim().toUpperCase() === normalized) || null;
}

export function getSlidesByCourse(courseId) {
  const normalized = String(courseId || "").trim().toUpperCase();
  return teachingSlides
    .filter((slide) => String(slide.course || "").trim().toUpperCase() === normalized)
    .filter((slide) => !(normalized === "A1" && slide.assignmentId === "A1-12.2"))
    .sort((a, b) => Number(a.dayNumber || 0) - Number(b.dayNumber || 0));
}

export function getSlideNavigation(id, courseId) {
  const courseSlides = courseId ? getSlidesByCourse(courseId) : teachingSlides;
  const index = courseSlides.findIndex((slide) => slide.id === id);
  if (index < 0) return { previous: null, next: null };
  return {
    previous: courseSlides[index - 1] || null,
    next: courseSlides[index + 1] || null,
  };
}

export function getAvailableSlideCourses() {
  return [...new Set(teachingSlides.map((slide) => slide.course).filter(Boolean))].sort();
}