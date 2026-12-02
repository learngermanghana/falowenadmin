// Fictional A1–A2 practice; prices in cents and times local to this scenario.
export const MENU=[
 {id:"pizza",name:"Pizza",order:"eine Pizza",kind:"food",icon:"🍕",price:850},
 {id:"schnitzel",name:"Schnitzel",order:"ein Schnitzel",kind:"food",icon:"🍽️",price:1200},
 {id:"salat",name:"Salat",order:"einen Salat",kind:"food",icon:"🥗",price:650},
 {id:"wasser",name:"Wasser",order:"ein Wasser",kind:"drink",icon:"💧",price:150},
 {id:"saft",name:"Apfelsaft",order:"einen Apfelsaft",kind:"drink",icon:"🧃",price:250},
 {id:"kaffee",name:"Kaffee",order:"einen Kaffee",kind:"drink",icon:"☕",price:300}
];
export const TRAINS=[
 {id:"ice1",name:"ICE 704",destination:"Berlin",departure:"09:45",arrival:"12:15",platform:2,price:4200},
 {id:"re2",name:"RE 12",destination:"Hamburg",departure:"10:05",arrival:"12:40",platform:4,price:2400},
 {id:"ic3",name:"IC 208",destination:"Berlin",departure:"10:30",arrival:"13:15",platform:3,price:3200},
 {id:"ice4",name:"ICE 812",destination:"Berlin",departure:"11:15",arrival:"13:45",platform:6,price:4800}
];
export const RESTAURANT_BUDGET=1500,TRAIN_BUDGET=3500;
export const restaurantTotal=ids=>MENU.filter(x=>ids.includes(x.id)).reduce((a,b)=>a+b.price,0);
export const validOrder=ids=>Array.isArray(ids)&&ids.length===2&&new Set(ids).size===2&&MENU.some(x=>x.kind==="food"&&ids.includes(x.id))&&MENU.some(x=>x.kind==="drink"&&ids.includes(x.id))&&restaurantTotal(ids)<=RESTAURANT_BUDGET;
export const validTrain=id=>TRAINS.some(t=>t.id===id&&t.destination==="Berlin"&&t.departure>="10:00"&&t.arrival<="14:00"&&t.price<=TRAIN_BUDGET);
export const newAdventure=(kind,best=false)=>({stage:"greeting",selection:kind==="restaurant"?[]:"",best:best===true});
export const adventureStages=kind=>kind==="restaurant"?["greeting","selection","order","bill","done"]:["greeting","selection","ticket","platform","done"];
export function restoreAdventure(kind,raw){
 try{
 const s=JSON.parse(raw),stages=adventureStages(kind);
 if(!s||!stages.includes(s.stage)||typeof s.best!=="boolean")return newAdventure(kind);
 if(kind==="restaurant"){
  if(!Array.isArray(s.selection)||s.selection.length>2||new Set(s.selection).size!==s.selection.length||s.selection.some(id=>!MENU.some(m=>m.id===id))||new Set(MENU.filter(m=>s.selection.includes(m.id)).map(m=>m.kind)).size!==s.selection.length)return newAdventure(kind);
  if(s.stage==="greeting"&&s.selection.length||stages.indexOf(s.stage)>1&&!validOrder(s.selection))return newAdventure(kind);
 }else{
  if(typeof s.selection!=="string"||s.selection&&!TRAINS.some(t=>t.id===s.selection)||s.stage==="greeting"&&s.selection||stages.indexOf(s.stage)>1&&!validTrain(s.selection))return newAdventure(kind);
 }
 if(s.stage==="done"&&!s.best)return newAdventure(kind);
 return {stage:s.stage,selection:s.selection,best:s.best};
 }catch{return newAdventure(kind);}
}
export function selectAdventure(kind,s,id){
 if(s.stage!=="selection")return s;
 if(kind==="restaurant"){
  const item=MENU.find(m=>m.id===id);if(!item)return s;
  const selection=s.selection.includes(id)?s.selection.filter(x=>x!==id):[...s.selection.filter(x=>MENU.find(m=>m.id===x).kind!==item.kind),id];
  return {...s,selection};
 }
 return TRAINS.some(t=>t.id===id)?{...s,selection:id}:s;
}
export function confirmAdventure(kind,s){
 if(s.stage!=="selection"||!(kind==="restaurant"?validOrder(s.selection):validTrain(s.selection)))return s;
 return {...s,stage:kind==="restaurant"?"order":"ticket"};
}
export function dialogueFor(kind,s){
 if(kind==="restaurant"){
  if(s.stage==="greeting")return {speaker:"Kellner",line:"Guten Tag! Möchten Sie die Speisekarte?",prompt:"Bitte höflich um die Speisekarte.",choices:["Ja, die Speisekarte, bitte.","Eine Fahrkarte nach Berlin, bitte.","Ich suche die Apotheke."],correct:0,feedback:"Die Speisekarte, bitte. = The menu, please."};
  if(s.stage==="order"){
   const food=MENU.find(m=>m.kind==="food"&&s.selection.includes(m.id)),drink=MENU.find(m=>m.kind==="drink"&&s.selection.includes(m.id));
   return {speaker:"Kellner",line:"Was möchten Sie bestellen?",prompt:"Bestelle dein ausgewähltes Essen und Getränk.",choices:["Ich möchte bitte die Rechnung.","Ich hätte gern "+food.order+" und "+drink.order+".","Wo fährt der Zug ab?"],correct:1,feedback:"Ich hätte gern … is a polite way to order."};
  }
  if(s.stage==="bill")return {speaker:"Kellner",line:"Hat es Ihnen geschmeckt?",prompt:"Bitte um die Rechnung.",choices:["Wo ist das Gleis?","Ich brauche ein Zimmer.","Ja, sehr gut. Die Rechnung, bitte."],correct:2,feedback:"Die Rechnung, bitte. = The bill, please."};
 }else{
  if(s.stage==="greeting")return {speaker:"Schaltermitarbeiterin",line:"Guten Morgen! Wohin möchten Sie fahren?",prompt:"Bitte um eine Fahrkarte nach Berlin.",choices:["Ich möchte einen Kaffee.","Eine Fahrkarte nach Berlin, bitte.","Ich habe Hunger."],correct:1,feedback:"Eine Fahrkarte nach Berlin, bitte. = A ticket to Berlin, please."};
  if(s.stage==="ticket")return {speaker:"Schaltermitarbeiterin",line:"Möchten Sie eine einfache Fahrt oder Hin- und Rückfahrt?",prompt:"Du brauchst nur eine Hinfahrt.",choices:["Eine einfache Fahrt, bitte.","Zwei Kaffee, bitte.","Hin- und Rückfahrt, bitte."],correct:0,feedback:"Eine einfache Fahrt = a one-way journey."};
  if(s.stage==="platform"){
   const t=TRAINS.find(x=>x.id===s.selection);
   return {speaker:"Durchsage",line:"Der "+t.name+" nach Berlin fährt um "+t.departure+" Uhr von Gleis "+t.platform+" ab.",prompt:"Zu welchem Gleis musst du gehen?",choices:["Gleis 2","Gleis 4","Gleis "+t.platform],correct:2,feedback:"Gleis "+t.platform+" = platform "+t.platform+"."};
  }
 }
 return null;
}
export function answerAdventure(kind,s,index){
 const task=dialogueFor(kind,s);
 if(!task||index!==task.correct)return s;
 const stages=adventureStages(kind),stage=stages[stages.indexOf(s.stage)+1];
 return {...s,stage,best:s.best||stage==="done"};
}
export function passportStamps(cityBest,shopBest,restaurantBest,stationBest){
 return [
 {id:"city-shop",name:"Supermarkt · Stadt",icon:"🛒",done:cityBest>=1},
 {id:"city-train",name:"Bahnhof · Stadt",icon:"🚆",done:cityBest>=2},
 {id:"city-pharmacy",name:"Apotheke · Stadt",icon:"💊",done:cityBest>=3},
 {id:"shop",name:"Einkaufsabenteuer",icon:"🧺",done:shopBest===true},
 {id:"restaurant",name:"Restaurant",icon:"🍽️",done:restaurantBest===true},
 {id:"station",name:"Fahrkartenabenteuer",icon:"🎫",done:stationBest===true}
 ];
}
