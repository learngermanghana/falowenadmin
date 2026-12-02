import React from "react";
import {getCharacter} from "../data/falowenSupermarket";

export function AvatarArt({character,walking=false}){
 const c=getCharacter(character);
 return <g>
  <circle r="16" fill={c.accent} stroke="white" strokeWidth="2.5"/>
  {walking&&<g stroke="#2b3542" strokeWidth="3" strokeLinecap="round"><path className="city-leg-left" d="M-4 7 L-4 14"/><path className="city-leg-right" d="M4 7 L4 14"/></g>}
  <rect x="-7" y="1" width="14" height="11" rx="4" fill={c.shirt}/>
  <circle cy="-5" r="6.4" fill={c.skin}/>
  {c.style==="scarf"?<path d="M-8 3 Q-13 -16 0 -15 Q13 -16 8 3 L4 7 L5 -7 Q0 -12 -5 -7 L-4 7Z" fill={c.hair}/>:<path d="M-6.4 -5 Q-8 -16 0 -14 Q8 -16 6.4 -5 Q3 -9 0 -9 Q-3 -9 -6.4 -5Z" fill={c.hair}/>}
  {c.style==="bun"&&<circle cx="5" cy="-14" r="4.5" fill={c.hair}/>}
  <circle cx="-2.4" cy="-5" r=".7" fill="#252525"/><circle cx="2.4" cy="-5" r=".7" fill="#252525"/>
  <path d="M-2 -2 Q0 0 2 -2" stroke="#633b30" strokeWidth=".8" fill="none"/>
 </g>;
}
export default function CityAvatar({character,size=52}){
 return <svg width={size} height={size} viewBox="-20 -20 40 40" aria-hidden="true"><AvatarArt character={character}/></svg>;
}
