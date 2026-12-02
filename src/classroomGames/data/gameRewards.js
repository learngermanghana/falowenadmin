import { classroomStorage as localStorage } from "../classroomStorage.js";
// Optional device-local practice rewards, not academic grades.
const rewardKey=(key,id)=>key+":rewards:v1:"+id;
export function readGameStars(key,id){
 if(!key||!id)return 0;
 try{const n=Number(localStorage.getItem(rewardKey(key,id)));return Number.isInteger(n)&&n>=1&&n<=3?n:0;}catch{return 0;}
}
export function saveGameStars(key,id,stars){
 if(!key||!id||!Number.isInteger(stars)||stars<1||stars>3)return false;
 try{localStorage.setItem(rewardKey(key,id),String(Math.max(stars,readGameStars(key,id))));return true;}catch{return false;}
}
export function starsForErrors(errors,threshold=3){return errors===0?3:errors<threshold?2:1;}
export function summarizeRewards(cards,key,isComplete){
 return cards.reduce((sum,c)=>{
  const stars=readGameStars(key,c.id),complete=Boolean(stars||isComplete(c));
  return {completed:sum.completed+Number(complete),xp:sum.xp+(complete?100:0),stars:sum.stars+stars};
 },{completed:0,xp:0,stars:0});
}
