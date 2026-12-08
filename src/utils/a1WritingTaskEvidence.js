const clean = (value = "") => String(value || "").replace(/\s+/g, " ").trim();

function partText(source = "", partId = "") {
  const text = String(source || "").replace(/\r/g, "");
  const number = String(partId || "").toLowerCase().match(/teil\s*([1-4])|^teil([1-4])$/)?.[1]
    || String(partId || "").toLowerCase().match(/^teil([1-4])$/)?.[1];
  if (!number) return text.trim();

  const startPattern = new RegExp("(?:^|\\n)\\s*(?:teil|tiel|part)\\s*" + number + "\\b[^\\n]*\\n?", "i");
  const start = text.search(startPattern);
  if (start < 0) return "";

  const afterStart = text.slice(start);
  const header = afterStart.match(startPattern)?.[0] || "";
  const bodyStart = start + header.length;
  const tail = text.slice(bodyStart);
  const next = tail.search(/(?:^|\n)\s*(?:teil|tiel|part)\s*[1-4]\b[^\n]*/i);
  return (next >= 0 ? tail.slice(0, next) : tail).trim();
}

function sentences(source = "") {
  return String(source || "")
    .replace(/\r/g, "")
    .split(/(?<=[.!?])\s+|\n+/)
    .map(clean)
    .filter(Boolean);
}

function sentenceFor(source = "", pattern) {
  return sentences(source).find((sentence) => pattern.test(sentence)) || "";
}

function row(label, met, evidence = "", reason = "") {
  return {
    label: clean(label),
    status: met ? "met" : "missing",
    evidence: met ? clean(evidence) : "",
    reason: met
      ? "The submission contains task-relevant evidence for this A1 point."
      : (reason || "No task-relevant evidence for this required A1 point was found."),
  };
}

function greeting(source = "", formal = false) {
  const pattern = formal
    ? /(?:^|\n)\s*sehr\s+geehrte(?:r|n)?\b|(?:^|\n)\s*sehr\s+geehrte\s+damen\s+und\s+herren\b/i
    : /(?:^|\n)\s*(?:hallo|liebe?r?|guten\s+(?:morgen|tag|abend))\b/i;
  return { met: pattern.test(source), evidence: sentenceFor(source, pattern) };
}

function closing(source = "", formal = false) {
  const pattern = formal
    ? /\bmit\s+freundlichen\s+gr(?:ü|u)(?:ß|ss)en\b/i
    : /\b(?:liebe|viele|herzliche|beste)\s+gr(?:ü|u)(?:ß|ss)e\b|\bbis\s+bald\b|\btsch(?:ü|u)ss\b/i;
  return { met: pattern.test(source), evidence: sentenceFor(source, pattern) };
}

