import { drawActorMouth } from "./musicLipSync.js";

// Original, resolution-independent illustrated parts. All coordinates are in
// character-local units; joints and mouth cues are independent of scene layout.
const INK="#302b39";
function path(ctx,fill,commands,stroke=null,width=1.4){
  ctx.beginPath();
  for(const [op,...args] of commands)ctx[op](...args);
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
}
const M=(...a)=>["moveTo",...a], L=(...a)=>["lineTo",...a], Q=(...a)=>["quadraticCurveTo",...a], C=(...a)=>["bezierCurveTo",...a], Z=["closePath"];
function oval(ctx,x,y,rx,ry,color,stroke=null){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.3;ctx.stroke();}}
function line(ctx,points,color,width=2){ctx.lineCap="round";ctx.lineJoin="round";path(ctx,null,[M(...points[0]),...points.slice(1).map(p=>L(...p))],color,width);}
function shade(ctx,color,x,y,x2,y2,amount=.2){const g=ctx.createLinearGradient(x,y,x2,y2);const rgb=color.slice(1).match(/../g).map(v=>parseInt(v,16));const darker="#"+rgb.map(v=>Math.round(v*(1-amount)).toString(16).padStart(2,"0")).join("");g.addColorStop(0,color);g.addColorStop(1,darker);return g;}

