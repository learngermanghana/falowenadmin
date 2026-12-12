import { extractNamedChoiceAnswer } from "./namedChoiceAnswer.js";
import answersDictionary from "../data/answers_dictionary.json" with { type: "json" };
import { parseSubmissionSections } from "./submissionSections.js";
import { isA1Day2Assignment, selectA1Day2Reference } from "./a1Day2VersionedReference.js";

const OPTION_LETTERS = "ABCDEFGHX";
const GERMAN_ARTICLES = new Set(["der", "die", "das", "den", "dem", "des", "ein", "eine", "einen", "einem", "einer", "eines"]);
const ENGLISH_ARTICLES = new Set(["the", "a", "an"]);
const STOPWORDS = new Set([
  "ich", "du", "er", "sie", "es", "wir", "ihr", "ja", "nein", "gern", "gerne", "mag", "mochte", "moechte",
  "nicht", "spiele", "spielen", "kostet", "kosten", "ist", "sind", "bin", "ein", "eine", "der", "die", "das",
  "und", "oder", "zu", "in", "mit", "auf", "am", "im", "den", "dem", "des", "mein", "meine",
]);

const VOCABULARY_ALIASES = {
  head: ["head"],
  arm: ["arm"],
  leg: ["leg"],
  eye: ["eye"],
  nose: ["nose"],
  ear: ["ear"],
  mouth: ["mouth"],
  hand: ["hand"],
  foot: ["foot"],
  stomach: ["stomach", "belly"],
};

const HARDCODED_REFERENCE_ANSWERS = {};

const HARDCODED_VOCABULARY_KEYS = {};

export function normalizeAnswer(text = "") {
  return String(text)
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/(\d)(uhr)\b/g, "$1 $2")
    .trim();
}

function normalizeAssignmentId(value = "") {
  return String(value || "").trim().toUpperCase().replace(/_/g, ".");
}

function normalizePartId(value = "") {
  const normalized = normalizeAnswer(value).replace(/\s+/g, "");
  if (/teil(?:1|eins)|part(?:1|one)/.test(normalized)) return "teil1";
  if (/teil(?:2|zwei)|part(?:2|two)|schreiben|writing/.test(normalized)) return "teil2";
  if (/teil(?:3|drei)|part(?:3|three)|lesen|reading/.test(normalized)) return "teil3";
  if (/teil(?:4|vier)|part(?:4|four)|horen|hoeren|listening|audio/.test(normalized)) return "teil4";
  if (/teil(?:5|funf|fuenf)|part(?:5|five)/.test(normalized)) return "teil5";
  return "main";
}

function findReferenceEntryFromDictionary(assignmentId = "") {
  const normalizedAssignmentId = normalizeAssignmentId(assignmentId);
  if (!normalizedAssignmentId) return null;

  for (const [assignmentName, entry] of Object.entries(answersDictionary || {})) {
    const candidates = [assignmentName, entry?.assignment_id, entry?.assignmentId, entry?.assignmentKey, entry?.assignment].filter(Boolean);
    if (candidates.some((candidate) => normalizeAssignmentId(candidate) === normalizedAssignmentId)) {
      return {
        assignment: entry?.assignment || assignmentName,
        assignmentKey: entry?.assignmentKey || entry?.assignment_id || entry?.assignmentId || normalizedAssignmentId,
        ...entry,
      };
    }
  }
  return null;
}

function isWritingPart(referenceEntry = {}, partId = "main") {
  const normalizedPartId = normalizePartId(partId);
  const rawAnswers = referenceEntry.rawAnswers || referenceEntry.answers || {};
  const answerValues = Object.values(rawAnswers).map((value) => String(value || "").trim().toLowerCase());
  const writingPlaceholder = answerValues.length > 0 && answerValues.every((value) => /^(read|see|check) (the )?(comment|comments|instructions?)( for (the )?answers?)?$/.test(value));
  if (normalizedPartId === "main" && writingPlaceholder) return true;
  const writingParts = referenceEntry.writingParts || referenceEntry.writing_parts || [];
  if (Array.isArray(writingParts) && writingParts.map(normalizePartId).includes(normalizedPartId)) return true;
  const grading = referenceEntry.partGrading?.[partId] || referenceEntry.partGrading?.[normalizedPartId];
  const gradingMode = normalizeAnswer(grading?.gradingMode || grading?.mode || grading?.instruction || "");
  if (/writing|schreiben|ai written response/.test(gradingMode)) return true;
  const aiGradedParts = referenceEntry.aiGradedParts || referenceEntry.ai_graded_parts || [];
  if (Array.isArray(aiGradedParts) && aiGradedParts.map(normalizePartId).includes(normalizedPartId)) return true;

  const referenceAnswerParts = referenceEntry.referenceAnswerParts || referenceEntry.reference_answer_parts || [];
  const normalizedReferenceAnswerParts = Array.isArray(referenceAnswerParts) ? referenceAnswerParts.map(normalizePartId) : [];
  if (grading?.hasReferenceAnswers === true || normalizedReferenceAnswerParts.includes(normalizedPartId)) return false;

  const expectedParts = referenceEntry.expectedParts || referenceEntry.expected_parts || [];
  const normalizedExpectedParts = Array.isArray(expectedParts) ? expectedParts.map(normalizePartId) : [];
  const level = String(referenceEntry.level || referenceEntry.assignmentKey || referenceEntry.assignment_id || referenceEntry.assignmentId || "").toUpperCase();
  const legacyWritingPart = /^(A2|B1)(?:\b|-)/.test(level)
    && normalizedPartId === "teil2"
    && normalizedExpectedParts.includes(normalizedPartId)
    && normalizedReferenceAnswerParts.length > 0
    && !normalizedReferenceAnswerParts.includes(normalizedPartId);

  return legacyWritingPart;
}

function stripQuestionLabel(value = "") {
  return String(value || "")
    .replace(/^\s*(?:answer|antwort|frage|aufgabe|task|exercise|nr\.?|q)\s*\d{1,3}\s*[).:-]?\s*/i, "")
    .replace(/^\s*[a-z]\s*[).]\s*/i, "")
    .trim();
}

function getQuestionNumber(key = "", fallbackIndex = 0, value = "") {
  const fromValue = String(value || "").match(/(?:frage|answer|antwort|aufgabe|task|exercise|nr\.?|q)\s*(\d{1,3})\b/i);
  if (fromValue?.[1]) return Number(fromValue[1]);
  const fromKey = String(key || "").match(/(\d{1,3})/);
  if (fromKey?.[1]) return Number(fromKey[1]);
  return fallbackIndex + 1;
}

function stripAnswerQuestionLabel(value = "") {
  return String(value || "")
    .replace(/^\s*(?:answer|antwort|frage|aufgabe|task|exercise|nr\.?|q)\s*\d{1,3}\s*[).:-]?\s*/i, "")
    .replace(/^\s*anzeige\s*:\s*/i, "Anzeige ")
    .trim();
}

function extractOptionLetter(value = "") {
  const raw = stripAnswerQuestionLabel(value);
  const anzeige = raw.match(new RegExp(`\\banzeige\\s*([${OPTION_LETTERS}])\\b`, "i"));
  if (anzeige) return anzeige[1].toUpperCase();
  const explicit = raw.match(new RegExp(`^([${OPTION_LETTERS}])(?:\\s*[().:/-]|\\s+|$)`, "i"));
  return explicit ? explicit[1].toUpperCase() : "";
}

function extractOptionText(value = "") {
  return stripQuestionLabel(value)
    .replace(new RegExp(`^([${OPTION_LETTERS}])(?:\\s*[().:/-]|\\s+)`, "i"), "")
    .trim();
}

function findVocabularyKey(value = "") {
  const normalized = normalizeAnswer(value);
  return Object.entries(VOCABULARY_ALIASES).find(([, aliases]) => aliases.some((alias) => normalized.includes(alias)))?.[0] || "";
}

function extractExpectedVocabulary(value = "") {
  const raw = stripQuestionLabel(value);
  const parts = raw.split(/[-–:=]/).map((part) => part.trim()).filter(Boolean);
  if (parts.length < 2) return null;
  const leftKey = findVocabularyKey(parts[0]);
  if (leftKey) return { expected: normalizeAnswer(parts.slice(1).join(" ").split("/")[0]), vocabularyKey: leftKey };
  const rightKey = findVocabularyKey(parts.slice(1).join(" "));
  if (rightKey) return { expected: normalizeAnswer(parts[0].split("/")[0]), vocabularyKey: rightKey };
  return null;
}

function splitAlternatives(value = "") {
  return String(value || "").split(/\s*\/\s*/).map((item) => item.trim()).filter(Boolean);
}

function expectedFromReferenceValue(value = "") {
  const acceptedAnswers = Array.isArray(value?.acceptedAnswers) ? value.acceptedAnswers : [];
  const rawCandidates = value && typeof value === "object"
    ? [value.rawCorrectAnswer, value.raw, value.correctLetter, value.correctText, ...acceptedAnswers].filter(Boolean)
    : [String(value ?? "")];
  const raw = rawCandidates.find((candidate) => String(candidate).trim()) || "";
  if (/^(read|see|check) (the )?(comment|comments|instructions?)( for (the )?answers?)?$/i.test(String(raw).trim())) return { expected: "" };

  const vocabulary = rawCandidates.map(extractExpectedVocabulary).find(Boolean);
  if (vocabulary) {
    return {
      ...vocabulary,
      type: "vocabulary",
      raw,
      expectedDisplay: raw,
      accepted: [vocabulary.expected],
    };
  }

  const choice = value && typeof value === "object"
    ? String(value.correctLetter || "").toUpperCase() || rawCandidates.map(extractOptionLetter).find(Boolean)
    : extractOptionLetter(raw);

  if (choice) {
    const textCandidate = value?.correctText || rawCandidates.find((candidate) => extractOptionText(candidate)) || raw;
    const expectedText = extractOptionText(textCandidate);
    return {
      expected: choice.toUpperCase(),
      expectedText,
      type: "choice",
      raw: textCandidate,
      expectedDisplay: expectedText ? `${choice.toUpperCase()}) ${expectedText}` : choice.toUpperCase(),
      accepted: [choice.toUpperCase(), expectedText, ...acceptedAnswers].filter(Boolean),
    };
  }

  const accepted = rawCandidates.flatMap(splitAlternatives).map(normalizeAnswer).filter(Boolean);
  return {
    expected: normalizeAnswer(raw),
    expectedText: normalizeAnswer(raw),
    type: "text",
    raw,
    expectedDisplay: raw,
    accepted,
  };
}

