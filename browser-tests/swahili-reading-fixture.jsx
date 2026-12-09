import React,{useState} from "react";
import {createRoot} from "react-dom/client";
import {SwahiliClassroomReading} from "../src/components/SwahiliClassroomActivities.jsx";
import {buildSwahiliClassroomStages} from "../src/utils/swahiliClassroomStages.js";
import {swahiliSlidePacks} from "../src/data/swahiliSlidePacks.js";
import "../src/components/SwahiliTeachingSlides.css";
const params=new URLSearchParams(location.search);
const lesson=swahiliSlidePacks[params.get("level")||"A1"].find(l=>l.id===params.get("lesson"))||swahiliSlidePacks.A1.find(l=>l.dayNumber===11);
const stage=buildSwahiliClassroomStages(lesson).find(s=>s.id==="reading");
function Fixture(){const [phase,setPhase]=useState("idle");return <SwahiliClassroomReading stage={stage} readingPhase={phase} onReadingPhase={setPhase}/>;}
createRoot(document.getElementById("root")).render(<Fixture/>);