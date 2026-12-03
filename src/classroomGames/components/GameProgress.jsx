import React from "react";
import "./GameExperience.css";

export default function GameProgress({value,max,label}){
  const limit=Number.isFinite(max)&&max>0?max:1;
  const current=Number.isFinite(value)?Math.max(0,Math.min(limit,value)):0;
  return <div className="game-progress" role="progressbar" aria-label={label}
    aria-valuemin={0} aria-valuemax={limit} aria-valuenow={current}>
    <span aria-hidden="true" className="game-progress-fill" style={{"--game-progress":current/limit}}/>
  </div>;
}
