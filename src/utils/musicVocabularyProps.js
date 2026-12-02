import { extraVocabularyMatches, drawExtraVocabulary } from "./musicExtraVocabulary.js";
import { day7VocabularyWordStarts } from "../data/a1Day7VocabularyWordStarts.js";
import { performanceWords, validWordStarts, wordAtTime } from "./musicPerformance.js";

const day7Words = new Map(day7VocabularyWordStarts.map(([text, start, end, starts]) => [start, {text, end, starts}]));

export function vocabularyHighlight({line, cue, nextStart, duration, time, objectKey, marked}) {
  const end = Math.min(cue?.end ?? Infinity, nextStart ?? Infinity, duration || Infinity);
  if (!cue || time < cue.start || time >= end) return [];
  const exact = objectKey === "music/a1/day-07/Was kostet das_.mp3" && day7Words.get(cue.start);
  const starts = validWordStarts(line, marked, cue, nextStart, duration) ? marked :
    exact && exact.text === line && exact.end === cue.end &&
    validWordStarts(line, exact.starts, cue, nextStart, duration) ? exact.starts : null;
  if (!starts) return vocabularyProps(line);
  const word = performanceWords(line)[wordAtTime(starts, time)];
  const visible = vocabularyProps(line);
  const wordProps = new Set(vocabularyProps(word));
  const token = String(word||"").normalize("NFC").toLowerCase().replace(/[^\\p{L}\\p{N}]+/gu," ").trim();
  const labels = vocabularyLabels(line);
  return visible.filter(key => {
    if (wordProps.has(key)) return true;
    const labelWords = String(labels[key]||"").normalize("NFC").toLowerCase().split(/[^\\p{L}\\p{N}]+/u).filter(Boolean);
    return Boolean(token && labelWords.includes(token));
  });
}

export function shoppingBeat(line) {
  if (/\b(?:bezahl\p{L}*|zahl(?:e|en|st|t)|euro)\b/iu.test(line)) return "coins";
  if (/\b(?:kostet|kosten|preis)\b/iu.test(line)) return "price";
  if (vocabulary.apple.test(line.toLowerCase()) || /\b(?:nehme|kaufe|möchte|korb)\b/iu.test(line)) return "basket";
  return "";
}

const vocabulary = {
  ticket: /\b(?:fahrkarte[n]?|zugticket[s]?|tiketi)\b/u,
  basket: /\b(?:korb|körbe[n]?|einkaufskorb|kikapu|vikapu)\b/u,
  medicine: /\b(?:medikament[e]?[n]?|tablette[n]?|arznei|dawa)\b/u,
  apple: /(?:^|[^\p{L}])(?:apfel|äpfel[n]?|tufaha|matufaha)(?![\p{L}])/u,
  vegetables: /(?:^|[^\p{L}])(?:gemüse|karotte[n]?|möhr[e]n?|tomate[n]?|kartoffel[n]?|mboga)(?![\p{L}])/u,
  bread: /\b(?:brot|brote|brötchen|mkate|mikate)\b/u,
  coffee: /\b(?:kaffee|café|cafe|kahawa)\b/u,
  bench: /\b(?:bank am fluss|parkbank|sitzbank|uferbank)\b/u,
  map: /\b(?:stadtplan|landkarte|wanderkarte|lageplan)\b/u,
  parcel: /\b(?:paket\w*|karton\w*|schachtel\w*|lieferung\w*|paketbot\w*)\b/u,
  form: /\b(?:formular\w*|antrag\w*|dokument\w*|briefkasten)\b/u,
  chart: /\b(?:diagramm\w*|statistik\w*|messwert\w*|daten|kurve\w*|zahlen)\b/u,
  ballot: /\b(?:stimmzettel|abstimm\w*|wahl\w*|mitbestimm\w*)\b/u,
  tool: /\b(?:werkzeug\w*|schraubenzieher|hammer|handgriff\w*|reparier\w*)\b/u,
  trophy: /\b(?:erfolg\w*|gewinn\w*|sieg\w*|pokal|erster preis)\b/u,
  screen: /\b(?:bildschirm\w*|monitor\w*|display\w*)\b/u,
  clock: /\b(?:uhrzeit|uhr|halb|viertel|mitternacht|mittags|mittag|minuten?)\b|\b(?:um|gegen|bis|ab)\s+\d{1,2}(?::\d{2})?\b/u,
  meal: /\b(?:frühstück\w*|mittagessen|abendessen|mahlzeit|ess\w*|suppe|gericht|speise[n]?)\b/u,
  menu: /\b(?:speisekarte|menü|menu)\b/u,
  bankCard: /\b(?:bankkarte|ec-karte|debitkarte|kreditkarte|karten?(?: funktioniert| geht nicht)|pin)\b/u,
  suitcase: /\b(?:koffer[n]?|reisekoffer[n]?|gepäck|sanduku|masanduku)\b/u,
};

export function vocabularyProps(line) {
  const text = String(line || "").normalize("NFC").toLowerCase();
  return [...new Set([...Object.keys(vocabulary).filter(key => vocabulary[key].test(text)), ...extraVocabularyMatches(text).map(([key])=>key)])].slice(0, 3);
}

