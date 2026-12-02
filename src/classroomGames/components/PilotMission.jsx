import GameSoundFrame from "./GameSoundFrame.jsx";
import { playAnswer, playAdvance } from "./gameAudio.js";
// Shared pilot UI: keep this file byte-identical in learner and Admin repositories.
import React, { useState } from "react";

export const PILOT_IDS = ["A1-12.1", "A2-3.8", "B1-2.4"];
const titles = {"A1-12.1":"Fundbüro: Wo ist mein Schlüssel?", "A2-3.8":"Im Restaurant", "B1-2.4":"Wohnungssuche"};
const panel = {padding:16,border:"1px solid #9bbdb9",borderRadius:12,background:"#f2f8f8",color:"#163d40"};
const grid = {display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%, 145px),1fr))",gap:10};
const btn = {minHeight:44,padding:"10px 14px",border:"1px solid #729b99",borderRadius:8,background:"#fff",color:"#163d40",font:"inherit",cursor:"pointer",whiteSpace:"normal"};
const euro = n => (n/100).toLocaleString("de-DE",{style:"currency",currency:"EUR"});
function Button({children, ...props}) { return <button type="button" {...props} style={{...btn,...(props["aria-pressed"]?{background:"#cce7e3",borderColor:"#134b4e"}:{})}}>{children}</button>; }
function Feedback({children}) {return <p role="status" style={{...panel,margin:0}}>{children}</p>;}
function Hint({children}) {return <details><summary>Hinweis</summary><p>{children}</p></details>;}
function Choices({items,onChoose,disabled=false}) {return <div style={grid} role="group" aria-label="Deine Auswahl">{items.map(item=><Button key={item} disabled={disabled} onClick={()=>onChoose(item)}>{item}</Button>)}</div>;}
function Done({children,onReplay}) {return <><h3>Mission abgeschlossen!</h3>{children}<Button onClick={onReplay}>Erneut spielen</Button></>;}
const objects=[{name:"Schlüssel",article:"den Schlüssel",icon:"🔑"},{name:"Handy",article:"das Handy",icon:"📱"},{name:"Tasche",article:"die Tasche",icon:"👜"}];
const places=[{icon:"🛋️",where:"auf dem Sofa",to:"auf das Sofa"},{icon:"🪑",where:"unter dem Stuhl",to:"unter den Stuhl"},{icon:"🗄️",where:"in der Kommode",to:"in die Kommode"}];
function Furniture({index}){
 return <svg viewBox="0 0 160 112" width="100%" height="112" aria-hidden="true" style={{display:"block"}}>
 <rect width="160" height="112" rx="8" fill="#f3e6d2"/><path d="M0 93H160V112H0Z" fill="#d2bba0"/>
 {index===0?<g fill="#658b78" stroke="#416753" strokeWidth="2"><rect x="27" y="31" width="106" height="52" rx="12"/><rect x="18" y="51" width="124" height="38" rx="9"/><rect x="33" y="51" width="94" height="20" rx="6" fill="#99b6a2"/><path d="M30 90v10m100-10v10" strokeWidth="5"/></g>:index===1?<g stroke="#79563b" strokeWidth="6" fill="#a67852"><rect x="48" y="13" width="60" height="35" rx="5"/><rect x="43" y="48" width="70" height="12" rx="3"/><path d="M49 60v38m58-38v38"/></g>:<g stroke="#875c3e" strokeWidth="2"><rect x="32" y="10" width="96" height="90" rx="4" fill="#ba8d60"/><rect x="42" y="21" width="76" height="27" rx="2" fill="#fff7e8"/><rect x="42" y="55" width="76" height="34" rx="2" fill="#a97e55"/><path d="M75 70h10" strokeWidth="4"/></g>}
 </svg>;
}
function Room({positions,onObject,onPlace,move=false,disabled=false}) {
 return <div style={{...grid,background:"#e6ddcf",padding:12,borderRadius:12}} aria-label="Zimmer">
 {places.map((p,i)=><div key={p.where} style={{...panel,background:"#fffdf8",textAlign:"center",display:"grid",gap:8,padding:8}}>
 <div style={{position:"relative",minHeight:112}}>
 <Furniture index={i}/>
 <div style={{position:"absolute",top:[33,66,12][i],left:0,right:0,display:"flex",justifyContent:"center",gap:2}}>
 {objects.map((o,j)=>positions[j]===i?<button key={o.name} type="button" style={{...btn,padding:"2px 4px",minWidth:44,fontSize:24,background:"#ffffffdc"}} disabled={disabled||move||!onObject} onClick={()=>onObject(j)} aria-label={o.name+" · "+p.where}><span aria-hidden="true">{o.icon}</span></button>:null)}
 </div></div>
 <strong>{["Sofa","Stuhl","Kommode"][i]}</strong>
 {move&&<Button disabled={disabled} onClick={()=>onPlace(i)}>{p.to}</Button>}
 </div>)}</div>;
}
function LostFound({variant,onReplay}) {
 const target=variant%objects.length, destination=(2*variant+1)%places.length;
 const [positions,setPositions]=useState(objects.map((_,i)=>(i+variant)%places.length));
 const [step,setStep]=useState(0),[feedback,setFeedback]=useState(""),[ready,setReady]=useState(false);
 const object=objects[target], origin=positions[target];
 function answer(ok,yes,no){playAnswer(ok);setFeedback(ok?yes:no);setReady(ok);}
 function next(){playAdvance(step===3);setStep(s=>s+1);setFeedback("");setReady(false);}
 if(step===4)return <Done onReplay={onReplay}><p>Wo? + Dativ: {places[destination].where}. Wohin? + Akkusativ: {places[destination].to}.</p></Done>;
 return <><progress value={step} max={4} aria-label="Spielrunde" style={{width:"100%"}}/><h3>{step===0?"Finde "+object.article+".":step===1?"Wo ist "+(target===0?"der Schlüssel":target===1?"das Handy":"die Tasche")+"?":step===2?"Lege "+object.article+" "+places[destination].to+".":"Wo ist der Gegenstand jetzt?"}</h3>
 <Room positions={positions} move={step===2} disabled={ready} onObject={step===0?i=>answer(i===target,"Gefunden!","Suche "+object.article+"."):null} onPlace={i=>{if(i===destination)setPositions(old=>old.map((p,j)=>j===target?i:p));answer(i===destination,"Richtig! Wohin? "+places[destination].to+".","Lies den Auftrag noch einmal.");}}/>
 {(step===1||step===3)&&<Choices disabled={ready} items={places.map(p=>p.where)} onChoose={value=>answer(value===places[origin].where,"Richtig! Wo? "+places[origin].where+" (Dativ).","Schau dir die Position im Zimmer an.")}/>}
 {feedback&&<Feedback>{feedback}</Feedback>}{ready?<Button onClick={next}>{step===3?"Fertig":"Weiter"}</Button>:<Hint>{step===0?"Tippe den gesuchten Gegenstand an.":step===2?"Wohin? Eine neue Position: Akkusativ.":"Wo? Eine feste Position: Dativ."}</Hint>}</>;
}
const menus=[[["Suppe",650,"🍲"],["Pasta",950,"🍝"],["Salat",750,"🥗"],["Wasser",250,"💧"],["Saft",350,"🧃"]],[["Suppe",700,"🍲"],["Reis",850,"🍚"],["Salat",900,"🥗"],["Wasser",200,"💧"],["Saft",400,"🧃"]]];
function Restaurant({variant,onReplay}){
 const menu=menus[variant%menus.length],budget=1200;
 const [meal,setMeal]=useState(null),[drink,setDrink]=useState(null),[step,setStep]=useState(0),[feedback,setFeedback]=useState(""),[ready,setReady]=useState(false);
 const total=(meal?.[1]||0)+(drink?.[1]||0);
 function next(){playAdvance(step===3);setStep(s=>s+1);setFeedback("");setReady(false);}
 function choose(ok,yes,no){playAnswer(ok);setReady(ok);setFeedback(ok?yes:no);}
 if(step===4)return <Done onReplay={onReplay}><p>Bestellung: {meal[0]} und {drink[0]} · Bezahlt: {euro(total)} · Rest: {euro(budget-total)}</p><p>Sag laut: Ich hätte gern … Könnte ich bitte die Rechnung bekommen?</p></Done>;
 const wrong=menu.find((m,i)=>i<3&&m!==meal)[0];
 const correctDelivery=variant%2===1;
 const prompts=[null,["Ich hätte gern "+meal?.[0]+" und "+drink?.[0]+", bitte.","Ich habe gestern gegessen.","Ich möchte bezahlen, aber noch nicht bestellen."],correctDelivery?["Vielen Dank, das ist richtig.","Ich hatte "+wrong+" bestellt.","Ich möchte die Rechnung kaufen."]:["Entschuldigung, ich hatte "+meal?.[0]+" bestellt.","Ich hätte gern die Rechnung.","Das ist genau meine Bestellung."],["Könnte ich bitte die Rechnung bekommen?","Ich möchte einen neuen Tisch reservieren.","Ich möchte die Speisekarte kaufen."]];
 return <><progress value={step} max={4} aria-label="Spielrunde" style={{width:"100%"}}/><h3>{["Wähle ein Gericht und ein Getränk.","Kellner: Was möchten Sie bestellen?","Kellner: Hier ist "+(correctDelivery?meal?.[0]:wrong)+".","Kellner: Möchten Sie noch etwas?"][step]}</h3>
 <p>Budget: {euro(budget)} · Bestellung: {euro(total)} · Rest: {euro(budget-total)}</p>
 {step===0?<><div style={grid} aria-label="Speisekarte">{menu.map((m,i)=><Button key={m[0]} aria-pressed={i<3?meal===m:drink===m} onClick={()=>{if(i<3)setMeal(m);else setDrink(m);setFeedback("");}}><span aria-hidden="true" style={{fontSize:28}}>{m[2]}</span> {m[0]} · {euro(m[1])}</Button>)}</div><Button disabled={!meal||!drink} onClick={()=>{if(total<=budget){playAnswer(true);setStep(1);}else{playAnswer(false);setFeedback("Die Bestellung ist zu teuer. Wähle eine günstigere Kombination.");}}}>Bestellung prüfen</Button></>:<Choices items={variant%2?prompts[step].slice().reverse():prompts[step]} disabled={ready} onChoose={value=>choose(value===prompts[step][0],step===2?(correctDelivery?"Guten Appetit!":"Entschuldigung! Ich bringe Ihnen "+meal[0]+"."):step===3?"Gern. Das macht "+euro(total)+".":"Sehr gern! Einen Moment bitte.",step===2?(correctDelivery?"Bestätige die richtige Bestellung.":"Nenne höflich das richtige Gericht."):"Wähle die passende höfliche Bitte.")}/>}
 {feedback&&<Feedback>{feedback}</Feedback>}{step>0&&ready?<Button onClick={next}>{step===3?"Bezahlen":"Weiter"}</Button>:<Hint>{step===0?"Addiere die beiden Preise.":step===2?(correctDelivery?"Bedanke dich höflich.":"Ich hatte … bestellt."):"Ich hätte gern … / Könnte ich bitte …?"}</Hint>}</>;
}
const flats=[{id:"A",cold:590,extra:140,rooms:2,size:48,travel:10},{id:"B",cold:550,extra:140,rooms:3,size:65,travel:40},{id:"C",cold:650,extra:160,rooms:2,size:55,travel:15}];
function Housing({variant,onReplay}){
 const [step,setStep]=useState(0),[first,setFirst]=useState(null),[second,setSecond]=useState(null),[feedback,setFeedback]=useState(""),[ready,setReady]=useState(false);
 const budget=750, shortTrip=variant%2===0;
 const eligible=f=>f.cold+f.extra<=budget&&f.rooms>=2;
 const revised=f=>eligible(f)&&(shortTrip?f.travel<=20:f.rooms>=3);
 function next(){playAdvance(step===2);setStep(s=>s+1);setReady(false);setFeedback("");}
 function choose(f){playAnswer(step===0?eligible(f):revised(f));if(step===0){if(eligible(f)){setFirst(f);setReady(true);setFeedback("Die Wohnung passt. "+(f.id==="A"?"Der Weg zum Bahnhof ist kurz.":"Die Wohnung ist größer und günstiger."));}else setFeedback("Die Warmmiete liegt über dem Budget.");}else{if(revised(f)){setSecond(f);setReady(true);setFeedback("Die Wohnung erfüllt auch die neue Bedingung.");}else setFeedback("Prüfe die neue Bedingung und die Warmmiete.");}}
 if(step===3)return <Done onReplay={onReplay}><p>Erste Wahl: Wohnung {first.id} · Neue Wahl: Wohnung {second.id}</p><p>Diskutiert: Obwohl Wohnung {first.id} Vorteile hat, … / Ich würde Wohnung {second.id} wählen, weil …</p></Done>;
 return <><progress value={step} max={3} aria-label="Spielrunde" style={{width:"100%"}}/><h3>{step===0?"Welche Wohnung passt zu deinem Budget?":step===1?"Deine Situation ändert sich.":"Begründe deine Entscheidung."}</h3><p>Maximal 750 € Warmmiete, mindestens zwei Zimmer.{step>=1?(shortTrip?" Jetzt darf der Weg zum Bahnhof höchstens 20 Minuten dauern.":" Jetzt brauchst du mindestens drei Zimmer."):""}</p>
 {step<2?<div style={grid}>{flats.map(f=><div key={f.id} style={panel}><span aria-hidden="true" style={{fontSize:32}}>{f.id==="B"?"🏡":"🏢"}</span><h4>Wohnung {f.id}</h4><p>Kaltmiete: {f.cold} €<br/>Nebenkosten: {f.extra} €<br/>{f.rooms} Zimmer · {f.size} m²<br/>{f.travel} Min. zum Bahnhof</p><Button disabled={ready} aria-pressed={(step===0?first:second)===f} onClick={()=>choose(f)}>Wohnung {f.id} wählen</Button></div>)}</div>:<Choices disabled={ready} items={[shortTrip?"Ich würde A wählen, weil der Weg zum Bahnhof kürzer ist.":"Ich würde B wählen, weil sie drei Zimmer hat.","Ich würde C wählen, weil die Warmmiete unter 750 Euro liegt."]} onChoose={v=>{const ok=!v.includes("C wählen");playAnswer(ok);setReady(ok);setFeedback(ok?"Gut begründet! Nach weil steht das Verb am Ende.":"Rechne Kaltmiete und Nebenkosten zusammen.");}}/>}
 {feedback&&<Feedback>{feedback}</Feedback>}{ready?<Button onClick={next}>{step===2?"Fertig":"Weiter"}</Button>:<Hint>Warmmiete = Kaltmiete + Nebenkosten. Achte auch auf die neue Bedingung.</Hint>}</>;
}
export default function PilotMission({id,teacher=false}){
 const [variant,setVariant]=useState(0);
 if(!PILOT_IDS.includes(id))return null;
 const Game=id==="A1-12.1"?LostFound:id==="A2-3.8"?Restaurant:Housing;
 return <GameSoundFrame as="section" lang="de" aria-label={titles[id]} style={{...panel,display:"grid",gap:12,width:"100%",boxSizing:"border-box",maxWidth:1000,margin:"0 auto"}}>
 <header><strong>{id.split("-")[0]} · Freiwillige Übung · ohne Bewertung</strong><h2 style={{margin:"6px 0"}}>{titles[id]}</h2>{teacher&&<p>Klassenmodus: Erst gemeinsam entscheiden, dann die Rückmeldung zeigen. Lass die Lernenden ihre Entscheidung laut begründen.</p>}</header>
 <Game key={id+":"+variant} variant={variant} onReplay={()=>setVariant(v=>v+1)}/>
 <Button onClick={()=>setVariant(v=>v+1)}>Neue Runde starten</Button>
 </GameSoundFrame>;
}
export function PilotMissionLauncher({id,teacher=false}){
 const [open,setOpen]=useState(false);
 if(!PILOT_IDS.includes(id))return null;
 return <div style={{marginBlock:8}}><Button aria-expanded={open} onClick={()=>setOpen(v=>!v)}>{open?"Spiel schließen":"🎮 "+titles[id]+" spielen"}</Button>{open&&<div onKeyDown={e=>e.stopPropagation()} style={{marginTop:8}}><PilotMission id={id} teacher={teacher}/></div>}</div>;
}
