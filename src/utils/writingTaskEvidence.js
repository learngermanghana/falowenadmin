const clean = (value = "") => String(value || "").replace(/\s+/g, " ").trim();

function sentences(source = "") {
  return String(source || "")
    .replace(/\r/g, "")
    .split(/(?<=[.!?])\s+|\n+/)
    .map(clean)
    .filter(Boolean);
}

function test(pattern, value = "") {
  const source = String(value || "");
  if (Array.isArray(pattern)) return pattern.length > 0 && pattern.every((item) => test(item, source));
  if (typeof pattern === "function") return Boolean(pattern(source));
  return pattern ? pattern.test(source) : false;
}

function firstEvidence(source = "", pattern) {
  const list = sentences(source);
  if (Array.isArray(pattern)) {
    return [...new Set(pattern.map((item) => firstEvidence(source, item)).filter(Boolean))].join(" | ");
  }
  if (typeof pattern === "function") {
    // A contextual semantic rule can require another sentence (such as a prior
    // complaint). Quote the request itself rather than the greeting.
    const evidenceMatcher = typeof pattern.evidenceMatcher === "function" ? pattern.evidenceMatcher : pattern;
    return list.find((sentence) => test(evidenceMatcher, sentence)) || (test(pattern, source) ? list.slice(0, 2).join(" | ") : "");
  }
  return list.find((sentence) => test(pattern, sentence)) || "";
}

// Only use positive matches for short messages. Other phrasing needs review.
function smsEvidencePattern(label, key) {
  const value = clean(label).toLowerCase();
  const apology = /tut mir (?:sehr )?leid|entschuldige|sorry/i;
  const day = /morgen|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|wochenende/i;
  const time = /\b\d{1,2}(?::\d{2})?\s*uhr\b|\bum \d{1,2}:\d{2}/i;
  switch (key) {
  case "A2-2.4":
    if (value === "explain why the meeting point is unavailable") return /(?:eingang|bahnhof).{0,30}(?:gesperrt|geschlossen|zu\b|baustelle)/i;
    if (value === "suggest a different meeting point") return /(?:treffen wir uns|wir treffen uns|komm bitte|lass uns).{0,40}(?:vor|bei|am|neben|an der|im) .{3,}/i;
    if (value === "ask whether the agreed time still works") return /(?:passt|geht|bleibt).{0,40}(?:uhr|zeit|dabei).{0,25}\?/i;
    break;
  case "A2-4.9":
    if (value === "apologise for the delay") return apology;
    if (value === "give the new arrival time") return [time, /(?:komme|bin|ankunft|erreiche|kommt).{0,50}(?:uhr|da|an\b|bahnhof)/i];
    if (value === "say where you will wait for ben") return /warte.{0,30}(?:vor|am|neben|im|bei|an der) .{3,}/i;
    break;
  case "A2-6.15":
    if (value === "cancel today’s training") return /heute.{0,50}(?:nicht|absagen|fällt aus)|(?:absagen|nicht).{0,30}heute/i;
    if (value === "give a reason for missing training") return /(?:weil|denn)\s+.{5,}|bin krank|habe .{0,12}(?:Termin|Schmerzen)|muss arbeiten/i;
    if (value === "suggest another training day") return /(?:können wir|wollen wir|stattdessen|wie wäre es|lass uns|hast du).{0,60}(?:morgen|Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag|Wochenende)/i;
    break;
  case "A2-8.21":
    if (value === "apologise and cancel the meeting") return [apology, /absagen|kann.{0,30}nicht (?:kommen|zum treffen)|schaffe es.{0,20}nicht/i];
    if (value === "explain why you cannot come") return /(?:weil|denn) .{6,}|bin krank|muss arbeiten/i;
    if (value === "suggest a new day and time") return [day, time, /können wir|wie wäre|passt dir|wollen wir|verschieben/i];
    break;
  case "A2-10.26":
    if (value === "describe how you feel") return /(?:ich bin|bin ich|fühle mich|mir ist).{0,20}(?:nervös|ängstlich|traurig|aufgeregt|unsicher|gestresst)|ich habe angst/i;
    if (value === "explain the reason for this feeling") return /(?:weil|denn) .{6,}|wegen (?:der|meiner) .{3,}/i;
    if (value === "ask lena for help") return /(?:kannst|könntest|würdest) du.{0,65}(?:helfen|üben|anrufen|reden|sprechen).{0,20}\?/i;
    break;
  case "A2-10.27":
    if (value === "thank tom for inviting you") return /dank.{0,35}(?:einladung|eingeladen)/i;
    if (value === "say whether you can come") return /ich komme|komme ich|ich kann.{0,25}kommen|bin (?:gern )?dabei|ich muss.{0,12}absagen/i;
    if (value === "ask tom to send the address") return /(?:schick|sag|kannst du|gib mir).{0,45}adresse/i;
    break;
  }
  return null;
}

