import React from "react";
import GameNpcDialogue from "./GameNpcDialogue";
import "./GameConversation.css";
export default function GameConversation({speaker,text,reaction="neutral",variant="staff",language="de",children}){return <div className="game-conversation game-conversation-shared" data-reaction={reaction}><GameNpcDialogue speaker={speaker} line={text} language={language} character={variant==="customer"?"kwame":"amina"} reaction={reaction==="positive"?"happy":reaction==="retry"?"retry":"neutral"}/>{children}</div>;}