function flattenAnswerObject(value = {}, path = []) {
  if (Array.isArray(value)) {
    return value.flatMap((nested, index) => flattenAnswerObject(nested, [...path, String(index + 1)]));
  }
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return [{ key: path.join("."), value: String(value) }];
  if (!value || typeof value !== "object") return [];
  if (value.correctLetter || value.correctText || value.rawCorrectAnswer || value.raw || value.acceptedAnswers) return [{ key: path.join("."), value }];
  return Object.entries(value).flatMap(([key, nested]) => flattenAnswerObject(nested, [...path, key]));
}

function parseReferenceText(text = "", partId = "main") {
  const entries = [];
  let orderedQuestion = 0;
  for (const line of String(text || "").split(/\r?\n|,(?=\s*\d{1,3}\s*[A-HX](?:\b|[).,:;–-]))/i)) {
    const trimmed = line.trim();
    if (!trimmed || /^(teil|part)\s*\d+\s*:?$/i.test(trimmed)) continue;
    const numbered = trimmed.match(/^(?:answer|antwort|frage|aufgabe|task|exercise|nr\.?|q)?\s*(\d{1,3})\s*[).:-]?\s*(.+)$/i);
    if (numbered) {
      entries.push({ key: `Answer${Number(numbered[1])}`, value: numbered[2].trim(), partId });
      orderedQuestion = Math.max(orderedQuestion, Number(numbered[1]));
    } else {
      orderedQuestion += 1;
      entries.push({ key: `Answer${orderedQuestion}`, value: trimmed, partId });
    }
  }
  return entries;
}

function addReferenceItems(items, entries, partId = "main", referenceEntry = {}) {
  if (isWritingPart(referenceEntry, partId)) return;
  entries.forEach((entry, index) => {
    const meta = expectedFromReferenceValue(entry.value);
    if (!meta.expected) return;
    const normalizedPartId = normalizePartId(entry.partId || partId);
    items.push({
      key: entry.key || `Answer${index + 1}`,
      partId: normalizedPartId,
      questionNumber: getQuestionNumber(entry.key, index, meta.raw),
      expected: meta.expected,
      expectedText: meta.expectedText || "",
      expectedRaw: meta.raw || entry.value,
      expectedDisplay: meta.expectedDisplay || meta.raw || entry.value,
      accepted: meta.accepted || [],
      type: meta.type,
      vocabularyKey: meta.vocabularyKey || "",
      matchingMode: String(
        referenceEntry.answerMatchingMode
          || referenceEntry.textMatchingMode
          || referenceEntry.partGrading?.[partId]?.answerMatchingMode
          || referenceEntry.partGrading?.[normalizedPartId]?.answerMatchingMode
          || "",
      ).trim().toLowerCase(),
    });
  });
}

function buildReferenceItems(referenceEntry = {}) {
  if (!referenceEntry || typeof referenceEntry !== "object") return [];
  // A writing-only assignment must never turn placeholder metadata into an objective question.
  if (String(referenceEntry.format || "").trim().toLowerCase() === "writing") return [];
  const declaredReferenceParts = referenceEntry.referenceAnswerParts ?? referenceEntry.reference_answer_parts;
  const declaredWritingParts = referenceEntry.writingParts ?? referenceEntry.writing_parts;
  if (Array.isArray(declaredReferenceParts) && declaredReferenceParts.length === 0 && Array.isArray(declaredWritingParts) && declaredWritingParts.length > 0) return [];
  const items = [];

  for (const [partId, part] of Object.entries(referenceEntry.parts || {})) {
    const entries = Array.isArray(part?.answers)
      ? part.answers.map((answer, index) => ({ key: answer.questionKey || answer.key || `Answer${index + 1}`, value: answer, partId }))
      : flattenAnswerObject(part?.answers || part).map((entry) => ({ ...entry, partId }));
    addReferenceItems(items, entries, partId, referenceEntry);
  }

  const rawSources = [referenceEntry.rawAnswers, referenceEntry.answers, referenceEntry.answerKeys, referenceEntry.answer_key, referenceEntry.key].filter(Boolean);
  for (const source of rawSources) {
    if (typeof source === "string") {
      addReferenceItems(items, parseReferenceText(source), "main", referenceEntry);
      continue;
    }
    if (!source || typeof source !== "object") continue;
    const entries = Object.entries(source);
    const hasPartKeys = entries.some(([key]) => /teil\s*[1-5]|part\s*[1-5]|lesen|h[oö]ren|hoeren|schreiben|writing|reading|listening/i.test(key));
    if (hasPartKeys) {
      for (const [key, nested] of entries) {
        const partId = normalizePartId(key);
        const partEntries = typeof nested === "string" ? parseReferenceText(nested, partId) : flattenAnswerObject(nested).map((entry) => ({ ...entry, partId }));
        addReferenceItems(items, partEntries, partId, referenceEntry);
      }
    } else {
      addReferenceItems(items, flattenAnswerObject(source), "main", referenceEntry);
    }
  }

  // Normalized parts and rawAnswers describe the same questions. Count each
  // part/question once, even when boolean text normalizes to a choice letter.
  const seen = new Set();
  return items.filter((item) => {
    const dedupeKey = `${item.partId}:${item.questionNumber}`;
    if (seen.has(dedupeKey)) return false;
    seen.add(dedupeKey);
    return true;
  });
}

const splitSubmissionIntoSections = parseSubmissionSections;

function splitIntoAnswerBlocks(text = "") {
  return String(text || "").split(/\n\s*\n+/).map((block) => block.trim()).filter(Boolean);
}

function leadingUnlabelledSubmissionText(text = "") {
  const sourceText = String(text || "");
  const markerRegex = /(?:^|\n)[ \t]*((?:teil|part)[ \t]*[1-5]\b[^\n]*|lesen|reading|h[oö]ren|hoeren|listening|schreiben|writing)[ \t]*(?=\n|$)/i;
  const marker = markerRegex.exec(sourceText);
  return marker ? sourceText.slice(0, marker.index).trim() : sourceText.trim();
}

function parseNumberedEntriesFromChunk(chunk = "") {
  const trimmed = String(chunk || "").trim();
  if (!trimmed) return [];

  const compactChoiceSequence = /^(?:\d{1,3}\s*[A-HX](?:\s*[).,:–-])?)(?:\s+\d{1,3}\s*[A-HX](?:\s*[).,:–-])?)+$/i;
  const source = compactChoiceSequence.test(trimmed)
    ? trimmed.replace(/(^|\s)(\d{1,3})(?=[A-HX](?:\s*[).,:–-]|\s|$))/gi, "$1$2.")
    : trimmed;

  const cleanParsedAnswer = (value = "") => String(value || "")
    .replace(/^[).,:;–-]+\s*/, "")
    .trim();

  const labelled = source.match(/^\s*(?:answer|antwort|frage|question|aufgabe|task|exercise|nr\.?|q)\s*(\d{1,3})\s*[).:–-]?\s*(.+?)\s*$/i);
  if (labelled && normalizeAnswer(labelled[2])) {
    return [{ number: Number(labelled[1]), answer: labelled[2].trim() }];
  }

  // A compact question marker must have punctuation ("1.", "2:") or be
  // followed by an option letter ("1A", "2 B"). Bare numbers inside an
  // answer, such as "10 Euro" or "7 Uhr", are answer text, not a new item.
  const compactPattern = /(?:^|\s)(\d{1,3})(?:\s*[)–-]\s*|\s*[.,:](?!\d)\s*|\s+(?=[A-HX](?:\s*[).,:–-]|\s|$)))(.*?)(?=\s+\d{1,3}(?:\s*[)–-]\s*|\s*[.,:](?!\d)\s*|\s+(?=[A-HX](?:\s*[).,:–-]|\s|$)))|$)/g;
  const compactMatches = [...source.matchAll(compactPattern)]
    .map((match) => ({ number: Number(match[1]), answer: cleanParsedAnswer(match[2]) }))
    .filter((entry) => Number.isFinite(entry.number) && normalizeAnswer(entry.answer));

  if (compactMatches.length > 1) return compactMatches;

  const single = source.match(/^\s*(?:answer|antwort|frage|question|aufgabe|task|exercise|nr\.?|q)?\s*(\d{1,3})\s*[).:–-]?\s*(.+?)\s*$/i);
  if (single && normalizeAnswer(single[2])) return [{ number: Number(single[1]), answer: cleanParsedAnswer(single[2]) }];

  return [];
}

