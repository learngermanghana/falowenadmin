// Visual practice linked by canonical A1 lesson ID, not day alone.
export const VISUAL_GAMES={
 "A1-2.3":{name:"Familienbaum",icon:"🌳",kind:"family",rounds:[
  {prompt:"Das ist Ama. Anna ist ihre Mutter. Paul ist ihr Vater. Setze Anna und Paul in den Stammbaum.",answer:{mother:"anna",father:"paul"},feedback:"Anna ist Amas Mutter. Paul ist Amas Vater."},
  {prompt:"Ama hat eine Schwester, Lina, und einen Bruder, Ben. Ergänze den Stammbaum.",answer:{sister:"lina",brother:"ben"},feedback:"Lina ist Amas Schwester. Ben ist Amas Bruder."},
  {prompt:"Lina spielt gern Fußball. Ben liest gern. Gib beiden das passende Hobby.",answer:{lina:"football",ben:"book"},feedback:"Lina spielt gern Fußball. Ben liest gern."}
 ]},
 "A1-6":{name:"Kleiderladen",icon:"👕",kind:"clothes",rounds:[
  {prompt:"Wähle ein rotes T-Shirt, eine blaue Hose und schwarze Schuhe.",answer:{shirt:"red",pants:"blue",shoes:"black"},feedback:"Das T-Shirt ist rot. Die Hose ist blau. Die Schuhe sind schwarz."},
  {prompt:"Wähle ein grünes T-Shirt, eine schwarze Hose und braune Schuhe.",answer:{shirt:"green",pants:"black",shoes:"brown"},feedback:"Das T-Shirt ist grün. Die Hose ist schwarz. Die Schuhe sind braun."},
  {prompt:"Wähle ein gelbes T-Shirt, eine graue Hose und weiße Schuhe.",answer:{shirt:"yellow",pants:"gray",shoes:"white"},feedback:"Das T-Shirt ist gelb. Die Hose ist grau. Die Schuhe sind weiß."}
 ]},
 "A1-12.1":{name:"Zimmer-Detektiv",icon:"🔑",kind:"room",rounds:[
  {prompt:"Finde den Schlüssel auf dem Tisch.",answer:{object:"key"},feedback:"Der Schlüssel liegt auf dem Tisch. Wo? + Dativ."},
  {prompt:"Lege das Buch auf den Tisch.",answer:{object:"book",place:"table"},feedback:"Ich lege das Buch auf den Tisch. Wohin? + Akkusativ. Jetzt liegt es auf dem Tisch."},
  {prompt:"Stell die Tasche vor den Schrank.",answer:{object:"bag",place:"wardrobe"},feedback:"Ich stelle die Tasche vor den Schrank. Wohin? + Akkusativ. Jetzt steht sie vor dem Schrank."}
 ]}
};
export const FAMILY_PEOPLE=[
 {id:"anna",name:"Anna",character:"ama"},{id:"paul",name:"Paul",character:"lukas"},
 {id:"lina",name:"Lina",character:"amina"},{id:"ben",name:"Ben",character:"kwame"}
];
export const CLOTHES={
 shirt:{label:"T-Shirt",article:"das",colors:["red","green","yellow","blue"]},
 pants:{label:"Hose",article:"die",colors:["blue","black","gray","green"]},
 shoes:{label:"Schuhe",article:"die",colors:["black","brown","white","red"]}
};
export const COLORS={red:{name:"rot",hex:"#c43f47"},green:{name:"grün",hex:"#27845c"},yellow:{name:"gelb",hex:"#edbc35"},blue:{name:"blau",hex:"#3975b6"},black:{name:"schwarz",hex:"#262c33"},gray:{name:"grau",hex:"#8c9299"},brown:{name:"braun",hex:"#835231"},white:{name:"weiß",hex:"#fcfcfc"}};
export function correctVisualAnswer(gameId,round,value){
 const expected=VISUAL_GAMES[gameId]?.rounds[round]?.answer;
 return !!expected&&!!value&&typeof value==="object"&&Object.keys(value).length===Object.keys(expected).length&&Object.keys(expected).every(key=>value[key]===expected[key]);
}
export function restoreVisualProgress(raw){
 try{
  const saved=JSON.parse(raw);
  if(!saved||typeof saved!=="object"||Array.isArray(saved))return {};
  return Object.fromEntries(Object.entries(VISUAL_GAMES).flatMap(([id,game])=>{
   const p=saved[id];
   return p&&Number.isInteger(p.next)&&p.next>=0&&p.next<=game.rounds.length&&typeof p.best==="boolean"&&(p.next<game.rounds.length||p.best)?[[id,{next:p.next,best:p.best}]]:[];
  }));
 }catch{return {};}
}
export const visualProgress=(p,id)=>p[id]||{next:0,best:false};
export function advanceVisual(p,id,value){
 const current=visualProgress(p,id);
 if(!correctVisualAnswer(id,current.next,value))return p;
 const next=current.next+1;
 return {...p,[id]:{next,best:current.best||next===VISUAL_GAMES[id].rounds.length}};
}
export function replayVisual(p,id){
 return VISUAL_GAMES[id]?{...p,[id]:{next:0,best:visualProgress(p,id).best}}:p;
}
