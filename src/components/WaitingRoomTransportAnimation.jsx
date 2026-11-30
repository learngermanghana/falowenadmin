import { useEffect,useMemo,useRef } from "react";
import { activeLyricIndex } from "../utils/songLyrics.js";
import { drawRadZug,illustrativeTransportBeat,transportBeat } from "../utils/musicRadZugStory.js";
import { drawIllustratedActor } from "../utils/musicCharacterRig.js";
import { STORY_CHARACTERS } from "../utils/musicStoryAnimation.js";

export default function WaitingRoomTransportAnimation({title,cues=[],time=0,timed=false}){
 const canvas=useRef(null);
 const beats=useMemo(()=>{let previous="bike";return cues.map(c=>{previous=transportBeat(c.text,previous);return previous;});},[cues]);
 const active=timed?activeLyricIndex(cues,time):-1;
 const mode=timed?(beats[active>=0?active:cues.reduce((last,c,i)=>c.start<=time?i:last,0)]||"bike"):illustrativeTransportBeat(time);
 useEffect(()=>{
  const ctx=canvas.current?.getContext("2d");
  if(!ctx)return;
  const {width,height}=ctx.canvas;
  let frame=0;
  const origin=performance.now();
  const paint=(now)=>{
   // Smooth only the short interval between media timeupdate events. Never
   // advance a whole lyric or infer audio timing from the animation.
   const visualTime=time+Math.min(.25,Math.max(0,(now-origin)/1000));
   ctx.save();ctx.scale(width/1000,height/1000);
   drawRadZug(ctx,mode,visualTime,(x,y,action,partner)=>{
    ctx.save();ctx.translate(x,y);ctx.scale(1.05/(width/height),1.05);
    drawIllustratedActor(ctx,partner?STORY_CHARACTERS.ama:STORY_CHARACTERS.kwame,{time:visualTime,action,mood:"happy",mouthShape:"X"});
    ctx.restore();
   });ctx.restore();
   if(now-origin<250)frame=requestAnimationFrame(paint);
  };
  paint(origin);
  return ()=>cancelAnimationFrame(frame);
 },[mode,time]);
 return <div className="checkin-display-lobby-content checkin-display-transport-animation" lang="de">
  <span className="checkin-display-lobby-eyebrow">Falowen Music · Verkehrsmittel</span>
  <h2>{title}</h2>
  <canvas ref={canvas} width={960} height={540} role="img" aria-label="Illustration of cycling, buying a ticket, train travel and station arrival"/>
  {timed&&active>=0?<p className="checkin-display-transport-caption" aria-live="polite">{cues[active].text}</p>:<p className="checkin-display-transport-caption">{timed?"Hör zu und lies mit.":"Lernanimation · ohne bestätigte Liedtext-Zeitmarken"}</p>}
 </div>;
}
