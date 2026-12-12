// A1 Day 9: original vector scene, driven by the existing lyric clock.
const normalized = value => String(value || "").normalize("NFC").toLowerCase();
export function isDogCasesSong({title="",objectKey=""}={}){
  return /\bich sehe den hund\b/u.test(normalized(title)) ||
    /(?:^|\/)music\/a1\/day-09\/ich sehe den hund[^/]*\.mp3$/u.test(normalized(objectKey));
}
const initial={dogX:710,ball:"hidden",woman:false};
export function dogCasesStep(line,previous=initial){
  const v=normalized(line);
  const after={...previous};
  let action="idle", label="";
  if(/im garten steht ein hund/.test(v)){Object.assign(after,initial);label="ein Hund · Nominativ";}
  else if(/der hund.*klein.*braun/.test(v)){label="der Hund · Nominativ";}
  else if(/ich sehe den hund|wen sehe ich|den kleinen hund/.test(v)){label=/kleinen/.test(v)?"den kleinen Hund · Akkusativ":"den Hund · Akkusativ";}
  else if(/wer ist da|der hund ist da/.test(v)){label="der Hund · Nominativ";}
  if(/läuft schnell zu mir/.test(v)){after.dogX=420;action="approach";}
  if(/mit mir spielen/.test(v))action="play";
  if(/eine frau.*haus/.test(v)){after.woman=true;action="woman";label="eine Frau · Nominativ";}
  if(/sie hat einen roten ball/.test(v)){after.woman=true;after.ball="woman";label="einen roten Ball · Akkusativ";}
  if(/nehme den ball/.test(v)){after.ball="lead";action="take";label="den Ball · Akkusativ";}
  if(/werfe den ball/.test(v)){after.ball="grass";action="throw";label="den Ball · Akkusativ";}
  if(/hund.*nach hause/.test(v)){after.dogX=790;action="home";}
  if(/winke/.test(v))action="wave";
  if(/falowen.*sätze/.test(v))action="learn";
  return {before:previous,after,action,label};
}
const mix=(a,b,p)=>a+(b-a)*p;
export function dogCasesFrame(step,progress){
  const {before,after,action,label}=step||dogCasesStep("");
  const p=Math.max(0,Math.min(1,Number(progress)||0));
  const pos={woman:[805,615],lead:[342,615],grass:[615,790]};
  const dest=pos[after.ball];
  const source=pos[before.ball]||dest;
  const ball=dest&&[mix(source[0],dest[0],p),mix(source[1],dest[1],p)-(action==="throw"?195*4*p*(1-p):0)];
  return {dogX:mix(before.dogX,after.dogX,p),ball,woman:after.woman,womanX:action==="woman"?mix(890,765,p):765,action,label,progress:p};
}
export function drawDogCasesGarden(ctx,step,time,beatStart,beatEnd,aspect,actor,backdrop=()=>false){
  const duration=Number.isFinite(beatEnd)&&beatEnd>beatStart?beatEnd-beatStart:2;
  const elapsed=Math.max(0,time-(beatStart??0));
  const f=dogCasesFrame(step,Math.min(1,elapsed/duration));
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
  const oval=(x,y,rx,ry,c,angle=0)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
  const stroke=(pts,c,width)=>{ctx.beginPath();ctx.moveTo(...pts[0]);for(const pt of pts.slice(1))ctx.lineTo(...pt);ctx.strokeStyle=c;ctx.lineWidth=width;ctx.lineCap="round";ctx.lineJoin="round";ctx.stroke();};
  const garden=backdrop("garden");
  if(!garden){
  const sky=ctx.createLinearGradient(0,0,0,690);sky.addColorStop(0,"#9bd2e6");sky.addColorStop(1,"#edf3cb");rect(0,0,1000,690,sky);
  }
  oval(170,220,46/aspect,46,"#fff1b3");
  for(const [x,y] of [[110,310],[430,230],[560,340]]){
    const drift=x+24*Math.sin(time*.21+x);
    oval(drift,y,65,23,"#f9f8e8");oval(drift+35,y-14,42,29,"#f9f8e8");
  }
  if(!garden){
  oval(80,675,400,225,"#8cbd83");oval(585,690,450,205,"#99c58b");
  rect(0,650,1000,350,"#86b86a");
  // Garden fence, house and a path; the camera stays fixed.
  for(let x=8;x<605;x+=55){rect(x,505,15,157,"#e6d6ad");}
  rect(0,545,610,18,"#f0dfb7");rect(0,610,610,17,"#f0dfb7");
  }
  rect(710,365,250,292,"#eac5a1");ctx.beginPath();ctx.moveTo(682,378);ctx.lineTo(835,235);ctx.lineTo(985,378);ctx.closePath();ctx.fillStyle="#a55f4c";ctx.fill();
  rect(805,473,84,184,"#79524b");oval(875,572,4/aspect,4,"#e7bd70");
  rect(735,425,53,80,"#7ab2ca");rect(910,425,30,80,"#7ab2ca");
  ctx.beginPath();ctx.moveTo(805,657);ctx.lineTo(889,657);ctx.lineTo(995,1000);ctx.lineTo(575,1000);ctx.closePath();ctx.fillStyle="#e5cd9d";ctx.fill();
  for(let i=0;i<26;i++){const x=(i*157+32)%1000,y=675+(i*47)%310;if(x>640&&x<950)continue;stroke([[x,y],[x-3,y-15],[x+8,y-7]],"#5d9550",3);}
  oval(270,783,73/aspect,11,"#34443344");
  if(f.woman)oval(f.womanX,738,70/aspect,10,"#34443344");
  actor(270,610,f.action==="wave"?"greet":f.action==="throw"?"throw":f.action==="take"?"talk":"idle",false);
  if(f.woman)actor(f.womanX,565,f.action==="woman"&&f.progress<.95?"walk":"idle",true);
  // One consistent small brown dog: articulated tail, paws, ears and collar.
  const running=(f.action==="approach"||f.action==="home")&&f.progress<.98;
  const playful=f.action==="play";
  const direction=f.action==="home"?-1:1;
  oval(f.dogX,821,91/aspect,17,"rgba(38,60,40,.22)");
  ctx.save();ctx.translate(f.dogX,766-(running||playful?Math.abs(Math.sin(time*9))*12:0));ctx.scale(direction/aspect,1);
  const stride=running?Math.sin(time*13)*20:playful?Math.sin(time*6)*5:0;
  stroke([[51,-13],[83,-26],[91,-54+Math.sin(time*9)*19]],"#734629",15);
  for(const [x,phase] of [[-30,1],[32,-1],[-12,-1],[49,1]])stroke([[x,5],[x+phase*stride,41],[x-7+phase*stride,45]],"#84522f",14);
  oval(5,-11,58,30,"#9e653c");oval(15,-22,42,19,"#b77b4c");
  oval(-48,-43,33,32,"#b77b4c");oval(-34,-45,14,29,"#734629",-.25);
  oval(-72,-33,23,15,"#d5a273");oval(-89,-38,9,7,"#382c29");
  oval(-59,-51,5,5,"#302923");oval(-60,-53,1.5,1.5,"#fff");
  stroke([[-35,-25],[-31,-4]],"#447d87",8);oval(-31,-7,5,5,"#e9b652");
  ctx.restore();
  if(f.ball){const [x,y]=f.ball;oval(x,y,20/aspect,20,"#ce3d42");oval(x-5/aspect,y-6,6/aspect,6,"#f98b83");}
  if(f.label){
    rect(110,164,780,86,"rgba(255,255,255,.93)");ctx.fillStyle=f.label.includes("Akkusativ")?"#9a3e32":"#1d665a";ctx.textAlign="center";
    ctx.save();ctx.translate(500,218);ctx.scale(1/aspect,1);ctx.font="bold 35px sans-serif";ctx.fillText(f.label,0,0,730*aspect);ctx.restore();
  }
}
