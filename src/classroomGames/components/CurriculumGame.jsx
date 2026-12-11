import storyCatalog from "../data/a1StoryCatalog.js";
import StoryAdventure from "./StoryAdventure.jsx";
import A1DayOneAdventure from "./A1DayOneAdventure/A1DayOneAdventure.jsx";
import {getFocusedA1Story} from "./A1DayOneAdventure/focusedStories.js";
import B1FocusedAdventure from "./B1FocusedAdventure/B1FocusedAdventure.jsx";
import {B1_FOCUSED_HELP} from "../data/b1FocusedHelp.js";
import B1StoryAdventure from "./B1StoryAdventure.jsx";
import { getB1Story } from "../data/b1StoryCatalog.js";
import { A1_STORY_SERIES } from "../data/storySeries.js";
import GameSoundFrame from "./GameSoundFrame.jsx";
import { classroomStorage as localStorage } from "../classroomStorage.js";
import React,{lazy,Suspense,useState} from "react";
import {CHAPTER_ADVENTURES,WORLDS,getDecisionWorld} from "../data/curriculumGameMetadata";
import {A1_STARTER} from "../data/a1StarterWorlds";
import {A2_PLANNING} from "../data/a2PlanningMissions";
import {A2_VISUAL} from "../data/a2VisualMissions";
import {VISUAL_GAMES} from "../data/a1VisualGames";
import {getCharacter} from "../data/falowenSupermarket";
import "./CampusGamesPage.css";
import "./CurriculumGames.css";

const A1StarterWorld=lazy(()=>import("./A1StarterWorld"));
const A2PlanningMission=lazy(()=>import("./A2PlanningMission"));
const A2VisualMission=lazy(()=>import("./A2VisualMission"));
const A1ChapterGames=lazy(()=>import("./A1ChapterGames"));
const ChapterAdventure=lazy(()=>import("./ChapterAdventure"));
const TopicGame=lazy(()=>import("./TopicGame"));
const DecisionWorld=lazy(()=>import("./DecisionWorld"));
const RestaurantServiceGame=lazy(()=>import("./RestaurantServiceGame"));
const RailwayJourney=lazy(()=>import("./RailwayJourney"));
const JobInterviewGame=lazy(()=>import("./JobInterviewGame"));
const WorldMission=lazy(()=>import("./WorldMission"));

class GameLoadBoundary extends React.Component {
 constructor(props){super(props);this.state={failed:false};}
 static getDerivedStateFromError(){return {failed:true};}
 render(){return this.state.failed?<div role="alert"><p>The game could not load. Use Neu starten above to retry.</p></div>:this.props.children;}
}
export function getGameIdentity(chapter,topic){
 return chapter?.id || (topic ? topic.level+":"+topic.day : "");
}
export default function CurriculumGame({chapter,topic,storageKey}){
 const identity=getGameIdentity(chapter,topic);
 const b1Story=getB1Story(identity);
 const focusedA1=chapter&&getFocusedA1Story(identity);
 const [practice,setPractice]=useState(false);
 const focusedB1=b1Story&&B1_FOCUSED_HELP[b1Story.day];
 const focused=Boolean(focusedA1||focusedB1);
 const kind=CHAPTER_ADVENTURES[identity];
 let character="kwame";
 if(storageKey)try{character=getCharacter(localStorage.getItem(storageKey+":character")).id;}catch{}
 let game;
 if(b1Story)game=<B1StoryAdventure episode={b1Story} characters={storyCatalog.characters} />;
 else if(A1_STARTER[identity])game=<A1StarterWorld id={identity} storageKey={storageKey}/>;
 else if(A2_PLANNING[identity])game=<A2PlanningMission id={identity} storageKey={storageKey}/>;
 else if(A2_VISUAL[identity])game=<A2VisualMission id={identity} storageKey={storageKey}/>;
 else if(identity==="A2:11")game=<RailwayJourney storageKey={storageKey}/>;
 else if(kind&&storageKey)game=<ChapterAdventure kind={kind} storageKey={storageKey} identity={identity}/>;
 else if(WORLDS[identity])game=<WorldMission key={storageKey+":"+identity} id={identity} storageKey={storageKey}/>;
 else if(identity==="A2:13")game=<JobInterviewGame storageKey={storageKey}/>;
 else if(identity==="A2:8")game=<RestaurantServiceGame storageKey={storageKey}/>;
 else if(getDecisionWorld(identity))game=<DecisionWorld id={identity} storageKey={storageKey}/>;
 else if(chapter&&storageKey)game=<A1ChapterGames storageKey={storageKey+":a1-chapters:v1"} character={character} initialChapter={chapter.id} initialVisual={Boolean(VISUAL_GAMES[chapter.id]&&["A1-2.3","A1-12.1"].includes(chapter.id))} embedded/>;
 else if(topic)game=<TopicGame game={topic}/>;
 else return null;
 const episode=chapter&&storyCatalog.episodes.find(e=>e.lessonId===identity||e.aliases.includes(identity));
 const legacy=episode?<StoryAdventure series={A1_STORY_SERIES} episode={episode} characters={storyCatalog.characters}>{game}</StoryAdventure>:game;
 const adventure=focusedA1?<A1DayOneAdventure identity={identity} onPractice={identity==="A1-0.1"?undefined:()=>setPractice(true)}/>:focusedB1?<B1FocusedAdventure episode={b1Story} characters={storyCatalog.characters} onPractice={()=>setPractice(true)}/>:null;
 return <GameSoundFrame className="curriculum-game-player city-games" level={topic?.level || (chapter ? "A1" : null)} day={chapter?.day || topic?.day} key={storageKey+":"+identity}><GameLoadBoundary><Suspense fallback={<p role="status">Loading game…</p>}>{focused?<><div style={practice?{display:"none"}:undefined}>{adventure}</div>{practice&&<><button type="button" className="city-secondary" onClick={()=>setPractice(false)}>Zurück zum Abenteuer</button>{legacy}</>}</>:legacy}</Suspense></GameLoadBoundary></GameSoundFrame>;
}
