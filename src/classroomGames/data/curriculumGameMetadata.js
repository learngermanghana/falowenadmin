import {C1_FINAL_WORLDS} from "./c1FinalWorlds.js";
import {B2_DEBATE_WORLDS} from "./b2DebateWorlds.js";
import { classroomStorage as localStorage } from "../classroomStorage.js";
import {DECISION_WORLDS,RIVER_WORLDS} from "./decisionWorlds.js";
import {RIVER_ROUNDS} from "./topicGames.js";
export const WORLDS={
 "A2:17":{title:"Apotheken-Mission",setting:"Apotheke",icon:"✚",rounds:[
 {ask:"Guten Tag. Ich habe Halsschmerzen. Wo kann ich mich beraten lassen?",items:["Beratungstheke","Kasse","Ausgang"],answer:0,feedback:"An der Beratungstheke können wir über Ihre Beschwerden sprechen."},
 {ask:"Seit wann haben Sie Beschwerden?",items:["Seit zwei Tagen.","Um zwei Euro.","In der Apotheke."],answer:0,feedback:"Danke für die Information."},
 {ask:"Was steht auf dem Schild: Bei Fragen bitte das Fachpersonal fragen?",items:["Das Fachpersonal um Rat bitten","Einfach etwas einnehmen","Die Hinweise ignorieren"],answer:0,feedback:"Richtig. Lassen Sie sich beraten."}]},
 "A2:18":{title:"Bank Challenge",setting:"Bank",icon:"€",rounds:[
 {ask:"Ich möchte ein Konto eröffnen. Was brauche ich?",items:["Kinokarte","Ausweis","Speisekarte"],answer:1,feedback:"Der Ausweis gehört zur fiktiven Kontoeröffnung."},
 {ask:"Auf Ihrem Spielkonto sind 80 Euro. Sie zahlen 20 Euro ein.",items:["60 Euro","80 Euro","100 Euro"],answer:2,feedback:"Jetzt sind 100 Euro auf dem Konto."},
 {ask:"Sie möchten 30 Euro abheben. Wie viel bleibt auf dem Spielkonto?",items:["70 Euro","130 Euro","30 Euro"],answer:0,feedback:"Die Abhebung ist abgeschlossen. Noch 70 Euro."}]}
};
export function readWorldBest(storageKey,id){
 if(!storageKey)return false;
 try{return localStorage.getItem(storageKey+":world:"+id+":best")==="true";}catch{return false;}
}
export function getDecisionWorld(id){
 if(DECISION_WORLDS[id])return DECISION_WORLDS[id];
 if(C1_FINAL_WORLDS[id])return C1_FINAL_WORLDS[id];
 if(B2_DEBATE_WORLDS[id])return B2_DEBATE_WORLDS[id];
 if(!RIVER_WORLDS.includes(id))return null;
 const level=id.split(":")[0];
 return {title:"Scham am Fluss",labels:["Fluss","Vertrauen"],intro:"Nach einem Fest liegt Müll am Fluss. Übernimm Verantwortung und plane die nächsten Maßnahmen.",rounds:RIVER_ROUNDS.map(r=>({title:r.title,prompt:r.situation,choices:r.choices.map(c=>[c.label,[c.river,c.trust],c.result])})),reflection:level==="B1"?"Es ist uns peinlich, dass … Deshalb werden wir …":level==="B2"?"Welche Daten brauchen wir, um Rückgabequote und Restabfall zu vergleichen?":"Formuliere eine Stellungnahme mit Eingeständnis, Wiedergutmachung und überprüfbarem Versprechen."};
}
export const CHAPTER_ADVENTURES=Object.freeze({"A1-3":"shop","A1-8":"station","A1-11":"directions","A2:11":"station"});
export function readRestaurantBest(k){if(!k)return false;try{return localStorage.getItem(k+":A2:8:restaurant:v2")==="true";}catch{return false;}}
export function readRailBest(k){if(!k)return false;try{return localStorage.getItem(k+":A2:11:rail:v2")==="true";}catch{return false;}}
