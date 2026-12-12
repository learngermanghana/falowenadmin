// Recording-specific vocabulary storyboard. No guessed timestamps or remote assets.
export const interviewSongKey = "music/a2/day-13/Am Montag fange ich an.mp3";
export function isInterviewSong({title="",objectKey=""}={}) {
  return objectKey ? objectKey === interviewSongKey :
    String(title).normalize("NFC").trim().toLowerCase() === "am montag fange ich an";
}
const rules = [
  ["monday","Montag",/\bmontag\b/iu],
  ["bus","Bus",/\bbus(?:se|sen|ses)?\b/iu],
  ["offer","Arbeitsvertrag",/\barbeitsvertr(?:ag|äge)(?:s|es|en)?\b|\bvertrag\b/iu],
  ["offer","Zusage",/\b(?:zusage|zugesagt|eingestellt)\b/iu],
  ["prepare","Lebenslauf",/\blebensl(?:auf|äufe)(?:s|es|en)?\b/iu],
  ["prepare","Bewerbung",/\bbewerbung(?:en)?\b|\bbewarb\b|\bbeworben\b/iu],
  ["prepare","Zeugnis",/\bzeugnis(?:se|sen|ses)?\b|\bunterlagen\b/iu],
  ["interview","Vorstellungsgespräch",/\b(?:vorstellungs)?gespräch(?:e|en|s)?\b/iu],
  ["interview","Frage",/\bfrag(?:e|en|te|ten|t)\b/iu],
  ["interview","Antwort",/\bantwort(?:en|ete|ete[n]?|et)?\b/iu],
  ["interview","Chef / Chefin",/\bchef(?:in|s|innen)?\b/iu],
  ["interview","Hände schütteln",/\bhand\b.*\bschüttel\p{L}*|\bschüttel\p{L}*.*\bhand\b/iu],
  ["experience","Erfahrung",/\b(?:berufs)?erfahrung(?:en)?\b/iu],
  ["experience","Ausbildung",/\bausbildung(?:en)?\b|\bpraktikum\b/iu],
  ["experience","Kunden",/\bkunden?\b|\bkundin(?:nen)?\b/iu],
  ["experience","Team",/\bteam(?:s|fähig|arbeit)?\b|\bkolleg(?:e|en|in|innen)\b/iu],
  ["duties","Aufgaben",/\baufgabe[n]?\b|\bverantwortung\b/iu],
  ["duties","Arbeitszeit",/\barbeitszeit(?:en)?\b/iu],
  ["arrival","Firma",/\bfirma\b|\bunternehmen\b/iu],
  ["arrival","Büro",/\bbüro[s]?\b/iu],
  ["prepare","Termin",/\btermin(?:e|en|s)?\b/iu],
  ["home","zu Hause",/\b(?:zu|nach)\s+hause\b/iu],
  ["home","Telefon",/\btelefon\b|\banruf\b|\brief\b.*\ban\b/iu],
  ["home","Wecker",/\bwecker\b|\baufgestanden\b|\bstand\b.*\bauf\b/iu],
  ["prepare","Hemd",/\bhemd(?:en|es|s)?\b|\banzug\b/iu],
  ["experience","Stärken",/\bstärken\b|\b(?:zuverlässig|pünktlich|motiviert|organisiert)\b/iu],
  ["duties","Arbeit",/\barbeit\b|\barbeiten\b|\bstelle\b|\bjob\b/iu],
];
const modal = /\b(?:konnte(?:st|n|t)?|musste(?:st|n|t)?|wollte(?:st|n|t)?)\b/iu;
export function interviewStep(line="",previous="prepare") {
  const text=String(line).normalize("NFC");
  // Choose scene by strongest literal cue; keep the last location on connective lines.
  const found=rules.flatMap(([stage,label,pattern])=>{
    const match=pattern.exec(text);
    return match ? [{stage,label:match[0],canonical:label}] : [];
  });
  const primary=found[0];
  const m=modal.exec(text);
  const labels=[...new Set([...found.map(x=>x.label),...(m?[m[0]]:[])])].slice(0,3);
  const stage=primary?.stage || previous;
  return {stage,labels,modal:m?.[0]||"",action:stage==="bus"?"ride":stage==="interview"?"talk":stage==="prepare"?"write":stage==="arrival"?"walk":stage==="offer"?"greet":stage==="monday"||stage==="duties"?"work":"idle"};
}

