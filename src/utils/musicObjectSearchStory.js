// A lyric-clock driven room and object story. State is derived from lyrics, not wall time.
const normalize = text => String(text || "").normalize("NFC").toLowerCase();
export function isObjectSearchSong({title="",topic="",objectKey=""}={}){
  return /wo ist mein schl(?:ü|ue)ssel/i.test(title+" "+topic) ||
    /(?:^|\/)music\/a1\/day-18\/[^/]*schl(?:ü|ue)ssel/i.test(objectKey);
}
const spots=[
  ["table",/(?:auf|unter) (?:dem|den) (?:kleinen |kleine[nr]? |großen )?tisch/gu],
  ["sofa",/auf (?:dem|das) sofa/gu],
  ["bed",/(?:unter|neben) (?:dem|das) bett/gu],
  ["chair",/unter (?:dem|den) stuhl/gu],
  ["door",/(?:an|hinter|neben) (?:der|die) tür/gu],
  ["wardrobe",/(?:im schrank|am schrank|in den schrank)/gu],
  ["jacket",/in (?:meiner|meine|der|die) jacke/gu],
  ["lamp",/neben (?:der|die) lampe/gu],
  ["books",/zwischen (?:den büchern|die bücher)(?: im regal)?/gu],
  ["book",/unter (?:dem|meinem|das|mein) buch/gu],
  ["bag",/in (?:meiner|der|die|meine) tasche/gu],
  ["coffee",/kaffee/gu],
  ["phone",/handy/gu],
  ["paperBook",/\b(?:ein|das) buch\b/gu],
  ["bus",/\bder bus\b/gu]
];
const points={table:[205,530],sofa:[447,555],bed:[735,550],chair:[342,662],door:[912,440],lamp:[85,365],books:[750,280],book:[515,445],bag:[155,650],wardrobe:[200,325],jacket:[887,397],coffee:[212,477],phone:[475,540],paperBook:[225,620],bus:[467,186]};
const actors={table:265,sofa:510,bed:675,chair:410,door:825,lamp:150,books:680,book:565,bag:230,wardrobe:245,jacket:810,coffee:265,phone:510,paperBook:265,bus:730};
export function objectSearchInstruction(line=""){
  const v=normalize(line);
  const focuses=spots.flatMap(([target,re])=>Array.from(v.matchAll(re),m=>{
    const phrase=line.slice(m.index,m.index+m[0].length);
    const destination=/\b(?:den tisch|das sofa|das bett|den stuhl|die tür|die lampe|die bücher|das buch|mein buch|die tasche|meine tasche|meine jacke|die jacke|den schrank)\b/u.test(m[0])&&!/\bzwischen den büchern\b/u.test(m[0]);
    return {target,label:phrase.replace(/tisch|sofa|bett|stuhl|tür|lampe|büchern|bücher|regal|buch|tasche|schrank|jacke/giu,w=>w[0].toUpperCase()+w.slice(1)),case:/^(?:auf|unter|an|hinter|neben|in|im|am|zwischen)\s/i.test(phrase)?destination?"Akkusativ":"Dativ":"",index:m.index};
  })).sort((a,b)=>a.index-b.index);
  const first=focuses[0];
  let kind="idle";
  // The key is found only on the affirmative reveal, not on a guess or a recap.
  if(/da ist er die ganze zeit/.test(v))kind="jacket-reveal";
  else if(/unter dem buch liegt mein schl(?:ü|ue)ssel/.test(v)&&!/\bnicht\b|\bvielleicht\b|\?/.test(v))kind="reveal";
  else if(/(?:nehme|hab(?:e)? ich) meinen schl(?:ü|ue)ssel/.test(v))kind="pickup";
  else if(/stecke.*in (?:die|meine) tasche|schl(?:ü|ue)ssel in der tasche/.test(v))kind="pocket";
  else if(/jacke an/.test(v))kind="jacket";
  else if(/aus dem haus|zum bäcker|zum baecker|um die ecke|tag beginnen|jetzt kann ich (?:endlich )?gehen/.test(v))kind="leave";
  else if(/mia kommt|sie schaut auf den kleinen tisch/.test(v))kind="helper";
  else if(/großes buch/.test(v))kind="book";
  else if(first)kind="search";
  else if(/such|wo ist.*schl|schaue hier/.test(v))kind="search";
  else if(/endlich gefunden|suche vorbei|jetzt habe ich/.test(v))kind="celebrate";
  return {kind,focuses};
}
export function objectSearchStep(line,previous={}){
  const instruction=objectSearchInstruction(line);
  const before={key:"hidden",mia:false,outside:false,x:500,keyLocation:"book",...previous};
  const after={...before};
  if(instruction.kind==="helper")after.mia=true;
  if(instruction.kind==="reveal"&&before.key==="hidden"){after.key="revealed";after.mia=true;}
  if(instruction.kind==="jacket-reveal"&&before.key==="hidden"){
    after.key="revealed";after.keyLocation="jacket";after.x=actors.jacket;
  }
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
  const x=focus&&searching?actors[focus.target]:after.x;
  const previousX=index>0&&searching?actors[focuses[index-1].target]:before.x;
  const alpha=x===previousX?1:clamp(local/.12);
  return {kind:instruction.kind,focus,key:p>=.52?after.key:before.key,keyLocation:after.keyLocation,x,alpha,
    mia:before.mia||after.mia,outside:before.outside||(after.outside&&p>=.6),p:local,progress:p};
}
export function drawObjectSearchRoom(ctx,step,time,start,end,drawActor,backdrop=()=>false){
  const duration=Number.isFinite(end)&&end>start?end-start:2.5;
  const frame=objectSearchFrame(step,(time-(Number.isFinite(start)?start:time))/duration);
  const {kind,key,keyLocation,x,alpha=1,mia,outside,p,progress}=frame;
  const focus=Number.isFinite(end)&&time>=end?null:frame.focus;
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
  const oval=(x,y,rx,ry,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();};
  const line=(x,y,x2,y2,c,w=5)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();};
  const text=(s,x,y,size=26,c="#253c43",max=940)=>{ctx.fillStyle=c;ctx.font="bold "+size+"px sans-serif";ctx.textAlign="center";ctx.fillText(s,x,y,max);};
  const drawKey=(x,y,scale=1)=>{
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    ctx.strokeStyle="#b17a19";ctx.lineWidth=7;ctx.beginPath();ctx.arc(0,0,11,0,Math.PI*2);ctx.stroke();
    line(11,0,48,0,"#d9a332",8);line(45,0,45,13,"#d9a332",7);line(34,0,34,9,"#d9a332",7);ctx.restore();
  };
  const drawBus=(x,y,scale)=>{
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    rect(0,0,300,118,"#507b88");rect(25,16,220,50,"#c0dfe1");
    for(const wheel of [50,240])oval(wheel,122,24,24,"#2e4146");
    ctx.restore();
  };
  if(outside){
    if(!backdrop("community")){rect(0,0,1000,1000,"#c5e0e1");rect(0,680,1000,320,"#bdc6b9");}
    rect(75,220,320,460,"#e4c4a4");rect(170,420,130,260,"#8b6850");text("Haus",235,195,36);
    if(keyLocation==="jacket"){
      drawBus(625,415,1);text("Bus",775,394,42);
    }else{
      rect(635,285,290,395,"#e8cda1");rect(625,270,310,40,"#ae775b");
      rect(675,385,210,120,"#c0dfe1");text("Bäckerei",780,345,36);
    }
    drawActor(520,650,"idle",false);if(mia)drawActor(420,655,"idle",true);
  }else{
    if(!backdrop("studyWall")){
    rect(0,0,1000,1000,"#f5e8d5");rect(0,690,1000,310,"#d4af87");
    for(let i=0;i<1000;i+=125)line(i,690,i-45,1000,"#c49f7b",3);
    rect(0,675,1000,16,"#a98768");
    }
    // Fixed furniture layout. The highlighted location and props change, not the room.
    rect(320,115,260,155,"#8b7160");rect(332,127,236,131,"#c2e1e4");line(450,127,450,258,"#fff7e7",8);line(332,192,568,192,"#fff7e7",8);
    if(focus?.target==="bus")drawBus(414,164,.36);
    rect(108,249,161,218,"#98765c");rect(119,260,65,190,"#b38c6a");rect(193,260,65,190,"#b38c6a");
    oval(174,355,5,8,"#f1cc83");oval(203,355,5,8,"#f1cc83");text("Schrank",189,235,34);
    rect(65,365,12,180,"#746457");oval(71,345,39,26,"#eacb79");text("Lampe",90,410,22);
    rect(112,510,186,24,"#9c6d49");rect(125,534,15,130,"#825939");rect(270,534,15,130,"#825939");rect(185,482,32,28,"#344659");rect(188,485,26,22,"#8daeb8");text("Tisch",200,687,30);
    oval(212,489,18,5,"#e3d2b8");rect(200,465,22,21,"#537e76");oval(223,475,8,7,"#537e76");
    rect(198,612,52,23,"#8a5960");rect(200,620,48,9,"#fff2d2");
    rect(330,580,60,20,"#976846");rect(338,535,9,45,"#976846");rect(342,600,10,76,"#976846");rect(378,600,10,76,"#976846");text("Stuhl",360,700,21);
    rect(395,475,180,90,"#9c797c");rect(382,545,206,94,"#bd9291");rect(395,625,16,45,"#805e58");rect(558,625,16,45,"#805e58");text("Sofa",486,660,30);rect(455,529,43,19,"#344659");rect(460,532,32,12,"#92b4ba");
    // Under-bed space stays clear for the kneeling/search gesture.
    rect(620,510,235,30,"#8c694c");rect(630,470,215,48,"#d4e3e7");rect(630,474,75,38,"#fff9eb");rect(620,540,18,109,"#8c694c");rect(837,540,18,109,"#8c694c");text("Bett",745,673,30);
    rect(655,155,185,132,"#9b724e");rect(665,165,165,110,"#e9d4b6");for(let i=0;i<6;i++)rect(675+i*24,190+(i%2)*10,19,69,["#517f90","#bb745b","#839765"][i%3]);rect(665,259,165,12,"#9b724e");text("Regal",745,310,23);
    rect(867,265,106,264,"#765845");rect(876,275,88,244,"#a37a55");
    if(focus?.target==="door"&&key==="hidden"){const open=Math.sin(Math.PI*clamp(p))*54;rect(878,277,84,240,"#4c5860");rect(878,277,Math.max(18,84-open),240,"#a37a55");oval(951-open,397,5,8,"#e3bf64");}else oval(951,397,5,8,"#e3bf64");
    text("Tür",921,557,30);
    line(885,320,885,355,"#755746",5);
    rect(863,354,47,68,"#47746d");line(869,364,851,417,"#47746d",14);line(902,364,922,417,"#47746d",14);
    line(886,367,886,423,"#bed0b9",3);
    if(key==="revealed"&&keyLocation==="jacket")drawKey(883,406,.55);
    // Small table, the actual hidden key, and a book that slides aside at the reveal.
    rect(458,422,116,18,"#8e664b");rect(470,440,10,62,"#80593e");rect(552,440,10,62,"#80593e");
    const opening=kind==="reveal"?clamp((progress-.15)/.55):key==="hidden"||keyLocation==="jacket"?0:1;
    if(key==="revealed"&&keyLocation!=="jacket")drawKey(497,410,.7);
    rect(483+opening*48,398-opening*45,68,22,"#506d8d");rect(487+opening*48,412-opening*45,61,5,"#f4e6c9");
    // Bag flap opens when searched; a pocket is not confused with the bag's contents.
    rect(117,615,77,52,"#5b8179");oval(155,618,34,15,"#42685f");if(focus?.target==="bag"&&key==="hidden")rect(125,605-14*Math.sin(Math.PI*p),61,17,"#78a99a");
    if(focus&&points[focus.target]){
      const [baseX,baseY]=points[focus.target];
      const fx=focus.target==="bed"&&/^neben/i.test(focus.label)?860:baseX;
      const fy=focus.target==="bed"&&/^unter/i.test(focus.label)?602:focus.target==="table"&&/^unter/i.test(focus.label)?618:baseY;
      ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle="#d49a29";ctx.lineWidth=7;ctx.setLineDash([10,7]);
      ctx.beginPath();ctx.ellipse(fx,fy,57,40,0,0,Math.PI*2);ctx.stroke();ctx.restore();
      const names={wardrobe:"der Schrank",jacket:"die Jacke",coffee:"der Kaffee",phone:"das Handy",paperBook:"das Buch",bag:"die Tasche",bus:"der Bus"};
      const name=names[focus.target];
      if(name){
        const labelX=Math.max(105,Math.min(895,fx)),labelY=Math.max(210,fy-45);
        ctx.save();ctx.globalAlpha=alpha;
        rect(labelX-99,labelY-35,198,48,"#fffaf0");
        text(name,labelX,labelY,36,"#263a3d",184);
        ctx.restore();
      }
    }
    const kneel=key==="hidden"&&focus&&["bed","chair"].includes(focus.target)&&/^(unter)/i.test(focus.label);
    const action=kind==="pocket"?"put-pocket":kind==="pickup"?"pickup":kind==="jacket"?"dress":kind==="celebrate"?"greet":kind==="reveal"?"idle":key!=="hidden"?"idle":kneel?"kneel":focus?.target==="door"?"open-door":focus?.target==="bag"?"bag-search":focus?"search":"idle";
    ctx.save();ctx.globalAlpha=alpha;
    drawActor(x,635,action,false);
    ctx.restore();
    if(mia)drawActor(kind==="reveal"?445:Math.max(95,x-145),635,kind==="reveal"?"reveal":"idle",true);
    if(key==="held"&&kind!=="pocket")drawKey(x+27,660,.55);
    if(kind==="pocket"&&key==="held")drawKey(x+27-9*progress,660+14*progress,.55);
  }
  // Only the phrase currently illustrated gets a case label. Recaps do not reset the key.
  if(focus){
    ctx.save();ctx.globalAlpha=alpha;
    rect(33,725,934,118,"#fffaf0");
    text(focus.label,500,focus.case?775:801,56,"#263a3d",880);
    if(focus.case)text((focus.case==="Dativ"?"Wo? · ":"Wohin? · ")+focus.case,500,827,34,"#426b66");
    ctx.restore();
  }else if(kind==="reveal"||kind==="jacket-reveal"||kind==="celebrate"||kind==="pickup"||kind==="jacket"){
    rect(33,735,934,92,"#fffaf0");text(kind==="jacket"?"die Jacke anziehen":kind==="pickup"?"den Schlüssel nehmen":"Schlüssel gefunden!",500,795,36);
  }
}
