const clean = (value = "") => String(value || "").replace(/\s+/g, " ").trim();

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

function matchCount(source = "", patterns = []) {
  return patterns.reduce((count, pattern) => count + (pattern.test(source) ? 1 : 0), 0);
}

function makeRule(pattern, reason = "") {
  return { test: (source) => pattern.test(source), evidence: (source) => sentenceFor(source, pattern), reason };
}

function makeCountRule(patterns, minimum, reason = "") {
  return {
    test: (source) => matchCount(source, patterns) >= minimum,
    evidence: (source) => patterns.map((pattern) => sentenceFor(source, pattern)).filter(Boolean).slice(0, minimum).join(" | "),
    reason,
  };
}

// Compound requirements need per-detail evidence: mentioning a product and a
// purchase date deserves partial credit even when the order number is absent.
const B1_COMPLAINT_PURCHASE_DETAILS = [
  {
    label: "purchase date",
    pattern: /\b(?:am\s+(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|\d{1,2}\.\s*(?:[a-zäöü]+|\d{1,2}\.?(?:\d{2,4})?))|vor\s+(?:\d+|einem?|zwei|drei|vier|f[uü]nf|einigen)\s+tagen?)\b/i,
  },
  {
    label: "product",
    pattern: /\b(?:tablet|handy|smartphone|kaffeemaschine|kopfhörer|ger[aä]t|laptop|telefon)\b/i,
  },
  {
    label: "order number",
    // The word "Bestellnummer" alone is not the requested order number.
    pattern: /\b(?:bestellnummer|bestellung\s*(?:nr\.?|nummer)|auftragsnummer|bestell-?nr\.?)\s*(?:(?:ist|lautet)\s+|[:#]\s*)?(?:[a-z]{0,6}[-/]?)?\d[a-z0-9/-]{2,}\b/i,
  },
];

const b1ComplaintPurchase = {
  evaluate: (source) => {
    const found = B1_COMPLAINT_PURCHASE_DETAILS.filter(({ pattern }) => pattern.test(source));
    const missingDetails = B1_COMPLAINT_PURCHASE_DETAILS
      .filter(({ pattern }) => !pattern.test(source))
      .map(({ label }) => label);
    const evidence = [...new Set(found.map(({ pattern }) => sentenceFor(source, pattern)).filter(Boolean))].join(" | ");
    return {
      status: found.length === B1_COMPLAINT_PURCHASE_DETAILS.length ? "met" : found.length ? "partial" : "missing",
      evidence,
      missingDetails,
      reason: missingDetails.length
        ? (found.length ? "The purchase is identified, but these details still need to be added: " : "No purchase identification was found; add ") + missingDetails.join(", ") + "."
        : "The purchase date, product and actual order number are given.",
    };
  },
};

const opinionPosition = makeRule(/\b(?:ich\s+(?:denke|finde|glaube|meine)|ich\s+stimme\s+(?:\w+|der\s+(?:meinung|aussage|ansicht))\s+zu|ich\s+bin\s+(?:davon\s+)?[uü]berzeugt|meiner\s+meinung\s+nach|f[uü]r\s+mich|ich\s+bin\s+der\s+meinung|meine\s+meinung\s+ist|ich\s+halte)\b/i);
const conclusion = makeRule(/\b(?:zusammenfassend|abschlie[ßs]end|deshalb\s+denke\s+ich|daher\s+denke\s+ich|insgesamt|zum\s+schluss|meiner\s+meinung\s+nach)\b/i);
const example = makeRule(/\b(?:zum\s+beispiel|beispielsweise|in\s+meinem\s+fall|bei\s+mir|ich\s+habe|ich\s+kenne|in\s+meinem\s+land|in\s+ghana)\b/i);
const advantage = makeRule(/\b(?:vorteil|positiv|praktisch|bequem|flexibel|hilfreich|gut\s+ist|der\s+pluspunkt)\b/i);
const disadvantage = makeRule(/\b(?:nachteil|problem|schwierig|risiko|negativ|stress|gef[aä]hrlich|ung[uü]nstig|der\s+minuspunkt)\b/i);

// Actual exercise habits and a prospective change count as a personal example.
const sportHabit = makeRule(/\b(?:ich\b[^.!?]{0,55}\b(?:sport\s+(?:mache|treibe)|jogge|joggen|tennis\s+spiele|fu[ßs]ball\s+spiele|trainiere)|ich\s+w[uü]rde\s+gerne\b[^.!?]{0,90}\b(?:sport|joggen|tennis|fu[ßs]ball|trainieren)|ich\s+(?:will|m[oö]chte|plane)\b[^.!?]{0,90}\b(?:sport|joggen|tennis|fu[ßs]ball|trainieren))\b/i);

// The learner coursebook's B1-3.8 task has four explicit communicative
// requirements. Its 80–100-word opinion format can be assessed for structure
// separately; an optional conclusion must not become a fifth required point.
const sportBenefitExplicit = /\b(?:sport|sporteinheiten|training|bewegung)\b[^.!?]{0,145}\b(?:vorteil\w*|energie|stressabbau|krankheit\w*|immunsystem|risiko|blutdruck|blutzucker)\b/i;
const sportBenefitFitness = /\b(?:sport|sporteinheiten|training|bewegung)\b[^.!?]{0,145}\b(?:fit|gesundheit|st[aä]rk\w*)\b/i;
const sportBenefits = {
  test: (source) => Boolean(sentenceFor(source, sportBenefitExplicit) || sentenceFor(source, sportBenefitFitness)),
  evidence: (source) => sentenceFor(source, sportBenefitExplicit) || sentenceFor(source, sportBenefitFitness),
  reason: "Explain an actual benefit of exercise; repeating the topic question is not sufficient.",
};

const PUBLISHED_B1_SPORT_RULES = [
  opinionPosition,
  sportBenefits,
  makeRule(/\b(?:ern[aä]hrung|essen|lebensmittel|obst|gem[uü]se)\b[^.!?]{0,125}\b(?:gesund\w*|fit|krankheit\w*|risiko|stressabbau|energie|ausgewogen|immunsystem|blutdruck|blutzucker)\b/i),
  sportHabit,
];

const RULES = {
  "B1-1.1": [
    opinionPosition,
    makeRule(/(?:traum|träum|interess|spaß|freude|leidenschaft|talent|stärken)/i),
    makeRule(/(?:geld|gehalt|einkommen|arbeitsmarkt|berufschanc|jobchanc|sicherheit|stellen|verdien)/i),
    makeRule(/\b(?:weil|denn|deshalb|daher|zum\s+beispiel|beispielsweise)\b/i),
  ],
  "B1-1.2": [
    makeRule(/\bkennengelernt\b/i),
    {
      test: (source) => /\b(?:mein(?:e|en|em|er)?\s+(?:best(?:e|en|em|er)?\s+)?(?:freund|freundin)|unsere\s+freundschaft|diese\s+freundschaft)\b/i.test(source)
        && /\b(?:besonders|vertraue|unterst[uü]tzt|hilft|ehrlich|zuverl[aä]ssig|verst[aä]ndnisvoll|wichtig)\b/i.test(source),
      evidence: (source) => sentenceFor(source, /\b(?:mein(?:e|en|em|er)?\s+(?:best(?:e|en|em|er)?\s+)?(?:freund|freundin)|unsere\s+freundschaft|diese\s+freundschaft)\b/i),
      reason: "The response must explain why this specific friendship is special, not only make a general statement about friendship.",
    },
    makeRule(/\b(?:wollen|k[oö]nnen|sollen)\s+wir\b[^.!?]{0,90}\btreffen|\bwie\s+w[aä]re\s+es\b[^.!?]{0,90}\btreffen|\bhast\s+du\b[^.!?]{0,70}\bzeit|\blass\s+uns\b[^.!?]{0,70}\btreffen|\btreffen\s+wir\s+uns\b/i),
  ],
  "B1-1.3": [
    makeRule(/\b(?:leider\s+kann\s+ich\s+nicht|kann\s+ich\s+leider\s+nicht|entschuldige|entschuldigen|tut\s+mir\s+leid|nicht\s+teilnehmen|nicht\s+kommen)\b/i),
    makeRule(/\b(?:weil|denn|wegen|da\s+ich|grund)\b/i),
    makeRule(/\b(?:pr[aä]sentation|kurs|veranstaltung|termin|erfolgsgeschichte)\b/i),
  ],
  "B1-2.4": [
    opinionPosition,
    makeCountRule([/\b(?:pers[oö]nliche?\s+kontakte?|freunde|bekannte|familie)\b/i, /\b(?:online[- ]?portal|internet|website|app|immobilienportal)\b/i], 2),
    example,
    makeRule(/\b(?:weil|denn|deshalb|daher|wenn|w[aä]hrend|hingegen)\b/i),
  ],
  "B1-2.5": [
    makeRule(/\b(?:interessiere\s+mich|interesse\s+an|wohnung\s+gef[aä]llt|m[oö]chte\s+die\s+wohnung)\b/i),
    makeRule(/\b(?:besichtigung|termin|besichtigen|wann\s+k[oö]nnte|wann\s+kann)\b/i),
    makeRule(/\b(?:best[aä]tigen|best[aä]tigung|bitte\s+best[aä]tigen|r[uü]ckmeldung)\b/i),
    makeRule(/\b(?:telefon|telefonnummer|e-?mail|erreichen|kontaktieren)\b/i),
  ],
  "B1-2.6": [
    makeCountRule([/\b(?:stadt|stadtleben)\b/i, /\b(?:land|dorf|auf\s+dem\s+land)\b/i], 2),
    makeRule(/\b(?:weil|denn|deshalb|daher)\b/i),
    makeRule(/\b(?:ich\s+wohne\s+lieber|ich\s+w[uü]rde\s+lieber|ich\s+bevorzuge|f[uü]r\s+mich\s+ist)\b/i),
  ],
  "B1-3.7": [
    makeRule(/\b(?:fertiggericht|fast\s*food|hausmannskost|tanja)\b/i),
    advantage,
    disadvantage,
    makeRule(/\b(?:selbst\s+kochen|frisch\s+kochen|vorbereiten|meal\s*prep|salat|gem[uü]se|ges[uü]nder)\b/i),
    conclusion,
  ],
  "B1-3.8": [
    opinionPosition,
    makeRule(/\b(?:sport|bewegung|trainieren|training)\b/i),
    makeRule(/\b(?:ern[aä]hrung|essen|lebensmittel|obst|gem[uü]se|zucker|wasser)\b/i),
    sportHabit,
    conclusion,
  ],
  "B1-3.9": [
    makeCountRule([/\b(?:vorteil|positiv|hilfreich|flexibel)\b/i, /\b(?:nachteil|problem|stress|schwierig)\b/i], 2),
    makeRule(/\b(?:homeoffice|flexible\s+arbeit|arbeitszeit|von\s+zu\s+hause)\b/i),
    example,
    opinionPosition,
    conclusion,
  ],
  "B1-4.10": [
    makeRule(/\b(?:digitale?\s+auszeit|digital\s+detox|handy|smartphone|soziale\s+medien|bildschirm)\b/i),
    makeCountRule([/\b(?:weniger\s+stress|besser\s+schlafen|mehr\s+zeit|konzentration|ruhe|entspannung)\b/i, /\b(?:beziehung|familie|freunde|sport|natur|produktiver|fokus)\b/i], 2),
    disadvantage,
    makeCountRule([/\b(?:handy\s+weglegen|benachrichtigung|flugmodus|zeitlimit|bildschirmzeit)\b/i, /\b(?:spazieren|sport|lesen|offline|pause|kein\s+handy)\b/i], 2),
    example,
    conclusion,
  ],
  "B1-4.11": [
    opinionPosition,
    advantage,
    makeRule(/\b(?:konflikt|problem|schwierig|unterschiedliche\s+meinungen|kommunikation)\b/i),
    makeRule(/\b(?:l[oö]sung|kompromiss|sprechen|kommunizieren|aufgaben\s+teilen|zuh[oö]ren)\b/i),
    example,
  ],
  "B1-4.12": [
    makeRule(/\b(?:in\s+den\s+bergen|am\s+see|im\s+wald|am\s+strand|in\s+\w+|nach\s+\w+|bei\s+\w+)\b/i),
    makeCountRule([/\b(?:wandern|zelten|schwimmen|klettern|fahren|laufen|gesehen|erlebt|besucht)\b/i, /\b(?:danach|sp[aä]ter|au[ßs]erdem|auch|anschlie[ßs]end)\b/i], 2),
    makeRule(/\b(?:problem|schwierig|verloren|regen|verletzt|kaputt|versp[aä]tet|kein|nicht\s+funktioniert)\b/i),
    makeRule(/\b(?:gel[oö]st|gefunden|angerufen|geholfen|repariert|zur[uü]ckgegangen|gewartet|organisiert)\b/i),
    makeRule(/\b(?:gelernt|gemerkt|verstanden|seitdem\s+wei[ßs]\s+ich)\b/i),
  ],
  "B1-4.13": [
    opinionPosition,
    makeRule(/\b(?:spannend|spannung|action|aufregend|unterhaltsam)\b/i),
    makeRule(/\b(?:ruhig|ruhige\s+filme|nachdenklich|realistisch|entspannend|tief)\b/i),
    makeRule(/\b(?:als|w[aä]hrend|hingegen|im\s+vergleich|dagegen|andererseits)\b/i),
    conclusion,
  ],
  "B1-5.14": [
    makeRule(/\b(?:vielen\s+dank|danke|bedanke\s+mich)\b/i),
    makeRule(/\b(?:leider\s+kann\s+ich\s+nicht|muss\s+ich\s+ablehnen|kann\s+ich\s+nicht\s+teilnehmen|nehme\s+ich\s+nicht\s+teil)\b/i),
    makeRule(/\b(?:weil|denn|wegen|da\s+ich|arbeitszeit|familie|zeit)\b/i),
  ],
  "B1-5.15": [
    makeRule(/\b(?:video|chat|e-?mail|internet|online|software|teams|zoom|digitale?\s+medien|kommunikation)\b/i),
    makeRule(/\b(?:st[aä]ndig\s+erreichbar|erreichbarkeit|stress|ablenkung|grenze|problem)\b/i),
    makeRule(/\b(?:arbeitszeit\s+beenden|handy\s+ausschalten|arbeitsplatz\s+verlassen|pause|klare\s+zeiten|t[uü]r\s+schlie[ßs]en|nicht\s+erreichbar)\b/i),
    opinionPosition,
  ],
  "B1-5.16": [
    opinionPosition,
    makeCountRule([/\b(?:lernen|lernplan|vorbereiten|wiederholen)\b/i, /\b(?:atmen|entspannen|sport|schlafen|pause|meditation|fr[uü]h\s+anfangen)\b/i], 2),
    makeRule(/\b(?:weil|dadurch|deshalb|so\s+kann|hilft|reduziert|ruhiger)\b/i),
    conclusion,
  ],
  "B1-5.17": [
    makeCountRule([/\b(?:wiederholen|karteikarten|notizen|lesen|schreiben|sprechen|gruppe|video)\b/i, /\b(?:pause|lernplan|ziele|[uü]ben|t[aä]glich|regelm[aä][ßs]ig)\b/i], 2),
    makeRule(/\b(?:ziele|pausen?|wiederholung|wiederholen)\b/i),
    makeRule(/\b(?:weil|denn|dadurch|deshalb|so\s+kann)\b/i),
    conclusion,
  ],
  "B1-6.18": [
    makeCountRule([/\b(?:ausbildung|lehre)\b/i, /\b(?:studium|universit[aä]t)\b/i, /\b(?:praktikum)\b/i, /\b(?:weiterbildung|kurs)\b/i], 2),
    makeRule(/\b(?:unterschiedlich|jeder\s+mensch|kommt\s+darauf\s+an|je\s+nach|verschiedene\s+wege|nicht\s+f[uü]r\s+alle)\b/i),
    makeRule(/\b(?:ich\s+w[uü]rde|f[uü]r\s+mich|ich\s+bevorzuge|am\s+besten|geeignet|sinnvoll)\b/i),
  ],
  "B1-6.19": [
    makeRule(/\b(?:nerv[oö]s|stress|aufgeregt|schwierig|fragen|druck|angst)\b/i),
    makeRule(/\b(?:vorbereiten|firma\s+recherchieren|fragen\s+[uü]ben|lebenslauf|kleidung|p[uü]nktlich)\b/i),
    makeRule(/\b(?:ruhig|selbstbewusst|ehrlich|blickkontakt|zuh[oö]ren|klar\s+antworten|freundlich)\b/i),
    opinionPosition,
  ],
  "B1-6.20": [
    opinionPosition,
    makeRule(/\b(?:ausbildung|studium|qualifikation|abschluss|zertifikat|schule|universit[aä]t)\b/i),
    makeRule(/\b(?:praxis|praktische\s+erfahrung|berufserfahrung|praktikum|am\s+arbeitsplatz)\b/i),
    makeRule(/\b(?:w[aä]hrend|hingegen|im\s+vergleich|beides|sowohl|andererseits|wichtiger\s+als)\b/i),
    example,
  ],
  "B1-7.21": [
    makeCountRule([/\b(?:allein|single|eigene\s+wohnung)\b/i, /\b(?:wg|wohngemeinschaft|mitbewohner)\b/i, /\b(?:familie|partner|paar|zusammenleben)\b/i], 3),
    advantage,
    disadvantage,
    example,
    conclusion,
  ],
  "B1-7.22": [
    opinionPosition,
    advantage,
    makeRule(/\b(?:risiko|gef[aä]hrlich|falsch|fake|betrug|l[uü]ge|entt[aä]uschung|nachteil)\b/i),
    makeRule(/\b(?:pers[oö]nlich|im\s+echten\s+leben|offline|direkt\s+kennenlernen|online)\b/i),
    example,
    conclusion,
  ],
  "B1-7.23": [
    opinionPosition,
    makeRule(/\b(?:erster\s+eindruck|erste\s+eindruck|ersten\s+eindruck|erstes\s+date)\b/i),
    makeRule(/\b(?:kann\s+t[aä]uschen|nicht\s+immer|nerv[oö]s|falsch\s+verstehen|sp[aä]ter|kennenlernen)\b/i),
    example,
    conclusion,
  ],
  "B1-8.24": [
    opinionPosition,
    advantage,
    makeRule(/\b(?:teuer|schwierig|nicht\s+immer|wenig\s+auswahl|zeit|problem|nachteil)\b/i),
    makeRule(/\b(?:secondhand|regional|reparieren|weniger\s+kaufen|mehrweg|plastik|fair|bio|gebraucht)\b/i),
    conclusion,
  ],
  "B1-8.25": [
    b1ComplaintPurchase,
    makeRule(/\b(?:besch[aä]digt|kaputt|defekt|funktioniert\s+nicht|geht\s+nicht|zerbrochen|fehlerhaft|l[aä]sst\s+sich\s+nicht)\b/i,
      "Describe what is damaged or does not work."),
    makeRule(/\b(?:(?:(?:ich\s+)?(?:m[oö]chte|h[aä]tte\s+gern|w[uü]rde\s+gern(?:e)?)|bitte|k[oö]nnten\s+sie)[^.!?]{0,110}(?:ersatz|umtausch|austausch|umtauschen|reparieren|reparatur|r[uü]ckerstattung|erstatten|erstattung|geld\s+zur[uü]ck)|(?:ersatz|umtausch|reparatur|r[uü]ckerstattung)[^.!?]{0,80}bitte|(?:ich\s+m[oö]chte|ich\s+h[aä]tte\s+gern|ich\s+w[uü]rde\s+gern(?:e)?|k[oö]nnten\s+sie)[^.!?]{0,90}\b(?:ein\s+neues|eine\s+neue|einen\s+neuen)\s+(?:ger[aä]t|handy|smartphone|telefon|tablet|kaffeemaschine)\s+(?:erhalten|bekommen|haben|zugeschickt\s+bekommen))\b/i,
      "Ask politely for a concrete remedy such as exchange, repair, replacement or refund."),
  ],
  "B1-9.26": [
    makeCountRule([
      /\b(?:interessiere\s+mich|interesse|interessiert|m[oö]chte\s+(?:gern|gerne)?\s*(?:mehr\s+)?(?:information|erfahren)|angebot\s+gesehen)\b/i,
      /\b(?:wien|wienreise|st[aä]dtereise)\b/i,
    ], 2, "Express concrete interest in the advertised Vienna city trip."),
    makeCountRule([
      /\b(?:reisedaten|reisezeitraum|reisetermine?|wann\s+(?:beginnt|startet|findet)|von\s+wann\s+bis\s+wann|welche[nrs]?\s+daten)\b/i,
      /\b(?:hotelkategorie|hotelklasse|sterne(?:hotel)?|welches\s+hotel|hotel)\b/i,
      /\b(?:ausfl[uü]g(?:e|en)?|exkursionen?|besichtigungen?|programm)\b/i,
    ], 3, "Ask for travel dates, hotel category and excursions."),
    makeCountRule([
      /\b(?:angebot|buchungsunterlagen)\b/i,
      /\b(?:verbindlich|zusenden|schicken|senden|zukommen\s+lassen|erhalten|bekommen|bitte|k[oö]nnten\s+sie)\b/i,
    ], 2, "Request a binding travel offer or booking documents."),
  ],
  "B1-10.27": [
    makeRule(/\b(?:wichtig|umwelt|klima|ressourcen|zukunft|sch[uü]tzen|verschmutzung)\b/i),
    makeRule(/\b(?:licht\s+ausschalten|wasser\s+sparen|fahrrad|bus|recycling|m[uü]ll|secondhand|weniger\s+plastik|regional)\b/i),
    makeRule(/\b(?:schwierig|problem|teuer|keine\s+busse|wenig\s+angebot|gewohnheit|zeit|geld)\b/i),
    conclusion,
  ],
  "B1-10.28": [
    makeRule(/\b(?:energie\s+sparen|bus|fahrrad|reparieren|secondhand|weniger\s+fleisch|m[uü]ll|recycling|regional|strom)\b/i),
    makeRule(/\b(?:land|dorf|verkehr|geld|teuer|gewohnheit|schwierig|wenig\s+angebot|lange\s+wege)\b/i),
    makeRule(/\b(?:weil|denn|deshalb|daher|dadurch)\b/i),
    conclusion,
  ],
};

export function evaluateB1WritingTaskEvidence(task = {}, source = "") {
  const key = String(task.assignmentKey || "").toUpperCase();
  const taskPoints = Array.isArray(task.taskPoints) ? task.taskPoints : [];
  const rules = task.semanticEvidenceRuleSet === "B1-3.8-published"
    ? PUBLISHED_B1_SPORT_RULES
    : (RULES[key === "B1-4.9" ? "B1-3.9" : key] || []);
  return taskPoints.map((label, index) => {
    const rule = rules[index];
    if (!rule) {
      return {
        index,
        label: clean(label),
        status: "review",
        evidence: "",
        reason: "No deterministic B1 evidence rule is configured for this task point.",
      };
    }
    const text = String(source || "");
    const compound = typeof rule.evaluate === "function" ? rule.evaluate(text) : null;
    const met = compound ? compound.status === "met" : Boolean(rule.test(text));
    return {
      index,
      label: clean(label),
      status: compound?.status || (met ? "met" : "missing"),
      evidence: compound ? clean(compound.evidence) : met ? clean(rule.evidence(text)) : "",
      ...(compound?.missingDetails?.length ? { missingDetails: compound.missingDetails } : {}),
      reason: compound?.reason || (met
        ? "The submission contains task-relevant evidence for this communicative point."
        : (rule.reason || "No task-relevant evidence for this required B1 point was found in Teil 2.")),
    };
  });
}
