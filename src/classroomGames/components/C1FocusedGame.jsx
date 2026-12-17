import React, {useEffect,useId,useRef,useState} from "react";
import {AdventureAction, AdventureEnglishHelp, AdventureEnglishToggle, AdventureProgress, AdventureWorld} from "./FocusedStoryAdventure";
import {SceneOutcome, SceneTrail} from "./StorySceneVisuals";
import {useGameToast} from "./GameToast";
import {playAnswer,playAdvance} from "./gameAudio";
import "./B1FocusedAdventure/B1FocusedAdventure.css";
import "./AdvancedStoryAdventure.css";

const strength = choice => choice[1].reduce((sum,n)=>sum+n,0);
export function isStrongDecision(round, choice) {
 return strength(choice)===Math.max(...round.choices.map(strength));
}
const PLACES={travel:["station","Bahnhof"],friends:["cafe","Café"],media:["office","Redaktion"],classroom:["classroom","Seminarraum"],office:["office","Besprechungsraum"],general:["office","Projektbüro"],forms:["office","Beratungsstelle"],cinema:["cinema","Kino"],onlineShop:["market","Markt"],environment:["park","Park"],river:["park","Am Fluss"],health:["clinic","Gesundheitszentrum"],workshop:["workshop","Werkstatt"],home:["home","Wohnung"],park:["park","Park"],market:["market","Markt"],street:["street","Stadt"],gallery:["gallery","Galerie"],research:["classroom","Forschungsraum"],academic:["classroom","Seminarraum"]};
const caseIcons={travel:"🚉",media:"📰",onlineShop:"🛒",market:"🛒",river:"🌊",environment:"🌱",health:"🩺",research:"🔬",academic:"🗂️",workshop:"🛠️",friends:"💬",cinema:"🎬"};
export default function C1FocusedGame({id,world}){
 const [level,day]=id.split(":");
 const [game,setGame]=useState({picks:[],reviewing:false});
 const [selected,setSelected]=useState(null);
 const [english,setEnglish]=useState(false);
 const [toast,notify]=useGameToast();
 const heading=useRef(null), feedback=useRef(null), interacted=useRef(false);
 const titleId=useId();
 const {picks,reviewing}=game;
 const done=picks.length===world.rounds.length&&!reviewing;
 const step=Math.min(reviewing?picks.length-1:picks.length,world.rounds.length-1);
 const round=world.rounds[step];
 const choice=reviewing?round.choices[picks[step]]:null;
 const strong=choice&&isStrongDecision(round,choice);
 const points=picks.reduce((sum,pick,index)=>sum+Number(isStrongDecision(world.rounds[index],world.rounds[index].choices[pick])),0);
 const [zone,place]=PLACES[world.scene]||(/Fluss|Umwelt|Klima/.test(world.title)?PLACES.park:level==="C1"?PLACES.academic:PLACES.office);
 useEffect(()=>{
   if(!interacted.current)return;
   const target=reviewing?feedback.current:heading.current;
   target?.focus({preventScroll:true});
   if(target){const bounds=target.getBoundingClientRect();if(bounds.top<10||bounds.bottom>window.innerHeight-42)target.scrollIntoView?.({block:"nearest"});}
 },[step,reviewing,done]);
 function confirm(){
   if(selected===null||reviewing||done)return;
   interacted.current=true;
   const good=isStrongDecision(round,round.choices[selected]);
   notify(good?"success":"choice");playAnswer(good);
   setGame(current=>current.reviewing||current.picks.length!==step?current:{picks:[...current.picks,selected],reviewing:true});
 }
 function advance(){
   if(!reviewing)return;
   interacted.current=true;const last=picks.length===world.rounds.length;
   notify(last?"complete":null);playAdvance(last);setSelected(null);
   setGame(current=>({...current,reviewing:false}));
 }
 function retry(){
   interacted.current=true;notify("retry");setSelected(null);
   setGame(current=>({picks:current.picks.slice(0,-1),reviewing:false}));
 }
 function replay(){
   interacted.current=true;notify(null);setSelected(null);setGame({picks:[],reviewing:false});
 }
 return <section className="focused-story-adventure b1-focused-adventure advanced-story-adventure" data-c1-focused={level==="C1"?"true":undefined} data-b2-focused={level==="B2"?"true":undefined} data-advanced-focused="true" data-screen={done?"results":step+1} lang="de" aria-labelledby={titleId}>
   {toast}
   <header className="site-header"><div className="header-inner">
     <p className="eyebrow"><span className="level">{level}</span>{level==="C1"?"Lukas hinterfragt die Welt":"Lukas übernimmt Verantwortung"}</p>
     <AdventureEnglishToggle enabled={english} onToggle={()=>setEnglish(value=>!value)}/>
   </div></header>
   <div className="game">
     <div className="masthead"><div><p className="eyebrow">Tag {day} · <span>Seite {done?world.rounds.length+1:step+1}/{world.rounds.length+1}</span></p><h2 id={titleId} className="adventure-title">{world.title}</h2></div>
       <AdventureProgress total={world.rounds.length} index={step} completed={picks.length} finished={done}/>
     </div>
     <div className="game-grid">
       <AdventureWorld place={place} time={"Tag "+day} zone={zone} start={24} destination={24} anchored arrived={reviewing||done}>
         <SceneOutcome key={step+":"+reviewing+":"+done} kind={reviewing?"decision":"preview"}
           icon={caseIcons[world.scene]||"🗂️"} label={done?"Fallakte abgeschlossen":round.title}>
           {reviewing?choice[2]:undefined}
         </SceneOutcome>
         <SceneTrail label="Entscheidungen in der Fallakte" entries={picks.slice(0,reviewing?step:picks.length).map((pick, i) => ({
           icon:isStrongDecision(world.rounds[i], world.rounds[i].choices[pick])?"✓":"◇",
           label:world.rounds[i].choices[pick][0],
         }))}/>
       </AdventureWorld>
       <section className="story">
         <div>
           <p className="story-kicker">{done?"Abenteuer abgeschlossen":"Szene "+(step+1)+" · "+place}</p>
           <h3 className="task-title" ref={heading} tabIndex={-1}>{done?"Mission abgeschlossen!":round.title}</h3>
           {done?<><p className="story-copy">Lukas hat alle Entscheidungen getroffen.</p><p className="story-brief">{points}/{world.rounds.length} Spielpunkte</p>
             <ul className="results" aria-label="Deine Entscheidungen">{world.rounds.map((entry,i)=><li key={i}><span>{entry.title}</span><strong>{entry.choices[picks[i]][0]}</strong></li>)}</ul>
             <p className="story-copy">Spielpunkte beziehen sich auf die simulierten Folgen, nicht auf eine Kursnote.</p>
             {english&&<AdventureEnglishHelp>You completed the scenario. Review your decisions; the points describe simulated consequences, not your German proficiency.</AdventureEnglishHelp>}
           </>:reviewing?<div className="feedback-quote" role="status" aria-label="Folge deiner Entscheidung" ref={feedback} tabIndex={-1}>
             <strong>{strong?"Starke Entscheidung!":"Eine andere Perspektive"}</strong><p>{choice[0]}</p><p>{choice[2]}</p>
             {english&&<AdventureEnglishHelp>{strong?"Your choice is among the strongest in this simulation.":"Compare the consequence with the case evidence. You can continue or reconsider your choice."}</AdventureEnglishHelp>}
           </div>:<>
             {step===0&&<p className="story-copy">{world.intro}</p>}
             {step===0&&world.objective&&<p className="story-copy">{world.objective}</p>}
             {world.evidence?.length>0&&<div className="feedback-quote"><strong>Fallakte · fiktive Informationen</strong><ul>{world.evidence.filter(item=>step!==0||item!==world.intro).map((item,i)=><li key={i}>{item}</li>)}</ul></div>}
             <p className="story-brief">{round.prompt}</p>
             {english&&<AdventureEnglishHelp>{level==="C1"?"Distinguish the available evidence from assumptions. Choose a defensible conclusion and consider limitations.":"Compare the alternatives, acknowledge other perspectives and choose a response you can justify."}</AdventureEnglishHelp>}
           </>}
         </div>
         <div className="actions">
           {done?<><AdventureAction onClick={replay} english={english&&"Play again"}>Erneut spielen</AdventureAction>
             <p className="story-copy">Gemeinsam geschafft! · ★</p>
           </>:reviewing?<><AdventureAction onClick={advance} english={english&&(picks.length===world.rounds.length?"View your results":"Continue")}>{picks.length===world.rounds.length?"Bilanz ansehen":"Weiter"}</AdventureAction>
             {!strong&&<button type="button" className="command advanced-retry" onClick={retry}>Andere Entscheidung ausprobieren</button>}
           </>:<>
             <div className="advanced-options" role="group" aria-label="Wähle eine Antwort">
               {round.choices.map((option,i)=><button type="button" className="command" key={i} aria-pressed={selected===i} onClick={()=>setSelected(i)}><span className="command-icon" aria-hidden="true">{String.fromCharCode(65+i)}</span><span className="command-label">{option[0]}</span></button>)}
             </div>
             <button type="button" className="command command-primary" disabled={selected===null} onClick={confirm}>Antwort bestätigen{english&&<span className="command-help" lang="en">Confirm your choice</span>}</button>
           </>}
         </div>
       </section>
     </div>
   </div>
 </section>;
}
