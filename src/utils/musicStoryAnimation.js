import { drawActorMouth } from "./musicLipSync.js";
// Local, deterministic scene matching. No network, generated images or paid services.
export const STORY_SCENES = {
  football:"Football / park", abstract:"Abstract / symbolic", transport:"Transport", station:"Station / waiting",
  home:"Home / furniture", family:"Family / relationships", school:"School / learning",
  work:"Work / office", restaurant:"Restaurant", market:"Market / shopping",
  health:"Health / hospital", nature:"Nature / environment", world:"Culture / world"
};
const terms = {
  football:/\b(fußball|fussball|football|chelsea|manchester|lieblingssport|tor(?:e|en)?)\b/u,
  station:/\b(bahnhof\w*|haltestelle\w*|verspät\w*|warten|station|kituoni|kituo|kusubiri|ninasubiri|inasubiri)\b/u,
  transport:/\b(zug|züge|bahn|bus\w*|fahr\w*|auto\w*|reise\w*|verkehr|train|treni|gari|magari|safari|barabara|basi)\b/u,
  home:/\b(zimmer|wohnung\w*|haus|häuser|möbel|bett\w*|schrank\w*|sofa|tisch\w*|nyumba|chumba|kitanda|meza|samani)\b/u,
  family:/\b(familie\w*|mutter|vater|freund\w*|liebe|kind\w*|familia|rafiki|marafiki|mama|baba|watoto|upendo)\b/u,
  school:/\b(schule\w*|lernen|lerne|unterricht|stud\w*|prüfung\w*|buch|bücher|shule|kusoma|nasoma|wanafunzi|mwalimu|kitabu|vitabu)\b/u,
  work:/\b(arbeit\w*|beruf\w*|büro|kolleg\w*|vorstellungsgespräch|job\w*|kazi|ofisi|mfanyakazi|wafanyakazi|mahojiano)\b/u,
  restaurant:/\b(restaurant\w*|kellner\w*|speisekarte|essen|küche|mgahawa\w*|chakula|kupika|mpishi)\b/u,
  market:/\b(einkauf\w*|markt\w*|supermarkt\w*|kaufen|preis\w*|geld|soko\w*|duka\w*|kununua|bei|matunda|pesa)\b/u,
  health:/\b(arzt|ärzt\w*|termin|praxis|fieber|krankenhaus|krank\w*|apotheke\w*|gesund\w*|hospitali|daktari|afya|dawa|wagonjwa)\b/u,
  nature:/\b(umwelt|natur|wald|bäum\w*|klima|meer|fluss|mazingira|miti|msitu|bahari|mto|hali ya hewa)\b/u,
  world:/\b(kultur\w*|identität\w*|globalisierung|welt|sprache\w*|herkunft|utamaduni|dunia|lugha|ataifa|mataifa)\b/u
};
function match(text){
  const value=String(text||"").normalize("NFC").toLowerCase();
  // Whole-word matches, with explicitly permitted suffixes for German inflections.
  return Object.keys(terms).find(key=>terms[key].test(value)) || "";
}
export function chooseStoryScene({line="",screen="",title="",topic="",override="auto"}={}){
  if(override!=="auto" && Object.hasOwn(STORY_SCENES,override))return override;
  return match(line)||match(screen)||match(title)||match(topic)||"abstract";
}
export function storyTempo(genre=""){
  const g=String(genre).toLowerCase();
  return /trap|hip.hop/.test(g)?1.35:/amapiano|afrobeat|afropop|afro.pop|pop/.test(g)?1.2:/palm|acoustic|soul/.test(g)?.65:1;
}
export const STORY_CHARACTERS={
  amber:{skin:"#a66b48",shirt:"#e9af53",hair:"#29212c"},
  teal:{skin:"#754b37",shirt:"#55b9b2",hair:"#252329"},
  violet:{skin:"#bd8864",shirt:"#a595da",hair:"#382632"},
  kwame:{name:"Kwame",skin:"#875338",shirt:"#e9af53",hair:"#27232a",style:"short"},
  ama:{name:"Ama",skin:"#9b6246",shirt:"#cb788a",hair:"#30212b",style:"braids"},
  lukas:{name:"Lukas",skin:"#e5b394",shirt:"#688ebd",hair:"#68452e",style:"swept"},
  amina:{name:"Amina",skin:"#704733",shirt:"#55b9b2",hair:"#252329",style:"bun"}
};
export function storyAction(text=""){
  const v=String(text).toLowerCase();
  const rules=[
    ["call",/telefon|anruf|anrufen|nampigia|simu/u],
    ["rest",/ausruh|ruhe|schlaf|pumzik|lala/u],
    ["drink",/trink|tee|kunywa|chai/u],
    ["sit",/\b(sitz\w*|setzen|kukaa|nimekaa|nakaa)\b/u],
    ["walk",/\b(geh\w*|lauf\w*|spazier\w*|kwenda|naenda|kutembea|natemb[eé]a)\b/u],
    ["dance",/\b(tanz\w*|tanzen|kucheza|nacheza)\b/u],
    ["talk",/\b(sprich\w*|sprech\w*|rede\w*|zungumza\w*|kuongea|naongea)\b/u],
    ["work",/\b(arbeit\w*|lern\w*|kusoma|nasoma|kufanya kazi)\b/u],
    ["wait",/\b(wart\w*|kusubiri|ninasubiri)\b/u]
  ];
  return rules.find(([,rule])=>rule.test(v))?.[0]||"idle";
}
export function storyMood(text=""){
  const v=String(text).toLowerCase();
  return /krank|fieber|kopf tut weh|mgonjwa|homa/u.test(v)?"sick":/sorge|angst|wasiwasi/u.test(v)?"worried":/traurig|huzuni|weinen|kulia/u.test(v)?"sad":/glücklich|fröhlich|furaha|tabasamu/u.test(v)?"happy":/ruhe|pumzik/u.test(v)?"relaxed":"neutral";
}
// One setting per screen keeps the scenery stable even when the active lyric changes.
export function buildStoryPlan(scenes,{title="",topic="",overrides={}}={}){
  const repeated=new Map();
  return scenes.map((scene,index)=>{
    const screen=scene.lines.join(" ");
    const signature=screen.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
    const appointment=/ich brauche einen termin/i.test(title);
    const contextual=appointment && /krank|fieber|kopf|hals|ruhe|bett|tee|telefon|anruf/u.test(screen.toLowerCase()) ? "home" : "";
    const automatic=repeated.get(signature)||contextual||chooseStoryScene({screen,title,topic});
    repeated.set(signature,automatic);
    return {key:chooseStoryScene({override:overrides[index]&&overrides[index]!=="auto"?overrides[index]:automatic}),start:scene.start};
  });
}
export function chooseStoryCamera({override="auto", hasVocal=false, hasMouthCue=false}={}){
  if (["wide","medium","close"].includes(override)) return override;
  return hasVocal ? (hasMouthCue ? "close" : "medium") : "wide";
}
export function storyAtmosphere(text=""){
 const v=String(text).toLowerCase();
 return {rain:/regen|regnet|mvua/u.test(v),night:/nachts|nacht|abends|jioni|usiku/u.test(v)};
}
export function drawStoryScene(ctx,key,time,genre="",options={}){
  const {width:w,height:h}=ctx.canvas;
  const t=Math.max(0,time)*storyTempo(genre);
  ctx.save();ctx.scale(w/1000,h/1000);
  const zoom=1.035+.025*Math.sin(t*.18);ctx.translate(500+8*Math.sin(t*.2),500);ctx.scale(zoom,zoom);ctx.translate(-500,-500);
  const palette={
    football:["#193e48","#59945f","#f4d989"],
    transport:["#143b52","#5686a0","#eac16b"],station:["#233e52","#557d8b","#ffc56b"],
    home:["#563b54","#ad7f80","#eac7a0"],family:["#553b51","#aa7888","#efba9a"],
    school:["#244c4a","#729d88","#f4d997"],work:["#263950","#647f99","#c2dfed"],
    restaurant:["#55392d","#ab8054","#ffd18b"],market:["#4b5136","#91a25e","#f8c56e"],
    health:["#234c52","#70a5a4","#d8f1df"],nature:["#21493d","#719b69","#f5d484"],
    world:["#283a64","#738fc6","#bce5df"],abstract:["#292b52","#65589b","#b9d9d2"]
  };
  const [dark,mid,light]=palette[key]||palette.abstract;
  const rect=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,a,b);};
  const circle=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();};
  const line=(x,y,a,b,c,width=8)=>{ctx.strokeStyle=c;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
  let actorCount=0;
  const person=(x,y,phase=0)=>{
    const isLead=actorCount++===0;
    const character=isLead?(STORY_CHARACTERS[options.character]||STORY_CHARACTERS.amber):STORY_CHARACTERS.lukas;
    const action=options.action||"idle",mood=options.mood||"neutral";
    const walk=action==="walk"||action==="dance",step=walk?24*Math.sin(t*4+phase):2*Math.sin(t*2+phase);
    const energy=Math.max(0,Math.min(1,Number(options.energy)||0));
    const bounce=(action==="dance"?10*Math.abs(Math.sin(t*4)):0)+energy*8;
    y-=bounce;
    if(action==="sit")y+=20;
    ctx.save();
    const actorScale=options.camera==="close"?3.0:options.camera==="medium"?2:1.28;
    if(isLead){ctx.translate(x,y);ctx.scale(actorScale,actorScale);ctx.translate(-x,-y);}
    const breath=Math.sin(t*1.4+phase)*1.5; y+=breath;
    circle(x,y-72,29,character.hair);
    if(character.style==="bun")circle(x+19,y-94,13,character.hair);
    if(character.style==="braids"){for(const dx of [-23,-17,17,23])line(x+dx,y-84,x+dx*1.12,y-30,character.hair,6);}
    // Neck, face and hair are separate shapes so expressions remain legible in close shots.
    rect(x-8,y-48,16,14,character.skin);
    ctx.fillStyle=character.skin;ctx.beginPath();ctx.ellipse(x,y-65,23,28,0,0,Math.PI*2);ctx.fill();
    circle(x-23,y-65,5,character.skin);circle(x+23,y-65,5,character.skin);
    if(character.style==="swept")line(x-18,y-82,x+13,y-89,character.hair,10);
    ctx.fillStyle=character.shirt;ctx.beginPath();ctx.moveTo(x-19,y-44);ctx.lineTo(x-31,y-34);ctx.lineTo(x-25,y+38);ctx.lineTo(x+25,y+38);ctx.lineTo(x+31,y-34);ctx.lineTo(x+19,y-44);ctx.closePath();ctx.fill();
    line(x-8,y-42,x,y-34,"rgba(255,255,255,.65)",3);line(x,y-34,x+8,y-42,"rgba(255,255,255,.65)",3);
    line(x-18,y+25,x+18,y+25,"rgba(20,35,45,.18)",2);
    const blink=Math.sin(t*1.1+phase)>0.995;
    if(blink){line(x-11,y-68,x-5,y-68,"#201c24",2);line(x+5,y-68,x+11,y-68,"#201c24",2);}
    else {circle(x-8,y-68,2.5,"#201c24");circle(x+8,y-68,2.5,"#201c24");}
    const worried=mood==="worried"||mood==="sick"||mood==="sad";
    line(x-12,y-(worried?77:76),x-5,y-(worried?74:77),character.hair,2);
    line(x+5,y-(worried?74:77),x+12,y-(worried?77:76),character.hair,2);
    line(x,y-66,x-1,y-59,"rgba(75,41,35,.45)",1.5);
    if(mood==="sick") {circle(x-14,y-58,4,"rgba(205,85,85,.35)");circle(x+14,y-58,4,"rgba(205,85,85,.35)");}
    // Only the lead performs the vocal track; background actors remain silent.
    if(isLead && options.mouthShape)drawActorMouth(ctx,x,y-55,options.mouthShape,mood);
    else drawActorMouth(ctx,x,y-55,"X",mood);
    const gesture=action==="talk"?12*Math.sin(t*2.5):action==="dance"?14*Math.sin(t*3):0;
    line(x-23,y-32,x-34,y-8,character.shirt,15);
    line(x-34,y-8,x-39+gesture,y+8,character.skin,10);circle(x-39+gesture,y+8,6,character.skin);
    line(x+23,y-32,x+32,y-12,character.shirt,15);
    line(x+32,y-12,x+(action==="call"?24:39),y+(action==="call"?-64:action==="work"?-4:8),character.skin,10);
    circle(x+(action==="call"?24:39),y+(action==="call"?-64:action==="work"?-4:8),6,character.skin);
    if(action==="call")rect(x+20,y-78,10,18,"#354255");
    line(x-10,y+38,x-22+step,y+(action==="sit"?65:95),"#263044",13);
    line(x+10,y+38,x+22-step,y+(action==="sit"?65:95),"#263044",13);
    ctx.restore();
  };
  // Layered, softly lit interiors give each reusable scene depth without assets or network calls.
  const indoor=["home","family","school","work","restaurant","market","health"].includes(key);
  const wall=ctx.createLinearGradient(0,0,0,1000);
  wall.addColorStop(0,options.night?"#465978":indoor?"#f8edda":"#a7d6df");
  wall.addColorStop(1,options.night?"#2c3f56":indoor?light:mid);
  ctx.fillStyle=wall;ctx.fillRect(0,0,1000,1000);
  if(indoor){
    rect(0,684,1000,316,"#bd9d82");rect(0,680,1000,12,"rgba(103,75,58,.24)");
    for(let x=0;x<1000;x+=160)line(x,700,x-80,1000,"rgba(88,65,50,.12)",3);
    rect(40,90,250,150,"rgba(255,255,255,.32)");rect(54,104,222,122,"#b8d9dc");line(165,104,165,226,"#f7f3e8",9);line(54,165,276,165,"#f7f3e8",8);
    circle(840,110,45,"rgba(255,244,196,.55)");
  }else {circle(800,175,95,options.night?"#c9d7e7":"#ffeab4");rect(0,700,1000,300,mid);}
  ctx.fillStyle="rgba(38,42,40,.13)";ctx.beginPath();ctx.ellipse(785,820,150,24,0,0,Math.PI*2);ctx.fill();
  if(key==="football"){
    // Friends watch a match on a screen in the park; the song does not say they play.
    rect(0,0,1000,700,"#80b9c9");circle(810,140,65,"#ffe29a");
    rect(0,610,1000,390,"#75a866");
    for(const x of [80,910]){rect(x,390,25,250,"#67513b");circle(x+12,355,105,"#568d57");}
    rect(285,300,430,235,"#273b43");rect(301,316,398,203,"#7fba70");
    line(500,316,500,519,"#e6f1db",4);ctx.strokeStyle="#e6f1db";ctx.lineWidth=4;ctx.beginPath();ctx.arc(500,417,48,0,Math.PI*2);ctx.stroke();
    circle(460+70*Math.sin(t*.45),420,10,"#fff7df");
    rect(475,535,50,90,"#38464b");rect(405,620,190,18,"#38464b");
    person(240,755,0);person(500,790,1);person(760,755,2);
  }else if(key==="transport"||key==="station"){
    for(let i=0;i<9;i++)rect(i*125,320+(i%3)*45,100,380-(i%3)*45,mid);
    rect(0,755,1000,18,light);rect(0,830,1000,18,light);
    const x=key==="transport"?((t*115)%1500)-450:160;
    rect(x,535,420,210,light);rect(x+12,560,385,90,dark);
    for(let i=0;i<4;i++)rect(x+30+i*92,570,72,68,mid);
    circle(x+85,748,27,dark);circle(x+330,748,27,dark);
    if(key==="station"){circle(760,265,60,light);circle(760,265,51,dark);line(760,265,760+36*Math.sin(t*.25),265-36*Math.cos(t*.25),light);line(760,265,790,270,light);person(870,680);}
  }else if(key==="home"){
    rect(110,270,245,210,light);rect(125,285,215,180,mid);line(232,285,232,465,dark);line(125,375,340,375,dark);
    rect(90,620,380,100,light);rect(90,545,110,80,mid);rect(90,720,22,75,dark);rect(448,720,22,75,dark);
    const x=590;rect(x,585,245,105,"#e8dbca");rect(x,555,80,45,"#fff9e9");rect(x+12,690,18,70,dark);rect(x+210,690,18,70,dark);
    rect(450,715,115,16,"#92705b");rect(465,731,12,60,"#785848");rect(540,731,12,60,"#785848");
    rect(491,685,28,29,"#faf5e5");line(518,692,528,698,"#faf5e5",4);
  }else if(key==="family"){person(300,640);person(510,640,1);person(710,660,2);circle(500,310,85+8*Math.sin(t),mid);}
  else if(key==="school"||key==="work"){
    rect(135,290,730,290,mid);rect(155,310,690,250,dark);
    for(let i=0;i<4;i++)rect(210,350+i*45,280+80*Math.sin(t*.4+i),12,light);
    person(770,645);rect(150,700,400,35,light);rect(180,735,24,95,dark);rect(490,735,24,95,dark);
    if(key==="work"){rect(280,625,150,75,light);rect(290,635,130,55,dark);}
  }else if(key==="restaurant"||key==="market"){
    for(let i=0;i<3;i++){const x=65+i*320;rect(x,415,260,48,light);rect(x,465,22,260,mid);rect(x+238,465,22,260,mid);rect(x,675,260,65,light);for(let j=0;j<4;j++)circle(x+35+j*60,650-7*Math.sin(t+j),22,mid);}
    person(500+60*Math.sin(t*.6),765);
  }else if(key==="health"){
    // Consultation room: examination couch, cabinet, medical cross and two people.
    rect(95,310,210,230,"#f6f8f3");rect(112,325,176,195,"#c9e1df");
    rect(170,355,54,122,"#e7f2ef");rect(137,389,120,52,"#e7f2ef");
    rect(380,610,310,75,"#f5faf8");rect(390,590,100,32,"#d2e9e7");
    rect(400,685,18,75,"#718b8d");rect(655,685,18,75,"#718b8d");
    rect(750,405,125,160,"#f5f8f4");rect(765,420,95,60,"#b3d3d2");
    person(650,690);person(360,690,1);
  }else if(key==="performance"){
    rect(0,0,1000,1000,"#315c65");circle(500,300,260,"#568f89");
    for(let i=0;i<5;i++)circle(120+i*190,160+(i%2)*70,30,"rgba(255,231,174,.55)");
    rect(0,730,1000,270,"#294752");person(500,690);
  }else if(key==="nature"){
    for(let i=0;i<6;i++){const x=90+i*170;rect(x,530,22,245,dark);circle(x+11+12*Math.sin(t+i),490,85,light);}
    for(let i=0;i<5;i++)circle((t*25+i*210)%1000,180+i*20,25,mid);
  }else if(key==="world"){
    circle(500,500,280,mid);ctx.strokeStyle=light;ctx.lineWidth=8;
    for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(500,500,45+i*67,280,0,0,Math.PI*2);ctx.stroke();}
    for(let i=0;i<3;i++)line(260,360+i*140,740,360+i*140,light,5);
    circle(500+240*Math.sin(t*.5),500+170*Math.cos(t*.5),22,light);
  }else{
    for(let i=0;i<9;i++)circle(500+340*Math.sin(t*.23+i*2.4),500+330*Math.cos(t*.19+i*1.7),45+i*8,i%2?mid:light);
  }
  if(["home","transport","nature"].includes(key))person(830,670);
  if(!actorCount)person(800,670);
  if(options.rain)for(let i=0;i<32;i++){const x=(i*83+t*60)%1000,y=(i*137+t*340)%1000;line(x,y,x-10,y+30,"rgba(185,220,240,.45)",3);}
  for(let i=0;i<5;i++)circle(80+i*215+12*Math.sin(t*.35+i),950,48,mid);

  ctx.restore();
}