// Pure joint layout, shared by the recurring cast.
export function actorPose(action="idle",time=0,mood="neutral",mouthShape="X",style="pop",elapsed=1){
  const sway=Math.sin(time*2), stride=Math.sin(time*(action==="run"?10:5));
  const pose={left:[-43,-5,-48,32],right:[43,-5,48,32],legs:[[-18,87,-21,145],[18,87,21,145]],lean:sway*.018,headTilt:Math.sin(time*.9)*.025,seated:false,prop:null};
  if(action==="walk"||action==="dance"||action==="run"){
    pose.left=[-42,0,-48+stride*15,30];pose.right=[42,0,48-stride*15,30];
    pose.legs=[[-18,87,-21+stride*22,141],[18,87,21-stride*22,141]];
    pose.lean=action==="run"?.12+stride*.035:stride*.045;
    if(action!=="dance"){
      const reach=action==="run"?24:15;
      const lift=action==="run"?31:16;
      pose.legs=[-1,1].map(side=>{
        const swing=side*stride, bend=Math.max(0,-side*Math.cos(time*(action==="run"?10:5)));
        return [side*16+swing*reach*.6+9*bend,90-bend*lift*.45,side*18+swing*reach,145-lift*bend];
      });
      pose.headTilt=-pose.lean*.6;
    }
    if(action==="dance"){
      const pulse=Math.cos(time*5);
      pose.left=[-48,-16+8*stride,-65,-39+22*stride];
      pose.right=[48,-16-8*stride,65,-39-22*stride];
      pose.legs=[[-23,88+4*pulse,-27-11*Math.max(0,stride),145-15*Math.max(0,stride)],
                 [23,88-4*pulse,27+11*Math.max(0,-stride),145-15*Math.max(0,-stride)]];
      pose.headTilt=-stride*.08;
      if(style==="highlife"){
        pose.left=[-47,-3,-62+12*pulse,-23+11*stride];
        pose.right=[47,-3,62+12*pulse,-23-11*stride];
        pose.lean=stride*.085;
      }else if(style==="afro"){
        pose.left=[-50,-13,-37+13*stride,-46+11*pulse];
        pose.right=[50,-13,37+13*stride,-46-11*pulse];
        pose.headTilt+=.055*Math.sin(time*10);
      }
    }
  }else if(action==="cycle"){
    pose.seated=true;pose.lean=.09;pose.left=[-36,-6,52,-23];pose.right=[43,-10,85,-24];
    pose.legs=[[-15,64,12+stride*17,110+Math.cos(time*4)*19],[26,75,43-stride*17,108-Math.cos(time*4)*19]];
  }else if(action==="call"){const raise=1-Math.exp(-elapsed*6);pose.right=[52,-8,51-18*raise,12-97*raise];pose.headTilt=.09*raise+.018*sway;pose.prop="phone";}
  else if(action==="headache"||mood==="sick"&&action==="idle"){pose.left=[-52,-19,-32,-108];pose.headTilt=-.10;pose.lean=-.035;}
  else if(action==="drink"){const sip=mouthShape==="X"?(1+Math.sin(time*2))/2:0;pose.right=[47,6,28-8*sip,9-57*sip];pose.prop="cup";}
  else if(action==="rest"||action==="sit"||action==="ride"){
    pose.seated=true;pose.legs=[[-35,69,-32,121],[39,69,42,121]];
    pose.left=[-40,1,-23,40];pose.right=[40,1,26,40];
    if(action==="rest"){pose.lean=-.13;pose.headTilt=-.12;}
  }else if(action==="examine"){pose.left=[-40,6,-15,17];pose.right=[40,6,16,17];pose.headTilt=.04;}
  else if(action==="doctor"){pose.left=[-42,4,-18,24];pose.right=[44,-8,72,-9];pose.prop="stethoscope";}
  else if(action==="talk"||action==="work"||action==="eat"){
    pose.right=[43,4,55,-12+sway*8];pose.left=[-44,4,-30,22];
    if(action==="eat"){pose.right=[44,3,12,-53];pose.prop="spoon";}
  }else if(action==="read"){pose.left=[-42,4,-22,8];pose.right=[42,4,22,8];pose.headTilt=.08;pose.prop="book";}
  else if(action==="write"){pose.left=[-40,8,-18,22];pose.right=[42,8,13+sway*5,20];pose.headTilt=.08;pose.prop="pen";}
  else if(action==="greet"){pose.right=[47,-18,55+8*sway,-70];pose.headTilt=.025;}
  else if(action==="search"){pose.left=[-44,4,-18,26];pose.right=[44,-8,62,-12];pose.headTilt=.08;pose.lean=.035;}
  else if(action==="kneel"){pose.seated=true;pose.legs=[[-30,70,-45,118],[26,70,48,120]];pose.left=[-42,10,-18,32];pose.right=[40,8,52,35];pose.headTilt=.12;pose.lean=.08;}
  else if(action==="open-door"){pose.right=[53,-5,100-38*(1-Math.exp(-elapsed*3)),-10];pose.headTilt=.05;}
  else if(action==="bag-search"){pose.left=[-40,4,-18,24];pose.right=[40,4,24,30];pose.headTilt=.1;}
  else if(action==="reveal"){pose.left=[-42,-10,-22,-40];pose.right=[42,8,20,24];pose.headTilt=-.04;}
  else if(action==="pickup"){pose.left=[-40,8,-18,24];pose.right=[44,10,10,48];}
  else if(action==="put-pocket"){pose.left=[-42,6,-18,24];pose.right=[42,6,18,38];}
  else if(action==="dress"){pose.left=[-44,-18,-32,-66];pose.right=[44,-18,32,-66];}
  else if(action==="stop"){pose.right=[49,-18,62,-76];pose.headTilt=-.06;}
  else if(action==="throw"){pose.right=[45,-20,65+20*sway,-55+35*sway];pose.lean=.10*sway;}
  else if(action==="carry"){pose.left=[-40,2,-18,18];pose.right=[40,2,18,18];}
  else if(action==="give"||action==="buy"){pose.right=[48,0,77,5+7*sway];pose.left=[-40,4,-19,22];}
  else if(action==="look"){pose.headTilt=-.11;pose.right=[48,-24,37,-70];}
  else if(action==="wait"){pose.left=[-41,8,-13,28];pose.right=[41,8,13,28];}
  if(action==="read"){pose.headTilt=.055+.04*sway;pose.lean=.018*Math.sin(time);}
  if(action==="seated-talk" || action==="seated-listen"){
    const speaking=action==="seated-talk";
    pose.seated=true;
    pose.legs=[[15,52,19,119],[49,49,54,119]];
    pose.left=[-33,2,8,25];
    pose.right=speaking?[48,0,77,-23+sway*10]:[43,3,65,20];
    pose.lean=.035+(speaking?.023:.009)*sway;
    pose.headTilt=.04+Math.sin(time*3)*(speaking?.024:.052);
  }
  if(action==="listen"){pose.headTilt=.055+.035*Math.sin(time*3);pose.right=[44,3,27,28];}
  return pose;
}

