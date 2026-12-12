// Deterministic, lyric-clock driven teaching scene. No new media or cloud jobs.
const normalize = text => String(text || "").normalize("NFC").toLowerCase();
export function isDirectionsSong({title="",topic="",objectKey=""}={}){
  return /wo ist der bahnhof|anweisungen und wegbeschreibung|imperativ mit sie|directions.imperative/i.test(title+" "+topic)
    || /(?:^|\/)music\/a1\/day-17\/[^/]*bahnhof/i.test(objectKey);
}
const signs=[
  ["smoking","Rauchen",/rauch/],["phone","Handys",/handy|telefon/],
  ["photo","Fotografieren",/fotograf|foto/],["dog","Hunde",/hund/],
  ["parking","Parken",/park(?:en|platz|t)/],["entry","Einfahrt",/einfahrt|hineinfahr/]
];
export function directionInstruction(line){
  const v=normalize(line);
  const permission=/verboten|nicht erlaubt|darf\s+(?:\w+\s+){0,4}(?:nicht|kein\w*)|dürfen\s+(?:\w+\s+){0,4}(?:nicht|kein\w*)|bitte.*nicht/.test(v)?"forbidden":/erlaubt|\bdarf\b|\bdürfen\b/.test(v)&&!v.includes("?")?"allowed":"";
  const sign=permission&&signs.find(([, ,pattern])=>pattern.test(v));
  if(sign)return {kind:permission,sign:sign[0],label:sign[1]+(permission==="forbidden"?" verboten":" erlaubt")};
  if(/links ist|rechts ist|linken seite|rechten seite/.test(v))return {kind:"landmarks",label:"links · rechts"};
  if(/geradeaus.*(?:dann|und).*rechts/.test(v))return {kind:"straight-right",label:"geradeaus → rechts"};
  if(/geradeaus.*(?:dann|und).*links/.test(v))return {kind:"straight-left",label:"geradeaus → links"};
  if(/(?:bieg|abbieg|geh|fahr|lauf|wend).*\blinks\b|\bnach links\b/.test(v))return {kind:"left",label:"links"};
  if(/(?:bieg|abbieg|geh|fahr|lauf|wend).*\brechts\b|\bnach rechts\b/.test(v))return {kind:"right",label:"rechts"};
  if(/überquer|ueberquer|über die straße/.test(v))return {kind:"cross",label:"die Straße überqueren"};
  if(/geradeaus/.test(v))return {kind:"straight",label:"geradeaus"};
  if(/ampel/.test(v))return {kind:/stehen|wart|halt/.test(v)?"wait":"traffic",label:"die Ampel"};
  if(/rathaus/.test(v))return {kind:"townhall",label:"das Rathaus"};
  if(/bäckerei|baeckerei/.test(v))return {kind:"bakery",label:"die Bäckerei"};
  if(/bahnhof/.test(v))return {kind:/\b(?:am bahnhof|dort an|zum bahnhof angekommen)\b/.test(v)?"arrive":"station",label:"der Bahnhof"};
  if(/steige.*ein|zug.*pünktlich|zug.*um drei|große uhr/.test(v))return {kind:"arrive",label:"der Bahnhof"};
  if(/frau|entschuldigung|weg gezeigt/.test(v))return {kind:"ask",label:"nach dem Weg fragen"};
  if(/komme.*dort an/.test(v))return {kind:"arrive",label:"der Bahnhof"};
  return null;
}
// Town map coordinates: the walker starts below the junction, then turns right.
const startPoint=[260,610];
const targets={townhall:startPoint,ask:startPoint,straight:[260,380],traffic:[260,330],wait:[260,330],
  right:[485,330],"straight-right":[485,330],left:[100,330],"straight-left":[100,330],cross:[260,235],
  bakery:[610,330],arrive:[790,330]};