function extractNumberedTextEntries(text = "") {
  const entries = [];
  let pendingQuestionNumber = null;
  let pendingNumberedQuestion = null;
  for (const rawLine of String(text || "").split(/\r?\n|,(?=\s*\d{1,3}\s*[A-HX](?:\b|[).,:;–-]))/i)) {
    const line = rawLine.trim();
    if (!line) continue;
    const questionLabel = line.match(/^\s*(?:frage|answer|antwort|aufgabe|task|exercise|nr\.?|q)\s*(\d{1,3})\s*[).:-]?\s*$/i);
    if (questionLabel) {
      pendingQuestionNumber = Number(questionLabel[1]);
      continue;
    }
    const parsed = parseNumberedEntriesFromChunk(line);
    const numberedQuestionPrompt = parsed.length === 1
      && /\?\s*$/.test(parsed[0].answer)
      && !extractOptionLetter(parsed[0].answer);
    if (numberedQuestionPrompt) {
      if (pendingNumberedQuestion) entries.push(pendingNumberedQuestion);
      pendingNumberedQuestion = { number: parsed[0].number, answer: parsed[0].answer };
      pendingQuestionNumber = null;
      continue;
    }
    if (pendingNumberedQuestion) {
      if (!parsed.length && normalizeAnswer(line)) {
        entries.push({ number: pendingNumberedQuestion.number, answer: line });
        pendingNumberedQuestion = null;
        continue;
      }
      entries.push(pendingNumberedQuestion);
      pendingNumberedQuestion = null;
    }
    if (pendingQuestionNumber && parsed.length === 1) {
      entries.push({ number: pendingQuestionNumber, answer: parsed[0].answer });
      pendingQuestionNumber = null;
      continue;
    }
    if (parsed.length) {
      entries.push(...parsed);
      pendingQuestionNumber = null;
    } else if (pendingQuestionNumber && normalizeAnswer(line)) {
      entries.push({ number: pendingQuestionNumber, answer: line });
      pendingQuestionNumber = null;
    }
  }
  if (pendingNumberedQuestion) entries.push(pendingNumberedQuestion);
  return entries.sort((a, b) => a.number - b.number);
}

function extractLeadingUnnumberedAnswer(text = "") {
  for (const rawLine of String(text || "").split(/\r?\n|,(?=\s*\d{1,3}\s*[A-HX](?:\b|[).,:;–-]))/i)) {
    const line = rawLine.trim();
    if (!line) continue;
    if (/^\s*(?:answer|antwort|frage|aufgabe|task|exercise|nr\.?|q)?\s*[12]\s*[).:-]?\s*.+/i.test(line)) return "";
    return line;
  }
  return "";
}

function extractRestartedNumberingEntries(text = "") {
  const entries = extractNumberedTextEntries(text);
  if (entries[0]?.number === 2 && !entries.some((entry) => entry.number === 1)) {
    const leadingAnswer = extractLeadingUnnumberedAnswer(text);
    if (leadingAnswer) return [{ number: 1, answer: leadingAnswer }, ...entries];
  }
  return entries;
}

function extractNumberedTextAnswers(text = "") {
  return Object.fromEntries(extractNumberedTextEntries(text).map((entry) => [entry.number, entry.answer]));
}

const A1_11_LEGACY_REFERENCE_ENTRY = {
  answers: {
    teil1: {
      Answer1: "B) Entschuldigung, wo ist der Bahnhof?",
      Answer2: "B) Links abbiegen",
      Answer3: "B) Auf der rechten Seite, direkt neben dem großen Supermarkt",
      Answer4: "B) Wie komme ich zur nächsten Apotheke?",
      Answer5: "C) Gute Reise und einen schönen Tag noch",
    },
    teil2: {
      Answer1: "C) Wie komme ich zur nächsten Apotheke?",
      Answer2: "C) Rechts abbiegen",
      Answer3: "B) Auf der linken Seite, direkt neben der Bäckerei",
      Answer4: "A) Gehen Sie geradeaus bis zur Kreuzung, dann links",
      Answer5: "C) Einen schönen Tag noch",
    },
    teil3: {
      Answer1: "Fragen nach dem Weg: 'Entschuldigung, wie komme ich zum Bahnhof'",
      Answer2: "Die Straße überqueren: 'Überqueren Sie die Straße'",
      Answer3: "Geradeaus gehen: 'Gehen Sie geradeaus'",
      Answer4: "Links abbiegen: 'Biegen Sie links ab'",
      Answer5: "Rechts abbiegen: 'Biegen Sie rechts ab'",
    },
  },
  expectedParts: ["teil1", "teil2", "teil3"],
  referenceAnswerParts: ["teil1", "teil2", "teil3"],
};

function isA111LegacySubmission(assignmentId = "", sections = [], submissionText = "") {
  if (normalizeAssignmentId(assignmentId) !== "A1-11") return false;
  // Modern A1-11 also contains Teil 3: five Richtig/Falsch Wegbeschreibung questions.
  // Recognize the former workbook from its five objective letter answers in Teil 1,
  // not simply from the presence of Teil 3.
  const teil3 = sections.find(section => section.partId === "teil3");
  if (teil3) {
    const teil1 = sections.find(section => section.partId === "teil1");
    const answers = teil1 ? extractRestartedNumberingEntries(teil1.text) : [];
    return answers.length >= 5 && answers.slice(0, 5).every(entry =>
      /^[A-D](?:$|[\s.)-])/i.test(String(entry.answer || "").trim()));
  }
  const objectiveCount = sections.reduce(
    (count, section) => count + extractRestartedNumberingEntries(section.text).length,
    0,
  );
  if (objectiveCount > 10) return true;
  return extractNumberedTextEntries(submissionText).length > 10;
}

// Preserve the original Day 8 listening answers for submissions made before
// the country/origin dialogue was introduced. Old work must not be regraded
// against questions that those learners never heard.
const A1_4_LISTENING_V2_ANSWERS = {
  "Teil 2": {
    Answer1: "C) Neun",
    Answer2: "B) Polnisch",
    Answer3: "D) Niederländisch",
    Answer4: "A) Deutsch",
    Answer5: "C) Paris",
    Answer6: "B) Amsterdam",
    Answer7: "C) In der Schweiz",
  },
  "Teil 3": {
    Answer1: "A) Aus Spanien",
    Answer2: "B) In Berlin",
    Answer3: "B) Spanisch und ein bisschen Italienisch",
    Answer4: "A) Jeden Tag",
    Answer5: "B) Fußball spielen und Musik hören",
  },
};

const A1_4_LEGACY_ANSWERS = {
  Answer1: "C) Neun",
  Answer2: "B) Polnisch",
  Answer3: "D) Niederländisch",
  Answer4: "A) Deutsch",
  Answer5: "C) Paris",
  Answer6: "B) Amsterdam",
  Answer7: "C) In der Schweiz",
  Answer8: "C) In Italien und Frankreich",
  Answer9: "C) Rom",
  Answer10: "B) Das Essen",
  Answer11: "B) Paris",
  Answer12: "A) Nach Spanien",
};

// Preserve original A1-6 apartment/vocabulary answers for submissions
// received before the 10-question reading and listening workbook.
const A1_6_LEGACY_ANSWERS = {
  "Answer1": "Das Wohnzimmer – the living room",
  "Answer2": "Die Küche – the kitchen",
  "Answer3": "Das Schlafzimmer – the bedroom",
  "Answer4": "Das Badezimmer – the bathroom",
  "Answer5": "Der Balkon – the balcony",
  "Answer6": "Der Flur – the hallway",
  "Answer7": "Das Bett – the bed",
  "Answer8": "Der Tisch – the table",
  "Answer9": "Der Stuhl – the chair",
  "Answer10": "Der Schrank – the wardrobe",
  "Answer11": "B) Vier",
  "Answer12": "A) Ein Sofa und ein Fernseher",
  "Answer13": "B) Einen Herd, einen Kühlschrank und einen Tisch mit vier Stühlen",
  "Answer14": "C) Ein großes Bett",
  "Answer15": "D) Eine Dusche, eine Badewanne und ein Waschbecken",
  "Answer16": "B) Klein und schön",
  "Answer17": "C) Blumen und einen kleinen Tisch mit zwei Stühlen",
  "Answer18": "B",
  "Answer19": "B",
  "Answer20": "B",
  "Answer21": "C",
  "Answer22": "D",
  "Answer23": "B",
  "Answer24": "C"
};

const A1_6_WORKBOOK_V2_ANSWERS = {
  "Teil 1": { Answer1: "Falsch", Answer2: "Richtig", Answer3: "Richtig", Answer4: "Falsch", Answer5: "Richtig" },
  "Teil 2": { Answer1: "B", Answer2: "A", Answer3: "C", Answer4: "B", Answer5: "C" },
};

// Preserve old A1-7 recordings for historical attempts. New workbook
// submissions explicitly carry A1-7-HOEREN-V3 to select the replacement key.
const A1_7_READING_V1_ANSWERS = {
  "Teil 1": {
    Answer1: "B) Zwei Tage",
    Answer2: "A) 10 Minuten",
    Answer3: "B) Eine Stunde",
    Answer4: "C) Um 20 Uhr",
    Answer5: "B) Zwei Stunden",
  },
  "Teil 2": {
    Answer1: "A) Richtig",
    Answer2: "B) Falsch",
    Answer3: "A) Richtig",
    Answer4: "B) Um sechs Uhr",
    Answer5: "A) Um Viertel vor sechs, er holt Anna ab.",
  },
};

const A1_7_HOEREN_V3_ANSWERS = {
  "Teil 1": {
    Answer1: "Falsch",
    Answer2: "Richtig",
    Answer3: "Richtig",
    Answer4: "Richtig",
    Answer5: "Falsch",
  },
  "Teil 2": {
    Answer1: "B) Um 16:00 Uhr",
    Answer2: "B) Um 6:30 Uhr",
    Answer3: "C) Er sieht fern.",
    Answer4: "B) Um 18:00 Uhr",
    Answer5: "A) Tom holt Anna ab.",
  },
};

const A1_7_READING_V2_ANSWERS = {
  "Teil 1": {
    Answer1: "Falsch",
    Answer2: "Richtig",
    Answer3: "Richtig",
    Answer4: "Richtig",
    Answer5: "Falsch",
  },
  "Teil 2": {
      "Answer1": "Richtig",
      "Answer2": "Falsch",
      "Answer3": "Richtig",
      "Answer4": "B) Um sechs Uhr",
      "Answer5": "A) Um Viertel vor sechs, er holt Anna ab."
  },
};

