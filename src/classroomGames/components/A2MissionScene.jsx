import React from "react";
import AdvancedGameScene from "./AdvancedGameScene";
import "./A2MissionScene.css";

const settings={9:"housing",10:"friends",12:"workshop",14:"office",15:"team",16:"nature",19:"shop",20:"shop",21:"cinema",23:"rail",24:"travel",25:"general",26:"friends",27:"media",28:"general"};
export default function A2MissionScene({id,kind,title,items=[],preview,complete=false,step=items.length,total=3,phase=complete?"done":preview?"selected":"ready"}){
 const scene=kind||settings[Number(id.split(":")[1])]||"general";
 return <div className="a2-mission-stage" data-complete={complete} data-scene={scene}>
  <AdvancedGameScene kind={scene} step={step} total={total} phase={phase} item={preview?.[1]||""}/>
  <div className="a2-stage-caption"><strong>{title}</strong><span aria-hidden="true">{complete?"✓":"◆"}</span></div>
  <div className="a2-stage-props" aria-hidden="true">
   {items.map((item,i)=><span key={i+":"+item[0]} className="a2-stage-prop">{item[1]} <small>{item[0]}</small></span>)}
   {preview&&<span key={"preview:"+preview[0]} className="a2-stage-prop a2-stage-preview">{preview[1]} <small>{preview[0]}</small></span>}
  </div>
 </div>;
}
