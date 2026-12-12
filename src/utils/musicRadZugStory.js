// Shared transport story: use confirmed line cues when available; otherwise
// use an explicitly illustrative loop driven by the existing media clock.
export function isRadZugTrack({title="",objectKey=""}={}){
 return /^mit dem rad,?\s*mit dem zug[.!]?$/i.test(title.trim())||
 /^music\/a2\/day-11\/Mit dem Rad, mit dem Zug\.mp3$/i.test(objectKey) ||
 /^fahrrad zur schule[.!]?$/i.test(title.trim()) ||
 /^music\/a2\/day-\d+\/Fahrrad zur Schule\.mp3$/i.test(objectKey);
}
export function transportBeat(line="",previous="bike"){
 const v=line.toLowerCase();
 if(/fahrkarte/.test(v))return "ticket";
 if(/bahnhof.*wart|steige aus/.test(v))return "arrival";
 if(/am nachmittag|steige ein|häuser.*vorbei|schaue raus/.test(v))return "train";
 if(/am morgen.*rad|wind ist frisch|sonne scheint/.test(v))return "bike";
 if(/rad.*zug/.test(v))return previous==="train"||previous==="arrival"?"train":"bike";
 return previous;
}
export function illustrativeTransportBeat(time=0){
 const t=((Math.max(0,time)%36)+36)%36;
 return t<12?"bike":t<16?"ticket":t<30?"train":"arrival";
}
export const TRANSPORT_LABELS={bike:"mit dem Rad",ticket:"eine Fahrkarte kaufen",train:"mit dem Zug",arrival:"am Bahnhof"};
export function drawRadZug(ctx,mode,time,drawActor,backdrop=()=>false){
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const circle=(x,y,r,c)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
 const line=(x,y,a,b,c,w=5)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
 const text=(s,x,y,size=30,c="#20394b")=>{ctx.fillStyle=c;ctx.font="bold "+size+"px sans-serif";ctx.textAlign="center";ctx.fillText(s,x,y,940);};
 const illustrated=mode!=="train" && backdrop(mode==="bike"?"community":"station");
 if(!illustrated){
 rect(0,0,1000,1000,"#b6e0e6");circle(805,145,65,"#fce4a5");
 const moving=mode==="bike"||mode==="train";
 for(let i=0;i<10;i++){
  const x=((i*145-(moving?time*(mode==="bike"?38:105):0))%1450+1450)%1450-170;
  const h=160+(i%4)*48;
  rect(x,610-h,120,h,["#789da8","#a0b5b1","#d3b19b","#8a9fab"][i%4]);
  for(let j=0;j<3;j++)rect(x+15+j*30,630-h,17,24,"#d9ecdf");
 }
 rect(0,610,1000,390,"#a5c49e");
 }
 if(mode==="bike"){
  rect(0,720,1000,130,"#637684");
  for(let i=0;i<10;i++){const x=((i*125-time*80)%1250+1250)%1250-125;rect(x,786,58,7,"#f3e6be");}
  const aspect=ctx.canvas.width/ctx.canvas.height;
  const unit=Math.min(1.23,aspect*1.35);
  ctx.save();
  ctx.translate(515,520);ctx.scale(unit/aspect,unit);ctx.translate(-515,-520);
  const a=350,b=650,y=690,r=95;
  for(const x of [a,b]){
   circle(x,y,r,"#243c48");circle(x,y,r-13,"#c5d9d2");
   for(let j=0;j<8;j++){const angle=time*4+j*Math.PI/4;line(x,y,x+Math.cos(angle)*(r-16),y+Math.sin(angle)*(r-16),"#738f91",3);}
  }
  line(a,y,500,545,"#187b71",17);line(500,545,b,y,"#187b71",17);line(a,y,550,y,"#187b71",17);line(550,y,500,545,"#187b71",17);line(550,y,b,y,"#187b71",17);
  line(500,545,475,505,"#263e4a",13);line(450,505,505,505,"#263e4a",13);line(650,690,620,480,"#263e4a",12);line(620,480,585,480,"#263e4a",12);
  const p=time*4;line(550,690,550+Math.cos(p)*36,690+Math.sin(p)*36,"#263e4a",8);
  ctx.restore();
  drawActor(515,520,"cycle",false);
 }else if(mode==="train"){
  rect(0,0,1000,700,"#d4e1df");rect(65,100,870,455,"#476c77");
  ctx.save();ctx.beginPath();ctx.rect(85,120,830,415);ctx.clip();
  rect(85,120,830,415,"#b9e0e5");
  for(let i=0;i<12;i++){const x=((i*120-time*135)%1440+1440)%1440-120;rect(x,300+(i%3)*45,92,240,"#75989e");rect(x+12,320+(i%3)*45,24,33,"#e4e0bc");}
  ctx.restore();
  for(let i=0;i<4;i++)rect(120+((time*85+i*204)%750),120,26,415,"#fff8e431");
  rect(495,100,12,455,"#476c77");rect(0,690,1000,310,"#819c9b");
  rect(600,515,300,190,"#416d7d");rect(580,650,330,55,"#6c96a0");
  drawActor(720,590,"ride",false);
 }else{
  if(!illustrated)rect(0,650,1000,350,"#bdc8c4");rect(70,180,860,35,"#476575");
  rect(100,220,20,430,"#476575");rect(880,220,20,430,"#476575");
  rect(365,245,270,65,"#305d72");text("Bahnhof",500,290,39,"#fff");
  if(mode==="ticket"){
   rect(260,345,225,305,"#456d79");rect(286,375,173,112,"#b7d9db");text("Fahrkarte",373,435,25);
   rect(320,535,100,15,"#243d47");rect(338,555,78,44,"#fff5d5");
   drawActor(560,620,"work",false);
  }else{
   rect(0,735,1000,16,"#677f84");rect(0,820,1000,16,"#677f84");
   rect(60,365,365,225,"#d9e5e2");rect(80,390,320,95,"#567c8b");rect(65,510,355,22,"#29837e");
   circle(140,603,30,"#314953");circle(350,603,30,"#314953");
   drawActor(560,620,"greet",false);drawActor(765,620,"greet",true);
  }
 }
 rect(36,850,928,100,"#fffaf0");text(TRANSPORT_LABELS[mode]||TRANSPORT_LABELS.bike,500,912,43);
}
