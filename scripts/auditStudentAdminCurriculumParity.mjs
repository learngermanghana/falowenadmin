import { teachingSlides } from "../src/data/teachingSlides.js";
import { c2PresenterSlides } from "../src/data/c2PresenterSlides.js";
import {
  STRICT_PARITY_LEVELS,
  STUDENT_CURRICULUM_SOURCE_SHA,
  auditCurriculumParity,
} from "../src/data/studentCurriculumParity.js";

const LEARNER_REPO = "learngermanghana/falowenexamtrainer";
// Reviewed learner changes: C1 topic and grammar components add academic practice
// without changing the canonical titles, foundations or grammar labels. The
// C1 Day 1 writing override is separate from the canonical speaking profile.
// Keep the original source snapshot as the identity baseline; pin reviewed blobs
// individually so new changes still fail the drift audit.
const EXPECTED_SOURCE_BLOBS = Object.freeze({
  "web/src/components/A2SituationIntroduction.jsx": "a9f02875fcbe1b3df32b958ee935726914c01aa8",
  "web/src/components/B1TopicIntroduction.js": "4ada05e34ef79a7749bf1aa1b4993f2ee3e20d48",
  "web/src/data/b2LessonContentAlignment.js": "b4d5aa85272b2668f071bc5581f336900647de36",
  // Reviewed: learner My Notes bookmark markers only; curriculum content is unchanged.
  "web/src/components/C1TopicIntroduction.jsx": "a5e64ab8b1d0ed3b11ab57a400941b9a69c4182c",
  // Reviewed: C1 Days 1–3 writing overrides, practice/academic data and removed video resource; canonical lesson identities unchanged.
  "web/src/data/c1ContentRefresh.js": "de57ab11aeff38c3d2b40a8b56175d577b27914b",
  "web/src/data/c1AcademicCurriculum.js": "0c6dbbfeedb84ed55a6ba174c5cfd7145b2f2b9c",
  "web/src/data/c2TopicKnowledge.js": "6c39d126a82527566bb38fd14d2744e4beee8a1a",
  "web/src/data/c2ExamStandardContent.js": "84465011451ff180c848579714aa7743a2324dae",
  "web/src/components/C1Day1To6GrammarNotes.js": "411e06cc3dcb8e2be6fc3fc966b6bce529326264",
  "web/src/components/C1Day7ReisenGrammarNotes.js": "a33618b21a487082965224b69a652413e23a2331",
  "web/src/components/C1Day8To10GrammarNotes.js": "da5ba107a2b111b1d843d82c5f73dde729023718",
  "web/src/components/C1Day11GrammarNotes.js": "1b23094191709d06ebd0c9d5a6c0587307582950",
  "web/src/components/C1Day12To14GrammarNotes.js": "b5dd862c0f84ba5828ff175868661bcaf9da8f52",
  "web/src/components/C1Day15To17GrammarNotes.js": "b8af85db675954f7dd03175f1228ed5b843b69b5",
  "web/src/components/C1Day18To20GrammarNotes.js": "236a39e61bb1d025f027c04d00114e3dc605d5c3",
  "web/src/components/C1Day21To23GrammarNotes.js": "7b5db6007083b9e7baf875501704bd20c33a4291",
  "web/src/components/C1Day24To26GrammarNotes.js": "36c2ad4246279b7bbb71fccb6e8d826dd444e371",
  "web/src/components/C1Day27To28GrammarNotes.js": "ec008c45ffef7abdcef1aeb076c931c8678de933",
});

async function currentBlobSha(path) {
  const url = `https://api.github.com/repos/${LEARNER_REPO}/contents/${path}?ref=main`;
  const token = String(process.env.GITHUB_TOKEN || "").trim();
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "falowenadmin-curriculum-parity-audit",
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(url, { headers });
  if (!response.ok) {
    throw new Error(`Unable to inspect learner source ${path}: HTTP ${response.status}`);
  }
  const payload = await response.json();
  return payload.sha;
}

const sourceDrift = [];
for (const [path, expectedSha] of Object.entries(EXPECTED_SOURCE_BLOBS)) {
  const actualSha = await currentBlobSha(path);
  if (actualSha !== expectedSha) {
    sourceDrift.push({ path, expectedSha, actualSha });
  }
}

const paritySlides = [...teachingSlides.filter((slide) => String(slide.course || "").toUpperCase() !== "C2"), ...c2PresenterSlides];
const audit = auditCurriculumParity(paritySlides);
const strictMismatches = audit.filter(
  (item) => STRICT_PARITY_LEVELS.includes(item.level) && item.status !== "aligned",
);
const knownExceptions = audit.filter((item) => item.status === "known-exception");

console.log(`Learner curriculum snapshot: ${STUDENT_CURRICULUM_SOURCE_SHA}`);
console.log(`Audited ${audit.length} Admin lessons across A2-C2.`);
console.log(`Known explicit exceptions: ${knownExceptions.length}.`);

if (knownExceptions.length) {
  console.log("Known exceptions:");
  for (const item of knownExceptions) {
    console.log(`- ${item.level} Day ${item.day}: learner="${item.studentTitle}" admin="${item.adminTitle}"`);
  }
}

if (sourceDrift.length) {
  console.error("\nLearner curriculum source files changed. Refresh the Admin parity contract:");
  for (const item of sourceDrift) {
    console.error(`- ${item.path}: expected ${item.expectedSha}, current ${item.actualSha}`);
  }
}

if (strictMismatches.length) {
  console.error("\nUnexpected Student/Admin curriculum mismatches:");
  for (const item of strictMismatches) {
    console.error(`- ${item.level} Day ${item.day}: learner="${item.studentTitle}" admin="${item.adminTitle}"`);
  }
}

if (sourceDrift.length || strictMismatches.length) {
  process.exitCode = 1;
} else {
  console.log("\nCurriculum parity audit passed.");
}