function nameLine(source = "") {
  const lines = String(source || "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (lines.length < 2) return "";
  const candidate = lines.at(-1) || "";
  return /^[A-ZÄÖÜ][A-Za-zÄÖÜäöüß' -]{1,40}$/.test(candidate) ? candidate : "";
}

function countFamilyDetailTypes(source = "") {
  const patterns = [
    /\bheißt\b|\bname\s+ist\b/i,
    /\b\d{1,3}\s+jahre\s+alt\b/i,
    /\b(?:arbeitet|beruf|lehrer|lehrerin|student|studentin|ingenieur|ingenieurin|arzt|ärztin|fahrer|fahrerin|verkäufer|verkäuferin|näherin)\b/i,
    /\b(?:wohnt|wohnen)\s+in\b/i,
    /\b(?:hobby|gern)\b/i,
  ];
  return patterns.reduce((count, pattern) => count + (pattern.test(source) ? 1 : 0), 0);
}

function evaluateA11(taskPoints, source) {
  const g = greeting(source, false);
  const c = closing(source, false);
  const rules = [
    row(taskPoints[0], g.met, g.evidence),
    row(taskPoints[1], /\b(?:ich\s+heiße|mein\s+name\s+ist)\b/i.test(source), sentenceFor(source, /\b(?:ich\s+heiße|mein\s+name\s+ist)\b/i)),
    row(taskPoints[2], /\bich\s+komme\s+aus\b/i.test(source), sentenceFor(source, /\bich\s+komme\s+aus\b/i)),
    row(taskPoints[3], /\bich\s+wohne\s+in\b/i.test(source), sentenceFor(source, /\bich\s+wohne\s+in\b/i)),
    row(taskPoints[4], c.met, c.evidence),
  ];
  return rules;
}

function evaluateA112(taskPoints, source) {
  const g = greeting(source, false);
  return [
    row(taskPoints[0], g.met, g.evidence),
    row(taskPoints[1], /\b(?:ich\s+heiße|mein\s+name\s+ist)\b/i.test(source), sentenceFor(source, /\b(?:ich\s+heiße|mein\s+name\s+ist)\b/i)),
    row(taskPoints[2], /\bich\s+komme\s+aus\b/i.test(source), sentenceFor(source, /\bich\s+komme\s+aus\b/i)),
    row(taskPoints[3], /\bich\s+wohne\s+in\b/i.test(source), sentenceFor(source, /\bich\s+wohne\s+in\b/i)),
  ];
}

function evaluateA13(taskPoints, source) {
  const familyPattern = /\b(?:familie|mutter|vater|eltern|bruder|schwester|geschwister|sohn|tochter|kind(?:er)?|ehemann|ehefrau|oma|opa|großmutter|großvater|tante|onkel|cousin|cousine)\b/i;
  const memberPattern = /\b(?:mutter|vater|eltern|bruder|schwester|geschwister|sohn|tochter|kind(?:er)?|ehemann|ehefrau|oma|opa|großmutter|großvater|tante|onkel|cousin|cousine)\b/i;
  const detailCount = countFamilyDetailTypes(source);
  const extraPattern = /\b(?:wohnt|wohnen)\s+in\b|\b(?:hobby|gern)\b/i;
  return [
    row(taskPoints[0], familyPattern.test(source) && sentences(source).length >= 2, sentenceFor(source, familyPattern)),
    row(taskPoints[1], memberPattern.test(source), sentenceFor(source, memberPattern)),
    row(taskPoints[2], detailCount >= 2, sentences(source).filter((sentence) => /\bheißt\b|\bjahre\s+alt\b|\barbeitet\b|\bberuf\b/i.test(sentence)).slice(0, 2).join(" | ")),
    row(taskPoints[3], extraPattern.test(source), sentenceFor(source, extraPattern)),
  ];
}

function questionClauses(source = "") {
  const original = String(source || "").replace(/\r/g, "");
  const protectPeriods = (value = "") => value.replace(/\./g, "·");
  const masked = original
    .replace(/\b(\d{1,2}\.\d{1,2}(?:\.\d{2,4})?)(\.)?/g, (match, date, trailingPeriod, offset, whole) => {
      const protectedDate = protectPeriods(date);
      if (!trailingPeriod) return protectedDate;
      const rest = whole.slice(offset + match.length);
      const sentenceClearlyContinues = /^\s*(?:[a-zäöüß0-9]|[,:;?\u0028\u0029\u005b\u005d\u007b\u007d])/u.test(rest);
      return protectedDate + (sentenceClearlyContinues ? "·" : ".");
    })
    .replace(/\b(?:z\.\s*B\.|d\.\s*h\.|u\.\s*a\.|bzw\.|ca\.|usw\.|etc\.|Dr\.|Prof\.|Nr\.)/gi, protectPeriods);

  const questions = [];
  let start = 0;
  for (let index = 0; index < masked.length; index += 1) {
    const char = masked[index];
    if (char === "." || char === "!" || char === "\n") start = index + 1;
    if (char !== "?") continue;
    const question = clean(original.slice(start, index + 1));
    if (question) questions.push(question);
    start = index + 1;
  }
  return questions;
}

function evaluateCurrentA1123(taskPoints, source) {
  // Older pasted letters can place both headings and salutations on one line.
  source = source.replace(/(?:^|\s+)(teil\s*[12])\s*[:.-]?\s+(?=liebe\b|lieber\b|hallo\b|sehr\s+geehrt)/gi, '\n$1\n');
  const informal = partText(source, 'teil1');
  const formal = partText(source, 'teil2');
  const invitation = /einlad|lad[^.!?\n]{0,100}ein|(?:party|feier)[\s\S]{0,100}(?:komm|besuch)|(?:komm|besuch)[\s\S]{0,100}(?:party|feier)/i;
  // A personal party announcement plus a direct bring-request is also an
  // understandable A1 invitation ("ich mache ... eine Party ... mitbringen").
  const plannedParty = /\b(?:ich|wir)\s+(?:mache|machen|habe|haben|plane|planen|feiere|feiern)\b[^.!?\n]{0,100}\b(?:party|feier)\b/i;
  const day = /samstag|sonntag|freitag|montag|dienstag|mittwoch|donnerstag|wochenende|morgen|\d{1,2}\.\s*\d/i;
  const time = /\d{1,2}(?::\d{2})?\s*uhr|\b(?:1[0-2]|0?[1-9])(?::[0-5]\d)?\s*[ap]\.?m\.?\b|\b(?:[01]?\d|2[0-3]):[0-5]\d\b|halb\s+\w+|viertel\s+\w+|\b(?:ein(?:s)?|zwei|drei|vier|f[uü]nf|sechs|sieben|acht|neun|zehn|elf|zw[oö]lf|dreizehn|vierzehn|f[uü]nfzehn|sechzehn|siebzehn|achtzehn|neunzehn|zwanzig|einundzwanzig|zweiundzwanzig|dreiundzwanzig|vierundzwanzig)\s+uhr\b/i;
  const place = /[Bb]ei\s+mir|[Zz]u\s+[Hh]ause|[Ii]n\s+mein|[Ss]tra(?:ß|ss)e|\b[Vv]or\s+(?:mein\w*|dein\w*|de[mrn])\s+\p{L}+|\b(?:im|in|bei)\s+[A-ZÄÖÜ]/u;
  const bring = /[mn]itbring|bring[^.!?\n]{0,100}mit|mit[^.!?\n]{0,40}bring/i;
  const food = /\b(?:essen|getr[aä]nke?|saft|wasser|pizza|pommes|kuchen|salat|brot|obst|reis|nudeln|fleisch|fisch|gem[uü]se|tee|kaffee|milch|cola|limonade)\b/i;
  const foodTransport = sentences(informal).find(line => food.test(line) && /\b(?:[mn]it)?bring\w*/i.test(line));
  const clearBringRequest = foodTransport && /\b(?:bitte|k[aäoö]nnst\s+du|k[oö]nnen\s+sie|bring\s+(?:doch\s+)?(?:eine?|etwas))\b/i.test(foodTransport);
  const register = /anmeld|deutschkurs[^.!?\n]{0,60}besuchen|besuchen[^.!?\n]{0,60}deutschkurs/i;
  // "Wie lange dauert der Kurs?" asks for duration, NOT the lesson schedule.
  const times = /kurszeiten|unterrichtszeiten|stundenplan|wann\s+findet\s+(?:der\s+)?(?:kurs|unterricht)\s+statt|wann\s+(?:ist|sind)\s+(?:der\s+)?(?:kurs|unterricht)|wann\s+(?:beginnt|startet)\s+(?:der\s+)?unterricht|(?:kurs|unterricht)[^.!?\n]{0,60}(?:um\s+wie\s+viel\s+uhr|an\s+welchen\s+tagen|zu\s+welchen\s+zeiten)|(?:um\s+wie\s+viel\s+uhr|an\s+welchen\s+tagen|zu\s+welchen\s+zeiten)[^.!?\n]{0,60}(?:kurs|unterricht)/i;
  const costs = /kosten|kostet|preis|wie\s+(?:viel|teuer)/i;
  // A summer *course* preference is not itself a stated start date.
  const start = /\b(?:ich|wir)[^.!?\n]{0,100}\b(?:anfangen|beginnen|starten)\b|\b(?:ab|vom)\s+(?:juni|juli|august|sommer|\d{1,2}\.)\b/i;
  const implicitInvitation = plannedParty.test(informal) && bring.test(informal)
    && /(?:^|\n)\s*(?:hallo|liebe?r?)\b/i.test(informal);
  const dateDetails = [["day", day], ["clock time", time], ["location", place]];
  const missingDateDetails = dateDetails.filter(([,pattern]) => !pattern.test(informal)).map(([label])=>label);
  const datePoint = missingDateDetails.length === 0 ? row(taskPoints[1], true, informal)
    : missingDateDetails.length === dateDetails.length ? row(taskPoints[1], false)
    : {label: clean(taskPoints[1]), status:"partial", evidence: clean(informal), missingDetails:missingDateDetails, reason:"Some invitation details are clear; specify "+missingDateDetails.join(" and ")+"."};
  const bringPoint = foodTransport && (bring.test(foodTransport) || clearBringRequest) && /\b(?:bitte|k[aäoö]nnst\s+du|bring)\b/i.test(foodTransport)
    ? row(taskPoints[2], true, foodTransport)
    : foodTransport ? {label:clean(taskPoints[2]),status:"partial",evidence:foodTransport,missingDetails:["a clear request to the guest"],reason:"Food or drinks are mentioned, but the request is unclear."}
    : row(taskPoints[2],false,"","No clear request to bring food or drinks was found.");
  const hasTimes = times.test(formal);
  const hasCosts = costs.test(formal);
  const scheduleAndCostPoint = hasTimes && hasCosts
    ? row(taskPoints[4], true, formal)
    : hasTimes || hasCosts
      ? {
        label: clean(taskPoints[4]),
        status: "partial",
        evidence: sentenceFor(formal, hasTimes ? times : costs),
        missingDetails: [hasTimes ? "course costs" : "course times"],
        reason: hasTimes
          ? "The question asks about the course schedule but not its cost."
          : "The question asks about the cost (or duration), but not when classes take place.",
      }
      : row(taskPoints[4], false, "", "Neither course times nor costs were requested.");
  return [
    row(taskPoints[0], invitation.test(informal) || implicitInvitation,
      invitation.test(informal) ? sentenceFor(informal, invitation) : informal),
    datePoint,
    bringPoint,
    row(taskPoints[3], register.test(formal), sentenceFor(formal, register)),
    scheduleAndCostPoint,
    row(taskPoints[5], start.test(formal), sentenceFor(formal, start)),
  ];
}

function evaluateA1123(taskPoints, source) {
  const informal = partText(source, "teil1");
  const formal = partText(source, "teil2");

  const congratulations = /\b(?:alles\s+gute|herzlichen\s+gl[uü]ckwunsch|gratuliere|gratulieren)\b/i;
  const partyNoun = /\b(?:geburtstags?feier|feier|party)\b/i;
  const partyEvidence = questionClauses(informal).find((question) => partyNoun.test(question)) || "";
  const familyCome = /\b(?:familie)\b[^?]{0,80}\b(?:mitkommen|kommen)\b|\bkann\s+meine\s+familie\s+mitkommen\b/i;

  const starts = /\bwann\s+beginnt\s+(?:der\s+)?kurs\b/i;
  // A1 task fulfilment follows communicative intent. Common spelling slips are corrected separately and should not erase an otherwise clear required point.
  const costs = /\bwie\s+(?:viel|veil)\s+kostet\s+(?:der\s+)?kurs\b/i;
  const online = /\b(?:kann|darf)\s+ich\s+online\s+bezahlen\b|\bonline\s+bezahlen\b/i;

  return [
    row(taskPoints[0], congratulations.test(informal), sentenceFor(informal, congratulations)),
    row(taskPoints[1], Boolean(partyEvidence), partyEvidence),
    row(taskPoints[2], familyCome.test(informal), sentenceFor(informal, familyCome)),
    row(taskPoints[3], starts.test(formal), sentenceFor(formal, starts)),
    row(taskPoints[4], costs.test(formal), sentenceFor(formal, costs)),
    row(taskPoints[5], online.test(formal), sentenceFor(formal, online)),
  ];
}
function evaluateA113(taskPoints, source) {
  const writing = partText(source, "teil3") || String(source || "");
  const cannotAttend = /\b(?:hochzeit|einladung)\b[^.!?]{0,120}\b(?:nicht\s+kommen|leider\s+nicht|kann\s+ich\s+nicht|ich\s+kann\s+leider\s+nicht)\b|\b(?:ich\s+kann\s+leider\s+nicht|leider\s+kann\s+ich\s+nicht|ich\s+kann\s+nicht)\b[^.!?]{0,120}\bhochzeit\b[^.!?]{0,60}\bkommen\b|\b(?:leider\s+)?nicht\b[^.!?]{0,80}\bhochzeit\b[^.!?]{0,60}\bkommen\b/i;
  // The wedding is already established by the task prompt. A clear first-person
  // cancellation does not need to repeat the event name, even with A1 word order.
  const contextualCancellation = /\b(?:ich\s+kann|(?:leider\s+)?kann\s+ich)\s+(?:leider\s+)?nicht\s+(?:leider\s+)?(?:kommen|teilnehmen)\b|\bich\s+(?:leider\s+)?nicht\s+(?:kommen|teilnehmen)\s+kann\b|\bich\s+komme\s+(?:leider\s+)?nicht\b/i;
  const otherEvent = /\b(?:geburtstag\w*|konzert|unterricht|deutschkurs|prüfung|termin)\b/i;
  const contextualEvidence = sentences(writing).find(sentence =>
    !sentence.endsWith("?") && !otherEvent.test(sentence) && contextualCancellation.test(sentence)) || "";
  const weatherReason = /\b(?:sturm|unwetter|gl[aä]tte|eis|schnee|schneit|stark(?:er|en|e)?\s+regen|regn(?:et|en)\s+(?:sehr\s+)?(?:stark|heftig)|(?:stark|heftig)\s+regn(?:et|en)|schlechtes?\s+wetter)\b/i;
  const suggestion = /\b(?:treffen|anderes\s+mal|n[aä]chste\s+woche|neuer?\s+termin|wann\s+k[oö]nnen\s+wir|k[oö]nnen\s+wir\s+uns)\b/i;
  return [
    row(taskPoints[0], cannotAttend.test(writing) || Boolean(contextualEvidence), sentenceFor(writing, cannotAttend) || contextualEvidence),
    row(taskPoints[1], weatherReason.test(writing), sentenceFor(writing, weatherReason), "The message needs a concrete bad-weather reason for missing the wedding, not only a neutral weather description."),
    row(taskPoints[2], suggestion.test(writing), sentenceFor(writing, suggestion)),
  ];
}
function evaluateA1141(taskPoints, source) {
  const writing = partText(source, "teil2") || String(source || "");
  const cannotAttend = /\b(?:geburtstag|einladung)\b[^.!?]{0,120}\b(?:nicht\s+kommen|nicht\s+teilnehmen|leider\s+nicht|kann\s+ich\s+nicht|ich\s+kann\s+leider\s+nicht)\b|\b(?:ich\s+kann\s+leider\s+nicht|leider\s+kann\s+ich\s+nicht|ich\s+kann\s+nicht)\b[^.!?]{0,120}\bgeburtstag\b[^.!?]{0,60}\b(?:kommen|teilnehmen)\b/i;
  const healthReason = /\b(?:krank|fieber|husten|erk[aä]ltet|schmerzen?|weh|kopfschmerzen?|halsschmerzen?|bauchschmerzen?|arzt|grippe)\b/i;
  const otherTime = /\b(?:ander(?:er|es)\s+termin|anderes\s+mal|n[aä]chste\s+woche|treffen|wann\s+k[oö]nnen\s+wir|k[oö]nnen\s+wir\s+uns)\b/i;
  return [
    row(taskPoints[0], cannotAttend.test(writing), sentenceFor(writing, cannotAttend)),
    row(taskPoints[1], healthReason.test(writing), sentenceFor(writing, healthReason), "The message needs a concrete health problem as the reason for missing the birthday."),
    row(taskPoints[2], otherTime.test(writing), sentenceFor(writing, otherTime)),
  ];
}

export function evaluateA1WritingTaskEvidence(task = {}, source = "") {
  const taskPoints = Array.isArray(task.taskPoints) ? task.taskPoints : [];
  const assignmentKey = String(task.assignmentKey || "").trim().toUpperCase();

  if (assignmentKey === "A1-1.1") return evaluateA11(taskPoints, source);
  if (assignmentKey === "A1-1.2") return evaluateA112(taskPoints, source);
  if (assignmentKey === "A1-3") return evaluateA13(taskPoints, source);
  if (assignmentKey === "A1-12.3" && task.taskVersion === 'A1-12.3-INVITATION-COURSE-V2') return evaluateCurrentA1123(taskPoints, source);
  if (assignmentKey === "A1-12.3") return evaluateA1123(taskPoints, source);
  if (assignmentKey === "A1-13") return evaluateA113(taskPoints, source);
  if (assignmentKey === "A1-14.1") return evaluateA1141(taskPoints, source);

  return taskPoints.map((label) => ({
    label: clean(label),
    status: "review",
    evidence: "",
    reason: "No deterministic A1 evidence rule is configured for this task point.",
  }));
}

// A greeting fragment alone is not a submitted letter. Keep a substantive
// but incomplete letter eligible for ordinary task-point grading.
export function missingA1123Letters(source = "") {
  return ["teil1","teil2"].filter(part=>{
    const text=partText(source,part).trim();
    if(!text)return true;
    return /^(?:sehr(?:\s+geehrt\w*(?:\s+damen\s+und\s+herren)?)?|liebe?r?|hallo|guten\s+tag)[\s,.!]*$/i.test(text);
  });
}
