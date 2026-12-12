import {paintLessonPlace} from "./musicAnimationBackgrounds.js";
import { drawIllustratedActor } from "./musicCharacterRig.js";
import { drawExtraVocabulary } from "./musicExtraVocabulary.js";

export const friendSongKey = "music/a1/day-09/Mein Bester Freund.mp3";

export const friendGrammar = {
  nominative: { label: "Nominative complement", color: "#9cf0b0" },
  verb: { label: "Verb", color: "#a8d6ff" },
  accusative: { label: "Accusative object", color: "#ffbc80" },
};

export function friendGrammarParts(line) {
  // These patterns are specific to the supplied Day 9 lyrics. Match the whole
  // phrase so that articles and adjectives keep the color of their noun.
  const patterns = {
    nominative: /\b(?:mein(?: bester)? (?:Freund|Hund|Bruder)|ein guter (?:Koch|Freund|Mann)|dein Freund|ein Bus)\b/gi,
    verb: /\b(?:ist|wird|bleibt|treffe|liebe|habe|brauche|kaufe|suche|finde|sehe|besuche|mag|nehme|bin|werde|bleibe)\b/gi,
    accusative: /\b(?:meinen (?:Freund|Hund|Schlüssel|Bruder)|einen (?:Hund|Tisch|Stuhl|Bus)|diesen Tag|dich)\b/gi,
  };
  const matches = Object.entries(patterns).flatMap(([role, pattern]) =>
    Array.from(line.matchAll(pattern), match => ({ role, text: match[0], index: match.index }))
  ).sort((a, b) => a.index - b.index);

  const parts = [];
  let offset = 0;
  for (const { role, text, index } of matches) {
    if (index > offset) parts.push({ text: line.slice(offset, index) });
    parts.push({ role, text });
    offset = index + text.length;
  }
  if (offset < line.length) parts.push({ text: line.slice(offset) });
  return parts;
}

// The actual lyric, never a guessed beat, determines the visible vocabulary.
export function friendScene(line = "") {
  const v = String(line).normalize("NFC").toLowerCase();
  const object = ["hund", "tisch", "stuhl", "schlüssel", "bus"].find(noun => new RegExp("\\b" + noun + "\\b", "u").test(v));
  const prop = {hund:"dog",tisch:"table",stuhl:"chair",schlüssel:"key",bus:"bus"}[object] || "";
  const partner = !prop && /\b(?:freund|bruder|koch|paul|dich|jahren)\b/u.test(v);
  const brother = /\bbruder\b/u.test(v);
  const action = /\b(?:treffe|besuche)\b/u.test(v) ? "meet"
    : /\bsuche\b/u.test(v) ? "search" : /\bfinde\b/u.test(v) ? "find"
    : /\bkaufe\b/u.test(v) ? "buy" : /\bnehme\b/u.test(v) ? "board"
    : /\bsehe\b/u.test(v) ? "look" : /\bliebe\b/u.test(v) ? "love"
    : /\bbrauche\b/u.test(v) ? "need" : /\bhabe\b/u.test(v) ? "have"
    : /\bkoch\b/u.test(v) ? "cook" : "identify";
  return {prop, partner, brother, action};
}

const narrator = {skin:"#986347",hair:"#2d2426",shirt:"#367a91",style:"short"};
const paul = {skin:"#754a36",hair:"#201b24",shirt:"#d89349",style:"swept"};
const brotherActor = {...paul,shirt:"#8068ad",style:"short"};

