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
 const kind=/^(wortschatz)/.test(title)?"vocabulary":/^(kollokationen)/.test(title)?"collocations":/^(grammatik anwenden|übung)/.test(title)?"practice":/^(grammatik|konjunktiv|ersatzformen|wortstellung)/.test(title)?"grammar":/^(lesen)/.test(title)?"reading":/^(sprechen|kritische nachfragen)/.test(title)?"speaking":/^(schreiben)/.test(title)?"writing":/^(wiederholung)/.test(title)?"review":"topic";
 const [label,accent,fill,itemLabel]=styles[kind];
 const lines=scene.lines||[];
 const rows=lines.map((text,i)=>{
  const match=kind==="grammar"?String(text).match(/^([^:]{1,24}):\s*(.+)$/u):null;
  return {label:match?match[1]:itemLabel+" "+(i+1),text:match?match[2]:text};
 });
 return {kind,label,accent,fill,rows};
}
