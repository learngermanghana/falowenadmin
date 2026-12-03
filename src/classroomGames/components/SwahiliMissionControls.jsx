import React,{useState} from "react";
import A1EnvironmentArt from "./A1EnvironmentArt";

export function Clock({step,correct,onChoose}){
 const [hour,setHour]=useState(6),[minute,setMinute]=useState(0);
 const value=String(hour).padStart(2,"0")+":"+String(minute).padStart(2,"0");
 return <div className="sw-special-stage"><svg viewBox="0 0 200 200" className="sw-clock" role="img" aria-label={"Saa "+value}>
 <circle cx="100" cy="100" r="92" fill="#fffdf6" stroke="#48796a" strokeWidth="4"/>
 {Array.from({length:60},(_,i)=><line key={i} x1="100" x2="100" y1="12" y2={i%5===0?22:16} stroke="#48796a" strokeWidth={i%5===0?2:1} transform={"rotate("+i*6+" 100 100)"}/>)}
 {Array.from({length:12},(_,i)=><text key={i} x={100+69*Math.sin(i*Math.PI/6)} y={105-69*Math.cos(i*Math.PI/6)} textAnchor="middle" fontSize="14" fill="#183d32">{i||12}</text>)}
 <line className="sw-clock-hand" x1="100" y1="100" x2="100" y2="56" stroke="#184e35" strokeWidth="6" strokeLinecap="round" transform={"rotate("+((hour%12)*30+minute*.5)+" 100 100)"}/>
 <line className="sw-clock-hand" x1="100" y1="100" x2="100" y2="33" stroke="#ad7138" strokeWidth="4" strokeLinecap="round" transform={"rotate("+minute*6+" 100 100)"}/><circle cx="100" cy="100" r="5" fill="#184e35"/></svg>
 <strong className="sw-clock-value">{value}</strong>
 <div className="sw-clock-controls"><label>Saa (00–23)<select disabled={correct||!step} value={hour} onChange={e=>setHour(Number(e.target.value))}>{Array.from({length:24},(_,i)=><option key={i} value={i}>{String(i).padStart(2,"0")}</option>)}</select></label><label>Dakika<select disabled={correct||!step} value={minute} onChange={e=>setMinute(Number(e.target.value))}>{Array.from({length:12},(_,i)=><option key={i*5} value={i*5}>{String(i*5).padStart(2,"0")}</option>)}</select></label></div>
 <button type="button" disabled={correct||!step} onClick={()=>onChoose({id:value,label:value,icon:"🕒"})}>Kagua saa</button></div>;
}

export function Room({mission,items,step,correct,onChoose}){
 return <div className="sw-special-stage"><div className="sw-room" aria-label="Chumba"><A1EnvironmentArt kind="room" solved={correct} language="sw"/><div className="sw-room-table" aria-hidden="true"/><div className="sw-room-bag" aria-hidden="true">🎒</div>
 {mission.objects.map(o=><button type="button" key={o.id} className={"sw-room-object sw-room-"+o.id} data-found={items.some(it=>it.id===o.id)} disabled={!step||correct} aria-label={o.label} onClick={()=>onChoose(o)}><span aria-hidden="true">{o.icon}</span><small>{o.label}</small></button>)}</div><p>Vitu vilivyopatikana: {items.length} / {mission.steps.length}</p></div>;
}
const days=[["mon","Jumatatu"],["tue","Jumanne"],["wed","Jumatano"],["thu","Alhamisi"],["fri","Ijumaa"],["sat","Jumamosi"],["sun","Jumapili"]];
export function Week({items,step,correct,onChoose}){
 return <div className="sw-special-stage"><strong>Ratiba ya wiki</strong><div className="sw-week">{days.map(([id,name])=>{const event=items.find(i=>i.id===id);return <button type="button" key={id} disabled={!step||correct} data-event={Boolean(event)} onClick={()=>onChoose({id,label:step.result,icon:step.event})}><strong>{name}</strong><span>{event?event.icon+" "+event.label:"—"}</span></button>})}</div></div>;
}
const town=[["🌳","Bustani"],["🏦","Benki"],["🏠","Nyumba"],["🚏","Kituo"],["🛒","Soko"],["🏫","Shule"],["🏡","Nyumbani"],["🌳","Bustani"],["🏥","Hospitali"]];
const positions=[6,3,4,1];
const moves=[["up","↑","Mbele"],["left","←","Kushoto"],["right","→","Kulia"],["down","↓","Nyuma"]];
export function Town({items,step,correct,onChoose}){
 const pos=positions[Math.min(items.length,3)];
 return <div className="sw-special-stage"><div className="sw-town" aria-label="Ramani ya mji">{town.map(([icon,name],i)=><div key={i} data-current={pos===i} data-visited={positions.slice(0,items.length+1).includes(i)}><span aria-hidden="true">{icon}</span><small>{name}</small>{pos===i&&<strong>📍 Upo hapa</strong>}</div>)}</div>
 <div className="sw-town-controls">{moves.map(([id,icon,label])=><button type="button" key={id} disabled={!step||correct} onClick={()=>onChoose({id,label:step.result,icon:"📍"})}>{icon} {label}</button>)}</div><small>Juu = mbele · Kulia = right · Kushoto = left</small></div>;
}
