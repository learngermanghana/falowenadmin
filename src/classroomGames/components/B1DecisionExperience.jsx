import React from "react";
import "./B1DecisionExperience.css";

export function B1Story({world,history,selected}){
 return <section className="b1-story" aria-label="Dein Spielverlauf">
 <ol>{world.rounds.map((round,i)=><li key={i} data-state={i<history.length?"confirmed":i===history.length?"current":"waiting"}>
 <span aria-hidden="true">{i<history.length?"✓":i+1}</span><div><strong>{round.title}</strong>{i<history.length&&<p>{history[i][2]}</p>}{i===history.length&&selected&&<small>Vorschau · noch nicht bestätigt</small>}</div></li>)}</ol>
 </section>;
}
export function B1Impact({labels,choice}){
 return <div className="b1-impact" aria-label="Auswirkungen dieser Wahl">
 {labels.map((label,i)=><span key={label} data-direction={Math.sign(choice[1][i])}>{label}: <strong>{choice[1][i]>0?"+":""}{choice[1][i]}</strong></span>)}
 </div>;
}
export function B1SpeakingCoach(){
 return <details className="b1-speaking-coach"><summary>Redemittel zum Begründen und Verhandeln</summary>
 <p>Ich würde …, weil …</p><p>Ich verstehe deinen Vorschlag, aber …</p><p>Wir könnten uns darauf einigen, dass …</p><p>Wenn wir …, dann …</p>
 <small>Sprich frei. Deine Antwort wird nicht aufgenommen oder bewertet.</small></details>;
}

export function B1ConsequenceMeter({value,preview,min,max}){
 const scale=n=>Math.max(0,Math.min(100,(n-min)/(max-min)*100));
 const zero=scale(0),confirmed=scale(value),tentative=scale(preview);
 return <div className="b1-consequence-track" aria-hidden="true">
 <i className="b1-zero" style={{left:zero+"%"}}/>
 <span className="b1-confirmed-fill" style={{left:Math.min(zero,confirmed)+"%",width:Math.abs(confirmed-zero)+"%"}}/>
 <span className="b1-preview-fill" style={{left:Math.min(confirmed,tentative)+"%",width:Math.abs(tentative-confirmed)+"%"}}/>
 </div>;
}
const sceneIcons={rail:"🚆",housing:"🏠",friends:"🤝",river:"🌿",office:"💼",travel:"🧳",classroom:"📚",workshop:"🛠️",restaurant:"🍽️",cinema:"🎬",nature:"🌳",studio:"🎙️",repair:"🧵",onlineShop:"🛒",mobility:"🚲",remote:"💻",forms:"📋",clinic:"💬",offline:"📱",team:"🤝"};
export function B1SceneCaption({kind,title,round,history,done}){
 return <div className="b1-scene-caption" data-scene={kind} data-done={done}>
 <span className="b1-scene-icon" aria-hidden="true">{sceneIcons[kind]||"🧭"}</span>
 <div><strong>{title}</strong><small>{done?"Abenteuer abgeschlossen":round?.title}</small></div>
 <span aria-hidden="true">{history.length>0?"✓":"◆"}</span>
 </div>;
}
