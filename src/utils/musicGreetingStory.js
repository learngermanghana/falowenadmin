const norm=v=>String(v||"").normalize("NFC").toLowerCase().replace(/[’‘]/g,"'");
export function isGreetingSong({title="",objectKey=""}={}){
 return /^hallo[, ]+wie geht(?:'s| es dir)\b/u.test(norm(title)) || /(?:^|\/)music\/a1\/day-01\/hallo[^/]*wie geht[^/]*\.mp3$/u.test(norm(objectKey));
}
const phrases=[
 [/guten morgen/u,"Guten Morgen!","Good morning","greet","morning"],
 [/guten tag/u,"Guten Tag!","Good day","greet","day"],
 [/guten abend/u,"Guten Abend!","Good evening","greet","evening"],
 [/gute nacht/u,"Gute Nacht!","Good night","greet","night"],
 [/gute besserung/u,"Gute Besserung!","Get well soon","talk"],
 [/brauchst du hilfe/u,"Brauchst du Hilfe?","Do you need help?","talk"],
 [/mir geht es nicht gut/u,"Mir geht es nicht gut.","I am not feeling well","rest",null,"sad"],
 [/mir geht es gut/u,"Mir geht es gut.","I am well","talk",null,"happy"],
 [/wie geht es ihnen/u,"Wie geht es Ihnen?","How are you? (formal)","talk"],
 [/wie geht es (?:heute )?dir|wie geht's/u,"Wie geht es dir?","How are you?","talk"],
 [/bis morgen/u,"Bis morgen!","See you tomorrow","greet"],
 [/macht es gut|mach es gut/u,"Mach's gut!","Take care","greet"],
 [/auf wiedersehen/u,"Auf Wiedersehen!","Goodbye","greet"],
 [/tschüss/u,"Tschüss!","Bye","greet"],
 [/ein bisschen ruhe/u,"Ein bisschen Ruhe","A little rest","rest"],
 [/danke(?: dir)?/u,"Danke!","Thank you","talk"],
 [/hallo/u,"Hallo!","Hello","greet"],
];
export function greetingBeat(line,previous={}){
 const v=norm(line), matches=phrases.filter(([re])=>re.test(v));
 const first=matches[0];
 const ben=/ben.*(?:kommt|dazu)/u.test(v);
 const goodbye=/bis morgen|tschüss|auf wiedersehen|macht es gut/u.test(v);
 const actor=/sie fragt|sie winkt/u.test(v)?"mia":/er sagt|mir geht es nicht gut/u.test(v)?"ben":"lead";
 return {period:first?.[4]||previous.period||"morning",ben:ben||Boolean(previous.ben),goodbye,actor,
  action:first?.[3]||(/winkt/u.test(v)?"greet":ben?"walk":"idle"),mood:first?.[5]||"neutral",
  labels:matches.slice(0,2).map(([,de,en])=>({de,en}))};
}
// The untimed view is a clearly labelled vocabulary preview, never inferred lyric timing.
export function drawGreetingStory(ctx,beat,time,aspect,actor,backdrop=()=>false){
 const b=beat||{period:"morning",labels:[],actor:"lead"};
 const sky={morning:"#f3cf91",day:"#91d1e8",evening:"#cf8e98",night:"#243b64"}[b.period]||"#f3cf91";
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const oval=(x,y,rx,ry,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();};
 const town=backdrop("community",b.period==="night"?.68:b.period==="evening"?.29:0);
 if(!town)rect(0,0,1000,1000,sky);
 oval(130,b.period==="day"?180:335,52/aspect,52,b.period==="night"?"#e8edff":"#fff2b5");
 if(!town){
 rect(0,635,1000,365,"#8cba81");
 rect(690,300,270,340,"#f2d5ae");
 ctx.beginPath();ctx.moveTo(665,310);ctx.lineTo(825,170);ctx.lineTo(985,310);ctx.closePath();ctx.fillStyle="#98594d";ctx.fill();
 rect(810,430,75,210,"#71544a");rect(722,390,60,92,"#8cc7d9");rect(901,390,35,92,"#8cc7d9");
 rect(0,810,1000,190,"#dbcaad");
 }
 const action=b.action||"idle";
 actor(275,715,b.actor==="lead"?action:"idle","lead",b.actor==="lead"?b.mood:"neutral");
 actor(535,715,b.actor==="mia"?action:b.goodbye?"greet":"idle","mia","happy");
 if(b.ben)actor(790,715,b.actor==="ben"?action:"idle","ben",b.actor==="ben"?b.mood:"neutral");
 const labels=b.labels||[];
 if(labels.length){
  rect(65,160,870,labels.length===2?245:155,"rgba(255,255,255,.95)");
  labels.forEach(({de,en},i)=>{
   ctx.save();ctx.translate(500,220+i*108);ctx.scale(1/aspect,1);ctx.textAlign="center";ctx.fillStyle="#164c59";ctx.font="bold 47px sans-serif";ctx.fillText(de,0,0,810*aspect);ctx.font="28px sans-serif";ctx.fillStyle="#445765";ctx.fillText(en,0,44,810*aspect);ctx.restore();
  });
 }else if(!beat){
  rect(75,165,850,155,"rgba(255,255,255,.93)");ctx.fillStyle="#164c59";ctx.textAlign="center";ctx.font="bold 32px sans-serif";ctx.fillText("Guten Morgen! · Wie geht es dir?",500,235,800);ctx.font="24px sans-serif";ctx.fillText("Vocabulary preview · not synchronized",500,280,800);
 }
}
