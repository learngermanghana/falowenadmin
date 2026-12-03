import React from "react";
import GameListen from "./GameListen";
import "./GameConversation.css";

export default function GameConversation({speaker, text, reaction="neutral", variant="staff", language="de", children}){
 const positive=reaction==="positive", retry=reaction==="retry";
 return <div className="game-conversation" data-reaction={reaction}>
  <svg className="game-conversation-avatar" viewBox="0 0 96 100" aria-hidden="true" focusable="false">
   <rect width="96" height="100" rx="14" fill="#dcebea"/>
   <g className="game-conversation-person"><path d="M14 100V83Q14 64 48 64Q82 64 82 83V100" fill={variant==="customer"?"#ab7753":"#426b83"}/>
   <rect x="40" y="56" width="16" height="16" rx="5" fill={variant==="customer"?"#a97250":"#d3a17f"}/>
   <circle cx="48" cy="38" r="26" fill={variant==="customer"?"#b9825d":"#e2b292"}/>
   <path d="M22 39Q15 5 48 7Q80 5 74 39L63 23Q44 30 22 39" fill="#49352e"/>
   <g stroke="#42332b" strokeWidth="2" strokeLinecap="round"><path d={retry?"M32 29L41 32M55 32L64 29":"M32 29H41M55 29H64"}/></g>
   <circle cx="37" cy="37" r="2.4" fill="#263440"/><circle cx="59" cy="37" r="2.4" fill="#263440"/>
   <path d={positive?"M36 48Q48 63 60 48":retry?"M40 52Q48 47 56 52":"M42 49H54"} stroke="#744438" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
   </g>
  </svg>
  <div className="game-conversation-bubble"><small>{speaker}</small><p>{text}</p><GameListen text={text} language={language}/>{children}</div>
 </div>;
}
