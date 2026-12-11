// Dedicated Day 2 sequence: spelling, singular pronouns and formal Sie.
export const A1_DAY2_LESSON_ID = 'a1-0-2-1-1';
export const A1_DAY2_PRONOUNS = Object.freeze([
  {de:'ich',en:'I',example:'Ich bin Ama.',translation:'I am Ama.'},
  {de:'du',en:'you (informal, one person)',example:'Du bist Kojo.',translation:'You are Kojo.'},
  {de:'er',en:'he',example:'Er ist Paul.',translation:'He is Paul.'},
  {de:'sie',en:'she',example:'Sie ist Maria.',translation:'She is Maria.'},
  {de:'es',en:'it',example:'Es ist ein Buch.',translation:'It is a book.'},
  {de:'Sie',en:'you (formal)',example:'Wie heißen Sie?',translation:'What is your name?'},
]);
export const A1_DAY2_QUIZ = Object.freeze([
  {prompt:'Welches Pronomen bedeutet I?',options:['er','ich','es'],answer:1},
  {prompt:'Peter → ?',options:['sie','es','er'],answer:2},
  {prompt:'Anna → ?',options:['sie','du','er'],answer:0},
  {prompt:'das Kind → ?',options:['du','es','ich'],answer:1},
  {prompt:'Wie sprichst du einen Kunden höflich an?',options:['du','Sie','er'],answer:1},
]);
const lesson = [
  ['welcome','Einführung','Das Alphabet und die Personalpronomen',3],
  ['alphabet','Alphabet','Das deutsche Alphabet',5],
  ['special','Buchstaben','Ä, Ö, Ü und ß',3],
  ['spell','Sprechen','Wie buchstabierst du deinen Namen?',4],
  ['pronouns','Grammatik','Die Personalpronomen',5],
  ['formality','Grammatik','du oder Sie?',7],
  ['sentences','Sprechen','Sich vorstellen',4],
  ['practice','Übung','Welches Pronomen ist richtig?',5],
  ['partners','Sprechen','Frag deinen Partner!',5],
  ['music','Musik hören','Hören · Liedtext · Drei Fragen',10],
  ['recap','Abschluss','Was hast du heute gelernt?',3],
];
export const A1_DAY2_CLASSROOM_STAGES = Object.freeze(lesson.map(([id,kicker,title,minutes])=>Object.freeze({
  id:'a1-day2-'+id,type:'a1-day2',variant:'a1-day2',kicker,title,step:id,
  suggestedMinutes:minutes,
  teacherPurpose:{student:'Buchstabieren, Pronomen erkennen und einfache Vorstellungsphrasen verwenden.',teacher:'Erst erklären und vorsprechen, dann Schüler antworten lassen. Lösungen erst danach aufdecken.'},
})));