// Shared by the classroom animation and Studio preview/export. Leave the bottom
// quarter clear for the existing optional lyric/subtitle overlays.
export function drawFriendGrammar(ctx, line = "", elapsed = 0, backgrounds = {}, time = elapsed) {
  const {width:w, height:h} = ctx.canvas;
  const u = Math.min(w,h), t = Math.max(0,Number(elapsed)||0);
  const p = Math.min(1,t/.85);
  const scene = friendScene(line), parts = friendGrammarParts(line);
  const wash = ctx.createLinearGradient(0,0,w,h);
  wash.addColorStop(0,"#123743"); wash.addColorStop(1,"#192341");
  ctx.fillStyle=wash; ctx.fillRect(0,0,w,h);
  const location=scene.prop==="bus"?"station":["table","chair","key"].includes(scene.prop)?"studyWall":"community";
  ctx.save();
  ctx.scale(w/1000,h/1000);
  const illustrated=paintLessonPlace(ctx,backgrounds,location,time,.36);
  ctx.restore();
  if(illustrated){
    ctx.fillStyle="rgba(15,35,49,.9)";
    ctx.fillRect(0,h*.565,w,h*.435);
    ctx.fillRect(w*.25,h*.05,w*.5,h*.108);
  }
  ctx.textAlign="center"; ctx.textBaseline="middle";
  const text=(value,x,y,size,color="#f3f8ff",max=w*.85)=>{
    ctx.fillStyle=color;ctx.font=`700 ${size}px system-ui, sans-serif`;ctx.fillText(value,x,y,max);
  };
  text("Mein Bester Freund",w*.5,h*.105,u*.056,"#fff3d4",w*.46);
  const actorScale=Math.min(h*.36/290,w*.25/160);
  const floor=h*.57, centerY=floor-155*actorScale;
  const actor=(character,x,action,flip=false)=>{
    ctx.fillStyle="rgba(15,28,32,.35)";
    ctx.beginPath();ctx.ellipse(x,floor,actorScale*59,actorScale*6,0,0,Math.PI*2);ctx.fill();
    ctx.save();ctx.translate(x,centerY);ctx.scale(actorScale*(flip?-1:1),actorScale);
    drawIllustratedActor(ctx,character,{time:t,action,mood:"happy"});ctx.restore();
  };
  ctx.fillStyle="#244858";ctx.fillRect(w*.09,floor,w*.82,h*.009);
  const meet=scene.action==="meet";
  const left=scene.prop?w*.30:scene.partner?w*(.29+.13*p*(meet?1:0)):w*.5;
  const right=w*(.71-.13*p*(meet?1:0));
  const actions={meet:"greet",search:"search",find:"reveal",buy:"give",board:"walk",look:"look",love:"greet",need:"talk",have:"carry",cook:"talk",identify:"talk"};
  actor(narrator,left,line?actions[scene.action]:"idle");
  if(scene.partner){
    actor(scene.brother?brotherActor:paul,right,meet?"greet":"idle",true);
    if(scene.action==="cook"){
      // Chef hat above Paul, not a new character.
      ctx.fillStyle="#fff5e4";
      for(const offset of [-.6,0,.6]){ctx.beginPath();ctx.arc(right+offset*actorScale*25,centerY-actorScale*148,actorScale*22,0,Math.PI*2);ctx.fill();}
      ctx.fillRect(right-actorScale*30,centerY-actorScale*148,actorScale*60,actorScale*18);
    }
    text(scene.brother?"Bruder":scene.action==="cook"?"Paul · Koch":"Paul",right,floor+h*.035,u*.035,"#f3f8ff",w*.36);
  }
  if(scene.prop){
    const propScale=Math.min(u*.24/100,w*.27/120);
    const x=w*(scene.action==="board"?.71-.05*p:.70);
    const y=h*.43;
    if(scene.action==="search"){
      text("?",x,y,u*.09,"#ffbc80");
    }else{
      ctx.save();ctx.translate(x,y);ctx.scale(propScale,propScale);
      drawExtraVocabulary(ctx,scene.prop,t,p);ctx.restore();
    }
    const noun={dog:"der Hund",table:"der Tisch",chair:"der Stuhl",key:"der Schlüssel",bus:"der Bus"}[scene.prop];
    text(noun,x,floor+h*.035,u*.035,"#f3f8ff",w*.38);
  }
  if(line && /\bich\b/i.test(line))text("Ich",left,floor+h*.035,u*.035,"#f3f8ff",w*.24);
  // Keep the grammatical role and entire inflected phrase together. Empty roles
  // are not shown, and a silent interval never retains a previous lyric label.
  const roles=Object.entries(friendGrammar).flatMap(([role,meta])=>{
    const phrase=parts.filter(part=>part.role===role).map(part=>part.text).join(" · ");
    return phrase?[{...meta,phrase}]:[];
  });
  const cell=w*.90/Math.max(1,roles.length);
  roles.forEach(({label,color,phrase},i)=>{
    const x=w*.05+i*cell;
    ctx.fillStyle="#102739";ctx.fillRect(x+2,h*.64,cell-4,h*.115);
    ctx.fillStyle=color;ctx.fillRect(x+2,h*.64,cell-4,u*.006);
    text(label,x+cell/2,h*.67,u*.035,color,cell-12);
    text(phrase,x+cell/2,h*.715,u*.051,color,cell-12);
  });
}
