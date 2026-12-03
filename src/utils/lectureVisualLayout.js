// One visual specification shared by the preview, PNG and editable PPTX.
const styles = {
 topic: ["THEMA","5DE0B4","18394A","Kontext"],
 vocabulary: ["WORTSCHATZ","FFD17A","3B3441","Ausdruck"],
 grammar: ["GRAMMATIK","81C8FF","203E5B","Struktur"],
 collocations: ["KOLLOKATIONEN","C4B5FD","302E50","Verbindung"],
 practice: ["ÜBUNG","F8B4A5","49333D","Aufgabe"],
 reading: ["LESEN","A5E7D5","1E4149","Text"],
 speaking: ["SPRECHEN","FFD17A","3B3441","Argument"],
 writing: ["SCHREIBEN","81C8FF","203E5B","Baustein"],
 review: ["WIEDERHOLUNG","5DE0B4","18394A","Merkpunkt"],
};
export function lectureLayout(scene){
 const title=String(scene.title||"").toLowerCase();
 const kind=/^(wortschatz|msamiati)/.test(title)?"vocabulary":/^(kollokationen)/.test(title)?"collocations":/^(grammatik anwenden|übung)/.test(title)?"practice":/^(grammatik|konjunktiv|ersatzformen|wortstellung|sarufi)/.test(title)?"grammar":/^(lesen|kusoma|soma)/.test(title)?"reading":/^(sprechen|kritische nachfragen|kuzungumza|uwasilishaji)/.test(title)?"speaking":/^(schreiben|kuandika|andika)/.test(title)?"writing":/^(wiederholung|hitimisho)/.test(title)?"review":"topic";
 const [baseLabel,accent,fill,baseItemLabel]=styles[kind];
 const swLabels={topic:["MADA","Muktadha"],vocabulary:["MSAMIATI","Neno"],grammar:["SARUFI","Muundo"],collocations:["MISAMIATI","Usemi"],practice:["MAZOEZI","Zoezi"],reading:["KUSOMA","Kifungu"],speaking:["KUZUNGUMZA","Hoja"],writing:["KUANDIKA","Kipengele"],review:["HITIMISHO","Jambo"]};
 const [label,itemLabel]=scene.language==="sw"?swLabels[kind]:[baseLabel,baseItemLabel];
 const lines=scene.lines||[];
 const rows=lines.map((text,i)=>{
  const match=kind==="grammar"?String(text).match(/^([^:]{1,24}):\s*(.+)$/u):null;
  return {label:match?match[1]:itemLabel+" "+(i+1),text:match?match[2]:text};
 });
 return {kind,label,accent,fill,rows};
}
