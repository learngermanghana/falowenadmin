// Shared German/Kiswahili concrete vocabulary, independent of level or song.
// Explicit inflections avoid substring matches (Hundert, Ballon, Apfelbaum).
// Each entry has a corresponding original vector illustration.
export const EXTRA_VOCABULARY = Object.freeze({
  dog:/\b(?:hund(?:e|en|es|s)?|mbwa)\b/u,
  cat:/\b(?:katze[n]?|paka)\b/u,
  bird:/\b(?:vogel|vögel[n]?|ndege)\b/u,
  ball:/\b(?:ball(?:es|s)?|bälle[n]?|mpira)\b/u,
  book:/\b(?:buch(?:es|s)?|bücher[n]?|kitabu|vitabu)\b/u,
  notebook:/\b(?:heft(?:e|en|s)?|daftari|madaftari)\b/u,
  pen:/\b(?:stift(?:e|en|s)?|kugelschreiber[n]?|bleistift[e]?|kalamu)\b/u,
  phone:/\b(?:handy[s]?|telefon[e]?|smartphone[s]?|simu)\b/u,
  key:/\b(?:schlüssel[n|s]?|ufunguo|funguo)\b/u,
  bag:/\b(?:tasche[n]?|rucksack|rucksäcke[n]?|mkoba|mikoba|begi|mabegi)\b/u,
  glasses:/\b(?:brille[n]?|miwani)\b/u,
  watch:/\b(?:uhr(?:en)?|saa)\b/u,
  chair:/\b(?:stuhl(?:es|s)?|stühle[n]?|kiti|viti)\b/u,
  table:/\b(?:tisch(?:e|en|es|s)?|meza)\b/u,
  lamp:/\b(?:lampe[n]?|taa)\b/u,
  bed:/\b(?:bett(?:en|es|s)?|kitanda|vitanda)\b/u,
  door:/\b(?:tür(?:en)?|mlango|milango)\b/u,
  house:/\b(?:haus(?:es)?|häuser[n]?|nyumba)\b/u,
  flower:/\b(?:blume[n]?|ua|maua)\b/u,
  tree:/\b(?:baum(?:es|s)?|bäume[n]?|mti|miti)\b/u,
  car:/\b(?:auto[s]?|wagen|gari|magari)\b/u,
  bus:/\b(?:bus(?:ses)?|busse[n]?|basi|mabasi)\b/u,
  train:/\b(?:zug(?:es|s)?|züge[n]?|treni)\b/u,
  bicycle:/\b(?:fahrrad(?:es|s)?|fahrräder[n]?|baiskeli)\b/u,
  airplane:/\b(?:flugzeug(?:e|en|s)?|ndege\s+ya\s+abiria)\b/u,
  shoes:/\b(?:schuh(?:e|en|s)?|kiatu|viatu)\b/u,
  shirt:/\b(?:hemd(?:en|es|s)?|t-shirt[s]?|shati|mashati)\b/u,
  jacket:/\b(?:jacke[n]?|jaketi)\b/u,
  water:/\b(?:wasser|maji)\b/u,
  tea:/\b(?:tee[s]?|chai)\b/u,
  banana:/\b(?:banane[n]?|ndizi)\b/u,
  mango:/\b(?:mango[s]?|mangos|maembe|embe)\b/u,
  fruit:/\b(?:obst|frucht|früchte[n]?|tunda|matunda)\b/u,
  rice:/\b(?:reis|wali|mchele)\b/u,
  fish:/\b(?:fisch(?:e|en|es|s)?|samaki)\b/u,
  plate:/\b(?:teller[n|s]?|sahani)\b/u,
  passport:/\b(?:reisepass|reisepässe[n]?|pass(?:es)?|pasipoti)\b/u,
  computer:/\b(?:computer[n|s]?|laptop[s]?|kompyuta)\b/u,
  umbrella:/\b(?:regenschirm[e]?|mwavuli|miavuli)\b/u,
  guitar:/\b(?:gitarre[n]?|gitaa)\b/u,
  camera:/\b(?:kamera[s]?|kamera)\b/u,
  woman:/\b(?:frau(?:en)?|mwanamke|wanawake)\b/u,
  man:/\b(?:mann(?:es)?|männer[n]?|mwanamume|wanaume)\b/u,
  child:/\b(?:kind(?:er|ern|es|s)?|mtoto|watoto)\b/u,
  doctor:/\b(?:arzt(?:es)?|ärztin(?:nen)?|ärzte[n]?|daktari|madaktari)\b/u,
  teacher:/\b(?:lehrer(?:in(?:nen)?|n|s)?|mwalimu|walimu)\b/u,
});
// Unicode letter boundaries, including words ending in an umlaut.
export function extraVocabularyMatches(text){
  const value=String(text||"").normalize("NFC").toLowerCase();
  // Ndege alone is ambiguous (bird/aircraft). Don't guess the sense.
  const aircraft=/\bndege\b.*\b(?:abiria|uwanja|tiketi|kuruka|safari)\b|\b(?:uwanja|tiketi)\b.*\bndege\b/u.test(value);
  const bird=/\bndege\b.*\b(?:mti|miti|manyoya|kiota)\b/u.test(value);
  return Object.entries(EXTRA_VOCABULARY).flatMap(([key,pattern])=>{
    if(key==="bird"&&/\bndege\b/u.test(value)&&!bird&&!/\b(?:vogel|vögel)\b/u.test(value))return [];
    if(key==="airplane"&&aircraft)return [[key,"ndege"]];
    const match=pattern.exec(value);
    return match?[[key,match[0]]]:[];
  });
}
export function drawExtraVocabulary(ctx,key,time=0,elapsed=0){
  const O=(x,y,rx,ry,c,a=0)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,a,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
  const R=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
  const P=(points,c)=>{ctx.beginPath();ctx.moveTo(...points[0]);for(const p of points.slice(1))ctx.lineTo(...p);ctx.closePath();ctx.fillStyle=c;ctx.fill();};
  const L=(points,c,w=5)=>{ctx.beginPath();ctx.moveTo(...points[0]);for(const p of points.slice(1))ctx.lineTo(...p);ctx.lineWidth=w;ctx.lineCap="round";ctx.strokeStyle=c;ctx.stroke();};
  const ink="#32434b",blue="#497eaa",red="#cf5550",gold="#e1ae52",green="#62976b",brown="#93603d",cream="#fff1d6";
  switch(key){
  case "dog": {
    const stride=Math.sin(time*5)*6;
    L([[35,-9],[49,-24],[57,-35+Math.sin(time*7)*9]],brown,8);
    O(5,2,35,19,brown); for(const [x,s] of [[-16,1],[20,-1]])L([[x,8],[x+s*stride,31]],brown,10);
    O(-29,-20,23,22,"#b57a4e");O(-22,-21,9,19,"#67452e",-.2);O(-43,-10,16,10,"#d4a275");O(-54,-13,5,4,ink);O(-36,-25,3,3,ink);L([[-18,-8],[-15,8]],blue,5);break;}
  case "cat": O(12,9,31,22,"#ba8c65");L([[35,9],[52,-5],[53+Math.sin(time*4)*5,-30]],brown,7);O(-23,-17,24,23,"#ca9d76");P([[-45,-28],[-42,-49],[-24,-33]],brown);P([[-15,-35],[0,-49],[0,-20]],brown);O(-31,-18,3,4,ink);O(-13,-18,3,4,ink);O(-22,-9,4,3,red);L([[-42,-8],[-53,-13]],ink,2);L([[-2,-8],[9,-13]],ink,2);break;
  case "bird": O(0,4,33,23,blue);O(-27,-19,16,16,blue);P([[-41,-20],[-57,-15],[-41,-9]],gold);O(-31,-23,3,3,ink);O(8,3,23,10,green,Math.sin(time*5)*.55);P([[30,8],[52,19],[33,-1]],ink);break;
  case "ball": O(0,0,42,42,red);O(-11,-12,12,8,"#f8a29b",-.7);L([[-34,18],[-4,3],[22,-30]],"#f2d5c3",3);break;
  case "book": P([[-50,-34],[-5,-25],[0,-18],[5,-25],[50,-34],[50,32],[0,43],[-50,32]],blue);P([[-45,-32],[-5,-20],[-5,31],[-45,21]],cream);P([[5,-20],[45,-32],[45,21],[5,31]],"#fffaf0");L([[0,-17],[0,36]],ink,3);for(let y=-10;y<20;y+=9){L([[-36,y],[-13,y+6]],"#a9aba3",2);L([[13,y+6],[36,y]],"#a9aba3",2);}break;
  case "notebook":R(-35,-46,70,92,blue);R(-26,-43,58,86,cream);for(let y=-35;y<38;y+=12){L([[-40,y],[-24,y]],ink,3);L([[-16,y],[23,y]],"#b4c0c6",2);}break;
  case "pen":ctx.save();ctx.rotate(.65);R(-7,-48,14,78,blue);P([[-7,30],[7,30],[0,49]],gold);R(-7,-48,14,15,ink);ctx.restore();break;
  case "phone":R(-30,-51,60,102,ink);R(-25,-43,50,80,"#a8d8e3");O(0,43,4,4,"#d9e6e2");for(const x of [-15,5])for(const y of [-30,-10,10])R(x,y,12,12,blue);break;
  case "key":O(-25,-12,23,23,gold);O(-25,-12,12,12,cream);R(-10,-6,58,12,gold);R(30,5,10,14,gold);R(44,5,8,10,gold);break;
  case "bag":R(-39,-14,78,58,blue);O(0,-17,37,20,blue);L([[-22,-25],[-20,-47],[20,-47],[22,-25]],ink,7);R(-27,9,54,25,"#76a9bf");R(-4,1,8,12,gold);break;
  case "glasses":L([[-55,-15],[-39,-5],[39,-5],[55,-15]],ink,5);for(const x of [-28,28]){O(x,0,24,21,ink);O(x,0,19,16,"#c3e3e5");}break;
  case "watch":R(-14,-58,28,116,brown);O(0,0,33,33,ink);O(0,0,28,28,cream);L([[0,-18],[0,0],[14,7]],ink,4);break;
  case "chair":R(-29,-44,58,45,brown);R(-29,6,65,12,gold);for(const x of [-25,25])R(x,18,8,36,brown);break;
  case "table":R(-55,-18,110,15,brown);for(const x of [-43,34])R(x,-3,9,50,brown);break;
  case "lamp":P([[-25,-42],[25,-42],[39,7],[-39,7]],gold);R(-4,7,8,38,ink);O(0,46,27,5,ink);break;
  case "bed":R(-52,-24,8,70,brown);R(-44,7,96,26,blue);R(-44,-4,30,16,cream);R(-14,-4,66,17,green);R(44,33,8,13,brown);break;
  case "door":R(-34,-52,68,105,brown);R(-28,-46,56,94,"#bc8b59");O(20,3,4,4,gold);break;
  case "house":R(-39,-8,78,53,"#e5b98e");P([[-53,-8],[0,-49],[53,-8]],red);R(-12,8,24,37,brown);R(-31,0,15,16,blue);R(17,0,15,16,blue);break;
  case "flower":L([[0,47],[0,-12]],green,6);O(-14,21,16,7,green,-.5);O(15,9,16,7,green,.5);for(let i=0;i<6;i++)O(Math.cos(i*Math.PI/3)*21,-16+Math.sin(i*Math.PI/3)*21,15,15,red);O(0,-16,12,12,gold);break;
  case "tree":R(-7,4,14,46,brown);O(0,-18,39,33,green);O(-22,-3,25,24,"#80ad75");O(18,-17,28,25,"#79a36b");break;
  case "car":case "bus":case "train":{
    const c=key==="bus"?gold:key==="train"?blue:red;
    R(-54,-15,108,43,c);if(key==="car"){P([[-35,-15],[-19,-38],[22,-38],[41,-15]],c);R(-17,-31,33,16,"#bce1e7");}else {R(-54,-37,108,27,c);for(let x=-44;x<40;x+=24)R(x,-31,18,18,"#bce1e7");}
    for(const x of [-32,33]){O(x,30,12,12,ink);O(x,30,5,5,"#a5b5b9");}if(key==="train")R(-59,44,118,4,brown);break;}
  case "bicycle":for(const x of [-35,35]){O(x,20,23,23,ink);O(x,20,18,18,cream);}L([[-35,20],[-5,-15],[12,20],[-35,20]],blue,5);L([[12,20],[25,-24],[35,20]],blue,5);L([[18,-24],[35,-24]],ink,5);L([[-15,-18],[0,-18]],ink,5);break;
  case "airplane":P([[-54,5],[-8,-7],[10,-51],[24,-51],[16,-7],[55,0],[55,9],[16,11],[24,49],[10,49],[-8,11],[-54,13]],blue);break;
  case "shoes":for(const x of [-25,25]){O(x,10,24,22,ink);R(x-22,23,44,7,"#9ca9a8");L([[x-10,-2],[x+10,2],[x-10,6]],cream,3);}break;
  case "shirt":case "jacket":P([[-19,-40],[-51,-22],[-39,3],[-26,-4],[-26,44],[26,44],[26,-4],[39,3],[51,-22],[19,-40],[0,-26]],key==="shirt"?blue:green);if(key==="jacket"){L([[0,-27],[0,42]],ink,4);R(-19,10,12,12,cream);R(7,10,12,12,cream);}break;
  case "water":R(-19,-39,38,82,"#9bcfdf");R(-10,-53,20,15,blue);R(-18,3,36,22,blue);break;
  case "tea":O(0,31,49,9,"#b1c8ca");O(30,-2,18,18,blue);O(30,-2,10,10,cream);R(-32,-19,63,44,blue);O(0,-20,31,10,brown);O(0,24,31,10,blue);break;
  case "banana":ctx.beginPath();ctx.arc(-10,-15,34,0.2,2.8);ctx.lineWidth=21;ctx.strokeStyle=gold;ctx.stroke();L([[-42,-4],[-46,-14]],brown,5);break;
  case "mango":O(0,4,35,46,gold,.4);O(12,-8,21,33,"#e58b4e",.4);O(17,-39,19,7,green,-.5);break;
  case "fruit":O(-25,0,25,28,red);O(20,9,25,25,gold);O(-1,-21,15,8,green,-.5);break;
  case "rice":O(0,-7,43,26,cream);P([[-43,-5],[43,-5],[26,35],[-26,35]],blue);for(let i=0;i<10;i++)O((i*19)%62-31,-10+(i*7)%17,6,2,"#d7c6a2",.4);break;
  case "fish":O(-8,0,36,23,blue);P([[24,0],[51,-24],[51,24]],green);O(-29,-5,4,4,ink);break;
  case "plate":O(0,0,52,37,blue);O(0,0,44,29,cream);O(0,0,32,20,"#e2e9e4");break;
  case "passport":R(-32,-45,64,90,green);O(0,-5,19,19,gold);L([[-18,-5],[18,-5]],green,3);L([[0,-24],[0,14]],green,3);R(-15,25,30,4,gold);break;
  case "computer":R(-45,-40,90,67,ink);R(-39,-34,78,54,"#b9dee3");P([[-45,27],[45,27],[56,43],[-56,43]],blue);break;
  case "umbrella":ctx.beginPath();ctx.arc(0,-9,48,Math.PI,0);ctx.fillStyle=red;ctx.fill();L([[0,-9],[0,38],[9,45],[17,39]],ink,5);break;
  case "guitar":O(-14,19,28,32,brown);O(8,-3,21,23,gold);O(0,8,10,10,ink);L([[6,0],[43,-47]],brown,13);L([[0,10],[43,-47]],cream,2);break;
  case "camera":R(-46,-27,92,57,ink);R(-26,-39,28,13,ink);O(9,2,25,25,blue);O(9,2,17,17,"#91c5dc");R(-35,-18,15,8,cream);break;
  case "woman":case "man":case "child":case "doctor":case "teacher":{
    const small=key==="child"?.78:1;ctx.save();ctx.scale(small,small);
    O(0,-25,24,26,"#ae7753");O(0,-39,25,15,ink);if(key==="woman"){O(-21,-26,8,27,ink);O(21,-26,8,27,ink);}
    O(-8,-24,2,2,ink);O(8,-24,2,2,ink);O(0,-14,6,2,cream);P([[-24,3],[24,3],[38,48],[-38,48]],key==="doctor"?"#dde8e8":key==="teacher"?green:blue);
    if(key==="doctor"){R(-3,13,6,18,red);R(-9,19,18,6,red);}if(key==="teacher"){R(12,15,20,28,brown);R(15,17,14,24,cream);}ctx.restore();break;}
  default:return false;
  }
  return true;
}
