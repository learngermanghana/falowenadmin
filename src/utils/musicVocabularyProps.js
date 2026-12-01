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
  return vocabularyProps(word).filter(key=>visible.includes(key));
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
  suitcase: /\b(?:koffer[n]?|reisekoffer[n]?|gepäck|sanduku|masanduku)\b/u,
};

export function vocabularyProps(line) {
  const text = String(line || "").normalize("NFC").toLowerCase();
  return [...new Set([...Object.keys(vocabulary).filter(key => vocabulary[key].test(text)), ...extraVocabularyMatches(text).map(([key])=>key)])].slice(0, 2);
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
