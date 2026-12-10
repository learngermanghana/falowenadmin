import React,{useRef,useState} from "react";
import GameMovement,{MovementActor} from "./GameMovement.jsx";
import GameScene from "./GameScene.jsx";

// The room is drawn locally, like the existing Falowen scenes. No remote art/audio.
const settings=["bedroom","restaurant","workshop","housing","livingroom","housing","kitchen","clinic","office","offline","team","nature","cinema","classroom","remote","classroom","forms","workshop","office","workshop","livingroom","restaurant","classroom","repair","onlineShop","rail","mobility","workshop"];
function HomeScene({kind}){
 return <svg className="game-scene-art" data-scene-kind={kind} viewBox="0 0 320 144" aria-hidden="true" focusable="false">
 <rect width="320" height="144" rx="8" fill="#e4ece7"/><rect y="101" width="320" height="43" fill="#d9bea0"/>
 <rect x="15" y="15" width="68" height="49" rx="3" fill="#a8cddd" stroke="white" strokeWidth="4"/><path d="M49 15V64M15 39H83" stroke="white" strokeWidth="3"/>
 {kind==="bedroom"?<>
 <rect x="13" y="77" width="102" height="27" rx="5" fill="#8a735f"/><rect x="16" y="68" width="97" height="25" rx="6" fill="#79a0ad"/><rect x="21" y="70" width="30" height="17" rx="4" fill="#f9f7ed"/><rect x="13" y="94" width="102" height="11" rx="2" fill="#92775e"/><rect x="57" y="74" width="10" height="15" rx="2" fill="#3f5365"/>
 <path d="M130 78H200M137 78V106M193 78V106" stroke="#977354" strokeWidth="7" strokeLinecap="round"/><rect x="148" y="66" width="23" height="12" rx="2" fill="#73568c"/><path d="M183 77V60H193" fill="none" stroke="#405e68" strokeWidth="3"/><path d="M185 61L190 51 201 61Z" fill="#d6ae63"/>
 <rect x="244" y="19" width="51" height="43" rx="2" fill="#a07750"/><rect x="249" y="24" width="41" height="33" fill="#acd7df"/><circle cx="280" cy="33" r="5" fill="#ebc35e"/><path d="M249 57L262 38 274 48 290 36V57Z" fill="#709b7b"/><rect x="251" y="75" width="40" height="31" rx="2" fill="#a58c70"/>
 </>:kind==="kitchen"?<>
 <rect x="105" y="22" width="191" height="31" rx="3" fill="#86a29a"/>{[109,171,233].map(x=><rect key={x} x={x} y="27" width="53" height="21" rx="2" fill="#bed0c6"/>)}<rect x="12" y="76" width="284" height="35" rx="3" fill="#9e8060"/><rect x="12" y="71" width="284" height="8" fill="#586f70"/><ellipse cx="59" cy="74" rx="25" ry="5" fill="#bdd4d8"/><path d="M59 72V62Q59 54 67 54" fill="none" stroke="#7c9599" strokeWidth="3"/><rect x="139" y="60" width="35" height="12" rx="3" fill="#d4a66e"/><circle cx="208" cy="72" r="13" fill="#4d5e60"/><circle cx="243" cy="72" r="13" fill="#4d5e60"/>
 </>:<>
 <rect x="16" y="76" width="113" height="34" rx="8" fill="#799b94"/><rect x="24" y="64" width="97" height="25" rx="7" fill="#8db0a8"/><rect x="32" y="69" width="28" height="20" rx="4" fill="#e1c18d"/><rect x="190" y="22" width="106" height="50" rx="3" fill="#4c6577"/><rect x="196" y="27" width="94" height="39" fill="#b4d0dc"/><rect x="208" y="79" width="76" height="27" rx="3" fill="#a28362"/><ellipse cx="164" cy="107" rx="44" ry="12" fill="#c69d70"/>
 </>}
 <ellipse cx="160" cy="129" rx="116" ry="8" fill="#bf9f80" opacity=".45"/>
 </svg>;
}
export default function B1StoryWorld({episode,active,seen,revision,onDiscover}){
 const area=useRef(null),pointer=useRef(null);
 const [point,setPoint]=useState(null);
 const kind=settings[episode.day-1]||"general";
 const position=20+60*active/Math.max(1,episode.objects.length-1);
 const move=e=>{if(pointer.current!==e.pointerId)return;const box=area.current.getBoundingClientRect();setPoint({x:Math.max(0,Math.min(100,(e.clientX-box.left)/box.width*100)),y:Math.max(12,Math.min(box.height-12,e.clientY-box.top))});};
 const stop=e=>{if(pointer.current!==e.pointerId)return;pointer.current=null;setPoint(null);const target=e.type==="pointerup"?document.elementFromPoint(e.clientX,e.clientY)?.closest("[data-game-destination]"):null;if(target&&area.current.contains(target))target.click();};
 return <div className="b1-story-world destination-walk" ref={area} data-dragging={Boolean(point)}>
  <div className="b1-scene-view">
   <GameMovement character="lukas" scene position={position} action={revision?"walk":"idle"} revision={revision}>
    {["bedroom","livingroom","kitchen"].includes(kind)?<HomeScene kind={kind}/>:<GameScene kind={kind}/>}
   </GameMovement>
   <span className="destination-walk-handle b1-drag-handle" aria-hidden="true" data-game-silent="" style={{left:position+"%"}} onPointerDown={e=>{if(pointer.current!==null||e.button!==0)return;e.currentTarget.setPointerCapture(e.pointerId);pointer.current=e.pointerId;move(e);}} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}/>
  </div>
  <div className="b1-story-hotspots" role="group" aria-label="Gegenstände entdecken">{episode.objects.map((o,i)=><button key={o.label} type="button" data-game-destination="" data-discovered={seen.includes(i)} aria-pressed={active===i&&seen.includes(i)} aria-label={o.label} onClick={()=>onDiscover(i)}><span className="b1-object-icon" aria-hidden="true">{o.icon}</span><strong>{o.label}</strong><small>{seen.includes(i)?"✓ Entdeckt":"Entdecken"}</small></button>)}</div>
  {point&&<div className="destination-walk-ghost" style={{top:point.y}}><MovementActor character="lukas" position={point.x} action="walk"/></div>}
 </div>;
}
