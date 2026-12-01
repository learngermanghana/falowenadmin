// A lyric-clock driven room and object story. State is derived from lyrics, not wall time.
const normalize = text => String(text || "").normalize("NFC").toLowerCase();
export function isObjectSearchSong({title="",topic="",objectKey=""}={}){
  return /wo ist mein schl(?:ü|ue)ssel/i.test(title+" "+topic) ||
    /(?:^|\/)music\/a1\/day-18\/[^/]*schl(?:ü|ue)ssel/i.test(objectKey);
}
const spots=[
  ["table",/auf (?:dem|den) (?:kleinen |kleine[nr]? |großen )?tisch/gu],
  ["sofa",/auf (?:dem|das) sofa/gu],
  ["bed",/(?:unter|neben) (?:dem|das) bett/gu],
  ["chair",/unter (?:dem|den) stuhl/gu],
  ["door",/hinter (?:der|die) tür/gu],
  ["lamp",/neben (?:der|die) lampe/gu],
  ["books",/zwischen (?:den büchern|die bücher)(?: im regal)?/gu],
  ["book",/unter (?:dem|meinem|das|mein) buch/gu],
  ["bag",/in (?:meiner|der|die|meine) tasche/gu]
];
const points={table:[205,530],sofa:[447,555],bed:[735,550],chair:[342,662],door:[912,440],lamp:[85,365],books:[750,280],book:[515,445],bag:[155,650]};
const actors={table:265,sofa:510,bed:675,chair:410,door:825,lamp:150,books:680,book:565,bag:230};
export function objectSearchInstruction(line=""){
  const v=normalize(line);
  const focuses=spots.flatMap(([target,re])=>Array.from(v.matchAll(re),m=>{
    const phrase=line.slice(m.index,m.index+m[0].length);
    const destination=/\b(?:den tisch|das sofa|das bett|den stuhl|die tür|die lampe|die bücher|das buch|mein buch|die tasche|meine tasche)\b/u.test(m[0])&&!/\bzwischen den büchern\b/u.test(m[0]);
    return {target,label:phrase.replace(/tisch|sofa|bett|stuhl|tür|lampe|büchern|bücher|regal|buch|tasche/giu,w=>w[0].toUpperCase()+w.slice(1)),case:destination?"Akkusativ":"Dativ",index:m.index};
  })).sort((a,b)=>a.index-b.index);
  const first=focuses[0];
  let kind="idle";
  // The key is found only on the affirmative reveal, not on a guess or a recap.
  if(/unter dem buch liegt mein schl(?:ü|ue)ssel/.test(v)&&!/\bnicht\b|\bvielleicht\b|\?/.test(v))kind="reveal";
  else if(/nehme meinen schl(?:ü|ue)ssel/.test(v))kind="pickup";
  else if(/stecke.*in (?:die|meine) tasche/.test(v))kind="pocket";
  else if(/jacke an/.test(v))kind="jacket";
  else if(/aus dem haus|zum bäcker|zum baecker|um die ecke|tag beginnen/.test(v))kind="leave";
  else if(/mia kommt|sie schaut auf den kleinen tisch/.test(v))kind="helper";
  else if(/großes buch/.test(v))kind="book";
  else if(first)kind="search";
  else if(/such|wo ist.*schl|schaue hier/.test(v))kind="search";
  else if(/endlich gefunden|suche vorbei|jetzt habe ich/.test(v))kind="celebrate";
  return {kind,focuses};
}
export function objectSearchStep(line,previous={}){
  if(previous.version==="morning"||/sieben uhr am morgen|mein kaffee steht|heute muss ich früh zur arbeit|meine jacke hängt|greife ich in meine jacke/i.test(line))return morningSearchStep(line,previous);
  const instruction=objectSearchInstruction(line);
  const before={key:"hidden",mia:false,outside:false,x:500,...previous};
  const after={...before};
  if(instruction.kind==="helper")after.mia=true;
  if(instruction.kind==="reveal"&&before.key==="hidden"){after.key="revealed";after.mia=true;}
  if(instruction.kind==="pickup"&&before.key==="revealed")after.key="held";
  if(instruction.kind==="pocket"&&["held","revealed"].includes(before.key))after.key="pocketed";
  if(instruction.kind==="leave"&&before.key==="pocketed")after.outside=true;
  const target=instruction.focuses.at(-1)?.target;
  if(target&&!before.outside&&(before.key==="hidden"||instruction.kind==="pocket"))after.x=instruction.kind==="pocket"?before.x:actors[target];
  if(instruction.kind==="book"||instruction.kind==="reveal")after.x=565;
  if(instruction.kind==="leave")after.x=825;
  return {instruction,before,after};
}
const clamp=n=>Math.max(0,Math.min(1,n));
export function objectSearchFrame(step,progress){
  const p=clamp(Number(progress)||0);
  if(!step)return {kind:"idle",focus:null,key:"hidden",x:500,mia:false,outside:false,p};
  const {instruction,before,after}=step;
  const focuses=instruction.focuses;
  const index=Math.min(focuses.length-1,Math.floor(p*focuses.length));
  const focus=focuses[index]||null;
  const local=focuses.length?p*focuses.length-index:p;
  const searching=before.key==="hidden"&&!before.outside;
  const from=index>0&&searching?actors[focuses[index-1].target]:before.x;
  const to=focus&&searching?actors[focus.target]:after.x;
  const moving=clamp(local/.38);
  const x=from+(to-from)*moving;
  return {kind:instruction.kind,focus,key:p>=.52?after.key:before.key,x,mia:before.mia||after.mia,outside:before.outside||(after.outside&&p>=.6),p:local,progress:p};
}
export function drawObjectSearchRoom(ctx,step,time,start,end,drawActor){
  if(step?.after?.version==="morning")return drawMorningSearchRoom(ctx,step,time,start,end,drawActor);
  const duration=Number.isFinite(end)&&end>start?end-start:2.5;
  const frame=objectSearchFrame(step,(time-(Number.isFinite(start)?start:time))/duration);
  const {kind,focus,key,x,mia,outside,p,progress}=frame;
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
  const oval=(x,y,rx,ry,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();};
  const line=(x,y,x2,y2,c,w=5)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();};
  const text=(s,x,y,size=26,c="#253c43",max=940)=>{ctx.fillStyle=c;ctx.font="bold "+size+"px sans-serif";ctx.textAlign="center";ctx.fillText(s,x,y,max);};
  const drawKey=(x,y,scale=1)=>{
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    ctx.strokeStyle="#b17a19";ctx.lineWidth=7;ctx.beginPath();ctx.arc(0,0,11,0,Math.PI*2);ctx.stroke();
    line(11,0,48,0,"#d9a332",8);line(45,0,45,13,"#d9a332",7);line(34,0,34,9,"#d9a332",7);ctx.restore();
  };
  if(outside){
    rect(0,0,1000,1000,"#c5e0e1");rect(0,680,1000,320,"#bdc6b9");
    rect(75,220,320,460,"#e4c4a4");rect(170,420,130,260,"#8b6850");text("Haus",235,195,30);
    rect(635,285,290,395,"#e8cda1");rect(625,270,310,40,"#ae775b");rect(675,385,210,120,"#c0dfe1");text("Bäckerei",780,345,36);
    drawActor(520+Math.min(1,p)*100,650,"walk",false);if(mia)drawActor(420+Math.min(1,p)*100,655,"walk",true);
  }else{
    rect(0,0,1000,1000,"#f5e8d5");rect(0,690,1000,310,"#d4af87");
    for(let i=0;i<1000;i+=125)line(i,690,i-45,1000,"#c49f7b",3);
    rect(0,675,1000,16,"#a98768");
    // Fixed furniture layout. The highlighted location and props change, not the room.
    rect(320,115,260,155,"#8b7160");rect(332,127,236,131,"#c2e1e4");line(450,127,450,258,"#fff7e7",8);line(332,192,568,192,"#fff7e7",8);
    rect(65,365,12,180,"#746457");oval(71,345,39,26,"#eacb79");text("Lampe",90,410,22);
    rect(112,510,186,24,"#9c6d49");rect(125,534,15,130,"#825939");rect(270,534,15,130,"#825939");rect(185,482,32,28,"#344659");rect(188,485,26,22,"#8daeb8");text("Tisch",200,687,23);
    rect(330,580,60,20,"#976846");rect(338,535,9,45,"#976846");rect(342,600,10,76,"#976846");rect(378,600,10,76,"#976846");text("Stuhl",360,700,21);
    rect(395,475,180,90,"#9c797c");rect(382,545,206,94,"#bd9291");rect(395,625,16,45,"#805e58");rect(558,625,16,45,"#805e58");text("Sofa",486,660,23);
    // Under-bed space stays clear for the kneeling/search gesture.
    rect(620,510,235,30,"#8c694c");rect(630,470,215,48,"#d4e3e7");rect(630,474,75,38,"#fff9eb");rect(620,540,18,109,"#8c694c");rect(837,540,18,109,"#8c694c");text("Bett",745,673,23);
    rect(655,155,185,132,"#9b724e");rect(665,165,165,110,"#e9d4b6");for(let i=0;i<6;i++)rect(675+i*24,190+(i%2)*10,19,69,["#517f90","#bb745b","#839765"][i%3]);rect(665,259,165,12,"#9b724e");text("Regal",745,310,23);
    rect(867,265,106,264,"#765845");rect(876,275,88,244,"#a37a55");
    if(focus?.target==="door"&&key==="hidden"){const open=Math.sin(Math.PI*clamp(p))*54;rect(878,277,84,240,"#4c5860");rect(878,277,Math.max(18,84-open),240,"#a37a55");oval(951-open,397,5,8,"#e3bf64");}else oval(951,397,5,8,"#e3bf64");
    text("Tür",921,557,23);
    // Small table, the actual hidden key, and a book that slides aside at the reveal.
    rect(458,422,116,18,"#8e664b");rect(470,440,10,62,"#80593e");rect(552,440,10,62,"#80593e");
    const opening=kind==="reveal"?clamp((progress-.15)/.55):key==="hidden"?0:1;
    if(key==="revealed")drawKey(497,410,.7);
    rect(483+opening*48,398-opening*45,68,22,"#506d8d");rect(487+opening*48,412-opening*45,61,5,"#f4e6c9");
    // Bag flap opens when searched; a pocket is not confused with the bag's contents.
    rect(117,615,77,52,"#5b8179");oval(155,618,34,15,"#42685f");if(focus?.target==="bag"&&key==="hidden")rect(125,605-14*Math.sin(Math.PI*p),61,17,"#78a99a");
    if(focus&&points[focus.target]){
      const [baseX,baseY]=points[focus.target];
      const fx=focus.target==="bed"&&/^neben/i.test(focus.label)?860:baseX;
      const fy=focus.target==="bed"&&/^unter/i.test(focus.label)?602:baseY;ctx.save();ctx.strokeStyle="#d49a29";ctx.lineWidth=7;ctx.setLineDash([10,7]);ctx.beginPath();ctx.ellipse(fx,fy,57,40,0,0,Math.PI*2);ctx.stroke();ctx.restore();
    }
    const kneel=key==="hidden"&&focus&&["bed","chair"].includes(focus.target)&&/^(unter)/i.test(focus.label);
    const action=kind==="pocket"?"put-pocket":kind==="pickup"?"pickup":kind==="jacket"?"dress":kind==="celebrate"?"greet":kind==="reveal"?"idle":key!=="hidden"?"idle":focus&&p<.38?"walk":kneel?"kneel":focus?.target==="door"?"open-door":focus?.target==="bag"?"bag-search":focus?"search":"idle";
    drawActor(x,kneel?675:635,action,false);
    if(mia)drawActor(kind==="reveal"?445:Math.max(95,x-145),635,kind==="reveal"?"reveal":"idle",true);
    if(key==="held"&&kind!=="pocket")drawKey(x+27,660,.55);
    if(kind==="pocket"&&key==="held")drawKey(x+27-9*progress,660+14*progress,.55);
  }
  // Only the phrase currently illustrated gets a case label. Recaps do not reset the key.
  if(focus){
    rect(33,735,934,92,"#fffaf0");
    text(focus.label,500,774,38,"#263a3d",880);
    text((focus.case==="Dativ"?"Wo? · ":"Wohin? · ")+focus.case,500,810,27,"#426b66");
  }else if(kind==="reveal"||kind==="celebrate"||kind==="pickup"||kind==="jacket"){
    rect(33,735,934,92,"#fffaf0");text(kind==="jacket"?"die Jacke anziehen":kind==="pickup"?"den Schlüssel nehmen":"Schlüssel gefunden!",500,795,36);
  }
}