function ruleForPoint(label = "", assignmentKey = "") {
  const value = clean(label).toLowerCase();
  const normalizedAssignmentKey = String(assignmentKey || "").trim().toUpperCase();

  if (normalizedAssignmentKey === "A2-5.12") {
    if (/ask whether there are open positions|fragen sie.*offene stellen/i.test(value)) {
      // Mentioning "eine offene Stelle" is not the same as asking the
      // employer whether a position is available.
      return (source) => sentences(source).some((sentence) => {
        const vacancy = /\b(?:stelle[n]?|arbeitsstelle[n]?|stellenangebot[e]?|job[s]?|position[en]?|mitarbeiter)\b/i.test(sentence);
        // An hours/salary question mentioning "diese Stelle" is not a vacancy inquiry.
        const availabilityQuestion = /\b(?:gibt\s+es|haben\s+sie)\b[^?]{0,110}\b(?:stellen?|arbeitsstellen?|stellenangebote?|jobs?|positionen?)\b|\b(?:stellen?|arbeitsstellen?|stellenangebote?|jobs?|positionen?)\b[^?]{0,65}\b(?:frei|offen|verf[uü]gbar)\b/i;
        const directQuestion = /\?/.test(sentence) && availabilityQuestion.test(sentence);
        const indirectQuestion = /\b(?:wissen|erfahren|fragen|sagen|mitteilen)\b[^.!?\n]{0,85}\bob\b/i.test(sentence)
          && /\bob\b[^.!?\n]{0,100}(?:\bes\b[^.!?\n]{0,60}\b(?:stellen?|jobs?|positionen?)\b[^.!?\n]{0,30}\bgibt\b|\bsie\b[^.!?\n]{0,60}\b(?:stellen?|jobs?|positionen?)\b[^.!?\n]{0,30}\bhaben\b|\b(?:stellen?|jobs?|positionen?)\b[^.!?\n]{0,35}\b(?:frei|offen|verf[uü]gbar)\b)/i.test(sentence);
        return vacancy && (directQuestion || indirectQuestion);
      });
    }
    if (/ask about working hours and salary|fragen sie nach den arbeitszeiten und dem gehalt/i.test(value)) {
      return [
        /\b(?:arbeitszeit(?:en)?|arbeitsstunden|schicht(?:en)?|arbeitstag(?:e|en)?|stundenplan)\b/i,
        /\b(?:gehalt|lohn|verdienst|bezahlung)\b/i,
      ];
    }
  }


  if (normalizedAssignmentKey === "A2-6.16") {
    // Current coursebook: short informal email to Markus, no doctor appointment.
    if (/name a relaxing activity you do/.test(value)) {
      return /\b(?:sauna|therme|wellness|wellnesstag|spazieren|spaziergang|park|yoga|meditation|meditieren|musik|lesen|schwimmen|entspann\w*|erholen)\b/i;
    }
    if (/explain why that activity helps you relax/.test(value)) {
      // A direct benefit is a reason at A2; a causal conjunction is optional.
      // Require an actual benefit statement, not just the topic or a negated benefit.
      return (source) => sentences(source).some((sentence) => {
        return /(?<!\p{L})(?:[uü]bungen|yoga|sauna|spaziergang|musik|lesen|schwimmen|meditation|das|es|dabei|danach|ich)(?!\p{L})/iu.test(sentence)
          && /\b(?:ist|sind|macht|machen|tut|hilft|helfen|f[uü]hle|werde|bin|kann|entspannt|beruhigt|reduziert|vergesse)\b/i.test(sentence)
          && [...sentence.matchAll(/\b(?:gut|spa[ßs]|entspannend|entspannt|ruhig\w*|erholsam|erholt|besser|wohl|gl[uü]cklich|gesund|stress\s+(?:zu\s+)?(?:reduzieren|verringern|abbauen|abzubauen|vergessen)|abschalten|ruhe)\b/gi)].some(match => {
            // Negation of price must not cancel an earlier relaxation benefit.
            const prefix = sentence.slice(0, match.index).split(/[,;]|\b(?:und|aber|sondern)\b/i).at(-1);
            return !/\b(?:nicht|kein\w*|kaum)\b/i.test(prefix);
          });
      });
    }
    if (/invite markus to relax together next weekend/.test(value)) {
      return [
        /\b(?:n[aä]chstes?\s+wochenende|am\s+samstag|am\s+sonntag|n[aä]chsten\s+samstag|n[aä]chsten\s+sonntag)\b/i,
        /\b(?:hast\s+du(?:\s+(?:(?:n[aä]chstes?|kommendes?)\s+wochenende|(?:am|n[aä]chsten)\s+(?:samstag|sonntag)))?\s+lust|kommst\s+du\s+mit|wollen\s+wir|m[oö]chtest\s+du|willst\s+du|k[oö]nnen\s+wir|lass\s+uns|mitkommen|zusammen|gemeinsam)\b/i,
      ];
    }
  }

  if (normalizedAssignmentKey === "A2-6.15") {

    // Falowen learner workbook: informal email to Jan about favourite sport.
    // The historical formal Sportverein/Kursplatz task is no longer assigned.
    if (/name your favourite sport and how often you practise it/.test(value)) {
      return [
        /\b(?:lieblingssport|fu[ßs]ball|schwimmen|joggen|laufen|yoga|tennis|badminton|fitness|basketball|volleyball|radfahren|sport|trainiere|spiele)\b/i,
        /\b(?:einmal|zweimal|dreimal|viermal|f[uü]nfmal|sechsmal|\d+\s*mal)\s+(?:pro|in\s+der)\s+woche\b|\b(?:jede[nrs]?|alle)\s+(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|woche|tag)\b/i,
      ];
    }
    if (/explain why you enjoy this sport/.test(value)) {
      return [
        /\b(?:fu[ßs]ball|schwimmen|joggen|laufen|yoga|tennis|badminton|fitness|basketball|volleyball|radfahren|sport|spielen|trainieren|es|das)\b/i,
        /\b(?:weil|denn|deshalb|darum|spa[ßs]|entspannend|gesund|freude|gef[aä]llt)\b/i,
      ];
    }
    if (/invite jan to do sport together next saturday/.test(value)) {
      return [
        /\b(?:n[aä]chsten|kommenden)?\s*(?:samstag|samtag)\b/i,
        /\b(?:hast\s+du|m[oö]chtest\s+du|willst\s+du|kommst\s+du|wollen\s+wir|k[oö]nnen\s+wir|lass\s+uns|lade\s+dich\s+ein)\b/i,
      ];
    }
  }

  if (normalizedAssignmentKey === "A2-4.10") {
    // Current learner coursebook: invite a friend to explore a city, NOT a festival.
    if (/name the city or neighbourhood and explain why/i.test(value)) {
      return /\b(?:entdeck\w*|kennenlern\w*|besuch\w*|stadt|viertel|ort)\b[\s\S]{0,180}\bweil\b/i;
    }

    if (/give a concrete day and meeting point and ask what the friend prefers/i.test(value)) {
      return [
        /\b(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|morgen|wochenende)\b/i,
        /\b(?:treffen|treffpunkt|vor\s+(?:dem|der)|am\s+(?:bahnhof|markt|rathaus)|im\s+(?:caf[eé]|park))\b/i,
        /\b(?:was\s+m[oö]chtest\s+du|was\s+meinst\s+du|was\s+denk\w*\s+du|welch\w*\s+ort\w*\s+m[oö]chtest\s+du)\b[^?]*\?/i,
      ];
    }
  }

  if (normalizedAssignmentKey === "A2-4.9") {
    if (/ask for a free room|fragen sie nach einem freien zimmer/.test(value)) {
      return /\bzimmer\b[\s\S]{0,90}\b(?:frei|verf[uü]gbar|reservier\w*|buch\w*)\b|\b(?:frei|verf[uü]gbar|reservier\w*|buch\w*)\b[\s\S]{0,90}\bzimmer\b/i;
    }
    if (/give stay details|nennen sie wichtige reisedaten/.test(value)) {
      return /\b(?:am\s+(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)|\d{1,2}\.\s*(?:januar|februar|m[aä]rz|april|mai|juni|juli|august|september|oktober|november|dezember)|(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag),?\s+\d{1,2}\.?\s*(?:januar|februar|m[aä]rz|april|mai|juni|juli|august|september|oktober|november|dezember)|vom\b|bis\b|\d+\s+(?:tag|tage|tagen|nacht|n[aä]chte)|(?:ein|zwei|drei|vier|f[uü]nf|sechs|sieben|acht|neun|zehn)\s+(?:tag|tage|tagen|nacht|n[aä]chte)|personen?|einzelzimmer|doppelzimmer|familienzimmer|zimmerart)\b/i;
    }
  }

  if (normalizedAssignmentKey === "A2-7.19") {
    if (/invite the friend to shop and explain why/.test(value)) {
      return [
        /\b(?:einladen|mitkommen|zusammen|gemeinsam)\b/i,
        /\b(?:m[oö]bel(?:kaufen)?|einkaufen|einkaufszentrum|neue\s+wohnung|wohnung)\b/i,
      ];
    }
    if (/suggest when and where to meet/.test(value)) {
      return [
        /\b(?:am\s+(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)|am\s+\d|um\s+\d{1,2}(?::\d{2})?\s*(?:uhr)?|morgen|heute|wochenende)\b/i,
        /\b(?:vor|bei|in|am)\s+(?:dem|der|den|einem|einer)?\s*[A-ZÄÖÜa-zäöüß][\wÄÖÜäöüß-]*|\b(?:einkaufszentrum|treffpunkt|bahnhof|restaurant|caf[eé]|markt|accra|kumasi)\b/i,
      ];
    }
    if (/ask for the friend's opinion/.test(value)) {
      return /\b(?:was\s+denkst\s+du|was\s+meinst\s+du|wie\s+findest\s+du|was\s+h[aä]ltst\s+du|deine\s+meinung)\b[^?]*\?/i;
    }
  }

  if (/work or studies and your family/.test(value)) return [
    /\b(?:arbeite|arbeit|beruf|job|firma|branche|studier\w*|studium|schule|universit[aä]t|ausbildung)\b/i,
    /\b(?:familie|eltern|mutter|vater|bruder|schwester|geschwister|sohn|tochter|kind(?:er)?|ehemann|ehefrau|partner|partnerin|hund|katze|baby)\b/i,
  ];
  if (/what you like or what could be better and ask felix.*boss/.test(value)) return [
    /\b(?:ich\s+finde|ich\s+mag|mir\s+gef[aä]llt|besser|verbessern)\b/i,
    /\b(?:wie|was|wer|welch\w*)\b[^?]{0,90}\b(?:chef|chefin|boss|vorgesetzt\w*)\b[^?]*\?/i,
  ];
  if (/personal opinion and ask felix about his parents/.test(value)) return [
    /\b(?:ich\s+finde|ich\s+mag|mir\s+gef[aä]llt|besonders)\b/i,
    /(?:deine|deiner|deinen)\s+eltern[\s\S]{0,60}\?|(?:mutter|vater)[\s\S]{0,60}\?/i,
  ];
  if (/why you are inviting him and suggest a weekend activity/.test(value)) return [
    /\b(?:einladen|einladung|ich\s+schreibe|ich\s+m[oö]chte)\b/i,
    /\b(?:kino|restaurant|spazieren|wandern|schwimmen|fu[ßs]ball|essen|kochen|museum|sport|ausflug|fahren|gehen|veranstaltung|fest)\b/i,
  ];
  if (/concrete activity and ask alex.*(?:idea|opinion)/.test(value)) return [
    /\b(?:kino|restaurant|spazieren|wandern|schwimmen|fu[ßs]ball|essen|kochen|museum|sport|ausflug|fahren|gehen)\b/i,
    /\b(?:was\s+meinst\s+du|wie\s+findest\s+du|deine\s+meinung|was\s+m[oö]chtest\s+du|idee)\b/i,
  ];
  if (/especially like and explain why/.test(value)) return [
    /\b(?:gef[aä]llt\s+mir|ich\s+mag|am\s+besten|besonders)\b/i,
    /\b(?:weil|denn)\b/i,
  ];
  if (/rental conditions and a viewing/.test(value)) return [
    /\b(?:mietbedingungen|kaution|nebenkosten|mietvertrag|vertrag)\b/i,
    /\b(?:besichtigen|besichtigung)\b/i,
  ];
  if (/menu and prices/.test(value)) return [
    /\b(?:men[uü]|speisekarte|gerichte)\b/i,
    /\b(?:preis|preise|kosten|wie\s+viel)\b/i,
  ];
  if (/price and additional services|preis und nach zusätzlichen leistungen/.test(value)) return [
    /\b(?:preis|preise|kosten|wie\s+viel)\b/i,
    /\b(?:fr[uü]hst[uü]ck|internet|wlan|parkplatz|service|leistungen)\b/i,
  ];
  if (/event and why it is special/.test(value)) return [
    /\b(?:fest|festival|feier|veranstaltung|tradition)\b/i,
    /\b(?:weil|denn|besonders|interessant|wichtig|traditionell)\b/i,
  ];
  if (/price and insurance/.test(value)) return [
    /\b(?:preis|preise|kosten|wie\s+viel)\b/i,
    /\b(?:versicherung|versichert)\b/i,
  ];
  if (/working hours and salary/.test(value)) return [
    /\b(?:arbeitszeit|arbeitszeiten|wann|uhrzeit|stunden)\b/i,
    /\b(?:gehalt|lohn|verdienst)\b/i,
  ];
  if (/experience and strengths or skills/.test(value)) return [
    /\b(?:erfahrung|gearbeitet|praktikum|beruf|jahre?)\b/i,
    /\b(?:kann|kenntnisse|f[aä]higkeiten|kompetenz|st[aä]rke|zuverl[aä]ssig|freundlich|teamf[aä]hig|flexibel)\b/i,
  ];
  if (/seminar content and dates or schedule/.test(value)) return [
    /\b(?:inhalt|themen|programm)\b/i,
    /\b(?:termin|termine|datum|wann|uhrzeit|tage)\b/i,
  ];
  if (/training times and costs/.test(value)) return [
    /\b(?:trainingszeit|training|wann|uhrzeit|tage|stunden)\b/i,
    /\b(?:preis|preise|kosten|wie\s+viel|geb[uü]hr|beitrag)\b/i,
  ];
  if (/writing or complaining and what you bought/.test(value)) {
    // Communicative points are about meaning, not one model phrase. Students
    // may state the purchase and then describe a defect in the next sentence,
    // without using "Beschwerde", "Problem" or "Ich schreibe".
    const product = /\b(?:produkt|ware|artikel|bestellung|handy|smartphone|telefon|schuhe?|jacke|hose|ger[aä]t|computer|laptop|tablet|kopfh[oö]rer|m[oö]bel|mixer|k[uü]chenmaschine|kaffeemaschine|wasserkocher|staubsauger)\b/i;
    const purchase = /\b(?:gekauft|bestellt|erhalten|bekommen)\b/i;
    const explicitComplaint = /\b(?:beschwer\w*|reklamier\w*|reklamation)\b/i;
    const problem = /\b(?:probleme?|kaputt|defekt|besch[aä]digt|falsch(?:e|er|es|en)?|funktioniert\s+(?:(?:es|er|sie)\s+)?nicht|mixt\s+nicht|l[aä](?:ss|ß)t\s+sich\s+nicht\s+einschalten|schaltet\s+sich\s+nicht\s+ein|geht\s+nicht(?:\s+an)?|l[aä]uft\s+nicht|zu\s+(?:klein|gro[ßs]|eng|weit)|passt\s+(?:mir\s+)?nicht|nicht\s+wie\s+(?:bestellt|beschrieben)|gef[aä]llt\s+mir\s+nicht)\b/i;
    const negatedDefect = /\b(?:nicht\s+(?:kaputt|defekt|besch[aä]digt)|keine?\s+probleme?)\b/i;
    const rule = (source) => {
      const hasComplaintReason = sentences(source).some(
        (sentence) => (explicitComplaint.test(sentence) || problem.test(sentence))
          && !negatedDefect.test(sentence),
      );
      return product.test(source) && hasComplaintReason
        && (purchase.test(source) || explicitComplaint.test(source));
    };
    // Quote the actual purchase/complaint sentence. A greeting is not evidence.
    rule.evidenceMatcher = (sentence) => product.test(sentence)
      && (purchase.test(sentence) || explicitComplaint.test(sentence));
    return rule;
  }
  if (/ordering and delivery/.test(value)) return [
    /\b(?:bestellen|bestellung|online\s+bestellen|kaufen)\b/i,
    /\b(?:lieferung|liefern|versand|wie\s+lange)\b/i,
  ];
  if (/appointments or activities in your coming week/.test(value)) return (source) => {
    const matches = String(source || "").match(/\b(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|termin|arzt|arbeit|schule|kurs|training|sport|einkaufen|besuch|treffen|um\s+\d{1,2}(?::\d{2})?\s*uhr)\b/gi) || [];
    return matches.length >= 3;
  };
  if (/when you have free time/.test(value)) return /\b(?:frei|zeit\s+habe|zeit\s+haben|habe\s+zeit|haben\s+zeit)\b/i;
  if (/transport you use for school or work/.test(value)) return [
    /\b(?:bus|bahn|u-?bahn|s-?bahn|zug|auto|fahrrad|rad|motorrad|stra[ßs]enbahn|tram|zu\s+fu[ßs]|verkehrsmittel)\b/i,
    /\b(?:schule|arbeit|arbeitsplatz|universit[aä]t|uni|b[uü]ro)\b/i,
  ];
  if (/how long the journey takes and one advantage or disadvantage/.test(value)) return [
    /\b(?:minute|minuten|stunde|stunden|wie\s+lange|dauert|brauche|braucht)\b/i,
    /\b(?:vorteil|nachteil|schnell|langsam|bequem|billig|teuer|praktisch|stressig|weil|denn)\b/i,
  ];
  if (/ask the friend how they travel to school or work/.test(value)) return /\b(?:wie|womit)\b[^?]{0,100}\b(?:schule|arbeit|arbeitsplatz|universit[aä]t|uni)\b[^?]*\?/i;

  if (/relevant personal question.*how he is|what is new/.test(value)) {
    return /(?:wie\s+geht(?:\s+es|'?s)?\s+(?:dir|ihnen)|was\s+(?:ist|gibt(?:\s+es)?)\s+(?:bei\s+(?:dir|ihnen)\s+)?(?:neu|neues)|und\s+(?:du|sie)\s*\?|was\s+mach(?:st|en)\s+(?:du|sie)|wie\s+l[aä]uft(?:'s|\s+es)?\s+bei\s+(?:dir|ihnen))/i;
  }
  if (/explain that you moved or why you are writing/.test(value)) {
    return (source) => /\b(?:umgezogen|neue\s+wohnung|neues\s+zimmer|umzug)\b/i.test(source)
      || /\b(?:ich\s+schreibe|ich\s+m[oö]chte\s+(?:erz[aä]hlen|berichten|schreiben))\b/i.test(source);
  }
  if (/why you are writing|why you are inviting|why you are writing or inviting|why you are writing or complaining/.test(value)) {
    return /\b(?:ich\s+schreibe|ich\s+m[oö]chte|einladen|einladung|bewerbe|bewerbung|beschwerde|reklamation)\b[\s\S]{0,120}\b(?:weil|denn|wegen|um|m[oö]chte|interessiere|problem|einladen)\b/i;
  }
  if (/work or studies/.test(value)) return /\b(?:arbeite|arbeit|beruf|job|firma|branche|studier\w*|studium|schule|universit[aä]t|ausbildung)\b/i;
  if (/family/.test(value) && !/future/.test(value)) return /\b(?:familie|eltern|mutter|vater|bruder|schwester|geschwister|sohn|tochter|kind(?:er)?|ehemann|ehefrau|partner|partnerin|hund|katze|baby)\b/i;
  if (/weil or denn/.test(value)) return /\b(?:weil|denn)\b/i;
  if (/appearance/.test(value)) return /\b(?:gro[ßs]|klein|haare?|augen|brille|tr[aä]gt|kleidung|blond|schwarz|braun|schlank|sportlich|j[uü]nger|[aä]lter)\b/i;
  if (/personality|behaviour|character/.test(value)) return /\b(?:freundlich|ruhig|geduldig|nett|streng|hilfsbereit|zuverl[aä]ssig|fair|lustig|offen|charakter|verhalten)\b/i;
  // A2 Day 24 accepts a concrete transport-choice question as a request for
  // Sandra's preference, even when the learner does not say "Was meinst du?".
  // Require a question about a journey option; merely naming transport is not enough.
  if (String(assignmentKey || "").toUpperCase() === "A2-9.24"
    && /ask sandra for her opinion about destination, transport or accommodation/.test(value)) {
    return /\b(?:was\s+(?:h[aä]ltst|meinst|denkst)\s+du|wie\s+findest\s+du|welch\w*\s+verkehrsmittel|(?:wie|was)\s+(?:fahren|reisen)\s+wir|(?:auto|zug|bahn|bus|flugzeug)[^?\n]{0,75}\boder\b|(?:lieber|besser)[^?\n]{0,70}\b(?:auto|zug|bahn|bus|flugzeug|meer|berge|strand|hotel|ferienwohnung))[^?\n]{0,115}\?/i;
  }
  if (/what you like|what could be better|personal opinion|opinion or preference|friend's opinion|sandra for her opinion|ask alex for his idea/.test(value)) {
    return /\b(?:ich\s+finde|ich\s+mag|mir\s+gef[aä]llt|besser|verbessern|was\s+denkst\s+du|was\s+meinst\s+du|wie\s+findest\s+du|was\s+h[aä]ltst\s+du|deine\s+meinung|idee|empfiehlst\s+du)\b/i;
  }
  if (/ask felix a relevant question/.test(value) && String(assignmentKey || "").toUpperCase() === "A2-1.2") {
    return /\b(?:wie|was|wer|welch\w*)\b[^?]{0,90}\b(?:chef|chefin|boss|vorgesetzt\w*)\b[^?]*\?/i;
  }
  if (/ask felix a relevant question/.test(value)) return /\?/;
  if (/ask felix about his parents/.test(value)) return /(?:deine|deiner|deinen)\s+eltern[\s\S]{0,60}\?|(?:mutter|vater)[\s\S]{0,60}\?/i;
  if (/weekend activity|concrete activity/.test(value)) return /\b(?:kino|restaurant|spazieren|wandern|schwimmen|fu[ßs]ball|essen|kochen|museum|sport|ausflug|fahren|gehen)\b/i;
  if (/when.*where|date.*place|date, time and place|date, place|meeting point|suggest when and where/.test(value)) return /\b(?:wann|am\s+\w+|am\s+\d|uhr|treffen|treffpunkt|wo|in\s+\w+|bei\s+\w+|vor\s+\w+)\b/i;
  if (/bring|can expect/.test(value)) return /\b(?:mitbringen|bringen|solltest|sollten|kannst|k[oö]nnen|erwarten|es\s+gibt)\b/i;
  if (/do something together|invite.*shop|invite sandra|shared weekend/.test(value)) return /\b(?:zusammen|gemeinsam|mitkommen|einladen|einladung|mit\s+dir|mit\s+ihnen)\b/i;
  if (/free at the weekend/.test(value)) return /(?:hast\s+du|bist\s+du)[\s\S]{0,50}(?:zeit|frei)/i;
  if (/moved/.test(value)) return /\b(?:umgezogen|neue\s+wohnung|neues\s+zimmer|umzug)\b/i;
  if (/room and important furniture/.test(value)) return /\b(?:zimmer|wohnung|bett|tisch|stuhl|schrank|sofa|regal|m[oö]bel|lampe)\b/i;
  if (/especially like/.test(value)) return /\b(?:gef[aä]llt\s+mir|ich\s+mag|gern(?:e)?|am\s+besten|besonders|liebe)\b/i;
  if (/why you like it/.test(value)) return /\b(?:weil|denn|da|dort|deshalb)\b/i;
  if (/say what you especially like and explain why/.test(value)) {
    return (source) => {
      const lines = sentences(source);
      const preference = lines.find((line) => /\b(?:gef[aä]llt\s+mir|ich\s+mag|gern(?:e)?|am\s+besten|besonders|liebe)\b/i.test(line));
      if (!preference) return false;
      return /\b(?:weil|denn|da|dort|deshalb)\b/i.test(preference)
        || lines.some((line) => /\b(?:weil|denn|da|deshalb)\b/i.test(line));
    };
  }
  if (/apartment is available/.test(value)) return /\b(?:wohnung|zimmer)\b[\s\S]{0,80}\b(?:frei|verf[uü]gbar)\b|\b(?:frei|verf[uü]gbar)\b[\s\S]{0,80}\b(?:wohnung|zimmer)\b/i;
  if (/criteria such as size, location or price/.test(value)) return /\b(?:zimmern?|euro|gr[oö][ßs]e|quadratmeter|lage|stadtteil|miete|preis|kosten|budget|balkon)\b/i;
  if (/rental conditions/.test(value)) return /\b(?:mietbedingungen|kaution|nebenkosten|mietvertrag|vertrag)\b/i;
  if (/viewing/.test(value)) return /\b(?:besichtigen|besichtigung)\b/i;
  if (/free table/.test(value)) return /\btisch\b[\s\S]{0,70}\b(?:frei|reservieren|reservierung)\b|\b(?:frei|reservieren)\b[\s\S]{0,70}\btisch\b/i;
  if (/date, time and number of people/.test(value)) return /\b(?:uhr|personen?|leute|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)\b/i;
  if (/menu/.test(value)) return /\b(?:men[uü]|speisekarte|gerichte)\b/i;
  if (/price|costs|salary/.test(value)) return /\b(?:preis|preise|kosten|wie\s+viel|gehalt|lohn|verdienst|geb[uü]hr|beitrag)\b/i;
  if (/free room/.test(value)) return /\bzimmer\b[\s\S]{0,70}\b(?:frei|verf[uü]gbar|reservieren)\b|\b(?:frei|verf[uü]gbar)\b[\s\S]{0,70}\bzimmer\b/i;
  if (/stay details/.test(value)) return /\b(?:vom|bis|nacht|n[aä]chte|personen?|einzelzimmer|doppelzimmer|familienzimmer|datum)\b/i;
  if (/additional services/.test(value)) return /\b(?:fr[uü]hst[uü]ck|internet|wlan|parkplatz|service|leistungen)\b/i;
  if (/explain the event/.test(value)) return /\b(?:fest|festival|feier|veranstaltung|tradition)\b/i;
  if (/why it is special/.test(value)) return /\b(?:weil|denn|besonders|interessant|wichtig|traditionell)\b/i;
  if (/car is available/.test(value)) return /\b(?:auto|wagen|fahrzeug)\b[\s\S]{0,80}\b(?:frei|verf[uü]gbar|wochenende)\b/i;
  if (/documents|information are needed/.test(value)) return /\b(?:dokument|dokumente|unterlagen|information|f[uü]hrerschein|ausweis|reisepass)\b/i;
  if (/insurance/.test(value)) return /\b(?:versicherung|versichert|krankenkasse)\b/i;
  if (/open positions/.test(value)) return /\b(?:stelle|stellen|job|position)\b[\s\S]{0,70}\b(?:frei|offen|verf[uü]gbar)\b|\b(?:freie|offene)\s+(?:stelle|position)\b/i;
  if (/skills or abilities|strengths or skills/.test(value)) return /\b(?:kann|kenntnisse|f[aä]higkeiten|kompetenz|st[aä]rke|zuverl[aä]ssig|freundlich|teamf[aä]hig|flexibel)\b/i;
  if (/working hours, duties or training opportunities/.test(value)) return /\b(?:arbeitszeiten?|aufgaben|weiterbildung\w*|schulungen?|fortbildung\w*)\b[^.!?]*\?/i;
  if (/working hours|training times|dates or schedule/.test(value)) return /\b(?:arbeitszeit|arbeitszeiten|trainingszeit|training|wann|termin|datum|uhrzeit|tage|stunden)\b/i;
  if (/applying for the job/.test(value)) return /\b(?:bewerbe|bewerbung|stelle|position|interessiere\s+mich)\b/i;
  if (/relevant experience|present relevant experience|your experience or motivation/.test(value)) return /\b(?:erfahrung|gearbeitet|praktikum|beruf|jahre?|trainiere|spiele|motivation|seit)\b/i;
  if (/thank/.test(value)) return /\b(?:danke|vielen\s+dank|bedanke|dankbar)\b/i;
  if (/interest in the seminar/.test(value)) return /\b(?:interessiere|interesse|seminar|teilnehmen|m[oö]chte)\b/i;
  if (/seminar content/.test(value)) return /\b(?:inhalt|themen|programm)\b/i;
  if (/course place is available/.test(value)) return /\b(?:kurs|platz|pl[aä]tze)\b[\s\S]{0,70}\b(?:frei|verf[uü]gbar)\b/i;
  if (/appointment/.test(value)) return /\btermin\b/i;
  if (/examinations or treatments/.test(value)) return /\b(?:untersuchung|behandlung|test|therapie|untersuchen)\b/i;
  if (/why you need the medication/.test(value)) return /\b(?:medikament|tabletten?|schmerzen?|krank|husten|fieber|allergie|brauche|ben[oö]tige)\b/i;
  if (/dosage or side effects/.test(value)) return /\b(?:dosierung|wie\s+oft|wie\s+viele|einnehmen|nebenwirkung|nebenwirkungen)\b/i;
  if (/blocked card can be unblocked/.test(value)) {
    // A2 Day 18: a bank-card enquiry must request unblocking, not merely
    // describe a blocked card. "Bankkarte" is a compound, so /\bkarte\b/
    // misses the normal student phrasing. Accept a polite statement of intent
    // ("ich möchte meine Bankkarte entsperren") as well as direct questions.
    return (source) => {
      const lines = sentences(source);
      const cardPattern = /\b(?:bankkarte|karte|ec-?karte|girokarte|kreditkarte)\b/i;
      const unblockPattern = /\b(?:entsperren|freischalten|entsperrt\s+(?:werden|wird)|freigeschaltet\s+(?:werden|wird))\b/i;
      return lines.some((sentence, index) => {
        const hasCard = cardPattern.test(sentence)
          || (index > 0 && /\b(?:sie|diese)\b/i.test(sentence) && cardPattern.test(lines[index - 1]));
        const requestsAction = /\?/.test(sentence)
          || /\b(?:ich|wir)\b[^.!?]{0,125}\b(?:m[oö]chte|m[oö]chten|will|wollen|w[uü]rde(?:n)?(?:\s+gern)?)\b/i.test(sentence)
          || /\b(?:ich|wir)\s+bitte(?:n)?\s+sie\b/i.test(sentence);
        return hasCard && unblockPattern.test(sentence) && requestsAction;
      });
    };
  }
  if (/how long the process/.test(value)) return /\b(?:wie\s+lange|dauer|dauern)\b/i;
  if (/describe the weekend plans/.test(value)) return /\b(?:wochenende|plan|machen|fahren|gehen|besonders)\b/i;
  if (/explain why you need a car/.test(value)) return /\b(?:auto|wagen)\b[\s\S]{0,140}\b(?:brauche|ben[oö]tige|weil|arbeit|schule|weg|fahren)\b/i;
  if (/recommended model|model recommendation/.test(value)) return /\b(?:modell|empfehlen|empfehlung|welches\s+(?:auto|handy|modell))\b/i;
  if (/morning and work or school/.test(value)) return /\b(?:morgens?|aufstehen|fr[uü]hst[uü]ck|arbeit|arbeite|schule|unterricht|beginnt|fahre|gehe)\b/i;
  if (/in the evening/.test(value)) return /\b(?:abends?|abend|nach\s+der\s+arbeit|fernsehen|koche|esse|sport|ruhe|schlafe)\b/i;
  if (/friend's daily routine/.test(value)) return /(?:dein(?:e|en)?\s+tagesablauf|was\s+machst\s+du\s+(?:morgens|abends|jeden\s+tag)|wie\s+sieht\s+dein\s+tag)/i;
  if (/help benefited you/.test(value)) return /\b(?:geholfen|hilfe|dadurch|deshalb|weil|besser|entlastet|krank)\b/i;
  if (/return the favour|give something back/.test(value)) {
    // Accept an explicit offer of future reciprocal help, including
    // conditional wording such as "Wenn du Hilfe brauchst, helfe ich dir gern."
    return (source) => sentences(source).some((sentence) =>
      /\b(?:revanchieren|zur[uü]ckgeben|einladen|etwas\s+f[uü]r\s+(?:sie|dich))\b/i.test(sentence)
      || (/(?:wenn|falls)\b/i.test(sentence)
        && /\b(?:hilfe|hilfsbed[uü]rftig)\b/i.test(sentence)
        && /\b(?:helfe|helfen|unterst[uü]tze|unterst[uü]tzen|mache|bringe)\b/i.test(sentence)
        && /\b(?:gern|gerne|nat[uü]rlich|auch)\b/i.test(sentence))
      || /\bich\s+(?:helfe|unterst[uü]tze)\s+(?:dir|ihnen)\s+(?:gern|gerne)\b/i.test(sentence));
  }
  if (normalizedAssignmentKey === "A2-7.20" && /exact product problem/.test(value)) {
    // An exact complaint can be about size, fit or colour, not just a defect.
    // Do not require the learner to say "defekt" or "falsch".
    return /\b(?:kaputt|defekt|besch[aä]digt|funktioniert\s+(?:(?:es|er|sie)\s+)?nicht|mixt\s+nicht|l[aä](?:ss|ß)t\s+sich\s+nicht\s+einschalten|schaltet\s+sich\s+nicht\s+ein|geht\s+nicht(?:\s+an)?|l[aä]uft\s+nicht|falsch(?:e|er|es|en)?|zu\s+(?:klein|gro[ßs]|eng|weit)|passen?\s+(?:mir\s+)?nicht|farbe\s+gef[aä]llt\s+mir\s+nicht|nicht\s+wie\s+(?:bestellt|beschrieben)|problem\s+mit)\b/i;
  }
  if (normalizedAssignmentKey === "A2-7.20" && /exchange, repair or refund/.test(value)) {
    const directRequest = /\b(?:umtausch\w*|austausch\w*|reparier\w*|reparatur|zur[uü]ckgeben|zur[uü]ckerstatt\w*|r[uü]ckerstattung|r[uü]ckzahlung|erstattung|geld\s+zur[uü]ck|ersetz\w*|ersatz)\b/i;
    // "Ich möchte größere Schuhe in Rot, Größe 39" communicates a
    // replacement request in a complaint about the shoes bought.
    const replacementRequest = /\b(?:ich\s+(?:m[oö]chte|will|brauche|h[aä]tte\s+gern|w[uü]nsche(?:\s+mir)?)|(?:k[oö]nnen|k[oö]nnten)\s+sie)\b[^.!?]{0,120}\b(?:gr[oö][ßs]ere|kleinere|andere|neue|passende|rote|blaue|schwarze)\s+(?:schuhe|jacke|hose|handy|telefon|ger[aä]t|produkt)\b/i;
    const complaintContext = /\b(?:beschwer\w*|reklamier\w*|gekauft|bestellt|falsch\w*|zu\s+(?:klein|gro[ßs]|eng|weit)|nicht\s+wie\s+bestellt|farbe\s+gef[aä]llt\s+mir\s+nicht)\b/i; 
    const rule = (source) => directRequest.test(source) || (complaintContext.test(source) && replacementRequest.test(source));
    rule.evidenceMatcher = (sentence) => directRequest.test(sentence) || replacementRequest.test(sentence);
    return rule;
  }
  if (/exact product problem/.test(value)) return /\b(?:kaputt|defekt|funktioniert\s+(?:(?:es|er|sie)\s+)?nicht|falsch|besch[aä]digt|schlecht|problem)\b/i;
  if (/exchange, repair or refund/.test(value)) return /\b(?:umtausch|umtauschen|reparieren|reparatur|geld\s+zur[uü]ck|erstattung|zur[uü]ckerstatten)\b/i;
  if (/why you need a new phone/.test(value)) return /\b(?:handy|telefon|smartphone)\b[\s\S]{0,140}\b(?:verloren|weg|brauche|ben[oö]tige|neu)\b/i;
  if (/ordering/.test(value)) return /\b(?:bestellen|bestellung|online\s+bestellen|kaufen)\b/i;
  if (/delivery/.test(value)) return /\b(?:lieferung|liefern|versand|wie\s+lange)\b/i;
  if (/future career, study or training/.test(value)) return /(?:\b(?:werde|m[oö]chte|will|habe\s+vor|plane)\b[^.!?]{0,120}\b(?:arbeit(?:en|e)?|job|beruf|studium|studieren|(?:krankenpflege|berufs|weiter)?ausbildung|weiterbildung|(?:deutsch|sprach|b1|b2|c1)?kurs)\b|\b(?:n[aä]chstes\s+jahr|sp[aä]ter|in\s+zukunft)\b[^.!?]{0,100}\b(?:arbeite|studiere|beginne)\b)/i;
  if (/another important future goal/.test(value)) return /\b(?:familie|reisen|reise|gesundheit|deutsch|sprache|eigene\s+wohnung|wohnen|umziehen|sport|sparen|ausland|gutes\s+leben|gl[uü]cklich\s+(?:sein|werden)|gutes\s+erlebnis)\b/i;
  if (/friend about their future plans/.test(value)) return /(?:was\s+hast\s+du[^?!.]{0,60}\bvor\s*\?|was\s+wirst\s+du|was\s+m[oö]chtest\s+du|welche\s+(?:zukunfts)?pl[aä]ne\s+hast\s+du|\b(?:kannst|k[oö]nntest|willst|m[oö]chtest)\s+du\b[^.!?]{0,100}\bdeine\s+(?:zukunfts)?pl[aä]ne\b[^.!?]{0,60}\b(?:schreiben|erz[aä]hlen|berichten|mitteilen)|\b(?:erz[aä]hl(?:e)?|schreib(?:e)?)\s+mir\b[^.!?]{0,100}\bdeine\s+(?:zukunfts)?pl[aä]ne\b|\bdeine\s+(?:zukunfts)?pl[aä]ne\b[^.!?]{0,60}\?)/i;

  return null;
}


function a2ApartmentEvidence(assignmentKey = "", label = "", source = "", index = 0) {
  if (String(assignmentKey).trim().toUpperCase() !== "A2-3.7") return null;
  const point = clean(label).toLowerCase();
  const lines = sentences(source);
  const enquiry = (sentence) => /\?/.test(sentence)
    || /\b(?:ich\s+m[oö]chte\s+(?:wissen|fragen|erfahren)|ich\s+w[uü]rde\s+gern\s+wissen|k[oö]nnen\s+sie\s+mir\s+(?:sagen|mitteilen)|bitte\s+teilen\s+sie\s+mir\s+mit)\b/i.test(sentence);
  if (/ask whether an apartment is available/.test(point)) {
    const apartment = /\b(?:wohnung(?:en)?|apartment(?:s)?|zimmer)\b/i;
    const evidence = lines.find((sentence, sentenceIndex) => {
      const available = /\b(?:frei|verf[uü]gbar|zu\s+(?:haben|mieten|vermieten)|noch\s+da)\b/i.test(sentence);
      if (!apartment.test(sentence)) {
        // A valid follow-up question can refer back to the apartment with a pronoun.
        // Require a nearby explicit antecedent and an actual availability enquiry,
        // not merely a description or an unrelated question about free time.
        const previous = lines[sentenceIndex - 1] || "";
        const antecedent = /\bwohnung\b([^.!?]*)[.!?]?$/i.exec(previous);
        const competingReferent = antecedent && /\b(?:k[uü]che|garage|person|vermieterin|mitbewohnerin|arbeit|stelle|besichtigung|zeit|termin)\b/i.test(antecedent[1]);
        const direct = /^(?:und\s+)?(?:ist|w[aä]re|bleibt)\s+(?:sie|diese)\b/i.test(sentence) && /\?/.test(sentence);
        const indirect = /\bob\s+(?:sie|diese)\b/i.test(sentence) && enquiry(sentence);
        return Boolean(antecedent && !competingReferent && available && (direct || indirect));
      }
      const question = /\b(?:haben\s+sie|gibt\s+es|vermieten\s+sie)\b/i.test(sentence) && /\?/.test(sentence);
      // Learners often phrase availability as an embedded question:
      // "Ich möchte fragen, ob Sie noch eine Wohnung frei haben."
      const indirect = /\bob\b/i.test(sentence)
        && available
        && /\b(?:fragen|wissen|erfahren|mitteilen|sagen)\b/i.test(sentence);
      return question || (available && enquiry(sentence)) || indirect;
    });
    return {
      index,
      label,
      status: evidence ? "met" : "missing",
      evidence: evidence || "",
      reason: evidence
        ? "The student asks whether an apartment is available."
        : "Describing the apartment being sought is not the same as asking the landlord whether one is available.",
    };
  }
  if (/rental conditions and a viewing/.test(point)) {
    const rental = lines.find((sentence) => enquiry(sentence)
      && /\b(?:miete|mietpreis|mietkosten|mietbedingungen|kaution|nebenkosten|mietvertrag|mietdauer|einzugstermin)\b|\bwie\s+viel\b[^.!?]{0,120}\b(?:kostet|kosten|zahlen|bezahlen)\b/i.test(sentence));
    const viewing = lines.find((sentence) => {
      const viewingWord = /\b(?:besichtigen|besichtigung(?:stermin)?|anschauen|ansehen)\b/i.test(sentence);
      const explicitRequest = /\b(?:m[oö]chte|w[uü]rde\s+gern|vereinbaren|bitte|fragen|termin)\b/i.test(sentence);
      const seeApartment = /\b(?:wohnung|apartment|zimmer)\b[^.!?]{0,100}\bsehen\b/i.test(sentence);
      return (viewingWord && (enquiry(sentence) || explicitRequest))
        || (seeApartment && enquiry(sentence));
    });
    const missingDetails = [
      ...(!rental ? ["Ask about rent, deposit or other rental terms"] : []),
      ...(!viewing ? ["Ask for a viewing appointment"] : []),
    ];
    const status = !missingDetails.length ? "met" : rental || viewing ? "partial" : "missing";
    return {
      index,
      label,
      status,
      evidence: [...new Set([rental, viewing].filter(Boolean))].join(" | "),
      ...(status === "partial" ? { missingDetails } : {}),
      reason: status === "met"
        ? "The student asks about rental conditions and arranging a viewing."
        : status === "partial"
          ? "The student addresses one component, but still needs to: " + missingDetails.join("; ") + "."
          : "No request about rental terms or a viewing appointment was found.",
    };
  }
  return null;
}

function a2VacationInvitationEvidence(assignmentKey, label, source, index) {
  if (String(assignmentKey || "").trim().toUpperCase() !== "A2-9.24"
    || !/invite sandra to plan a vacation/i.test(label)) return null;

  const lines = sentences(source);
  const vacation = /\b(?:urlaub(?:sreise|splanung)?|ferien|reise)\b/i;
  const planning = /\b(?:planen|planung|urlaubsplanung|organisieren|besprechen|vorbereiten)\b/i;
  const shared = /\b(?:unser(?:en|e|em|er)?|wir|uns|zusammen|gemeinsam|mit\s+dir)\b/i;
  const explicitInvitation = /\b(?:hast\s+du\s+lust|m[oö]chtest\s+du|willst\s+du|wollen\s+wir|sollen\s+wir|lass\s+uns|lade\s+dich\s+ein|wir\s+k[oö]nnen)\b/i;
  const planningMeeting = /\b(?:hast\s+du\b[^.!?]{0,65}\bzeit|passt\s+dir|k[oö]nnen\s+wir\s+uns\s+treffen|wir\s+k[oö]nnen\s+uns\b[^.!?]{0,65}\btreffen)\b/i;
  const negated = /\b(?:nicht|nie|kein(?:e|en|em|er|es)?)\b/i;
  const mentionsPlanning = (line) => vacation.test(line) && planning.test(line) && !negated.test(line);
  const invitesMeeting = (line) => planningMeeting.test(line) && !negated.test(line);
  let evidence = "";

  for (const [i, line] of lines.entries()) {
    if (!mentionsPlanning(line)) continue;
    if (explicitInvitation.test(line) || (shared.test(line) && invitesMeeting(line))) {
      evidence = line;
      break;
    }
    // The invitation can span a shared purpose followed by a concrete proposal.
    const next = lines[i + 1] || "";
    if (shared.test(line) && (invitesMeeting(next) || (explicitInvitation.test(next) && /\btreffen\b/i.test(next) && !negated.test(next)))) {
      evidence = [line, next].join(" | ");
      break;
    }
  }
  return {
    index,
    label,
    status: evidence ? "met" : "missing",
    evidence,
    reason: evidence
      ? "The student invites Sandra to plan a vacation together."
      : "No invitation to plan the vacation together was found.",
  };
}

function a2CityActivitiesEvidence(assignmentKey, label, source, index) {
  if (String(assignmentKey || "").trim().toUpperCase() !== "A2-4.10"
    || !/suggest two activities or places/i.test(label)) return null;
  const places = /\b(?:caf[eé]s?|parks?|muse(?:um|en)|märkte|markt|altstadt|kino|restaurant[s]?|sehenswürdigkeit(?:en)?|theater|zoo|schloss|kirche|galerie|strand|hafen|garten|bibliothek|ausstellung|schwimmbad|eisdiele)\b/gi;
  const activities = /\b(?:spazieren(?:\s+gehen)?|wandern|shoppen|einkaufen|schwimmen|rad\s+fahren|fahrrad\s+fahren|(?:kaffee|tee|etwas)\s+trinken|(?:eis|pizza|etwas)\s+essen|fotos?\s+machen|eine\s+(?:stadtführung|rundfahrt|bootstour)\s+machen|ins\s+konzert\s+gehen|tanzen)\b/gi;
  const proposal = /\b(?:wir\s+(?:können|könnten|wollen|möchten|sollten|werden|besuchen|gehen|machen|essen|trinken|fahren)|lass\s+uns|ich\s+schlage\s+vor|wie\s+wäre\s+es|hast\s+du\s+lust|zuerst|danach|anschließend|außerdem)\b/i;
  const negated = /\b(?:nicht|kein(?:e|en|em|er|es)?)\b/i;
  const found = new Map();
  for (const line of sentences(source)) {
    if (!proposal.test(line) || negated.test(line)) continue;
    for (const match of line.matchAll(places)) {
      const key = match[0].toLowerCase().replace(/^(caf[eé])s?$/, "cafe").replace(/^parks?$/, "park").replace(/^muse(?:um|en)$/, "museum").replace(/^(märkte|markt)$/, "markt");
      if (!found.has(key)) found.set(key,line);
    }
    // A place and its natural activity in one clause (e.g. coffee at a cafe)
    // are one proposal, not two. Count separate activities in other clauses.
    for (const clause of line.split(/\s+(?:und|danach|anschließend|außerdem)\s+|[,;]/i)) {
      if ([...clause.matchAll(places)].length) continue;
      for (const match of clause.matchAll(activities)) {
        const key = match[0].toLowerCase().replace(/^spazieren(?:\s+gehen)?$/, "spazieren");
        if (!found.has(key)) found.set(key,line);
      }
    }
  }
  const met = found.size >= 2;
  return { index, label, status:met ? "met" : "missing",
    evidence:met ? [...new Set([...found.values()].slice(0,2))].join(" | ") : "",
    reason:met ? "Two distinct proposed places or activities are present." : "Two distinct proposed places or activities were not verified." };
}

function a2InterviewExperienceEvidence(assignmentKey,label,source,index) {
  if (String(assignmentKey||"").toUpperCase() !== "A2-5.13" || !/experience and strengths or skills/i.test(label)) return null;
  const positive = sentences(source).filter(sentence => !/\b(?:nicht|kein\w*|nie)\b/i.test(sentence));
  const experience = positive.find(sentence => !/\b(?:möchte|will|werde)\b[^.!?]{0,80}\b(?:erfahrung(?:en)?\s+sammeln|praktikum\s+machen)\b/i.test(sentence)
    && (/\b(?:berufserfahrung|erfahrung(?:en)?)\b[^.!?]{0,70}\b(?:habe|haben|gesammelt)\b|\b(?:habe|haben)\b[^.!?]{0,70}\b(?:berufserfahrung|erfahrung(?:en)?)\b|\b(?:gearbeitet|praktikum)\b|\barbeite\s+als\b/i.test(sentence)));
  const strengths = positive.find(sentence => /\b(?:kann|konnte|kenntnisse|fähigkeiten|faehigkeiten|kompetenz|stärke|staerke|zuverlässig|zuverlaessig|freundlich|pünktlich|puenktlich|teamfähig|teamfaehig|flexibel)\b/i.test(sentence)
    || /\b(?:im|in\s+einem)\s+team\b[^.!?]{0,50}\b(?:arbeit\w*|gearbeitet)\b|\b(?:arbeit\w*|gearbeitet)\b[^.!?]{0,50}\b(?:im|in\s+einem)\s+team\b|\b(?:unter\s+zeitdruck\s+arbeiten|lösungen\s+finden|kunden\s+(?:beraten|bedienen))\b/i.test(sentence));
  const missingDetails=[...(!experience?["relevant previous experience"]:[]),...(!strengths?["strengths or skills"]:[])];
  return {index,label,status:missingDetails.length===0?"met":missingDetails.length===1?"partial":"missing",evidence:[...new Set([experience,strengths].filter(Boolean))].join(" | "),missingDetails,reason:missingDetails.length===0?"Both relevant experience and strengths are stated.":missingDetails.length===1?"One component is stated; add "+missingDetails[0]+".":"Neither relevant experience nor strengths were verified."};
}

export function evaluateWritingTaskEvidence(task = {}, source = "") {
  const text = String(source || "");
  return (Array.isArray(task.taskPoints) ? task.taskPoints : []).map((rawPoint, index) => {
    const label = clean(typeof rawPoint === "string" ? rawPoint : rawPoint?.label);
    const interviewEvidence = a2InterviewExperienceEvidence(task.assignmentKey,label,text,index);
    if (interviewEvidence) return interviewEvidence;
    const apartmentEvidence = a2ApartmentEvidence(task.assignmentKey, label, text, index);
    if (apartmentEvidence) return apartmentEvidence;
    const vacationInvitation = a2VacationInvitationEvidence(task.assignmentKey, label, text, index);
    if (vacationInvitation) return vacationInvitation;
    const cityActivities = a2CityActivitiesEvidence(task.assignmentKey, label, text, index);
    if (cityActivities) return cityActivities;
    const sms = task.textType === "message" && /^A2-/.test(task.assignmentKey);
    const pattern = sms ? smsEvidencePattern(label, task.assignmentKey) : ruleForPoint(label, task.assignmentKey);
    if (sms && (!pattern || !test(pattern, text))) {
      return { index, label, status: "review", evidence: "", reason: "Review the SMS for equivalent wording." };
    }
    if (!pattern) {
      return {
        index,
        label,
        status: "review",
        evidence: "",
        reason: "No deterministic evidence rule is configured for this point; tutor or AI review is required.",
      };
    }
    const matched = test(pattern, text);
    return {
      index,
      label,
      status: matched ? "met" : "missing",
      evidence: matched ? firstEvidence(text, pattern) : "",
      reason: matched
        ? "The submission contains language that directly supports this task point."
        : "No task-relevant evidence for this required point was found in Teil 2.",
    };
  });
}

export function missingTaskPointsFromEvidence(evidence = []) {
  return (Array.isArray(evidence) ? evidence : [])
    .filter((item) => item?.status === "missing")
    .map((item) => clean(item.label))
    .filter(Boolean);
}

export function taskEvidenceSummary(evidence = []) {
  const items = Array.isArray(evidence) ? evidence : [];
  const met = items.filter((item) => item.status === "met").length;
  const missing = items.filter((item) => item.status === "missing").length;
  const review = items.filter((item) => item.status === "review").length;
  const partial = items.filter((item) => item.status === "partial").length;
  return { met, missing, review, partial, total: items.length };
}