export function drawVocabularyProps(ctx, props, time, aspect, highlights = [], shopping = "", elapsed = 0, labels = {}) {
  const ellipse = (x, y, rx, ry, color, angle = 0) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    ctx.fill();
  };
  const rect = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };

  const visible = [...new Set([...props, ...(shopping ? [shopping] : [])])];
  visible.forEach((prop, index) => {
    ctx.save();
    const fit = Math.min(1, aspect * 1.55);
    const x = aspect < 1 ? 200 : 235;
    ctx.translate(x, 220 + index * 175 + Math.sin(time * 2 + index) * 4);
    ctx.scale(fit / aspect, fit);
    if (highlights.includes(prop)) ellipse(0, 0, 86, 86, "#eda943");
    ellipse(0, 0, 78, 78, "#fff9e9");
    if (prop === "apple") {
      rect(-4, -58, 8, 29, "#624434");
      ellipse(18, -46, 22, 9, "#408441", -.45);
      ellipse(-17, 5, 30, 37, "#c7333f", -.2);
      ellipse(18, 5, 31, 37, "#dc4246", .2);
      ellipse(-24, -9, 8, 17, "#fa8673", .35);
    } else if (prop === "vegetables") {
      rect(13, 0, 13, 35, "#57984b");
      for (const [x, y] of [[1, -11], [18, -25], [37, -10], [21, -2]]) {
        ellipse(x, y, 17, 17, "#277946");
      }
      ellipse(-24, -28, 8, 19, "#518f3d", -.5);
      ellipse(-16, 9, 12, 37, "#e2752e", -.55);
      ellipse(31, 25, 16, 14, "#cf4036");
    } else if (prop === "bread") {
      ellipse(0, 4, 57, 33, "#a66032", -.22);
      ellipse(-1, -2, 50, 25, "#d49952", -.22);
      for (const x of [-29, -3, 23]) ellipse(x, -6, 5, 15, "#f8cb83", -.6);
    } else if (prop === "clock") {
      ellipse(0,0,43,43,"#f8f4e6");ctx.strokeStyle="#49616a";ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,43,0,Math.PI*2);ctx.stroke();
      for(let i=0;i<12;i++){const a=i*Math.PI/6;ellipse(Math.sin(a)*34,Math.cos(a)*34,2.5,2.5,"#49616a");}
      ctx.strokeStyle="#294651";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-2,-23);ctx.moveTo(0,0);ctx.lineTo(19,8);ctx.stroke();
    } else if (prop === "meal") {
      ellipse(0,10,51,39,"#dfe9e3");ellipse(0,8,38,27,"#fff9e9");ellipse(-14,1,12,12,"#cf5550");ellipse(12,5,15,10,"#e1ae52");ellipse(5,18,17,5,"#62976b");
    } else if (prop === "menu") {
      rect(-42,-48,84,96,"#fffaf0");rect(-42,-48,84,14,"#407b79");for(let i=0;i<4;i++){rect(-27,-22+i*15,48,4,"#a8b3ad");ellipse(31,-20+i*15,5,5,"#e1ae52");}
    } else if (prop === "bankCard") {
      rect(-52,-34,104,68,"#347b88");rect(-52,-13,104,14,"#254e61");rect(-34,0,20,16,"#e6bd62");rect(-31,3,14,10,"#f8e7a8");
      ctx.fillStyle="#fff9e9";ctx.font="bold 10px sans-serif";ctx.textAlign="right";ctx.fillText("BANK",42,25);
    } else if (prop === "bench") {
      rect(-54,5,108,15,"#93603d");rect(-47,-30,94,18,"#a8744d");rect(-46,20,10,35,"#674633");rect(36,20,10,35,"#674633");
    } else if (prop === "map") {
      rect(-51,-38,102,76,"#efe3b9");ctx.strokeStyle="#5e8790";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-15,-37);ctx.lineTo(-22,38);ctx.moveTo(18,-37);ctx.lineTo(12,38);ctx.stroke();
      ctx.strokeStyle="#d36d5b";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-38,23);ctx.lineTo(-17,4);ctx.lineTo(8,12);ctx.lineTo(36,-21);ctx.stroke();
    } else if (prop === "parcel") {
      rect(-47,-34,94,72,"#c89052");rect(-7,-34,14,72,"#e4c17d");rect(-47,-5,94,12,"#e4c17d");
    } else if (prop === "form") {
      rect(-40,-51,80,102,"#fffaf0");rect(-23,-34,46,5,"#70848a");for(let i=0;i<4;i++){rect(-22,-17+i*16,8,8,"#fff");ctx.strokeStyle="#748991";ctx.strokeRect(-22,-17+i*16,8,8);rect(-8,-13+i*16,30,4,"#9eaaa6");}
    } else if (prop === "chart") {
      rect(-48,-40,96,78,"#fffaf0");for(let i=0;i<4;i++)rect(-33+i*19,20-i*13,11,20+i*13,["#55a79b","#e1ae52","#6188aa","#cf7059"][i]);
      ctx.strokeStyle="#536b72";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-43,-32);ctx.lineTo(-43,30);ctx.lineTo(43,30);ctx.stroke();
    } else if (prop === "ballot") {
      rect(-47,-15,94,58,"#507b81");rect(-20,-49,40,50,"#fffaf0");ctx.strokeStyle="#314c52";ctx.lineWidth=3;ctx.strokeRect(-20,-49,40,50);rect(-20,-5,40,5,"#243c43");
    } else if (prop === "tool") {
      ctx.strokeStyle="#647d83";ctx.lineWidth=13;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(-24,27);ctx.lineTo(24,-20);ctx.stroke();
      ctx.strokeStyle="#b67d49";ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(20,-23);ctx.lineTo(38,-42);ctx.moveTo(20,-23);ctx.lineTo(2,-41);ctx.stroke();
    } else if (prop === "trophy") {
      rect(-8,21,16,26,"#bd8744");rect(-28,43,56,8,"#bd8744");rect(-33,-42,66,53,"#e5b64d");
      ctx.strokeStyle="#e5b64d";ctx.lineWidth=9;ctx.beginPath();ctx.arc(-31,-17,17,-Math.PI/2,Math.PI/2);ctx.arc(31,-17,17,Math.PI/2,-Math.PI/2);ctx.stroke();
      ctx.fillStyle="#fff2c9";ctx.font="bold 25px sans-serif";ctx.textAlign="center";ctx.fillText("★",0,-7);
    } else if (prop === "screen") {
      rect(-50,-39,100,70,"#354c58");rect(-43,-32,86,56,"#9dd1d7");rect(-8,31,16,14,"#354c58");rect(-27,45,54,7,"#354c58");
    } else if (prop === "coffee") {
      ellipse(0, 36, 55, 12, "#b2c8c3");
      ellipse(35, 1, 18, 17, "#407b79");
      ellipse(36, 1, 10, 9, "#fff9e9");
      rect(-37, -17, 70, 41, "#407b79");
      ellipse(-2, 24, 35, 15, "#407b79");
      ellipse(-2, -18, 35, 12, "#503127");
    } else if (prop === "ticket") {
      rect(-52, -29, 104, 58, "#5e8baa");
      rect(-40, -18, 62, 8, "#fff9e9");
      rect(-40, -1, 42, 7, "#fff9e9");
      for (const x of [25, 32, 39]) rect(x, -15, 3, 35, "#244455");
    } else if (prop === "basket") {
      if (shopping === "basket" && props.includes("apple")) {
        const drop = Math.min(1, elapsed * 2);
        ellipse(-15, -54 + drop * 34, 18, 19, "#c7333f");
        ellipse(18, -62 + drop * 40, 16, 18, "#729443");
      }
      rect(-47, -12, 94, 15, "#a96f3d");
      rect(-38, 3, 76, 35, "#cd995f");
      for (const x of [-23, -8, 7, 22]) rect(x, 5, 6, 29, "#a96f3d");
    } else if (prop === "medicine") {
      rect(-38, -34, 76, 66, "#dce8e4");
      rect(-38, -34, 76, 12, "#44837a");
      rect(-5, -15, 10, 35, "#44837a");
      rect(-17, -3, 34, 10, "#44837a");
    } else if (prop === "price") {
      rect(-50, -32, 100, 64, "#e8b968");
      ctx.fillStyle = "#553725";
      ctx.font = "bold 42px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("€?", 0, 15);
    } else if (prop === "coins") {
      ellipse(-18, 8, 27, 26, "#ae742e");
      ellipse(17, -12, 29, 28, "#e7b85e");
      ctx.fillStyle = "#70491f";
      ctx.font = "bold 32px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("€", 17, 0);
    } else if (prop === "suitcase") {
      rect(-14, -50, 28, 21, "#304854");
      rect(-8, -44, 16, 15, "#fff9e9");
      rect(-40, -32, 80, 75, "#247c80");
      for (const x of [-22, 0, 22]) rect(x, -22, 5, 52, "#55a5a0");
      ellipse(-23, 47, 8, 8, "#304854");
      ellipse(23, 47, 8, 8, "#304854");
    } else {
      drawExtraVocabulary(ctx, prop, time, elapsed);
    }
    if (labels[prop]) {
      ctx.fillStyle = "#294651";
      ctx.font = "bold 19px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(labels[prop], 0, 67, 145);
    }
    ctx.restore();
  });
}

// Preserve the actual language and spelling in the recorded line, rather than translating it.
export function vocabularyLabels(line) {
  const text=String(line||"").normalize("NFC");
  const lower=text.toLowerCase();
  const matches=[...Object.entries(vocabulary).flatMap(([key,rule])=>{const match=rule.exec(lower);return match?[[key,match[0].replace(/^[^\p{L}\p{N}]+/u,"")]]:[];}),...extraVocabularyMatches(text)];
  return Object.fromEntries(matches.map(([key,word])=>{const i=lower.indexOf(word);return [key,i<0?word:text.slice(i,i+word.length)];}));
}