export function selectVersionedObjectiveReferenceEntry(referenceEntry = {}, submissionText = "", assignmentId = "") {
  const resolvedAssignmentId = assignmentId
    || referenceEntry?.assignmentKey
    || referenceEntry?.assignmentId
    || referenceEntry?.assignment_id
    || "";
  if (isA1Day2Assignment(resolvedAssignmentId)) return selectA1Day2Reference(referenceEntry, submissionText, resolvedAssignmentId);
  if (normalizeAssignmentId(resolvedAssignmentId) === "B1-1.2") {
    const current = Object.values(answersDictionary).find(entry => entry.assignment_id === "B1-1.2");
    const isV2 = String(submissionText || "").split(/\r?\n/).some(line => line.trim() === "B1-1.2-HOEREN-V2");
    const selected = isV2 ? current : current.workbookRevisions["b1-day2-legacy"];
    const { parts, rawAnswers, answers, answerKeys, answer_key, key, ...base } = referenceEntry;
    return { ...base, ...selected, answers: selected.answers, totalAnswers: 12, expectedParts: ["teil3", "teil4"], referenceAnswerParts: ["teil3", "teil4"], writingParts: [], aiGradedParts: [], workbookVersion: isV2 ? "B1-1.2-HOEREN-V2" : "b1-day2-legacy" };
  }
  if (normalizeAssignmentId(resolvedAssignmentId) === "A1-12.1" && /A1-12\.1-(?:READING-V2|BAHNHOF-HOEREN-V3)/i.test(submissionText)) {
    const source = Object.values(answersDictionary).find(entry => entry.assignment_id === "A1-12.1");
    const newListening = /A1-12\.1-BAHNHOF-HOEREN-V3/i.test(submissionText);
    const revision = source.workbookRevisions[newListening ? "a1-12.1-bahnhof-hoeren-v3" : "a1-12.1-bahn-auto-beruf-v2"];
    const { parts: _parts, rawAnswers: _rawAnswers, answerKeys: _keys, answer_key: _key, key: _legacyKey, ...base } = referenceEntry;
    return { ...base, ...revision, totalAnswers: 10, excludedParts: ["teil2"], writingParts: [], aiGradedParts: [],
      partGrading: {
        teil1: { label: "Bahn, Auto & Beruf", hasReferenceAnswers: true, gradingMode: "answer_key" },
        teil3: { label: "Hören", hasReferenceAnswers: true, gradingMode: "answer_key" },
      },
    };
  }
  if (normalizeAssignmentId(resolvedAssignmentId) === "A1-6") {
    const isV2 = /A1-6-WORKBOOK-V2/i.test(submissionText);
    // Choose exactly one answer representation. Cloud-synced entries contain
    // both parts and rawAnswers, which otherwise count Richtig/Falsch twice.
    const {
      parts: _normalizedParts,
      rawAnswers: _rawAnswers,
      answerKeys: _answerKeys,
      answer_key: _answerKey,
      key: _key,
      totalAnswers: _oldTotalAnswers,
      ...baseReference
    } = referenceEntry || {};
    return {
      ...baseReference,
      answers: isV2 ? A1_6_WORKBOOK_V2_ANSWERS : A1_6_LEGACY_ANSWERS,
      totalAnswers: isV2 ? 10 : 24,
      expectedParts: isV2 ? ["teil1", "teil2"] : ["main"],
      referenceAnswerParts: isV2 ? ["teil1", "teil2"] : ["main"],
      writingParts: [],
      aiGradedParts: [],
      excludedParts: [],
      answerLayout: isV2 ? "multipart" : "flat",
      partGrading: isV2
        ? {
          teil1: { label: "Lesen", hasReferenceAnswers: true, gradingMode: "answer_key" },
          teil2: { label: "Hören", hasReferenceAnswers: true, gradingMode: "answer_key" },
        }
        : { main: { label: "main", hasReferenceAnswers: true, gradingMode: "answer_key" } },
    };
  }
  if (normalizeAssignmentId(resolvedAssignmentId) === "A1-7") {
    const revisedReading = /A1-7-READING-V2/i.test(submissionText);
    const revisedListening = /A1-7-HOEREN-V3/i.test(submissionText);
    // Choose only one reference representation, even when Firestore has both
    // normalized parts and rawAnswers from a previous answer-key sync.
    const {
      parts: _normalizedParts, rawAnswers: _rawAnswers,
      answerKeys: _answerKeys, answer_key: _answerKey, key: _key,
      totalAnswers: _oldTotal,
      ...baseReference
    } = referenceEntry || {};
    return {
      ...baseReference,
      answers: revisedListening ? A1_7_HOEREN_V3_ANSWERS : revisedReading ? A1_7_READING_V2_ANSWERS : A1_7_READING_V1_ANSWERS,
      totalAnswers: 10,
      expectedParts: ["teil1", "teil2"],
      referenceAnswerParts: ["teil1", "teil2"],
      writingParts: [],
      aiGradedParts: [],
      excludedParts: [],
      answerLayout: "multipart",
      partGrading: {
        teil1: { label: "Lesen", hasReferenceAnswers: true, gradingMode: "answer_key" },
        teil2: { label: "Hören", hasReferenceAnswers: true, gradingMode: "answer_key" },
      },
    };
  }
  if (normalizeAssignmentId(resolvedAssignmentId) === "A1-4" && /GOETHE_A1_TUTOR_SPEAKING_V1/i.test(submissionText)) {
    // Current workbook includes translation, verified speaking and listening.
    const {
      parts: _staleParts,
      rawAnswers: _staleRawAnswers,
      totalAnswers: _staleTotalAnswers,
      answerKeys: _staleKeys,
      ...baseReference
    } = referenceEntry || {};
    const current = Object.values(answersDictionary).find(entry => entry.assignment_id === "A1-4");
    return {
      ...baseReference,
      answers: current.answers,
      totalAnswers: 10,
      expectedParts: ["teil1", "teil2", "teil3"],
      referenceAnswerParts: ["teil1", "teil3"],
      writingParts: [],
      aiGradedParts: [],
      answerLayout: "multipart",
      partGrading: {
        teil1: current.partGrading.teil1,
        teil2: { label: "Sprechen · Sich vorstellen", hasReferenceAnswers: false, gradingMode: "tutor_verified_speaking" },
        teil3: { label: "Hören", hasReferenceAnswers: true, gradingMode: "answer_key" },
      },
    };
  }
  if (normalizeAssignmentId(resolvedAssignmentId) === "A1-4") {
    if (/A1-4-LISTENING-V2/i.test(submissionText)) {
      // The tagged lesson must grade against V2 even if an older cloud
      // answer-key registry has not yet been synced on this Admin device.
      const {
        parts: _oldParts,
        rawAnswers: _oldRawAnswers,
        totalAnswers: _oldTotalAnswers,
        ...baseReference
      } = referenceEntry || {};
      return {
        ...baseReference,
        answers: A1_4_LISTENING_V2_ANSWERS,
        rawAnswers: A1_4_LISTENING_V2_ANSWERS,
        totalAnswers: 12,
        expectedParts: ["teil2", "teil3"],
        referenceAnswerParts: ["teil2", "teil3"],
        answerLayout: "multipart",
        partGrading: {
          teil2: { label: "Lesen", hasReferenceAnswers: true, gradingMode: "answer_key" },
          teil3: { label: "Hören", hasReferenceAnswers: true, gradingMode: "answer_key" },
        },
      };
    }
    // The old workbook serialized its 12 objective answers as a flat key:
    // 7 reading questions + 5 listening questions. Keep that key stable.
    const {
      parts: _newParts,
      rawAnswers: _newRawAnswers,
      totalAnswers: _newTotalAnswers,
      ...baseReference
    } = referenceEntry || {};
    return {
      ...baseReference,
      answers: A1_4_LEGACY_ANSWERS,
      rawAnswers: A1_4_LEGACY_ANSWERS,
      totalAnswers: 12,
      expectedParts: ["main"],
      referenceAnswerParts: ["main"],
      writingParts: [],
      aiGradedParts: [],
      excludedParts: [],
      answerLayout: "flat",
      partGrading: {
        main: { label: "main", hasReferenceAnswers: true, gradingMode: "answer_key" },
      },
    };
  }
  if (normalizeAssignmentId(resolvedAssignmentId) !== "A1-11") return referenceEntry || {};

  const sections = splitSubmissionIntoSections(submissionText);
  if (!isA111LegacySubmission(resolvedAssignmentId, sections, submissionText)) return referenceEntry || {};

  const {
    parts: _currentNormalizedParts,
    rawAnswers: _currentRawAnswers,
    totalAnswers: _currentTotalAnswers,
    ...baseReference
  } = referenceEntry || {};

  return {
    ...baseReference,
    answers: A1_11_LEGACY_REFERENCE_ENTRY.answers,
    rawAnswers: A1_11_LEGACY_REFERENCE_ENTRY.answers,
    totalAnswers: 15,
    expectedParts: A1_11_LEGACY_REFERENCE_ENTRY.expectedParts,
    referenceAnswerParts: A1_11_LEGACY_REFERENCE_ENTRY.referenceAnswerParts,
    writingParts: [],
    aiGradedParts: [],
    excludedParts: [],
    answerLayout: "multipart",
    partGrading: {
      teil1: { label: "Teil 1", hasReferenceAnswers: true, gradingMode: "answer_key" },
      teil2: { label: "Teil 2", hasReferenceAnswers: true, gradingMode: "answer_key" },
      teil3: { label: "Teil 3", hasReferenceAnswers: true, gradingMode: "answer_key" },
    },
  };
}

