import React from "react";
import {englishPrompts} from "../data/gameEnglishPrompts.js";
export default function GameEnglishHelp({id,index,text}){
 const translation=text||englishPrompts[id]?.[index];
 if(!translation)return null;
 return <details className="game-english-help" lang="en" style={{margin:"8px 0",padding:"8px 12px",border:"1px solid #b8cbd8",borderRadius:8,textAlign:"start"}}><summary data-game-silent="" style={{cursor:"pointer",fontWeight:600}}>English help</summary><p style={{margin:"8px 0 0",lineHeight:1.5}}>{translation}</p></details>;
}