export function directionRouteStep(line,previous=startPoint){
  const instruction=directionInstruction(line);
  const end=targets[instruction?.kind] || previous;
  // A compound instruction follows the junction rather than cutting diagonally.
  const via=instruction?.kind?.startsWith("straight-")?[previous[0],330]:
    previous[0]!==end[0]&&previous[1]!==end[1]?[previous[0],end[1]]:null;
  return {instruction,from:previous,to:end,via};
}
export function directionPosition(route,progress){
  const p=Math.max(0,Math.min(1,Number(progress)||0));
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  if(!route)return startPoint;
  if(!route.via)return mix(route.from,route.to,p);
  const a=Math.hypot(route.via[0]-route.from[0],route.via[1]-route.from[1]);
  const b=Math.hypot(route.to[0]-route.via[0],route.to[1]-route.via[1]);
  if(!a||!b)return mix(route.from,route.to,p);
  const split=a/(a+b);
  return p<split?mix(route.from,route.via,p/split):mix(route.via,route.to,(p-split)/(1-split));
}
export function drawDirectionsTown(ctx,route,time,start,end,drawActor,backdrop=()=>false){
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
  const line=(x,y,x2,y2,c,w=5)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();};
  const circle=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();};
  const text=(s,x,y,size=26,c="#243945")=>{ctx.fillStyle=c;ctx.font="bold "+size+"px sans-serif";ctx.textAlign="center";ctx.fillText(s,x,y);};
  const instruction=route?.instruction;
  const duration=Number.isFinite(end)&&end>start?end-start:2.5;
  const p=Math.max(0,Math.min(1,(time-(Number.isFinite(start)?start:time))/duration));
  const [x,y]=directionPosition(route,p);
  if(!backdrop("townPlan"))rect(0,0,1000,1000,"#c8ddc1");
  // Wide streets, sidewalks and a marked pedestrian crossing.
  rect(195,0,130,760,"#e8dfcc");rect(215,0,90,760,"#637784");
  rect(0,265,1000,130,"#e8dfcc");rect(0,285,1000,90,"#637784");
  for(let i=0;i<1000;i+=60)rect(i,327,34,5,"#e4e2d8");
  for(let i=0;i<760;i+=60)if(i<265||i>395)rect(257,i,5,34,"#e4e2d8");
  for(let i=0;i<6;i++)rect(218+i*14,228,8,34,"#fffaf0");
  const building=(x,y,w,h,name,color)=>{
    rect(x+6,y+9,w,h,"#9baa98");rect(x,y,w,h,color);
    rect(x-5,y-10,w+10,23,"#72584f");rect(x-5,y-10,w+10,4,"#cc835c");
    for(let i=0;i<3;i++)rect(x+13+i*(w-20)/3,y+23,23,25,"#d9f1f2");
    rect(x+w/2-13,y+h-43,26,43,"#725b49");
    text(name,x+w/2,y+h+28,24);
  };
  building(22,460,158,110,"Rathaus","#e3c4a3");
  building(525,118,146,103,"Bäckerei","#efd0a1");
  building(720,118,180,103,"Bahnhof","#d5c0b5");
  building(720,450,160,102,"Bank","#c9d4dd");
  rect(20,70,150,132,"#92b978");for(let i=0;i<4;i++)circle(48+i%2*82,99+Math.floor(i/2)*65,20,"#4c8054");text("Park",95,229,24);
  // Supplementary lesson signs are scenery, not asserted to be sung lyrics.
  rect(903,115,65,61,"#2466ad");text("P",935,158,43,"#fff");
  text("Parken erlaubt",920,198,17);
  circle(905,248,25,"#c93439");circle(905,248,19,"#fff");
  rect(891,246,28,5,"#333");line(891,234,919,262,"#c93439",5);
  text("Rauchen verboten",905,281,16);
  // Traffic lights switch only during a crossing; the wait beat stays red.
  rect(327,227,12,72,"#3b4d51");rect(313,182,40,72,"#35434d");
  circle(333,201,12,instruction?.kind==="cross"?"#6c4141":"#ed5854");
  circle(333,235,12,instruction?.kind==="cross"?"#53d27c":"#38684a");
  if(route&&instruction&&!["forbidden","allowed"].includes(instruction.kind)){
    const points=[route.from,...(route.via?[route.via]:[]),route.to];
    ctx.save();ctx.setLineDash([12,8]);for(let i=1;i<points.length;i++)line(...points[i-1],...points[i],"#fff0a1",10);ctx.restore();
    if(route.from.some((v,i)=>v!==route.to[i])){
      const a=points[points.length-2],b=route.to,angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
      if(a.some((v,i)=>v!==b[i]))for(const d of [-.55,.55])line(b[0],b[1],b[0]-24*Math.cos(angle+d),b[1]-24*Math.sin(angle+d),"#fff0a1",7);
    }
  }
  circle(x,y,22,"#fff");circle(x,y,15,"#17674f");
  rect(0,695,1000,305,"#e8f0e5");
  const moving=route&&route.from.some((v,i)=>v!==route.to[i])&&p<1;
  drawActor(moving?"walk":instruction?.kind==="forbidden"?"stop":instruction?.kind==="ask"?"talk":"idle");
  if(instruction){
    const sign=["forbidden","allowed"].includes(instruction.kind);
    rect(35,624,460,102,"#fffaf0");
    if(sign){
      circle(100,675,39,instruction.kind==="forbidden"?"#c93439":"#2466ad");
      circle(100,675,31,instruction.kind==="forbidden"?"#fff":"#2466ad");
      const symbols={smoking:"🚬",phone:"☎",photo:"📷",dog:"🐕",parking:"P",entry:"–"};
      text(symbols[instruction.sign]||"!",100,689,38,instruction.kind==="allowed"?"white":"#29323b");
      if(instruction.kind==="forbidden")line(75,650,125,700,"#c93439",8);
      text(instruction.label,295,684,25);
    }else text(instruction.label,263,684,30);
  }
}