const A1_8_LEGACY_REFERENCE_ENTRY = {
  answers: {
    Answer1: "B) Zwei Uhr nachmittags",
    Answer2: "B) 29 Tage",
    Answer3: "B) April",
    Answer4: "C) 03.02.2024",
    Answer5: "C) Mittwoch",
    Answer6: "Falsch",
    Answer7: "Richtig",
    Answer8: "Richtig",
    Answer9: "Falsch",
    Answer10: "Richtig",
    Answer11: "B) Um Mitternacht",
    Answer12: "B) Vier Uhr nachmittags",
    Answer13: "C) 28 Tage",
    Answer14: "B) Tag. Monat. Jahr",
    Answer15: "D) Montag",
  },
  expectedParts: ["main"],
  referenceAnswerParts: ["main"],
};

function isA18LegacySubmission(assignmentId = "", sections = [], submissionText = "") {
  if (normalizeAssignmentId(assignmentId) !== "A1-8") return false;
  if (sections.some((section) => section.partId === "teil3")) return true;
  const objectiveCount = sections.reduce(
    (count, section) => count + extractRestartedNumberingEntries(section.text).length,
    0,
  );
  if (objectiveCount > 10) return true;
  return extractNumberedTextEntries(submissionText).length > 10;
}

const A1_7_LEGACY_REFERENCE_ENTRY = {
  answers: {
    teil1: {
      Answer1: "B) Um Viertel vor sieben",
      Answer2: "B) Um halb acht",
      Answer3: "C) Um Viertel nach acht",
      Answer4: "B) Am Dienstag und Donnerstag",
      Answer5: "A) Um Viertel vor sieben",
      Answer6: "C) Um Viertel nach sieben",
      Answer7: "A) Um Viertel nach neun",
    },
    teil2: {
      Answer1: "B) Um sieben Uhr",
      Answer2: "B) Um acht Uhr",
      Answer3: "B) Um sechs Uhr",
      Answer4: "B) Um zehn Uhr",
      Answer5: "A) Sie geht zur Arbeit",
      Answer6: "B) Um neun Uhr",
      Answer7: "B) Er geht in die Bibliothek",
      Answer8: "B) Bis zwei Uhr nachmittags",
      Answer9: "B) Um drei Uhr nachmittags",
      Answer10: "B) Um sieben Uhr",
    },
  },
  expectedParts: ["teil1", "teil2"],
  referenceAnswerParts: ["teil1", "teil2"],
};

function isA17LegacySubmission(assignmentId = "", sections = []) {
  if (normalizeAssignmentId(assignmentId) !== "A1-7") return false;
  const objectiveSections = sections.filter((section) => section.partId === "teil1" || section.partId === "teil2");
  return objectiveSections.some((section) => extractRestartedNumberingEntries(section.text).length > 5);
}

const A2_7_18_LEGACY_ADVERT_OPTION_MAPS = [
  { A: "A", B: "B", C: "D", D: "F" },
  { A: "E", B: "F", C: "C", D: "B" },
  { A: "B", B: "A", C: "D", D: "E" },
  { A: "C", B: "A", C: "D", D: "B" },
  { A: "C", B: "E", C: "A", D: "B" },
];

const A2_7_18_LEGACY_REFERENCE_ENTRY = {
  answers: {
    teil3: {
      Answer1: "B) Sparkasse",
      Answer2: "F) ING-DiBa",
      Answer3: "B) Sparkasse",
      Answer4: "D) Volksbank",
      Answer5: "C) Commerzbank",
    },
    teil4: {
      Answer1: "B) Reisepass, Meldebescheinigung, Einkommensnachweis",
      Answer2: "B) Eine Stunde",
      Answer3: "B) Drei",
      Answer4: "A) Basiskonto",
      Answer5: "D) Die Formulare vor dem Termin online ausfüllen",
    },
  },
  expectedParts: ["teil2", "teil3", "teil4"],
  writingParts: ["teil2"],
  aiGradedParts: ["teil2"],
  referenceAnswerParts: ["teil3", "teil4"],
};

function isA2718LegacySubmission(assignmentId = "", sections = []) {
  if (normalizeAssignmentId(assignmentId) !== "A2-7.18") return false;
  const teil3 = sections.find((section) => section.partId === "teil3");
  const teil4 = sections.find((section) => section.partId === "teil4");
  if (!teil3 || !teil4) return false;
  const legacyTeil3 = extractRestartedNumberingEntries(teil3.text).sort((a, b) => a.number - b.number);
  const legacyTeil4 = extractRestartedNumberingEntries(teil4.text).sort((a, b) => a.number - b.number);
  return hasSequentialNumbers(legacyTeil3, 7) && hasSequentialNumbers(legacyTeil4, 3);
}

function remapLegacyA2718Choice(answer = "", optionMap = {}) {
  const letter = extractOptionLetter(answer);
  if (!letter) return answer;
  return optionMap[letter] || answer;
}

function hasSequentialNumbers(entries = [], count = 0) {
  return entries.length === count && entries.every((entry, index) => entry.number === index + 1);
}

function serializeNumberedEntries(entries = []) {
  return entries.map((entry, index) => `${index + 1}. ${entry.answer}`).join("\n");
}

function normalizeA2718LegacySections(assignmentId = "", sections = []) {
  if (normalizeAssignmentId(assignmentId) !== "A2-7.18") return sections;

  const teil3 = sections.find((section) => section.partId === "teil3");
  const teil4 = sections.find((section) => section.partId === "teil4");
  if (!teil3 || !teil4) return sections;

  const legacyTeil3 = extractRestartedNumberingEntries(teil3.text).sort((a, b) => a.number - b.number);
  const legacyTeil4 = extractRestartedNumberingEntries(teil4.text).sort((a, b) => a.number - b.number);
  if (!hasSequentialNumbers(legacyTeil3, 7) || !hasSequentialNumbers(legacyTeil4, 3)) return sections;

  const canonicalTeil3 = legacyTeil3.slice(0, 5).map((entry, index) => ({
    number: index + 1,
    answer: remapLegacyA2718Choice(entry.answer, A2_7_18_LEGACY_ADVERT_OPTION_MAPS[index]),
  }));

  const legacyFinalListeningAnswer = remapLegacyA2718Choice(
    legacyTeil4[2].answer,
    { A: "A", B: "D", C: "C", D: "D" },
  );

  const canonicalTeil4 = [
    { number: 1, answer: legacyTeil3[5].answer },
    { number: 2, answer: legacyTeil3[6].answer },
    { number: 3, answer: legacyTeil4[0].answer },
    { number: 4, answer: legacyTeil4[1].answer },
    { number: 5, answer: legacyFinalListeningAnswer },
  ];

  return sections.map((section) => {
    if (section.partId === "teil3") return { ...section, text: serializeNumberedEntries(canonicalTeil3) };
    if (section.partId === "teil4") return { ...section, text: serializeNumberedEntries(canonicalTeil4) };
    return section;
  });
}


export function extractChoiceAnswers(text = "") {
  const answers = {};
  extractNumberedTextEntries(text).forEach((entry) => {
    const letter = extractOptionLetter(entry.answer);
    if (letter) answers[entry.number] = letter;
  });
  return answers;
}

export function extractVocabularyAnswers(text = "") {
  const vocab = {};
  for (const rawLine of String(text).split(/\n|\r/)) {
    const line = String(rawLine || "").trim();
    if (!line) continue;

    const parts = line.split(/[-–:=]/);
    let leftRaw = "";
    let rightRaw = "";

    if (parts.length >= 2) {
      leftRaw = parts[0];
      rightRaw = parts.slice(1).join(" ");
    } else {
      const whitespacePair = line.match(/^(head|arm|leg|eye|nose|ear|mouth|hand|foot|stomach(?:\s*\/\s*belly)?|belly)\s+(.+)$/i);
      if (!whitespacePair) continue;
      leftRaw = whitespacePair[1];
      rightRaw = whitespacePair[2];
    }

    const left = normalizeAnswer(leftRaw);
    const right = normalizeAnswer(rightRaw);
    const canonicalKey = findVocabularyKey(left) || left;
    if (canonicalKey && right) vocab[canonicalKey] = right;
  }
  return vocab;
}

export function extractNumberedVocabularyAnswers(text = "", preferredPartNumber = 3) {
  const sections = splitSubmissionIntoSections(text);
  const preferredSections = [
    ...sections.filter((section) => section.partNumber === preferredPartNumber),
    ...sections.filter((section) => section.partNumber !== preferredPartNumber && section.partNumber !== 2),
  ];
  for (const section of preferredSections) {
    const answers = extractNumberedTextEntries(section.text)
      .map((entry) => ({ number: entry.number, answer: normalizeAnswer(entry.answer) }))
      .filter((entry) => entry.answer && !/^[a-fx]$/.test(entry.answer));
    if (answers.length) return answers.sort((a, b) => a.number - b.number).map((item) => item.answer);
  }
  return [];
}

export function compareAnswers(refAnswers = {}, stuAnswers = {}) {
  const details = {};
  let correctCount = 0;
  const keys = Object.keys(refAnswers);
  for (const key of keys) {
    const expected = normalizeAnswer(refAnswers[key]);
    const student = normalizeAnswer(stuAnswers[key] ?? "");
    const correct = Boolean(expected && student && expected === student);
    if (correct) correctCount += 1;
    details[key] = { student: stuAnswers[key] ?? "", expected: refAnswers[key], correct };
  }
  return { correctCount, totalCount: keys.length, details };
}

export function getReferenceAnswers(assignmentIdOrReferenceEntry, referenceEntry = null) {
  const source = typeof assignmentIdOrReferenceEntry === "object" ? assignmentIdOrReferenceEntry : referenceEntry || findReferenceEntryFromDictionary(assignmentIdOrReferenceEntry);
  const dynamicItems = buildReferenceItems(source || {});
  if (dynamicItems.length) return Object.fromEntries(dynamicItems.map((item, index) => [index + 1, item.expected]));
  return HARDCODED_REFERENCE_ANSWERS[normalizeAssignmentId(assignmentIdOrReferenceEntry)] || null;
}