// Coordinates use the shared 1000-square story space. Text and characters
// compensate for the canvas aspect ratio. The bottom lyric strip stays clear.
export function drawInterviewStory(ctx,beat,time,aspect,actor,backdrop=()=>false) {
  const {stage="prepare",labels=[],action="idle"}=beat||{};
  const R=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
  const O=(x,y,rx,ry,c)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
  const L=(x,y,X,Y,c,w=8)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
  const T=(s,x,y,size=42,c="#22394c",max=850)=>{ctx.save();ctx.translate(x,y);ctx.scale(1/aspect,1);ctx.fillStyle=c;ctx.font="bold "+size+"px sans-serif";ctx.textAlign="center";ctx.fillText(s,0,0,max*aspect);ctx.restore();};
  const navy="#263f55",blue="#5089a9",paper="#fff9ed",gold="#e6b45d",green="#438c78";
  const doc=(x,y,w=190,h=190,heading="")=>{
    R(x+9,y+10,w,h,"#b1bfc3");R(x,y,w,h,paper);
    if(heading)T(heading,x+w/2,y+38,30,navy,w-15);
    for(let i=0;i<4;i++)R(x+22,y+55+i*24,w-45-(i%2)*25,7,"#a6b8bd");
  };
  const conversation=["interview","experience","duties","offer"].includes(stage);
  const question=labels.some(v=>/frag/i.test(v));
  const pair=()=>{
    actor(298,503,question?"seated-listen":"seated-talk");
    actor(702,503,question?"seated-talk":"seated-listen",true);
  };
  const desk=()=>{
    if(conversation){
      R(334,553,332,24,"#ad7149");R(334,553,332,5,"#ffd39c");
      R(362,577,18,164,"#633f32");R(620,577,18,164,"#633f32");
      R(379,577,241,53,"#895338");
      return;
    }
    R(95,630,810,54,"#905842");R(95,630,810,10,"#f6c98c");R(104,684,791,8,"#38202d33");R(125,684,35,94,"#705e56");R(840,684,35,94,"#705e56");};
  const office=()=>{R(0,0,1000,650,"#e2ecea");R(0,650,1000,350,"#9bb1b3");R(95,175,340,240,"#adcdd9");L(265,175,265,415,paper,12);L(95,295,435,295,paper,12);R(805,300,100,275,"#8ca9a7");for(let i=0;i<3;i++)R(815,325+i*72,80,8,paper);};
  if(stage!=="bus" && stage!=="arrival" && !backdrop(stage==="prepare"||stage==="home"?"home":"meetingRoom"))office();
  if(stage==="bus"){
    R(0,0,1000,1000,"#d1e0e0");R(50,165,900,320,"#b7dce6");
    for(let i=0;i<8;i++){const x=((i*160-time*85)%1280+1280)%1280-160;R(x,285+(i%3)*30,110,200-(i%3)*30,"#85a7ac");}
    for(let i=0;i<8;i++){
      const x=((i*160-time*85)%1280+1280)%1280-160;
      for(let j=0;j<3;j++)R(x+9+j*31,311+i%3*30,18,39,j%2?paper:"#467383");
    }
    R(50,470,900,18,navy);for(const x of [50,350,650,935])R(x,165,15,320,navy);
    R(0,565,1000,435,"#839ba0");R(430,510,410,230,blue);R(440,520,390,32,"#83b3ca");R(100,170,12,580,gold);
    actor(640,580,"ride");T("BUS",160,545,43,navy,200);
  } else if(stage==="arrival"){
    if(!backdrop("community")){R(0,0,1000,1000,"#d6e8ed");R(0,720,1000,280,"#99adae");}
    R(215,175,580,545,navy);R(242,205,526,515,"#82abbf");
    for(let x=265;x<740;x+=110)for(let y=260;y<520;y+=100)R(x,y,84,64,"#d8eef0");
    R(435,540,130,180,navy);T("FIRMA",505,240,46,navy,300);
    actor(320+Math.sin(time*.7)*25,600,"walk");
  } else if(stage==="monday"){
    R(115,200,370,345,paper);R(115,200,370,62,blue);
    T("Montag",300,245,48,paper,345);
    for(let i=0;i<7;i++)for(let j=0;j<4;j++)R(135+i*48,286+j*48,35,32,i===0&&j===0?green:"#d0dedc");
    actor(725,550,"work");desk();
    R(580,545,170,85,navy);R(590,555,150,65,"#aad4df");
  } else if(stage==="prepare"||stage==="home"){
    actor(700,540,stage==="prepare"?"write":labels.some(v=>/telefon|anruf|rief/i.test(v))?"call":action);desk();doc(130,370,240,245,labels.some(v=>/lebenslauf/i.test(v))?"Lebenslauf":"");
    if(labels.some(v=>/telefon|anruf|rief/i.test(v))){R(410,365,92,185,navy);R(420,379,72,140,"#9acdd5");O(456,530,8,8,paper);}
    if(labels.some(v=>/wecker|aufgestanden|stand/i.test(v))){O(445,400,60,100,navy);O(445,400,49,85,paper);L(445,400,445,345,navy,8);L(445,400,480,415,navy,8);}
    if(labels.some(v=>/hemd|anzug/i.test(v))){R(420,450,110,130,blue);L(475,450,475,580,paper,8);L(420,450,475,480,paper,8);L(530,450,475,480,paper,8);}
  } else if(stage==="experience"||stage==="duties"){
    pair();desk();
    R(435,431,130,112,navy);R(444,440,112,93,"#abd4df");R(425,543,150,10,navy);
    if(labels.some(v=>/aufgabe|verantwortung/i.test(v))){doc(43,365,118,178);for(let i=0;i<3;i++)L(50,420+i*24,60,429+i*24,green,5);}
    if(labels.some(v=>/arbeitszeit/i.test(v))){O(510,275,54,90,navy);O(510,275,45,74,paper);L(510,275,510,225,navy,6);L(510,275,540,295,navy,6);}
  } else {
    pair();
    desk();
    if(stage==="offer"){
      doc(419,334,162,219,labels.some(v=>/vertrag/i.test(v))?"Vertrag":"");
      L(435,516,565,516,green,5);L(470,509,505,494,green,5);
    } else {
      doc(443,399,115,154);
      if(labels.some(v=>/frag/i.test(v))) {O(540,277,50,60,paper);T("?",540,303,72,navy,92);}
      if(labels.some(v=>/antwort/i.test(v))) {O(460,277,50,60,paper);T("…",460,288,64,navy,92);}
    }
  }
  if(labels.length){
    R(80,698,840,65,navy);R(80,698,7,65,gold);
    T(labels.join(" · "),500,743,42,paper,810);
  }
}
