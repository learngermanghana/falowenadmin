import React from "react";
import {MovementActor} from "./GameMovement";
import GameScene from "./GameScene";
import "./AdvancedGameScene.css";

export function sceneMotion({step=0,total=1,phase="ready",level="A2"}){
 const beginner=level==="A1"||level==="A2";
 const progress=Math.max(0,Math.min(1,step/Math.max(1,total)));
 const position=phase==="done"?85:Math.min(75,15+progress*60+(phase==="selected"?8:0));
 return {position,action:phase==="done"?"deliver":phase==="retry"?"retry":phase==="selected"?(beginner?"pickup":"idle"):step>0&&beginner?"walk":"idle",gesture:!beginner&&phase==="selected"?"deliver":undefined,expression:phase==="done"?"happy":phase==="retry"?"retry":"neutral"};
}
export default function AdvancedGameScene({kind="general",level="A2",step=0,total=1,phase="ready",item="",location,character="kwame",language="de",children}){
 const motion=sceneMotion({step,total,phase,level});
 return <div className="advanced-game-scene" data-level={level} data-phase={phase} data-scene={kind}>
  {location&&<div className="advanced-location"><small>{language==="sw"?"Hatua ya sasa":"Aktuelle Phase"}</small><strong>{location}</strong></div>}
  <div className="advanced-scene-view">
   {children||<GameScene kind={kind} active={phase==="done"||phase==="selected"}/>}
   <MovementActor character={character} {...motion} item={phase==="done"?"✓":item} revision={step+":"+phase+":"+item}/>
  </div>
 </div>;
}