function buildHardcodedReferenceItems(assignmentId = "") {
  const normalizedAssignmentId = normalizeAssignmentId(assignmentId);
  const ref = HARDCODED_REFERENCE_ANSWERS[normalizedAssignmentId];
  if (!ref) return [];
  const vocabularyKeys = HARDCODED_VOCABULARY_KEYS[normalizedAssignmentId] || {};
  return Object.entries(ref).map(([key, expected]) => ({
    key,
    partId: "main",
    questionNumber: Number(key),
    expected: String(expected).toUpperCase() === String(expected) && /^[A-HX]$/.test(String(expected)) ? String(expected).toUpperCase() : normalizeAnswer(expected),
    expectedText: "",
    expectedRaw: expected,
    expectedDisplay: expected,
    accepted: [expected],
    type: /^[A-HX]$/i.test(String(expected)) ? "choice" : "vocabulary",
    vocabularyKey: vocabularyKeys[Number(key)] || "",
    preserveFlatPosition: normalizedAssignmentId === "A1-14.1",
  }));
}

function rootToken(token = "") {
  return normalizeAnswer(token).replace(/(chen|ern|en|er|em|es|e|n|s)$/i, "");
}

function meaningfulRoots(value = "") {
  return normalizeAnswer(value).split(/\s+/).map(rootToken).filter((token) => token && token.length > 1 && !STOPWORDS.has(token));
}

function editDistance(left = "", right = "") {
  const a = String(left || "");
  const b = String(right || "");
  if (!a) return b.length;
  if (!b) return a.length;
  const previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 0; i < a.length; i += 1) {
    const current = [i + 1];
    for (let j = 0; j < b.length; j += 1) {
      current[j + 1] = a[i] === b[j]
        ? previous[j]
        : Math.min(previous[j] + 1, current[j] + 1, previous[j + 1] + 1);
    }
    previous.splice(0, previous.length, ...current);
  }
  return previous[b.length];
}

function rootsApproximatelyMatch(expectedRoot = "", studentRoot = "") {
  if (!expectedRoot || !studentRoot) return false;
  if (expectedRoot === studentRoot || expectedRoot.includes(studentRoot) || studentRoot.includes(expectedRoot)) return true;
  const length = Math.max(expectedRoot.length, studentRoot.length);
  const allowance = length >= 4 ? Math.min(3, Math.max(1, Math.floor(length * 0.25))) : 0;
  return allowance > 0 && editDistance(expectedRoot, studentRoot) <= allowance;
}

function textMatches(expectedRaw = "", studentRaw = "") {
  const expected = normalizeAnswer(expectedRaw);
  const student = normalizeAnswer(studentRaw);
  if (!expected || !student) return false;
  if (expected === student || expected.includes(student) || student.includes(expected)) return true;
  const expectedRoots = meaningfulRoots(expectedRaw);
  const studentRoots = meaningfulRoots(studentRaw);
  if (expectedRoots.length && expectedRoots.every((root) => studentRoots.some((candidate) => rootsApproximatelyMatch(root, candidate)))) return true;
  const expectedStem = rootToken(expected);
  const studentStem = rootToken(student);
  return expectedStem.length >= 4 && studentStem.length >= 4 && rootsApproximatelyMatch(expectedStem, studentStem);
}

function normalizeVocabularyAnswer(value = "") {
  const tokens = normalizeAnswer(value).split(/\s+/).filter(Boolean);
  if (tokens.length > 1 && GERMAN_ARTICLES.has(tokens[0])) tokens.shift();
  return tokens
    .filter((token, index) => {
      if (ENGLISH_ARTICLES.has(token)) return false;
      const isEmbeddedMatchingLetter = /^[b-j]$/.test(token) && ENGLISH_ARTICLES.has(tokens[index + 1]);
      return !isEmbeddedMatchingLetter;
    })
    .join(" ");
}

function normalizeStrictGrammarToken(value = "") {
  return normalizeAnswer(value)
    .replace(/\bhei(?:b|ß)e\b/g, "heisse")
    .replace(/\bhei(?:b|ß)t\b/g, "heisst");
}

function strictGrammarStudentVariants(value = "") {
  const source = String(value || "")
    .replace(/\s+\bSie\s*\([^)]*\)\s*$/i, "")
    .replace(/\([^)]*\)/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const variants = [source];
  const compactVerbAlternative = source.match(/^(.*?\s)([A-Za-zÄÖÜäöüß]+)\s*\/\s*([A-Za-zÄÖÜäöüß]+)(\s+.*)$/);
  if (compactVerbAlternative) {
    const [, prefix, firstVerb, secondVerb, suffix] = compactVerbAlternative;
    variants.push(`${prefix}${firstVerb}${suffix}`, `${prefix}${secondVerb}${suffix}`);
  }
  return [...new Set(variants.map(normalizeStrictGrammarToken).filter(Boolean))];
}

function strictGrammarTextMatches(expectedRaw = "", studentRaw = "") {
  const expected = normalizeStrictGrammarToken(expectedRaw);
  const student = normalizeStrictGrammarToken(studentRaw);
  return Boolean(expected && student && expected === student);
}

function subjectVerbGrammarMatches(expectedRaw = "", studentRaw = "") {
  const expectedTokens = normalizeStrictGrammarToken(expectedRaw).split(/\s+/).filter(Boolean);
  const studentVariants = strictGrammarStudentVariants(studentRaw);
  if (!expectedTokens.length || !studentVariants.length) return false;
  if (studentVariants.length === 1 && studentVariants[0].split(/\s+/).length === 1 && expectedTokens.length > 1) {
    const expectedVerbForms = String(expectedRaw || "")
      .split(/\s*\/\s*/)
      .map((alternative) => normalizeStrictGrammarToken(alternative).split(/\s+/).filter(Boolean)[1])
      .filter(Boolean);
    return expectedVerbForms.includes(studentVariants[0]);
  }
  const expectedSentence = expectedTokens.join(" ");
  if (studentVariants.includes(expectedSentence)) return true;
  if (expectedTokens.length < 2) return false;
  return studentVariants.some((variant) => {
    const studentTokens = variant.split(/\s+/).filter(Boolean);
    return studentTokens[0] === expectedTokens[0] && studentTokens[1] === expectedTokens[1];
  });
}

// A1 Day 4 Teil 1 is a registration form. Number words and spoken-digit
// spellings can represent the same form value, but the street-name field still
// requires the street name. Keep this narrow; Teil 2 tests correct spelling.
function a1Day4FormValueMatches(expectedRaw, studentRaw) {
  const expected = normalizeAnswer(expectedRaw);
  const student = normalizeAnswer(studentRaw);
  if (!expected || !student) return false;
  if (expected === student) return true;

  const wordValues = {
    "26": "sechsundzwanzig",
    "3": "drei",
    "240": "zweihundertvierzig",
  };
  if (wordValues[expected]) {
    if (student === wordValues[expected]) return true;
    // Alter is a numeric form field: accept the correct age even when the
    // optional unit is misspelled (e.g. "26 Jaher"). Do not apply this
    // leniency to the street field or Teil 2's German number-word spelling.
    if (expected === "26" && /^26\s*(?:jahr(?:e)?|jaher)$/.test(student)) return true;
    return false;
  }

  if (expected === "mullerstrasse 87") {
    return student === "mullerstrasse siebenundachtzig";
  }

  if (expected === "0171 33 55 90") {
    const digitWords = {
      null: "0", ein: "1", eins: "1", zwei: "2", zwo: "2",
      drei: "3", vier: "4", funf: "5", fuenf: "5",
      sechs: "6", sieben: "7", acht: "8", neun: "9",
    };
    const tokens = student.split(/\s+/).filter(Boolean);
    const digits = tokens.every(token => /^[0-9]+$/.test(token))
      ? tokens.join("")
      : tokens.every(token => Object.hasOwn(digitWords, token))
        ? tokens.map(token => digitWords[token]).join("")
        : "";
    return digits === "0171335590";
  }
  return false;
}

function isCorrectAnswer(item, student, assignmentId = "") {
  // Legacy V2 tested specific present-tense endings, not merely verb stems.
  if (isA1Day2Assignment(assignmentId) && item.partId === "teil4" && item.type === "text") {
    const expected = normalizeStrictGrammarToken(item.expectedRaw || item.expected);
    const answer = normalizeStrictGrammarToken(student);
    const [subject, verb] = answer.split(/\s+/);
    const expectedSubject = ["ich", "du", "er", "wir", "sie"][item.questionNumber - 1];
    return answer === expected || (subject === expectedSubject && verb === expected);
  }
  if (normalizeAssignmentId(assignmentId) === "A1-4" && item.partId === "teil1") {
    return (item.accepted || []).some(expected => strictGrammarTextMatches(expected, student));
  }
  if (normalizeAssignmentId(assignmentId) === "A1-2" && item.partId === "teil1") {
    return a1Day4FormValueMatches(item.expectedRaw || item.expectedDisplay || item.expected, student);
  }
  const expectedLetter = item.type === "choice" ? String(item.expected || "").toUpperCase() : extractOptionLetter(item.expectedRaw) || extractOptionLetter(item.expected);
  const studentLetter = extractOptionLetter(student)
    || (item.type === "choice" ? extractNamedChoiceAnswer(student) : "");
  if (expectedLetter && studentLetter) return expectedLetter === studentLetter;
  if (expectedLetter && normalizeAnswer(student) === normalizeAnswer(expectedLetter)) return true;
  if (item.type === "choice" && item.expectedText) return textMatches(item.expectedText, student);
  const accepted = item.accepted?.length ? item.accepted : [item.expected, item.expectedText, item.expectedRaw].filter(Boolean);
  if (item.type === "text" && item.matchingMode === "strict_grammar") {
    return accepted.some((expected) => strictGrammarTextMatches(expected, student));
  }
  if (item.type === "text" && item.matchingMode === "subject_verb") {
    return accepted.some((expected) => subjectVerbGrammarMatches(expected, student));
  }
  if (item.type === "vocabulary") return accepted.some((expected) => normalizeVocabularyAnswer(expected) === normalizeVocabularyAnswer(student));
  return accepted.some((expected) => textMatches(expected, student));
}

