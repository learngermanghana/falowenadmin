// Original scenery in a 1600×900 stage. All inputs below are local constants.
export const places = Object.freeze({
  home:"Living room", bedroom:"Bedroom", school:"Classroom", work:"Office",
  bank:"Bank", health:"Clinic", restaurant:"Restaurant", bakery:"Bakery",
  supermarket:"Supermarket", station:"Railway station", market:"Open-air market",
  community:"Neighbourhood"
});

const repeat=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join("");
const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const oval=(x,y,a,b,c)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`;
const shape=(d,c)=>`<path d="${d}" fill="${c}"/>`;
const group=(x,y,art,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
const ink="#253844", ivory="#fff2d4", teal="#316f70", gold="#e5a34e", clay="#b85840";
const paint=["#de8650","#86b8aa","#ecc36d","#526c78","#da6959","#f5e1ae"];
const gradient=(name,a,b)=>`<linearGradient id="${name}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const shade="url(#wood)", glass="url(#sky)", sun="url(#sun)";
const defs='<defs>'+gradient("wood","#bb7b4e","#714435")+gradient("sky","#6db6c6","#ffe6ba")+
  gradient("warm","#cd956e","#ffeac2")+gradient("cool","#91b4b3","#f0eee1")+
  gradient("tiles","#938681","#e2ccac")+gradient("velvet","#478987","#1d5057")+
  '<radialGradient id="sun"><stop stop-color="#fff6c8" stop-opacity=".75"/><stop offset="1" stop-color="#ffe1ab" stop-opacity="0"/></radialGradient></defs>';

function foliage(x,y,s=1){
  const leaves=repeat(9,i=>`<g transform="rotate(${i*20-80})">`+
    box(-2,-130,4,132,"#49724e")+shape('M0 -62 Q-55 -126 0 -205 Q36 -144 0 -62',["#245e53","#468662","#83a25b"][i%3])+
    shape("M0 -65 L-3 -134 L0 -182Z","#ffffff44")+'</g>');
  return group(x,y,oval(0,69,83,9,"#34202e33")+leaves+shape("M-46 0H46L32 68H-32Z",shade)+box(-50,-4,100,16,"#cd8054",4),s);
}
function skyline(){
  return repeat(15,i=>{
    const y=145+(i*47)%120;
    return group(i*112-20,y,box(0,0,110,455,["#7a9fa4","#deb288","#a8b4ac","#ae8476"][i%4])+
      shape("M-6 3L18 -32H90L116 3Z","#805e55")+
      repeat(12,j=>box(13+j%3*32,13+Math.floor(j/3)*55,19,34,j%3?"#597b86":"#ffe3a6")));
  });
}
function lamp(x,y){
  return group(x,y,box(-3,-310,6,314,ink)+oval(0,60,150,155,sun)+
    shape("M-61 24Q-50 -28 0 -27Q50 -28 61 24Z",ink)+oval(0,24,61,10,gold)+oval(0,26,43,7,"#fff9ce"));
}
function floor(){
  return box(0,612,1600,288,"url(#tiles)")+
    repeat(20,i=>shape(`M${i*90-70} 612l${(i-10)*64} 290h4L${i*90-69} 612Z`,"#53392e28"))+
    [639,678,733,811].map(y=>box(0,y,1600,3,"#62483c26")).join("");
}
function room(cool=false){
  return box(0,0,1600,900,cool?"url(#cool)":"url(#warm)")+
    shape("M0 0H1600V55H0Z","#30212c2d")+box(0,55,1600,12,ivory)+box(0,583,1600,29,shade)+floor()+
    box(40,88,553,455,"#4a313522",6)+box(51,80,533,445,ivory,4)+box(65,95,505,414,glass)+
    group(65,205,skyline(),.31)+box(65,390,505,119,"#74916f")+
    repeat(10,i=>oval(94+49*i,400+20*Math.sin(i*4),34,72,["#8aaa73","#567c62","#a4b16a"][i%3]))+
    box(65,306,505,12,ivory)+box(224,95,13,414,ivory)+box(398,95,13,414,ivory)+
    box(31,517,575,16,ivory,5)+shape("M65 533H570L1250 900H530Z","#fff2bb32")+
    oval(155,150,430,415,sun);
}
function books(x,y,count){
  return repeat(count,i=>{
    const h=47+i*13%34;
    return box(x+18*i,y-h,17,h,paint[i%6],2)+box(x+2+i*18,y-h+8,13,3,ivory);
  });
}
function picture(x,y,s=1){
  return group(x,y,box(6,6,245,206,"#402a2733")+box(0,0,245,206,shade)+box(9,9,227,188,ivory)+
    box(25,25,195,156,"#a8cfca")+oval(165,72,32,32,"#f8cc65")+
    shape("M25 121Q62 43 130 120L220 91V181H25Z",teal)+shape("M25 150Q145 94 220 153V181H25Z",clay),s);
}
function table(x,y,w){
  return group(x,y,oval(w/2,148,w*.61,20,"#24162b30")+box(25,16,20,133,shade)+
    box(w-45,16,20,133,shade)+box(0,0,w,27,shade,7)+box(2,1,w-4,6,"#f2c389",3));
}
function home(bed){
  let art=room()+picture(750,120)+picture(1030,145,.77)+
    oval(890,682,580,101,"#a65342")+oval(890,682,555,90,"#f2bf83")+oval(890,682,541,83,"#bc6550")+
    repeat(12,i=>shape(`M${590+i*52} 716l24 -14 24 14 -24 14Z`,ivory))+
    box(1320,100,240,525,shade,7)+repeat(4,i=>box(1333,117+i*123,214,108,"#583d35")+books(1340,225+i*123,11));
  if(bed)art+=box(570,315,740,300,shade,26)+box(555,430,770,211,ivory,26)+
    repeat(2,i=>box(600+i*333,373,307,103,"#fff8e8",32))+box(542,492,796,158,"url(#velvet)",24)+
    repeat(17,i=>box(566+i*46,494,3,153,"#faf8eb40"))+box(548,488,784,32,"#a2cfbf",10);
  else art+=box(520,367,755,242,"url(#velvet)",36)+repeat(3,i=>box(545+i*235,383,226,137,"#518e83",22))+
    box(521,505,750,135,"#21505a",24)+box(530,496,712,63,"url(#velvet)",25)+
    repeat(2,i=>box(499+693*i,452,98,179,"url(#velvet)",26)+box(594+i*475,406,117,96,i?gold:clay,19))+
    table(265,558,385)+books(300,558,5);
  return art+lamp(430,184)+foliage(150,545,1.32)+foliage(1504,601,.79);
}
function service(id){
  const clinic=id==="health", bank=id==="bank", school=id==="school";
  let art=room(true)+foliage(110,563)+lamp(330,128)+lamp(1280,128);
  if(bank){
    art+=box(630,68,970,530,teal)+repeat(2,i=>group(730+i*386,143,
      box(0,0,300,451,ink,22)+box(13,16,274,416,"#c1d6d2",12)+box(36,43,228,155,"#376075",8)+
      box(47,55,206,129,glass,5)+repeat(4,j=>box(71,83+19*j,136-15*j,7,ivory))+
      box(50,227,200,19,ink,4)+box(88,232,123,9,gold)+repeat(12,j=>box(84+j%3*48,270+Math.floor(j/3)*25,38,16,j===11?teal:"#788f95",3))+
      box(39,383,222,27,ink,5)));
    return art+foliage(1490,557);
  }
  if(clinic)return art+box(627,105,340,475,"#f5f6ed",12)+
    repeat(3,i=>box(645,127+i*146,304,127,"#8eb5ba",7)+repeat(7,j=>box(656+j*41,179+i*146,30,69,ivory,5)+box(656+j*41,199+i*146,30,25,j%2?teal:clay)))+
    box(1120,180,290,162,ink,12)+shape("M1140 263H1213L1229 225L1244 308L1260 255H1390V261H1265L1242 326L1229 248L1218 269H1140Z","#87eac8")+
    table(940,522,605)+box(936,462,610,77,"#fffaee",22)+box(954,417,186,63,"#9ec6c1",21)+box(1200,451,287,105,"#70a2a5",14);
  if(school){
    art+=box(636,119,834,342,shade,9)+box(653,135,800,305,"#255454")+
      repeat(4,i=>box(702,196+i*51,246+i%2*85,5,"#fffce585",2))+
      shape("M1160 370L1260 187L1370 370Z M1172 363H1358L1260 200Z",ivory)+
      box(624,443,858,15,ivory)+table(140,527,398)+books(166,527,6)+table(1040,542,452);
  }else{
    art+=picture(768,131)+picture(1042,131)+table(460,510,950)+
      repeat(2,i=>group(510+i*503,303,box(129,139,34,64,ink)+box(82,197,131,10,ink,4)+box(0,0,294,168,ink,9)+box(10,11,274,145,glass)+
      repeat(5,j=>box(41+j*42,119-15*j,27,22+15*j,teal))))+books(833,510,7);
  }
  return art+foliage(1510,552,1.1);
}
function shelves(x,bread){
  return group(x,178,box(0,0,420,446,shade,6)+repeat(3,j=>group(12,13+j*141,box(0,0,396,124,"#533833")+
    repeat(9,i=>bread?group(21+i*44,72,oval(0,0,20,49,gold)+repeat(3,k=>box(-12,-22+20*k,24,5,ivory,3))):
    group(6+i*43,26,box(0,0,39,95,paint[(i+j)%6],4)+box(0,20,39,48,ivory)+oval(19,43,12,12,paint[(i+j)%6])))+
    box(-5,123,406,9,"#e0a564"))));
}
function shop(id){
  const cafe=id==="restaurant",bread=id==="bakery";
  let art=room()+lamp(325,105)+lamp(863,102)+lamp(1330,105);
  if(cafe)return art+picture(780,137)+picture(1090,137)+box(560,396,1040,201,"#954436",29)+
    repeat(3,i=>group(174+490*i,504,table(0,0,380)+box(5,0,370,80,"#f6d5a3",6)+
      repeat(2,j=>oval(78+j*218,-5,57,13,ivory)+oval(78+j*218,-5,44,8,"#ccc3a3"))+foliage(185,-31,.39)));
  return art+shelves(643,bread)+shelves(1090,bread)+
    box(88,459,492,198,shade,12)+box(75,449,518,23,ivory,7)+
    repeat(10,i=>oval(112+i*49,422,bread?24:21,bread?35:21,bread?gold:paint[i%3]))+foliage(1512,575,.8);
}
function street(id){
  let art=box(0,0,1600,900,glass)+oval(450,134,375,359,sun)+skyline()+floor();
  if(id==="station")return art+box(0,304,1600,283,"#f6eacf",25)+
    repeat(11,i=>box(i*150,344,131,113,ink,13)+box(i*150+8,351,115,97,"#557c88",8))+
    box(0,481,1600,39,clay)+box(0,562,1600,44,ink)+box(0,632,1600,14,gold)+
    repeat(4,i=>box(i*495+42,0,26,620,ink))+box(0,0,1600,95,ink)+
    box(813,80,8,87,ink)+oval(817,198,78,78,ink)+oval(817,198,67,67,ivory)+
    repeat(12,i=>oval(817+56*Math.sin(i*Math.PI/6),198+56*Math.cos(i*Math.PI/6),3,3,ink))+
    shape("M814 203V152H820V193L855 218L851 225Z",ink);
  art+=repeat(5,i=>group(323*i,247,box(0,0,316,365,paint[i])+shape("M-15 0L66 -81H260L331 0Z",shade)+
    box(103,175,104,190,ink)+box(114,183,82,182,teal)+repeat(3,j=>box(25+97*j,47,73,94,ivory)+box(31+97*j,53,61,82,"#578290"))));
  if(id==="market")art+=repeat(3,i=>group(31+i*529,287,box(12,20,18,343,shade)+box(446,20,18,343,shade)+
    repeat(10,j=>box(j*48,0,49,102,j%2?clay:ivory,9))+box(0,224,480,140,shade,6)+
    repeat(3,j=>group(12+j*154,216,repeat(11,k=>oval(16+(k%4)*34+(k>7?15:0),-28*Math.floor(k/4),18,19,[gold,"#98b854","#d8452b"][(i+j)%3]))+
    box(0,9,145,56,"#d69b64")+box(32,24,81,12,shade,4)))));
  else art+=table(650,493,320)+box(656,400,308,85,shade,8);
  return art+foliage(71,570,1.57)+foliage(1513,600,1.46);
}
export function placeSvg(id){
  if(!Object.hasOwn(places,id))return null;
  const art=["home","bedroom"].includes(id)?home(id==="bedroom"):
    ["school","work","bank","health"].includes(id)?service(id):
    ["restaurant","bakery","supermarket"].includes(id)?shop(id):street(id);
  return '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">'+defs+art+'</svg>';
}

// Fixed teaching objects stay in the animated foreground. Leave the central
// band clear for vocabulary labels, the learner's character and movable props.
export const lessonPlaces = Object.freeze({
  garden:"Garden", studyWall:"Study", meetingRoom:"Interview room", townPlan:"Town map"
});
export function lessonPlaceSvg(id){
  if(!Object.hasOwn(lessonPlaces,id))return null;
  let art="";
  if(id==="garden"){
    art=box(0,0,1600,900,glass)+oval(286,155,358,354,sun)+
      shape("M0 365Q238 152 689 370T1600 280V640H0Z","#84b7a0")+
      group(0,211,skyline(),1)+
      repeat(19,i=>group(31+i*87,531,box(-9,-133,18,150,shade)+
        oval(0,-143,74,100,["#43816d","#6f9d67","#537c54"][i%3])+
        oval(-22,-176,43,45,"#c5e67e45"),.68+i%4*.12))+
      box(0,550,1600,350,"#86b86a")+
      shape("M0 609Q440 551 907 638T1600 604V900H0Z","#a3c96c")+
      repeat(28,i=>group(i*61,435,shape("M0 15L12 0L24 15V148H0Z",ivory)+box(18,18,6,129,"#cba57c")))+
      box(0,489,1600,14,ivory)+box(0,549,1600,14,ivory)+
      repeat(32,i=>group(i*52,574+11*Math.sin(i*6.8),oval(0,0,48,24,["#428260","#558d58"][i%2])+
        repeat(4,j=>oval(14*j-27,-17+(i*j%9),5,5,[gold,ivory,"#e68577"][j%3]))));
  }else if(id==="townPlan"){
    art=box(0,0,1600,900,"#c8ddc1")+repeat(8,i=>box(0,i*125,1600,5,"#faf1d370"))+
      repeat(11,i=>box(i*158,0,6,900,"#faf1d370"))+
      repeat(18,i=>group(52+i*92,690+32*Math.sin(i*1.76),oval(8,8,46,31,"#58826955")+
        oval(0,0,40,34,"#78a576")+oval(-10,-10,24,19,"#92bb7f")));
  }else if(id==="meetingRoom"){
    art=room(true)+picture(840,126,.8)+picture(1055,126,.8)+
      box(1340,74,212,505,shade,6)+repeat(4,i=>box(1350,89+i*120,192,108,"#524035")+books(1355,197+i*120,10))+
      foliage(1475,545,1.21)+foliage(115,551,1.15)+lamp(680,112);
  }else{
    art=box(0,0,1600,900,"url(#warm)")+box(0,531,1600,80,"#995e44")+
      repeat(32,i=>box(i*51,532,3,80,"#733d30"))+box(0,524,1600,10,ivory)+floor()+
      box(0,36,1600,9,ivory)+oval(540,263,450,395,sun)+
      shape("M505 235H912L1510 900H856Z","#ffefb82b");
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">'+defs+art+'</svg>';
}
