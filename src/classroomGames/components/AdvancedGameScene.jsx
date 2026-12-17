import React from "react";
import {MovementActor} from "./GameMovement";
import GameScene from "./GameScene";
import "./AdvancedGameScene.css";

export function sceneMotion({step=0,total=1,phase="ready",kind="general",item=""}){
 const progress=Math.max(0,Math.min(1,step/Math.max(1,total)));
 const stride=60/Math.max(1,total);
 const position=phase==="done"?85:15+progress*60+(phase==="selected"?Math.min(8,stride/2,60-progress*60):0);
 const selected=phase==="selected";
 const carrying=Boolean(item)||["shop","restaurant","workshop","repair","pharmacy","bank"].includes(kind);
 const gesture=selected?(carrying?"pickup":["office","media","classroom","team","friends","clinic","general"].includes(kind)?"talk":"deliver"):undefined;
 const action=phase==="done"?"deliver":phase==="retry"?"retry":selected&&carrying?"pickup":step>0?"walk":"idle";
 return {position,action,gesture,expression:phase==="done"?"happy":phase==="retry"?"retry":"neutral"};
}
export default function AdvancedGameScene({kind="general",level="A2",step=0,total=1,phase="ready",item="",location,character="kwame",language="de",stop,overlay,stationary=false,children}){
 const motion=sceneMotion({step,total,phase,kind,item});
 if(stationary) {
  motion.position=23;
  motion.action=phase==="retry"?"retry":phase==="selected"&&item?"pickup":"idle";
  motion.gesture=phase==="selected"?(item?"pickup":"talk"):undefined;
 }
 return <div className="advanced-game-scene" data-level={level} data-phase={phase} data-scene={kind}>
  {location&&<div className="advanced-location"><small>{language==="sw"?"Hatua ya sasa":"Aktuelle Phase"}</small><strong>{location}</strong></div>}
  <div className="advanced-scene-view">
   {children||<GameScene kind={kind} language={language} active={phase==="done"||phase==="selected"}/>}
   <MovementActor character={character} {...motion} position={stop??motion.position} item={phase==="done"?"✓":item} revision={step+":"+phase+":"+item}/>
   {overlay}
  </div>
 </div>;
}
