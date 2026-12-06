import React, {useEffect, useRef, useState} from "react";
import {AvatarArt} from "./CityAvatar";
import "./GameMovement.css";

// Decorative only: game state, scoring and controls never wait for animation.
export default function GameMovement({character, position=50, action="idle", item="", revision=0, scene=false, trolley=false, gesture, expression, children}) {
  return <div className={scene?"game-motion-track game-motion-scene":"game-motion-track"} aria-hidden="true">
    {children}
    <MovementActor character={character} position={position} action={action} item={item} revision={revision} trolley={trolley} gesture={gesture} expression={expression}/>
  </div>;
}

export function MovementActor({character,position=50,action="idle",item="",revision=0,trolley=false,gesture,expression}) {
  const x = Math.max(10, Math.min(90, Number.isFinite(position) ? position : 50));
  const [walking,setWalking] = useState(false);

  const positionRef = useRef(null);
  useEffect(()=>{
    const node = positionRef.current;
    // Native events also cover cancelled or shortened transitions on rapid input.
    const trackTravel = event => {
      if (event.target === node && event.propertyName === "left") {
        setWalking(typeof node.getAnimations === "function" ? node.getAnimations().some(animation =>
          animation.transitionProperty === "left" && animation.playState === "running"
        ) : event.type === "transitionrun");
      }
    };
    const events = ["transitionrun","transitionend","transitioncancel"];
    events.forEach(type=>node.addEventListener(type,trackTravel));
    return ()=>events.forEach(type=>node.removeEventListener(type,trackTravel));
  },[]);

  return <div ref={positionRef} className="game-motion-position" aria-hidden="true" style={{left:x+"%"}} data-walking={walking}>
      <div key={revision+":"+action} className="game-motion-actor" data-action={action}>
        <svg width="64" height="64" viewBox="-20 -20 40 40"><AvatarArt character={character} walking={walking} gesture={gesture??(["pickup","deliver","wave","talk","sit","stand"].includes(action)?action:"idle")} expression={expression??(action==="retry"?"retry":action==="deliver"||item==="✓"?"happy":"neutral")}/></svg>
        {trolley && <span className="game-motion-trolley">🛒</span>}
        {item && <span className="game-motion-item">{item}</span>}
      </div>
    </div>;
}
