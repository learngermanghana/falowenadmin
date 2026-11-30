// Reusable, original vector environment library. No external assets or network
// by default. The same design coordinates are used by every render surface.
const definitions={
 home:{label:"Living room",wall:"#f5e6d2",floor:"#ba9275",accent:"#558c85"},
 bedroom:{label:"Bedroom",wall:"#e8e2ef",floor:"#baa68e",accent:"#8c9eaf"},
 health:{label:"Consultation room",wall:"#e5f1ea",floor:"#b1c8c3",accent:"#559b98"},
 transport:{label:"City transport",wall:"#b2d7e3",floor:"#9ca3a9",accent:"#4f8495"},
 bus:{label:"Bus interior",wall:"#e0e7e4",floor:"#8dabb0",accent:"#397b8a"},
 station:{label:"Station",wall:"#c9dce1",floor:"#9cabb0",accent:"#e0a54d"},
 school:{label:"Classroom",wall:"#f5e8cc",floor:"#b69b77",accent:"#477e72"},
 work:{label:"Office",wall:"#e3eaf0",floor:"#aeb7b8",accent:"#678eae"},
 restaurant:{label:"Restaurant",wall:"#f6e1c5",floor:"#bc9173",accent:"#ad6c54"},
 bakery:{label:"Bakery",wall:"#f5e4c9",floor:"#bc9675",accent:"#ad6e41"},
 supermarket:{label:"Supermarket",wall:"#ebeee0",floor:"#b7bca9",accent:"#638f71"},
 pharmacy:{label:"Pharmacy",wall:"#e0f1e8",floor:"#a9c6bd",accent:"#4f8d7f"},
 market:{label:"Market",wall:"#f4e1bf",floor:"#b49d75",accent:"#5d966b"},
 family:{label:"Family room",wall:"#fae7d4",floor:"#c49c81",accent:"#bd7d86"},
 football:{label:"Football park",wall:"#b5dce7",floor:"#91b779",accent:"#4d875d"},
 beach:{label:"Beach",wall:"#a4dae5",floor:"#f4d69e",accent:"#439daa"},
 holiday:{label:"Holiday hotel",wall:"#e5eadf",floor:"#c6b8a5",accent:"#619b97"},
 museum:{label:"Museum gallery",wall:"#f0e9df",floor:"#b7abb7",accent:"#7c6b8b"},
 nature:{label:"Nature",wall:"#bfe3e3",floor:"#9ac28a",accent:"#548d66"},
 world:{label:"Culture and world",wall:"#dbe8f3",floor:"#a2b5d5",accent:"#6488b0"},
 performance:{label:"Music stage",wall:"#325767",floor:"#253d52",accent:"#56988e"},
 abstract:{label:"Abstract",wall:"#d9d6eb",floor:"#b7b5d8",accent:"#7569a5"}
};
export const ANIMATION_BACKGROUNDS=Object.freeze(Object.fromEntries(Object.entries(definitions).map(([key,value])=>[key,Object.freeze({...value,objectKey:"animation/backgrounds/v1/"+key+".webp"})])));
export function backgroundId(scene,action){
 if(scene==="home"&&action==="rest")return "bedroom";
 if(scene==="transport"&&action==="ride")return "bus";
 return Object.hasOwn(ANIMATION_BACKGROUNDS,scene)?scene:"abstract";
}
const R=(x,y,w,h,fill,rx=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'"/>';
const E=(x,y,rx,ry,fill)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'"/>';
const P=(d,fill,stroke="none",sw=0)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'" stroke-linejoin="round" stroke-linecap="round"/>';
const L=(x,y,x2,y2,color,width=4)=>P("M"+x+" "+y+"L"+x2+" "+y2,"none",color,width);
const windowArt=(x,y,w,h)=>R(x-9,y-9,w+18,h+18,"#f9f5e8",12)+R(x,y,w,h,"#b0d8e4",4)+E(x+w*.75,y+h*.2,30,30,"#fff0ba")+P("M"+x+" "+(y+h*.72)+" Q"+(x+w*.2)+" "+(y+h*.48)+" "+(x+w*.45)+" "+(y+h*.75)+" T"+(x+w)+" "+(y+h*.65)+" V"+(y+h)+" H"+x+"Z","#a1bfa1")+L(x+w/2,y,x+w/2,y+h,"#f9f5e8",9)+L(x,y+h*.54,x+w,y+h*.54,"#f9f5e8",9);
const plant=(x,y)=>R(x-27,y,54,65,"#ba795b",10)+L(x,y+8,x,y-125,"#5c8061",7)+E(x-23,y-85,30,15,"#63966a")+E(x+22,y-115,30,15,"#7eac74")+E(x+21,y-50,30,14,"#548b68");
const cabinet=(x,y,w,h,color)=>R(x,y,w,h,color,8)+R(x+8,y+8,w-16,h-16,"#f2eee4",5)+L(x+w/2,y+8,x+w/2,y+h-8,"#b7b4a8",3)+E(x+w/2-12,y+h*.54,4,4,"#8d8b7f")+E(x+w/2+12,y+h*.54,4,4,"#8d8b7f");
const couch=(x,y,w)=>R(x,y,w,176,"#9fb2a8",30)+R(x-15,y+105,w+30,90,"#779b94",20)+R(x+28,y+28,95,70,"#dca17f",14)+R(x+w-125,y+28,95,70,"#e5c68e",14);
const desk=(x,y,w)=>R(x,y,w,30,"#a88160",7)+R(x+18,y+25,18,125,"#88745f",3)+R(x+w-36,y+25,18,125,"#88745f",3);
const tree=(x,y,s=1)=>R(x-12*s,y-145*s,24*s,150*s,"#89745d",8)+E(x,y-145*s,65*s,76*s,"#67996b")+E(x-35*s,y-120*s,45*s,50*s,"#83b17b")+E(x+32*s,y-170*s,40*s,43*s,"#91bc83");
export function illustratedBackgroundSvg(id){
 if(!Object.hasOwn(ANIMATION_BACKGROUNDS,id))return null;
 const d=ANIMATION_BACKGROUNDS[id];
 const indoor=["home","bedroom","health","school","work","restaurant","market","family"].includes(id);
 let art=R(0,0,1000,1000,d.wall)+R(0,690,1000,310,d.floor)+L(0,688,1000,688,"#ffffff66",8);
 if(indoor){art+=windowArt(65,125,240,250)+R(0,670,1000,20,"#e9e0d2")+plant(930,625);for(let i=0;i<8;i++)art+=L(i*145,710,i*145-90,1000,"#6a53431b",3);}
 switch(id){
 case "home":case "family":art+=couch(455,485,420)+desk(85,645,220)+R(133,607,45,38,"#fff6dc",6)+E(155,607,22,6,"#916445")+R(390,100,215,125,"#fbf5e5",8)+P("M405 198 Q450 121 497 173 T588 142V210H405Z",d.accent);break;
 case "bedroom":art+=R(370,450,510,250,"#8c776f",18)+R(385,480,490,168,"#f8f1e3",18)+R(405,490,145,66,"#fff9ef",20)+R(555,518,315,140,d.accent,15)+desk(100,605,175)+R(160,510,12,95,"#9e815c")+E(166,508,55,30,"#f6d99c");break;
 case "health":art+=cabinet(95,390,220,250,"#8eaaa5")+R(132,330,145,55,"#f6f7ef",8)+R(190,340,25,35,d.accent)+R(180,350,45,14,d.accent)+R(400,550,450,105,"#fafaf1",20)+R(420,530,145,48,"#c8ded8",14)+R(440,655,18,95,"#75948f",5)+R(800,655,18,95,"#75948f",5)+R(750,170,160,190,"#f8fbf5",8)+E(830,235,39,42,"#b6d6d2")+L(830,235,850,220,"#437b79",5);break;
 case "bus":art+=R(40,90,920,430,"#b8dbe4",22)+R(55,105,890,405,"#a3c7d4",10);for(let i=0;i<6;i++)art+=R(65+i*150,250+(i%3)*40,110,240-(i%3)*40,"#91aab5",4);for(let i=0;i<4;i++)art+=R(48+i*300,90,14,440,"#557683");art+=R(390,465,550,285,d.accent,24)+R(420,480,490,50,"#619eaa",20)+L(90,90,910,90,"#e8b95e",14)+L(90,90,90,790,"#e8b95e",14)+L(910,90,910,790,"#e8b95e",14);break;
 case "transport":case "station":for(let i=0;i<7;i++){const x=i*154;art+=R(x,305+(i%3)*60,135,385-(i%3)*60,"#93afbc",5);for(let j=0;j<3;j++)art+=R(x+14+j*35,425,20,32,"#d9e8e9",3);}art+=R(0,715,1000,285,"#8796a1")+L(0,790,1000,790,"#f4ebc3",8)+R(90,480,410,210,d.accent,35)+R(112,501,365,88,"#d3e8ef",8)+E(170,700,38,38,"#465363")+E(420,700,38,38,"#465363");if(id==="station")art+=R(650,240,230,110,"#f8f2dd",8)+E(765,295,34,34,"#e6bb65")+L(765,295,765,272,"#536b72",4)+L(765,295,783,300,"#536b72",4);break;
 case "school":case "work":art+=R(360,150,530,285,"#f7f4e8",10)+R(378,168,494,249,d.accent,4);for(let i=0;i<4;i++)art+=R(410,205+i*42,210+i*30,10,"#ffffff88",4);art+=desk(105,650,310)+desk(510,650,350);if(id==="work")art+=R(555,555,170,100,"#51677a",7)+R(567,566,146,77,"#b9d8df",3);else art+=R(565,620,120,24,"#d69675",3)+R(575,599,110,20,"#6c9e96",3);break;
 case "restaurant":case "market":case "bakery":case "supermarket":case "pharmacy":for(let i=0;i<3;i++){const x=75+i*310;art+=R(x,325,260,45,d.accent,8)+R(x+15,370,230,220,"#f6e8cd",8)+desk(x+12,625,230);for(let j=0;j<4;j++)art+=E(x+48+j*52,604,19,17,["#d89167","#e6bc62","#79a76e","#bc7e82"][j]);}break;
 case "football":case "nature":art+=P("M0 610 Q180 420 390 590 T1000 550V1000H0Z","#b5cfa1")+P("M0 730 Q300 590 580 710 T1000 680V1000H0Z",d.floor);for(let i=0;i<5;i++)art+=tree(85+i*205,670+(i%2)*38,.8+(i%3)*.15);if(id==="football")art+=R(340,320,320,200,"#425b5e",10)+R(352,332,296,176,"#8aba78",4)+L(500,332,500,508,"#e5f1de",4)+E(500,420,46,42,"#b7cf9f")+R(488,520,24,130,"#425b5e",3);break;
 case "beach":art+=E(160,195,73,73,"#fff1ba")+R(0,454,1000,276,"#54b7c4")+P("M0 690 Q240 630 490 700 T1000 690 V1000H0Z","#f4d69e")+L(180,586,180,777,"#65494c",10)+P("M65 586 Q180 410 295 586Z","#e58160");break;
 case "holiday":art+=windowArt(75,150,450,430)+desk(635,635,300)+plant(880,627);break;
 case "museum":for(let i=0;i<3;i++){const x=85+i*290;art+=R(x,215,245,260,"#8f6a51",8)+R(x+12,227,221,236,"#eedcb8",4)+P("M"+(x+12)+" 405 q65 -120 115 -45 t106 15 v88 h-221Z","#73957d");}art+=R(822,567,100,140,"#b4aaa1")+E(872,530,41,58,"#f5eee2");break;
 case "world":art+=E(500,405,245,245,"#80adc6")+P("M310 350 Q360 220 470 230L540 300 490 385 560 430 500 525 380 490Z","#a9c69a")+P("M590 250 Q720 285 725 420L620 470 570 365Z","#a9c69a");break;
 case "performance":art+=E(500,300,350,245,"#4c7b7d")+P("M100 0L390 690H70Z","#f9e6a51c")+P("M900 0L610 690H930Z","#f9e6a51c")+E(500,740,360,75,"#567a81");for(let i=0;i<6;i++)art+=E(90+i*164,100,22,22,"#e9d496");break;
 default:for(let i=0;i<7;i++)art+=E(100+i*145,260+(i%3)*110,85,85,i%2?d.accent:"#ffffff66");break;
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000">'+art+'</svg>';
}
// Cache decoded images; never fetch every frame. Remote R2 artwork is optional,
// public/CORS-enabled, versioned, and falls back to bundled original artwork.
const photoBackgrounds = {
 bakery: "/animation/backgrounds/bakery.webp",
 station: "/animation/backgrounds/station.webp",
 supermarket: "/animation/backgrounds/supermarket.webp",
 pharmacy: "/animation/backgrounds/pharmacy.webp",
 market: "/animation/backgrounds/market.webp",
 beach: "/animation/backgrounds/beach.webp",
 holiday: "/animation/backgrounds/holiday.webp",
 museum: "/animation/backgrounds/museum.webp",
};
const imageCache=new Map();
function loadImage(url,cors=false){
 return new Promise((resolve,reject)=>{
  const image=new Image();let done=false;
  const finish=(result)=>{if(done)return;done=true;clearTimeout(timer);image.onload=null;image.onerror=null;result?resolve(image):reject(Error("Background unavailable"));};
  const timer=setTimeout(()=>finish(false),6000);
  if(cors)image.crossOrigin="anonymous";
  image.onload=()=>finish(image.naturalWidth>0&&image.naturalHeight>0&&image.naturalWidth<=4096&&image.naturalHeight<=4096);
  image.onerror=()=>finish(false);image.src=url;
 });
}
export function animationAssetUrl(id,base){
 if(!Object.hasOwn(ANIMATION_BACKGROUNDS,id)||!base)return null;
 try{const root=new URL(base);if(root.protocol!=="https:"||root.username||root.password||root.search||root.hash)return null;return new URL(ANIMATION_BACKGROUNDS[id].objectKey,root.href.replace(/\/?$/,"/")).href;}catch{return null;}
}
export function loadAnimationBackground(id,base=""){
 if(!Object.hasOwn(ANIMATION_BACKGROUNDS,id)||typeof Image==="undefined")return Promise.resolve(null);
 const remote=animationAssetUrl(id,base), key=remote||id;
 if(!imageCache.has(key)){
  const vector=()=>loadImage("data:image/svg+xml;charset=utf-8,"+encodeURIComponent(illustratedBackgroundSvg(id)));
  const bundled=()=>photoBackgrounds[id] ? loadImage(photoBackgrounds[id]).catch(vector) : vector();
  imageCache.set(key,(remote?loadImage(remote,true).catch(bundled):bundled()).catch(()=>null));
 }
 return imageCache.get(key);
}
export async function loadAnimationBackgrounds(ids,base=""){
 const unique=[...new Set(ids)].filter(id=>Object.hasOwn(ANIMATION_BACKGROUNDS,id));
 const pairs=await Promise.all(unique.map(async id=>[id,await loadAnimationBackground(id,base)]));
 return Object.fromEntries(pairs.filter(([,image])=>image));
}

// Only load assets used by the current song. Include fallback and performance
// because preview/export may switch motion modes without changing the song.
export function animationBackgroundIds(plan=[]){
 return [...new Set(["abstract","performance",...plan.flatMap(entry=>[backgroundId(entry.key),...(entry.beats||[]).map(beat=>backgroundId(beat.key,beat.action))])])].sort();
}
export const configuredAnimationAssetBase=import.meta.env?.VITE_FALOWEN_ANIMATION_ASSET_BASE||"";