// Replacement Day 18 story: the key is in the jacket, not under a book.
// The earlier recording still works with the original room and state machine.
const morningSpots=[
  ["table",/auf (?:dem|den) tisch/gu],
  ["underTable",/unter (?:dem|den) tisch/gu],
  ["cupboard",/im schrank|am schrank|in den schrank/gu],
  ["bed",/unter (?:dem|das) bett/gu],
  ["door",/(?:neben|an) (?:der|die) tür/gu],
  ["sofa",/auf (?:dem|das) sofa/gu],
  ["jacket",/in (?:meiner|meine|der|die) jacke/gu],
  ["bag",/in (?:der|die|meiner|meine) tasche/gu],
  ["hand",/in der hand/gu]
];
const morningPoints={table:[226,507],underTable:[226,620],cupboard:[775,435],bed:[600,611],door:[915,426],sofa:[430,506],jacket:[869,391],bag:[771,628],hand:[null,null]};
const morningActors={table:300,underTable:300,cupboard:720,bed:650,door:842,sofa:491,jacket:814,bag:720,hand:720};
function morningSearchStep(line,previous){
  const v=normalize(line);
  const before={...previous,version:"morning",key:previous.key||"hidden",mia:false,outside:!!previous.outside,x:previous.version==="morning"?previous.x:300,clock:previous.clock||"07:00",reachedJacket:!!previous.reachedJacket,bagCarried:!!previous.bagCarried};
  const after={...before};
  const focuses=morningSpots.flatMap(([target,re])=>Array.from(v.matchAll(re),m=>({
    target,label:line.slice(m.index,m.index+m[0].length),
    case:/\b(?:den tisch|den schrank|das bett|die tür|das sofa|meine jacke|die jacke|meine tasche|die tasche)\b/u.test(m[0])?"Akkusativ":"Dativ",index:m.index
  }))).sort((a,b)=>a.index-b.index);
  let kind="idle";
  if(/sieben uhr am morgen/.test(v))kind="morning";
  else if(/kaffee steht/.test(v))kind="coffee";
  else if(/früh zur arbeit|schlüssel fehlt/.test(v))kind="worried";
  else if(/jacke hängt/.test(v))kind="jacket-on-hook";
  else if(/tasche steht/.test(v))kind="bag";
  else if(/sofa liegt mein handy/.test(v))kind="phone";
  else if(/unter dem tisch liegt ein buch/.test(v))kind="book";
  else if(/bus kommt in zehn minuten|noch nicht bereit/.test(v)){kind="clock";after.clock="07:00";}
  else if(/greife ich in meine jacke/.test(v)&&before.key==="hidden"){kind="reach-jacket";after.reachedJacket=true;after.x=814;}
  else if(/da ist er die ganze zeit/.test(v)&&before.reachedJacket&&before.key==="hidden"){kind="jacket-reveal";after.key="held";after.x=814;}
  else if(/jetzt hab(?:e)? ich meinen schlüssel|jetzt ist er hier/.test(v)&&before.key!=="hidden")kind="celebrate";
  else if(/tasche in der hand/.test(v)&&before.key!=="hidden"){kind="carry-bag";after.bagCarried=true;}
  else if(/schlüssel in der tasche/.test(v)&&before.key==="held"){kind="store-key";after.key="pocketed";after.bagCarried=true;}
  else if(/(?:endlich gehen|jetzt kann ich gehen)/.test(v)&&before.key==="pocketed"){kind="leave";after.outside=true;after.x=842;}
  else if(/hoffentlich kommt der bus/.test(v))kind="wait-bus";
  else if(focuses.length||/wo ist mein schlüssel|wo kann er sein|war doch hier/.test(v))kind=before.key==="hidden"?"search":"recap";
  const target=focuses.at(-1)?.target;
  if(target&&before.key==="hidden"&&!before.outside&&kind!=="reach-jacket"&&kind!=="jacket-reveal")after.x=morningActors[target]??before.x;
  return {instruction:{kind,focuses},before,after};
}
export function morningSearchFrame(step,progress){
  const p=clamp(Number(progress)||0),{instruction,before,after}=step;
  const focuses=instruction.focuses;
  const index=Math.min(focuses.length-1,Math.floor(p*focuses.length));
  const focus=focuses[index]||null;
  const local=focuses.length?p*focuses.length-index:p;
  const moving=clamp(local/.55);
  const ease=moving*moving*(3-2*moving);
  const from=index>0&&before.key==="hidden"?morningActors[focuses[index-1].target]:before.x;
  const to=focus&&before.key==="hidden"?morningActors[focus.target]:after.x;
  return {kind:instruction.kind,focus,x:from+(to-from)*ease,progress:p,p:local,
    key:p>=.58?after.key:before.key,
    outside:before.outside||(after.outside&&p>=.75),
    bagCarried:before.bagCarried||(after.bagCarried&&p>=.55),clock:after.clock};
}
function drawMorningSearchRoom(ctx,step,time,start,end,drawActor){
  const duration=Number.isFinite(end)&&end>start?end-start:3;
  const {kind,focus,key,x,progress,p,outside,bagCarried,clock}=morningSearchFrame(step,(time-(Number.isFinite(start)?start:time))/duration);
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
  const oval=(x,y,rx,ry,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();};
  const line=(x,y,a,b,c,w=4)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
  const text=(v,x,y,size=26,c="#f7e9cf")=>{ctx.fillStyle=c;ctx.font="600 "+size+"px sans-serif";ctx.textAlign="center";ctx.fillText(v,x,y,900);};
  const label=(v,x,y)=>text(v,x,y,23,"#f2dfc0");
  const bag=(x,y)=>{rect(x-26,y-20,52,42,"#8e7851");rect(x-20,y-17,40,10,"#bda371");ctx.strokeStyle="#cbb18a";ctx.lineWidth=5;ctx.beginPath();ctx.arc(x,y-20,14,Math.PI,0);ctx.stroke();rect(x-4,y-3,8,8,"#e7cb85");};
  const drawKey=(x,y)=>{ctx.strokeStyle="#f2ce78";ctx.lineWidth=5;ctx.beginPath();ctx.arc(x,y,9,0,Math.PI*2);ctx.stroke();line(x+9,y,x+35,y,"#f2ce78",6);line(x+29,y,x+29,y+9,"#f2ce78",5);};
  if(outside){
    // One location change, only after the key is secured. No fictional bus arrival.
    rect(0,0,1000,1000,"#353e55");rect(0,610,1000,390,"#333940");
    oval(830,175,66,66,"#f5c878");rect(0,330,260,280,"#686277");rect(15,350,225,250,"#877b78");rect(84,455,70,145,"#4a4854");
    rect(550,355,10,260,"#a3a8ac");rect(535,315,40,52,"#e5c96a");text("H",555,350,27,"#303f3a");
    rect(620,340,295,12,"#637f83");rect(630,352,9,243,"#94a4a6");rect(900,352,9,243,"#94a4a6");rect(639,356,261,170,"#526a76");rect(650,535,225,14,"#b09370");
    line(0,665,1000,665,"#96909a",7);line(0,710,1000,710,"#e4c67a",3);
    const px=kind==="leave"?350+140*clamp((progress-.75)/.25):490;
    drawActor(px,624,kind==="leave"?"walk":"wait",false);
    if(bagCarried)bag(px-30,663);
    text("Bushaltestelle",765,300,32);
  }else{
    // Deep-soul visual palette, dawn light and a stable, readable room composition.
    const wall=ctx.createLinearGradient(0,0,0,690);wall.addColorStop(0,"#25293c");wall.addColorStop(1,"#4b4251");rect(0,0,1000,690,wall);rect(0,690,1000,310,"#59483e");
    for(let i=-300;i<1300;i+=140)line(i,690,i+160,1000,"#6c5849",3);
    rect(0,675,1000,15,"#392f36");
    // Dawn window and clock.
    rect(320,95,295,190,"#bca18b");rect(331,106,273,168,"#89849a");oval(539,178,36,36,"#f7c985");
    rect(331,223,273,51,"#615f75");line(468,106,468,274,"#bca18b",8);line(331,189,604,189,"#bca18b",8);
    oval(184,215,52,52,"#d8c5a5");oval(184,215,44,44,"#363b4b");line(184,215,166,237,"#f3e2c4",4);line(184,215,184,178,"#f3e2c4",4);text(clock,184,290,26);
    // Table, coffee, and book below it; the key is never drawn here.
    rect(125,492,205,18,"#bc8e64");rect(139,510,13,153,"#956b52");rect(304,510,13,153,"#956b52");
    rect(185,451,39,36,"#eee0c9");ctx.strokeStyle="#eee0c9";ctx.lineWidth=5;ctx.beginPath();ctx.arc(227,467,11,-Math.PI/2,Math.PI/2);ctx.stroke();oval(204,451,20,5,"#5d382e");
    if(kind==="coffee"){for(let i=0;i<3;i++)line(193+i*10,439,190+i*10+Math.sin(time*2+i)*4,419,"#b9adb2",2);}
    rect(200,625,56,13,"#82a4ab");rect(204,638,48,5,"#eee0c9");label("Tisch",226,684);
    // Couch and phone.
    rect(355,459,150,94,"#666784");rect(345,535,180,79,"#777991");rect(356,609,12,43,"#352f40");rect(500,609,12,43,"#352f40");
    rect(408,520,36,19,"#232939");rect(412,523,28,13,"#b0bdcd");label("Sofa",433,675);
    // Bed with clear floor underneath.
    rect(545,501,145,30,"#a48670");rect(545,470,145,35,"#b4abb6");rect(548,472,43,30,"#e7dcd5");rect(545,530,11,113,"#937362");rect(680,530,11,113,"#937362");label("Bett",617,675);
    // Wardrobe and bag, next to the door.
    rect(713,285,112,310,"#80695e");rect(720,294,48,291,"#a48a76");rect(772,294,46,291,"#957a68");oval(760,436,4,9,"#e3c478");oval(780,436,4,9,"#e3c478");label("Schrank",769,615);
    rect(897,287,81,303,"#8e756b");rect(903,296,69,287,"#695d61");oval(962,440,5,8,"#d5b682");label("Tür",938,617);
    // A real jacket silhouette on the hook; pocket opens only at the reveal.
    line(865,315,865,336,"#d2b394",5);
    ctx.fillStyle="#526e7e";ctx.beginPath();ctx.moveTo(847,337);ctx.lineTo(827,358);ctx.lineTo(810,412);ctx.lineTo(833,420);ctx.lineTo(845,389);ctx.lineTo(845,451);ctx.lineTo(887,451);ctx.lineTo(887,389);ctx.lineTo(899,419);ctx.lineTo(917,412);ctx.lineTo(902,357);ctx.lineTo(882,337);ctx.closePath();ctx.fill();
    line(865,346,865,451,"#aac0c6",2);rect(872,401,13,18,"#354d60");
    if(kind==="reach-jacket"||kind==="jacket-reveal")rect(871,399-8*Math.sin(Math.PI*progress),15,5,"#c8d8d9");
    if(!bagCarried)bag(771,649);
    // Highlight the named location, not an imaginary key. Keep the camera fixed.
    if(focus&&focus.target!=="hand"&&kind!=="recap"){
      const [fx,fy]=morningPoints[focus.target];
      ctx.save();ctx.strokeStyle="#eac77d";ctx.lineWidth=5;ctx.setLineDash([8,7]);ctx.beginPath();ctx.ellipse(fx,fy,44,35,0,Math.PI*2);ctx.stroke();ctx.restore();
    }
    const walking=key==="hidden"&&p<.42&&Math.abs(step.after.x-step.before.x)>10;
    const action=kind==="reach-jacket"||kind==="jacket-reveal"?"reach-pocket":kind==="store-key"?"put-pocket":kind==="carry-bag"?"carry":kind==="celebrate"?"greet":kind==="clock"?"check-watch":kind==="coffee"?"drink":walking?"walk":key==="hidden"&&["bed","underTable"].includes(focus?.target)?"kneel":kind==="search"?"search":kind==="worried"?"look":"idle";
    drawActor(x,635,action,false);
    if(key==="held"&&kind==="jacket-reveal")drawKey(x+45,580);
    else if(key==="held")drawKey(x+28,650);
    if(bagCarried)bag(x-31,666);
  }
  // One short grammar phrase or narrative cue, with no false location on recap.
  const narrative={morning:"07:00 · Am Morgen",worried:"Der Schlüssel fehlt!",clock:"Der Bus kommt in zehn Minuten", "jacket-reveal":"Schlüssel gefunden!", "store-key":"Der Schlüssel ist in der Tasche",leave:"Jetzt kann ich gehen", "wait-bus":"An der Bushaltestelle"};
  const phrase=focus?.label||narrative[kind];
  if(phrase){rect(35,735,930,93,"#292d3d");text(phrase,500,774,36);if(focus)text((focus.case==="Dativ"?"Wo? · ":"Wohin? · ")+focus.case,500,811,24,"#e5c77e");}
}
