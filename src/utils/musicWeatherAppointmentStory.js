// Weather and appointment story: deterministic lyric-time state, no external media.
const normalize = s => String(s||"").normalize("NFC").toLowerCase();
export function isWeatherAppointmentSong({title="",topic="",objectKey=""}={}){
  return /bina,?\s*tut mir leid/i.test(title+" "+topic)
    || /(?:^|\/)music\/a1\/day-21\/[^/]*bina[^/]*tut mir leid/i.test(objectKey);
}
export const WEEKDAYS=["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"];
export function weatherInstruction(line=""){
  const v=normalize(line);
  const weekday=WEEKDAYS.find(day=>new RegExp("\\b"+day.toLowerCase()+"\\b","u").test(v));
  const hope=/hoffentlich|ich hoffe|wünsche/.test(v);
  let weather=null,label="";
  if(/regen|regnet|regnerisch/.test(v)){weather="rain";label="Es regnet.";}
  else if(/schnee|schneit/.test(v)){weather="snow";label="Es schneit.";}
  else if(/windig|wind weht|sturm/.test(v)){weather="wind";label="Es ist windig.";}
  else if(/himmel.*grau|bewölkt|wolken/.test(v)){weather="cloud";label="Der Himmel ist grau.";}
  else if(/kein sonnenlicht/.test(v)){label="Kein Sonnenlicht";}
  else if(/wetter.*nicht gut|schlechtes wetter/.test(v)){label="Das Wetter ist nicht gut.";}
  else if(/sonne scheint|sonnig|wetter.*gut/.test(v)){weather="sun";label=hope?"Hoffentlich ist das Wetter gut.":"Das Wetter ist gut.";}
  if(weekday)label="am "+weekday;
  let kind="idle";
  if(/ruf\w*.*\ban\b|anrufen|telefonier/.test(v))kind="call";
  else if(/bina sagt|ist okay/.test(v))kind="reply";
  else if(weekday)kind="appointment";
  else if(/tut mir leid|keine zeit|heute nicht/.test(v))kind="cancel";
  else if(/bleibe.*zu haus/.test(v))kind="stay";
  else if(hope)kind="hope";
  else if(/freu mich/.test(v))kind="relief";
  else if(weather||label)kind="weather";
  else if(/treffe ich bina/.test(v))kind="plan";
  return {kind,weather,weekday,label,hope};
}
export function weatherAppointmentStep(line,previous={}){
  const instruction=weatherInstruction(line);
  const before={weather:"cloud",call:"none",weekday:null,mood:"neutral",...previous};
  const after={...before};
  const {kind,weather,weekday,hope}=instruction;
  // A hope for sunshine is not a change in the actual weather.
  if(weather&&!hope)after.weather=weather;
  if(kind==="call"){after.call="calling";after.mood="worried";}
  if(kind==="reply"&&before.call==="calling"){after.call="answered";after.mood="relaxed";}
  if(kind==="cancel")after.mood=before.weekday?"relaxed":"sad";
  if(kind==="appointment"){after.weekday=weekday;after.call="ended";after.mood="happy";}
  if(kind==="relief"||kind==="hope")after.mood="happy";
  return {instruction,before,after};
}
export function weatherAppointmentFrame(step,progress){
  const p=Math.max(0,Math.min(1,Number(progress)||0));
  if(!step)return {weather:"cloud",call:"none",weekday:null,mood:"neutral",kind:"idle",label:"",hope:false,p};
  return {...step.after,...step.instruction,weather:step.after.weather,weekday:step.after.weekday,p};
}
export function drawWeatherAppointment(ctx,step,time,start,end,drawActor,backdrop=()=>false){
  const duration=Number.isFinite(end)&&end>start?end-start:3;
  const f=weatherAppointmentFrame(step,(time-(Number.isFinite(start)?start:time))/duration);
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
  const oval=(x,y,rx,ry,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();};
  const line=(x,y,x2,y2,c,w=5)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();};
  const text=(s,x,y,size=30,c="#243c48",max=950)=>{ctx.fillStyle=c;ctx.font="bold "+size+"px sans-serif";ctx.textAlign="center";ctx.fillText(s,x,y,max);};
  function sky(x,y,w,h,weather){
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
    const sunny=weather==="sun";
    rect(x,y,w,h,sunny?"#a9dce9":weather==="snow"?"#c7d9e1":"#8395a4");
    if(sunny){oval(x+w*.76,y+h*.24,w*.08,w*.08,"#fce099");}
    for(let i=0;i<4;i++){
      const cx=x+((i*.29+time*.009)%1)*w;
      const cy=y+h*(.19+(i%2)*.16);
      oval(cx,cy,w*.12,h*.085,sunny?"#f6f5ed":"#596c7c");
      oval(cx+w*.07,cy-h*.035,w*.09,h*.09,sunny?"#f6f5ed":"#596c7c");
    }
    for(let i=0;i<7;i++){
      const bh=h*(.16+(i%3)*.07);rect(x+i*w/7,y+h-bh,w*.12,bh,sunny?"#789a96":"#687d88");
    }
    if(weather==="rain"||weather==="snow"){
      for(let i=0;i<36;i++){
        const xx=x+((i*79+time*(weather==="rain"?65:14))%w);
        const yy=y+((i*113+time*(weather==="rain"?330:55))%h);
        if(weather==="rain")line(xx,yy,xx-9,yy+27,"#c7e4ee",3);
        else oval(xx,yy,4,4,"#f9fcff");
      }
    }
    if(weather==="wind")for(let i=0;i<7;i++){
      const xx=x+((i*115+time*150)%w),yy=y+h*(.12+i*.1);line(xx,yy,xx+55,yy-7,"#e1edf0",4);
    }
    ctx.restore();
  }
  const illustrated=backdrop("studyWall");
  function room(x,w,weather,second=false){
    if(!illustrated){
    rect(x,0,w,1000,second?"#e6e1d5":"#e4d5c3");
    rect(x,690,w,310,second?"#aab4a7":"#bfa58d");
    }
    const wx=x+w*.09,ww=w*.82;
    rect(wx-10,105,ww+20,420,"#8f8176");sky(wx,115,ww,400,weather);
    rect(wx+ww*.49,115,10,400,"#faf3e7");rect(wx,305,ww,10,"#faf3e7");
    rect(x+w*.08,575,w*.84,96,second?"#829c9a":"#a98c83");
    rect(x+w*.13,545,w*.74,75,second?"#9eb4ab":"#c1a59a");
    rect(x+w*.1,665,w*.8,30,"#675d56");
  }
  const split=(f.call==="calling"||f.call==="answered")&&(f.kind!=="hope");
  if(split){
    room(0,490,f.weather);room(510,490,f.weather,true);rect(490,0,20,1000,"#314855");
    drawActor(250,595,"call",f.mood,false);drawActor(750,595,"call",f.call==="answered"?"happy":"neutral",true);
    text("Bina",750,105,32);
    rect(365,105,270,72,"#f8f4ea");text(f.call==="answered"?"Ist okay!":"Anruf …",500,151,32);
  }else{
    room(0,1000,f.weather);drawActor(690,595,f.kind==="stay"?"sit":f.kind==="cancel"?"talk":f.kind==="relief"?"greet":"idle",f.mood,false);
  }
  if(f.kind==="hope"){
    rect(45,125,400,355,"#faf5e8");sky(63,175,364,240,"sun");
    text("Hoffentlich …",245,161,29);text("Sonne",245,450,26);
  }
  if(f.kind==="appointment"&&f.weekday){
    // Generic week, not a fabricated calendar date.
    rect(45,130,420,345,"#fffaf0");rect(45,130,420,68,"#456f72");
    text("Neuer Termin",255,174,32,"#fff");
    WEEKDAYS.forEach((day,i)=>{
      const selected=day===f.weekday,y=214+34*i;
      if(selected)rect(67,y-24,376,33,"#d4e9da");
      text(day,255,y,27,selected?"#215c49":"#394c50");
    });
  }
  const label=f.label||(f.kind==="cancel"?"Tut mir leid.":f.kind==="stay"?"Ich bleibe zu Haus.":f.kind==="call"?"Ich rufe Bina an.":f.kind==="reply"?"Ist okay!":"");
  if(label){rect(30,735,940,88,"#fffaf0");text(label,500,790,38,"#243c48",900);}
}