export function drawIllustratedActor(ctx,character,{time=0,action="idle",mood="neutral",mouthShape="X",doctor=false,performance,style,elapsed}={}){
  const pose=actorPose(action,time,mood,mouthShape,style,elapsed), skin=character.skin, hair=character.hair, shirt=doctor?"#eaf3f3":character.shirt;
  const cloth=shade(ctx,shirt,-35,-42,35,54,.25);
  const face=shade(ctx,skin,-27,-115,32,-57,.18);
  const pants=doctor?"#536b80":"#34435a";
  ctx.save();
  const { sway = 0, lift = 0, gesture, amount = 0 } = performance || {};
  const standing = !pose.seated;
  if (standing) {
    if (gesture === "beckon" && !pose.prop) {
      pose.right = pose.right.map((joint, index) => joint + ([43, -19, 32, -66][index] - joint) * amount);
    } else if (gesture === "reach" && !pose.prop) {
      pose.left = pose.left.map((joint, index) => joint + ([-47, -40, -53, -91][index] - joint) * amount);
    }
    pose.headTilt += sway * .035;
  }
  ctx.translate(standing ? sway * 5 : 0, Math.sin(time * 1.6) * 1.5 - (standing ? lift : 0));
  ctx.rotate(pose.lean + (standing ? sway * .055 : 0));
  if (standing && gesture === "turn") {
    ctx.scale(1 - Math.sin(amount * Math.PI) * .42, 1);
    ctx.rotate(Math.sin(amount * Math.PI * 2) * .14);
  }
  const interviewSeat=action==="seated-talk" || action==="seated-listen";
  if(interviewSeat){
    path(ctx,"#23535b",[M(-60,-20),Q(-63,-43,-43,-38),L(-33,48),L(34,48),L(35,62),L(-54,62),Z],INK);
    for(const x of [-43,25])line(ctx,[[x,61],[x-6,127]],"#634639",7);
  }
  // Back hair, legs, shoes and torso are separate layers.
  if(character.style==="bob")path(ctx,hair,[M(-37,-99),Q(-37,-148,0,-137),Q(43,-139,38,-87),L(46,-48),Q(0,-39,-44,-48),Z],INK);
  if(character.style==="ponytail"){
    const tip=-47+5*Math.sin(time*3);
    path(ctx,hair,[M(-18,-124),Q(-68,-143,-48,-91),Q(-40,-63,tip,-49),Q(-8,-58,-23,-99),Z],INK);
    oval(ctx,-30,-112,6,8,"#edb456",INK);
  }
  if(character.style==="braids")for(const x of [-33,-24,24,33])line(ctx,[[x,-116],[x*1.12,-82],[x*1.19,-41]],hair,8);
  pose.legs.forEach(([kx,ky,fx,fy],i)=>{
    const hip=[i===0?-17:17,43];line(ctx,[hip,[kx,ky],[fx,fy]],INK,24);
    line(ctx,[hip,[kx,ky],[fx,fy]],pants,20);
    path(ctx,"#253245",[M(fx-10,fy-5),Q(fx-13,fy+9,fx-7,fy+11),L(fx+18,fy+11),Q(fx+23,fy+4,fx+9,fy-3),Z],INK);
    line(ctx,[[fx-8,fy+10],[fx+17,fy+10]],"#e1e5de",2);
  });
  oval(ctx,0,-46,13,16,skin,INK);
  path(ctx,cloth,[M(-17,-48),Q(-43,-45,-45,-22),L(-35,46),Q(0,57,35,46),L(45,-22),Q(43,-45,17,-48),Q(0,-30,-17,-48),Z],INK,2);
  path(ctx,"rgba(255,255,255,.24)",[M(-18,-46),Q(0,-24,18,-46),L(12,-33),Q(0,-22,-12,-33),Z]);
  line(ctx,[[-24,40],[24,40]],"rgba(35,28,48,.25)",2);
  if(!doctor && character.style==="swept"){
    path(ctx,"#f9eddb",[M(-16,-45),Q(0,-31,16,-45),L(10,41),L(-10,41),Z]);
    line(ctx,[[-23,-40],[-12,-23],[-19,-16],[-10,35]],"#355573",2);
    line(ctx,[[23,-40],[12,-23],[19,-16],[10,35]],"#355573",2);
  }
  if(!doctor && character.style==="ponytail"){
    path(ctx,null,[M(-17,-42),Q(0,1,17,-42)],"#ffd98e",1.7);
    oval(ctx,0,-19,4,5,"#ffdc87",INK);
  }
  if(doctor){line(ctx,[[-18,-44],[-14,-13],[0,1],[14,-13],[18,-44]],"#4c6577",3);oval(ctx,0,2,4,4,"#617f92");path(ctx,"#6e9cac",[M(15,-7),L(29,-7),L(29,5),L(15,5),Z]);}
  else if(!["swept","ponytail"].includes(character.style)){path(ctx,"rgba(35,28,48,.12)",[M(-19,13),L(19,13),L(14,32),L(-14,32),Z]);}
  // Head rotates independently; eyes and visemes are drawn in the same local space.
  ctx.save();ctx.translate(interviewSeat?6:0,-89);ctx.rotate(pose.headTilt);
  oval(ctx,-31,1,7,11,skin,INK);oval(ctx,31,1,7,11,skin,INK);
  path(ctx,face,[M(-30,-22),Q(-25,-43,0,-42),Q(26,-43,30,-22),L(29,8),Q(24,31,0,36),Q(-24,31,-29,8),Z],INK,1.8);
  path(ctx,hair,[M(-33,-11),Q(-38,-44,-15,-49),Q(13,-58,32,-35),Q(38,-22,29,-10),L(25,-25),Q(8,-19,-3,-30),Q(-20,-21,-28,-12),Z],INK);
  if(character.style==="short"||!character.style){for(let i=0;i<8;i++)oval(ctx,-25+i*7,-35-5*Math.sin(i*.7),6,7,hair);}
  if(character.style==="swept")path(ctx,hair,[M(-31,-21),Q(-24,-52,9,-53),Q(30,-52,36,-35),Q(1,-43,-10,-24),Z]);
  if(character.style==="curls")for(let i=0;i<9;i++)oval(ctx,-30+i*7.5,-30-15*Math.sin(i*Math.PI/8),8,9,hair);
  if(character.style==="swept"||character.style==="ponytail"){
    for(let i=0;i<3;i++)path(ctx,null,[M(-27+i*8,-34),Q(-16+i*7,-49,8+i*5,-43)],"rgba(255,219,174,.26)",1.5);
  }
  if(character.style==="bun")oval(ctx,20,-49,18,16,hair,INK);
  if(character.style==="braids"){for(let i=0;i<5;i++)line(ctx,[[-22+i*10,-36],[-20+i*10,-23]],"#59414b",1.4);}
  for(const side of [-1,1]){
    oval(ctx,side*19,13,7,3.5,"rgba(208,76,65,.15)");
    if(["bob","ponytail"].includes(character.style))oval(ctx,side*31,12,2.6,4,"#ffce75",INK);
  }
  const troubled=["sick","sad","worried"].includes(mood);
  const blink= Math.sin(time*1.53)>.992 || action==="rest"&&mouthShape==="X";
  for(const side of [-1,1]){
    const ex=side*12+(interviewSeat?5:0);
    path(ctx,null,[M(ex-7,-7),Q(ex,-12+(troubled?side*2:0),ex+7,-7)],hair,2.5);
    if(blink)path(ctx,null,[M(ex-6,2),Q(ex,5,ex+6,2)],INK,2);
    else {oval(ctx,ex,2,8,5,"#fff5e5",INK);oval(ctx,ex+(interviewSeat?2:Math.sin(time*.4)),2,3.5,4,"#49332b");oval(ctx,ex+1,1,1.2,1.3,"#fff");}
  }
  if(interviewSeat)ctx.translate(6,0);
  path(ctx,null,[M(0,2),Q(-4,12,1,13)],"rgba(77,40,32,.55)",1.6);
  if(mood==="sick"){oval(ctx,-18,14,7,4,"rgba(220,91,88,.34)");oval(ctx,18,14,7,4,"rgba(220,91,88,.34)");}
  ctx.save();ctx.translate(0,22);ctx.scale(1.25,1.12);drawActorMouth(ctx,0,0,mouthShape,troubled?"sad":mood);ctx.restore();
  ctx.restore();
  // Front arms are articulated at shoulder/elbow/wrist, not whole-body shapes.
  for(const [side,joints] of [[-1,pose.left],[1,pose.right]]){
    const [ex,ey,hx,hy]=joints, shoulder=[side*34,-29];
    line(ctx,[shoulder,[ex,ey]],INK,21);line(ctx,[shoulder,[ex,ey]],shirt,17);
    line(ctx,[[ex,ey],[hx,hy]],INK,15);line(ctx,[[ex,ey],[hx,hy]],skin,12);
    oval(ctx,hx,hy,7,8,skin,INK);
    oval(ctx,hx-side*5,hy-3,3,4,skin);
    if(side===-1 && character.style==="swept"){
      line(ctx,[[hx-6,hy-9],[hx+6,hy-9]],"#29394c",5);
      oval(ctx,hx,hy-9,4,4,"#bdd7df",INK);
    }
    if(side===1 && (action==="give"||action==="buy")){
      ctx.save();ctx.translate(hx+9,hy-6);ctx.rotate(-.15);
      path(ctx,"#247c79",[M(-11,-8),L(12,-8),L(12,7),L(-11,7),Z],INK);
      line(ctx,[[-10,-4],[11,-4]],"#f3d483",2);
      ctx.restore();
    }
    if(side===1&&pose.prop==="phone"){
      ctx.save();ctx.translate(hx,hy-12);ctx.rotate(.16);
      path(ctx,"#35465a",[M(-6,-13),Q(-8,-16,-4,-16),L(6,-16),Q(9,-16,9,-12),L(9,13),Q(9,16,5,16),L(-5,16),Q(-8,16,-8,12),Z],INK);line(ctx,[[-3,-11],[4,-11]],"#9ac5cd",2);ctx.restore();
    }
    if(side===1&&pose.prop==="cup"){path(ctx,"#f9f3e4",[M(hx-12,hy-12),L(hx+10,hy-12),L(hx+8,hy+8),Q(hx,hy+12,hx-9,hy+8),Z],INK);path(ctx,null,[M(hx+10,hy-7),Q(hx+22,hy-7,hx+10,hy+4)],INK,2);oval(ctx,hx-1,hy-12,10,3,"#9b673f");}
    if(side===1&&pose.prop==="stethoscope"){path(ctx,null,[M(0,2),Q(43,42,hx,hy)],"#4b6678",3);oval(ctx,hx+4,hy,6,6,"#b9cbd0",INK);}
    if(side===1&&pose.prop==="book"){path(ctx,"#f6e5b5",[M(-27,-1),Q(-12,-7,0,2),Q(13,-7,27,-1),L(25,28),Q(12,21,0,30),Q(-13,21,-25,28),Z],INK);line(ctx,[[0,3],[0,28]],"#9e8965",1.5);for(let i=0;i<3;i++){line(ctx,[[-20,5+i*6],[-5,9+i*6]],"#c6b493",1.4);line(ctx,[[5,9+i*6],[20,5+i*6]],"#c6b493",1.4);}}
    if(side===1&&pose.prop==="pen"){line(ctx,[[hx-7,hy+10],[hx+8,hy-10]],"#3b5b75",3);}
    if(side===1&&pose.prop==="spoon")line(ctx,[[hx,hy],[hx-7,hy-12]],"#c5cbd0",3);
  }
  ctx.restore();
}