function isLikelyWritingBlock(entries = []) {
  if (!entries.length) return false;
  const bilingualVocabularyCount = entries.filter((entry) => /^(?:der|die|das)\b.*[-–:=]\s*(?:[a-j][.)]?\s*)?(?:the|a|an)\b/i.test(entry.answer)).length;
  if (bilingualVocabularyCount >= Math.max(2, entries.length * 0.7)) return false;
  const longSentenceCount = entries.filter((entry) => normalizeAnswer(entry.answer).split(/\s+/).length >= 5 || /[.!?]/.test(entry.answer)).length;
  const optionCount = entries.filter((entry) => extractOptionLetter(entry.answer)).length;
  return longSentenceCount >= Math.max(2, entries.length * 0.7) && optionCount === 0;
}

function splitNumberResetAnswerGroups(text = "") {
  const groups = [];
  let current = [];

  for (const rawLine of String(text || "").split(/\r?\n/)) {
    const entries = parseNumberedEntriesFromChunk(rawLine);
    for (const entry of entries) {
      const previousNumber = current[current.length - 1]?.number || 0;
      if (current.length && entry.number <= previousNumber) {
        groups.push(current);
        current = [];
      }
      current.push(entry);
    }
  }

  if (current.length) groups.push(current);
  const alphabetListening = ["wasser", "kaffee", "blume", "schule"];
  const matchesAlphabetWorkbook = groups.length === 2
    && groups[0].length === 7
    && groups[1].length === 5
    && alphabetListening.every((answer, index) => normalizeAnswer(groups[1][index]?.answer) === answer)
    && normalizeAnswer(groups[1][4]?.answer).startsWith("tis");
  return matchesAlphabetWorkbook ? groups : [];
}

function splitQuestionGroupBlocks(text = "") {
  const sourceText = String(text || "");
  const markerRegex = /(?:^|\n)[ \t]*q([1-9])\s*[).:–-]\s*/gi;
  const markers = [];
  let match;

  while ((match = markerRegex.exec(sourceText))) {
    markers.push({
      index: match.index,
      end: markerRegex.lastIndex,
      number: Number(match[1]),
    });
  }

  if (markers.length < 2 || markers.length > 5) return [];
  if (!markers.every((marker, index) => marker.number === index + 1)) return [];

  const groups = markers.map((marker, index) => {
    const next = markers[index + 1];
    const block = sourceText.slice(marker.end, next ? next.index : sourceText.length).trim();
    return extractRestartedNumberingEntries(block);
  });

  return groups.every((entries) => entries.length >= 2) ? groups : [];
}

function permuteAnswerGroups(groups = []) {
  if (groups.length <= 1) return [groups];
  if (groups.length > 5) return [groups];

  const permutations = [];
  groups.forEach((group, index) => {
    const remaining = groups.filter((_, candidateIndex) => candidateIndex !== index);
    permuteAnswerGroups(remaining).forEach((tail) => permutations.push([group, ...tail]));
  });
  return permutations;
}

function flattenAnswerGroups(groups = []) {
  return groups.flatMap((entries) => [...entries]
    .sort((a, b) => a.number - b.number)
    .map((entry) => entry.answer));
}

function extractSectionAnswerEntries(text = "") {
  const numberedEntries = extractRestartedNumberingEntries(text);
  if (numberedEntries.length) return numberedEntries;

  // Vocabulary sections are sometimes pasted as unnumbered bilingual pairs.
  // Keep this deliberately narrow so ordinary prose or writing sections cannot
  // become positional objective answers merely because they contain lines.
  const pairedEntries = String(text || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => {
      if (!line || /^\s*\d{1,3}\s*[).:–-]/.test(line)) return false;
      const parts = line.split(/\s+[-–:=]\s+/);
      return parts.length >= 2 && parts.every((part) => normalizeAnswer(part));
    })
    .map((answer, index) => ({ number: index + 1, answer }));

  return pairedEntries.length >= 2 ? pairedEntries : [];
}

function getFlatAnswerCandidateSequences(submissionText = "") {
  const sections = splitSubmissionIntoSections(submissionText);
  const sectionGroups = sections
    .map((section) => extractSectionAnswerEntries(section.text))
    .filter((entries) => entries.length && !isLikelyWritingBlock(entries));

  const blockGroups = splitIntoAnswerBlocks(submissionText)
    .map((block) => extractRestartedNumberingEntries(block))
    .filter((entries) => entries.length && !isLikelyWritingBlock(entries));

  const questionGroups = splitQuestionGroupBlocks(submissionText);
  const groups = questionGroups.length > 1
    ? questionGroups
    : sectionGroups.length > 1
      ? sectionGroups
      : blockGroups.length > 1
        ? blockGroups
        : sectionGroups.length
          ? sectionGroups
          : blockGroups;
  const numberResetGroups = splitNumberResetAnswerGroups(submissionText);
  if (!groups.length) return [];

  const candidates = [];
  const seen = new Set();
  const addCandidate = (answers) => {
    if (!answers.length) return;
    const key = JSON.stringify(answers);
    if (seen.has(key)) return;
    seen.add(key);
    candidates.push(answers);
  };

  for (let start = 0; start < groups.length; start += 1) {
    addCandidate(flattenAnswerGroups(groups.slice(start)));
  }

  if (numberResetGroups.length > 1) addCandidate(flattenAnswerGroups(numberResetGroups));

  permuteAnswerGroups(groups).forEach((orderedGroups) => addCandidate(flattenAnswerGroups(orderedGroups)));
  return candidates;
}

function scoreFlatCandidate(referenceItems = [], answers = []) {
  let correct = 0;
  referenceItems.forEach((item, index) => {
    if (isCorrectAnswer(item, answers[index] || "")) correct += 1;
  });
  const missing = Math.max(0, referenceItems.length - answers.length);
  return { correct, missing, answers };
}

function alignRestartedGroups(referenceItems = [], groups = []) {
  if (!groups.length || !referenceItems.length) return [];
  if (groups.length === 1 && groups[0].length >= referenceItems.length) return [];
  let candidates = [{ answers: Array(referenceItems.length).fill(""), nextStart: 0 }];
  for (const group of groups) {
    const ordered = [...group].sort((left, right) => left.number - right.number);
    const nextCandidates = [];
    for (const candidate of candidates) {
      const lastStart = referenceItems.length - ordered.length;
      for (let start = candidate.nextStart; start <= lastStart; start += 1) {
        const answers = [...candidate.answers];
        ordered.forEach((entry, index) => { answers[start + index] = entry.answer; });
        nextCandidates.push({ answers, nextStart: start + ordered.length });
      }
    }
    candidates = nextCandidates
      .map((candidate) => ({ ...candidate, ...scoreFlatCandidate(referenceItems, candidate.answers) }))
      .sort((left, right) => right.correct - left.correct || left.missing - right.missing)
      .slice(0, 40);
  }
  return candidates[0]?.answers || [];
}

function chooseBestFlatAnswers(referenceItems = [], submissionText = "") {
  const shouldPreserveTeil1Positions = referenceItems.some((item) => item.preserveFlatPosition === true);
  if (shouldPreserveTeil1Positions) {
    const teil1 = splitSubmissionIntoSections(submissionText).find((section) => section.partId === "teil1");
    const explicitEntries = teil1 ? extractNumberedTextEntries(teil1.text) : [];
    if (explicitEntries.length) {
      const fixedAnswers = Array(referenceItems.length).fill("");
      explicitEntries.forEach((entry) => {
        if (entry.number >= 1 && entry.number <= referenceItems.length) {
          fixedAnswers[entry.number - 1] = entry.answer;
        }
      });
      return fixedAnswers;
    }
  }

  const candidates = getFlatAnswerCandidateSequences(submissionText);
  if (!candidates.length) return [];
  const restartedGroups = splitIntoAnswerBlocks(submissionText)
    .map((block) => extractRestartedNumberingEntries(block))
    .filter((entries) => entries.length && !isLikelyWritingBlock(entries));
  const aligned = alignRestartedGroups(referenceItems, restartedGroups);
  if (aligned.length) candidates.push(aligned);
  return candidates
    .map((answers) => scoreFlatCandidate(referenceItems, answers))
    .sort((a, b) => b.correct - a.correct || a.missing - b.missing || b.answers.length - a.answers.length)[0]?.answers || [];
}

function buildSequentialPartAnswerMap(referenceItems = [], submissionText = "", hasExplicitPartSections = false) {
  if (hasExplicitPartSections) return new Map();
  const groups = [];
  const seen = new Set();
  for (const item of referenceItems) {
    if (item.partId === "main") continue;
    if (!seen.has(item.partId)) {
      seen.add(item.partId);
      groups.push({ partId: item.partId, items: [] });
    }
    groups[groups.length - 1].items.push(item);
  }
  if (!groups.length) return new Map();

  const parsedBlocks = splitIntoAnswerBlocks(submissionText)
    .map(extractNumberedTextEntries)
    .filter((entries) => entries.length);
  const blocksAlignToReferenceParts = parsedBlocks.length === groups.length
    && groups.every((group, index) => parsedBlocks[index]?.length === group.items.length);
  const blocks = blocksAlignToReferenceParts
    ? parsedBlocks
    : parsedBlocks.filter((entries) => !isLikelyWritingBlock(entries));
  if (!blocks.length) return new Map();
  const map = new Map();

  if (blocks.length === 1) {
    let offset = 0;
    for (const group of groups) {
      group.items.forEach((item, index) => {
        const entry = blocks[0][offset + index];
        if (entry) map.set(`${item.partId}.${item.questionNumber}`, entry.answer);
      });
      offset += group.items.length;
    }
    return map;
  }

  groups.forEach((group, groupIndex) => {
    const block = blocks[groupIndex] || [];
    group.items.forEach((item, index) => {
      const entry = block[index];
      if (entry) map.set(`${item.partId}.${item.questionNumber}`, entry.answer);
    });
  });

  return map;
}

