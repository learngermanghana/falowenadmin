import { getA1PresenterReadingLesson } from "./a1PresenterReadingLessons.js";
import { getA1PresenterMusicStage } from "./a1PresenterMusicStage.js";
import { getClassroomGame } from "./classroomGames.js";

export const DAY10_VOCABULARY = [
  ["chair","der Stuhl","Chair"], ["table","der Tisch","Table"], ["lamp","die Lampe","Lamp"],
  ["bed","das Bett","Bed"], ["book","das Buch","Book"], ["phone","das Handy","Phone"],
  ["bag","die Tasche","Bag"], ["door","die Tür","Door"], ["window","das Fenster","Window"],
];
export const DAY10_DETERMINER_EXAMPLES = [
  {
    "kind": "chair",
    "owner": "ich",
    "article": "der Stuhl",
    "caseLabel": "Akkusativ",
    "sentenceStart": "Ich suche",
    "determiner": "meinen",
    "noun": "Stuhl",
    "english": "I am looking for my chair."
  },
  {
    "kind": "bag",
    "owner": "Anna (sie)",
    "article": "die Tasche",
    "caseLabel": "Nominativ",
    "sentenceStart": "Das ist",
    "determiner": "ihre",
    "noun": "Tasche",
    "english": "This is her bag."
  },
  {
    "kind": "book",
    "owner": "Frau Weber (Sie)",
    "article": "das Buch",
    "caseLabel": "Nominativ",
    "sentenceStart": "Ist das",
    "determiner": "Ihr",
    "noun": "Buch",
    "english": "Is this your book? (formal)",
    "question": true
  },
  {
    "kind": "table",
    "owner": "ihr",
    "article": "der Tisch",
    "caseLabel": "Akkusativ",
    "sentenceStart": "Ich sehe",
    "determiner": "euren",
    "noun": "Tisch",
    "english": "I see your table. (plural)"
  }
];

export const DAY10_QUIZ = [
  ["Das ist ___ Tisch. (ich)","Das ist mein Tisch.","Masculine nominative follows ein: mein Tisch."],
  ["Das ist ___ Tasche. (du)","Das ist deine Tasche.","Feminine nominative takes the ending -e."],
  ["Ich suche ___ Stuhl. (ich)","Ich suche meinen Stuhl.","Suchen takes an accusative object; masculine mein becomes meinen."],
  ["Das sind ___ Bücher. (wir)","Das sind unsere Bücher.","Plural possessives take the ending -e."],
  ["Ich sehe ___ Tisch. (ihr)","Ich sehe euren Tisch.","Masculine accusative euer becomes euren."],
  ["Frau Weber, ist das ___ Buch? (Sie)","Frau Weber, ist das Ihr Buch?","Formal your is capitalized; neuter Ihr has no ending here."],
  ["Meine Lampe ist ___. (yellow)","Meine Lampe ist gelb.","After sein, the color adjective has no ending."],
  ["Korrigiere: Das Sofa ist grünes.","Das Sofa ist grün.","Use grün without an ending after ist."],
].map(([questionDe,answerDe,noteEn])=>({questionDe,answerDe,noteEn}));

export function buildA1Day10Stages(slide) {
  const reading = getA1PresenterReadingLesson("A1-6");
  const music = getA1PresenterMusicStage("A1-6", slide.dayNumber || 10);
  const game = getClassroomGame(slide);
  const room = (id,step,kicker,title,items) => ({id,type:"a1-day10-room",step,kicker,title,items,grammarTeaching:step!=="scene",classroomLayout:step==="room"});
  const possessive = (step,title,items) => ({id:"a1-day10-"+step,type:"a1-day10-possessives",step,kicker:"Grammatik · Possessivartikel",title,items,grammarTeaching:true});
  return [
    room("a1-day10-room","room","Wortschatz","Gegenstände im Zimmer",DAY10_VOCABULARY.map(([,de,en])=>de+" – "+en)),
    room("a1-day10-colors","colors","Farben","Welche Farbe hat das?",["rot, blau, grün, gelb","schwarz, weiß, braun, grau","orange, rosa, lila, bunt","Der Stuhl ist blau. Die Bücher sind bunt."]),
    possessive("owners","Wem gehört das?",["ich → mein; du → dein; er → sein","sie → ihr; es → sein; wir → unser","ihr → euer; sie → ihr; Sie → Ihr"]),
    possessive("nominativ","Possessivartikel – Nominativ",["mein Stuhl, meine Lampe, mein Buch, meine Bücher","Possessivartikel folgen dem Muster von ein."]),
    possessive("akkusativ","Possessivartikel – Akkusativ",["Das ist mein Stuhl. Ich suche meinen Stuhl.","Ich suche meine Lampe. Nur Maskulin ändert sich."]),
    room("a1-day10-room-ownership","combined","Grammatik anwenden","Welcher Possessivartikel passt?",DAY10_DETERMINER_EXAMPLES.map(row=>row.sentenceStart+" "+row.determiner+" "+row.noun+(row.question?"?":"."))),
    {id:"grammar-check",type:"check",kicker:"Live-Quiz",title:"Was ist richtig?",items:DAY10_QUIZ},
    {id:"reading",type:"reading",kicker:"Lesen",title:reading.title,reading,items:reading.checks},
    room("a1-day10-room-scene","scene","Sprechen","Beschreibe dein Zimmer",["Was ist das? Das ist mein Tisch.","Welche Farbe hat er? Er ist weiß.","Ist das deine Tasche? Ja, das ist meine Tasche.","Was suchst du? Ich suche mein Buch."]),
    {...(music || {id:"music-lesson",type:"published-music",items:[{}]}),kicker:"Falowen Music",title:"Deutsch lernen mit Musik"},
    {id:"classroom-game",type:"classroom-game",kicker:"Game & Abschluss",title:"Lukas – die letzte Mission",game,items:["Beschreibe einen Gegenstand, sage wem er gehört und nenne seine Farbe."],day10FinalChallenge:true,suggestedMinutes:5,
      teacherPurpose:{student:"Beschreibe einen Gegenstand, den Besitzer und seine Farbe ohne Hilfe.",teacher:"Lass die Klasse zuerst antworten und spiele dann das bestehende Spiel. Freiwillige Übung ohne Bewertung."}},
  ];
}
