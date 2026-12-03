import {A1_IMMERSIVE_SW} from "../classroomGames/data/swahili/immersiveA1.js";
export function swahiliGameStage(day){
 const mission=A1_IMMERSIVE_SW[day];
 return mission?{id:"classroom-game",type:"classroom-game",title:mission.title,kicker:"Mchezo · Game",day:Number(day),notes:"Invite the class to explain their choices aloud. Optional, ungraded practice."}:null;
}
export function withSwahiliGameFinale(lesson,stages){
 if(lesson.level!=="A1"&&!/^swahili-day-\d+$/.test(lesson.id))return stages;
 const game=swahiliGameStage(lesson.dayNumber);
 if(!game)return stages;
 if(lesson.gameOnly)return [game];
 return [...stages.filter(s=>s.id!=="classroom-game"),game];
}
export function gameOnlyLessons(authored){
 const existing=new Set(authored.map(l=>Number(l.dayNumber)));
 return Object.keys(A1_IMMERSIVE_SW).map(Number).filter(d=>!existing.has(d)).map(day=>({
 id:"swahili-game-"+day,course:"SWAHILI",language:"Kiswahili",level:"A1",dayNumber:day,day:"Somo la "+day,
 title:A1_IMMERSIVE_SW[day].title,objective:"Classroom game available; full teaching slides not yet authored.",gameOnly:true,
 assignmentId:"SWAHILI-DAY-"+day,workbookConnection:{workbookUrl:"https://www.falowen.app/campus/course/swahili/day-"+day},
 stages:[swahiliGameStage(day)]
 }));
}