function orderedReferencePartGroups(referenceItems = []) {
  const groups = [];
  const byPartId = new Map();
  referenceItems.forEach((item) => {
    if (item.partId === "main") return;
    if (!byPartId.has(item.partId)) {
      const group = { partId: item.partId, items: [] };
      byPartId.set(item.partId, group);
      groups.push(group);
    }
    byPartId.get(item.partId).items.push(item);
  });
  return groups;
}

function buildMixedPartAnswerMap(referenceItems = [], submissionText = "", sections = [], sectionPartIds = new Set()) {
  const groups = orderedReferencePartGroups(referenceItems);
  const map = new Map();
  const merge = (candidate) => candidate.forEach((value, key) => map.set(key, value));
  const firstExplicitIndex = groups.findIndex((group) => sectionPartIds.has(group.partId));

  if (firstExplicitIndex > 0) {
    const leadingItems = groups
      .slice(0, firstExplicitIndex)
      .filter((group) => !sectionPartIds.has(group.partId))
      .flatMap((group) => group.items);
    merge(buildSequentialPartAnswerMap(
      leadingItems,
      leadingUnlabelledSubmissionText(submissionText),
      false,
    ));
  }

  groups.forEach((group, groupIndex) => {
    if (!sectionPartIds.has(group.partId)) return;
    const sectionText = sections.find((section) => section.partId === group.partId)?.text;
    if (sectionText === undefined) return;
    const entries = extractRestartedNumberingEntries(sectionText);
    const overflow = entries.slice(group.items.length);
    if (!overflow.length) return;

    let offset = 0;
    for (let nextIndex = groupIndex + 1; nextIndex < groups.length && offset < overflow.length; nextIndex += 1) {
      const nextGroup = groups[nextIndex];
      if (sectionPartIds.has(nextGroup.partId)) continue;
      nextGroup.items.forEach((item, itemIndex) => {
        const entry = overflow[offset + itemIndex];
        if (entry) map.set(`${item.partId}.${item.questionNumber}`, entry.answer);
      });
      offset += nextGroup.items.length;
    }
  });

  return map;
}

function getStudentAnswerForItem({ item, index, submissionText, sections, flatAnswers, sequentialPartAnswers, hasAnyMatchingPartSections }) {
  if (item.type === "vocabulary") {
    const vocabularyPairs = extractVocabularyAnswers(submissionText);
    if (item.vocabularyKey) {
      if (vocabularyPairs[item.vocabularyKey]) return vocabularyPairs[item.vocabularyKey];
      const numberedVocabularyValues = extractNumberedVocabularyAnswers(submissionText);
      const keyedVocabularyIndex = Math.max(0, index - 5);
      return numberedVocabularyValues[keyedVocabularyIndex] || "";
    }
    const pairedVocabularyValues = Object.values(vocabularyPairs);
    const pairedVocabularyIndex = Math.max(0, index - 5);
    if (pairedVocabularyValues[pairedVocabularyIndex]) return pairedVocabularyValues[pairedVocabularyIndex];
    const vocabularyValues = extractNumberedVocabularyAnswers(submissionText);
    const vocabularyIndex = Math.max(0, index - 5);
    if (vocabularyValues[vocabularyIndex]) return vocabularyValues[vocabularyIndex];
  }

  if (item.partId === "main") {
    const flatAnswer = flatAnswers[index] || "";
    if (item.preserveFlatPosition === true && item.type === "choice" && normalizeAnswer(flatAnswer) === "anzeige") return "";
    return flatAnswer;
  }

  const matchingSectionText = sections.find((section) => section.partId === item.partId)?.text;
  if (matchingSectionText !== undefined) {
    const matchingSectionAnswers = extractNumberedTextAnswers(matchingSectionText);
    return matchingSectionAnswers[item.questionNumber] ?? "";
  }

  const sequentialPartAnswer = sequentialPartAnswers.get(`${item.partId}.${item.questionNumber}`);
  if (sequentialPartAnswer !== undefined) return sequentialPartAnswer;
  if (sequentialPartAnswers.size > 0 || hasAnyMatchingPartSections) return "";

  const sectionText = submissionText;
  const numberedAnswers = extractNumberedTextAnswers(sectionText);
  if (numberedAnswers[item.questionNumber] !== undefined) return numberedAnswers[item.questionNumber];

  if (item.type === "vocabulary") {
    const vocabularyPairs = extractVocabularyAnswers(submissionText);
    if (item.vocabularyKey && vocabularyPairs[item.vocabularyKey]) return vocabularyPairs[item.vocabularyKey];
    const pairedVocabularyValues = Object.values(vocabularyPairs);
    const pairedVocabularyIndex = Math.max(0, index - 5);
    if (pairedVocabularyValues[pairedVocabularyIndex]) return pairedVocabularyValues[pairedVocabularyIndex];
    const vocabularyValues = extractNumberedVocabularyAnswers(submissionText);
    const vocabularyIndex = Math.max(0, index - sections.length);
    if (vocabularyValues[vocabularyIndex]) return vocabularyValues[vocabularyIndex];
  }

  return extractNumberedTextAnswers(submissionText)[item.questionNumber] || "";
}

export function computeObjectiveScore(assignmentIdOrReferenceEntry, submissionText, referenceEntry = null) {
  const source = typeof assignmentIdOrReferenceEntry === "object" ? assignmentIdOrReferenceEntry : referenceEntry || findReferenceEntryFromDictionary(assignmentIdOrReferenceEntry);
  const assignmentId = typeof assignmentIdOrReferenceEntry === "string"
    ? assignmentIdOrReferenceEntry
    : assignmentIdOrReferenceEntry?.assignmentKey || assignmentIdOrReferenceEntry?.assignmentId || assignmentIdOrReferenceEntry?.assignment_id || "";

  const rawSections = splitSubmissionIntoSections(submissionText);
  const legacyA17 = isA17LegacySubmission(assignmentId, rawSections);
  const legacyA18 = isA18LegacySubmission(assignmentId, rawSections, submissionText);
  const legacyA2718 = isA2718LegacySubmission(assignmentId, rawSections);
  const hardcodedItems = buildHardcodedReferenceItems(assignmentId);
  const versionedReference = selectVersionedObjectiveReferenceEntry(source || {}, submissionText, assignmentId);
  const selectedReference = legacyA17
    ? A1_7_LEGACY_REFERENCE_ENTRY
    : legacyA18
      ? A1_8_LEGACY_REFERENCE_ENTRY
      : legacyA2718
        ? A2_7_18_LEGACY_REFERENCE_ENTRY
        : versionedReference;
  const items = buildReferenceItems(selectedReference);
  const referenceItems = hardcodedItems.length ? hardcodedItems : items;
  if (!referenceItems.length) return { correctCount: 0, totalCount: 0, details: {} };

  const sections = normalizeA2718LegacySections(assignmentId, rawSections);
  const partIds = new Set(referenceItems.map((item) => item.partId));
  const flatMainReference = referenceItems.every((item) => item.partId === "main");
  const referencePartIds = [...partIds].filter((partId) => partId !== "main");
  const sectionPartIds = new Set(sections.filter((section) => section.partId !== "main").map((section) => section.partId));
  const hasAnyMatchingPartSections = Boolean(referencePartIds.length) && referencePartIds.some((partId) => sectionPartIds.has(partId));
  let flatAnswers = flatMainReference ? chooseBestFlatAnswers(referenceItems, submissionText) : [];
  if (flatMainReference) {
    const sectionAnswers = sections
      .filter((section) => section.partId !== "main")
      .flatMap((section) => extractRestartedNumberingEntries(section.text).sort((a, b) => a.number - b.number).map((entry) => entry.answer));
    if (scoreFlatCandidate(referenceItems, sectionAnswers).correct > scoreFlatCandidate(referenceItems, flatAnswers).correct) flatAnswers = sectionAnswers;
  }
  const sequentialPartAnswers = hasAnyMatchingPartSections
    ? buildMixedPartAnswerMap(referenceItems, submissionText, sections, sectionPartIds)
    : buildSequentialPartAnswerMap(referenceItems, submissionText, false);

  const details = {};
  let correctCount = 0;

  referenceItems.forEach((item, index) => {
    const student = getStudentAnswerForItem({ item, index, submissionText, sections, flatAnswers, sequentialPartAnswers, hasAnyMatchingPartSections });
    // V3 Teil 1 Q5 is a short-answer umlaut, not multiple choice A.
    const umlautQuestion = selectedReference.workbookVersion === "A1-DAY2-ALPHABET-PRONOUNS-V3"
      && isA1Day2Assignment(assignmentId) && item.partId === "teil1" && item.questionNumber === 5;
    const correct = umlautQuestion
      ? /^(?:ä|a[\s\-–—]*umlaut)$/iu.test(String(student || "").normalize("NFC").trim())
      : isCorrectAnswer(item, student, assignmentId);
    if (correct) correctCount += 1;
    const detailKey = item.partId === "main" ? String(item.questionNumber || index + 1) : `${item.partId}.${item.questionNumber || index + 1}`;
    details[detailKey] = {
      student,
      expected: item.expected,
      expectedDisplay: umlautQuestion ? "Ä (A-Umlaut)" : item.expectedDisplay || item.expectedRaw || item.expected,
      rawExpected: item.expectedRaw,
      correct,
      partId: item.partId,
    };
  });

  return { correctCount, totalCount: referenceItems.length, details };
}
