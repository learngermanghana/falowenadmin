// Original language practice. All prices are fictional, in integer euro cents.
export const CHARACTERS=[
 {id:"kwame",name:"Kwame",skin:"#925c39",hair:"#30231e",shirt:"#ffd35a",accent:"#205e8c",style:"short"},
 {id:"ama",name:"Ama",skin:"#815032",hair:"#30231e",shirt:"#e9a0bc",accent:"#7c467f",style:"bun"},
 {id:"lukas",name:"Lukas",skin:"#e3ac83",hair:"#8d603c",shirt:"#8ed3ab",accent:"#246e58",style:"short"},
 {id:"amina",name:"Amina",skin:"#b57b50",hair:"#38262b",shirt:"#d0b1ed",accent:"#6250a0",style:"scarf"}
];
export const getCharacter=id=>CHARACTERS.find(c=>c.id===id)||CHARACTERS[0];
export const BUDGET=2000;
export const PRODUCTS=[
 {id:"bread",name:"Brot",unit:"1 Laib",icon:"🍞",price:250,quantity:1},
 {id:"milk",name:"Milch",unit:"1 Flasche",icon:"🥛",price:150,quantity:2},
 {id:"apples",name:"Äpfel",unit:"1 Packung",icon:"🍎",price:300,quantity:1},
 {id:"cheese",name:"Käse",unit:"1 Stück",icon:"🧀",price:450,quantity:0},
 {id:"rice",name:"Reis",unit:"1 Packung",icon:"🍚",price:350,quantity:0},
 {id:"water",name:"Wasser",unit:"1 Flasche",icon:"💧",price:100,quantity:0}
];
export const SHOPPING_LIST="Kaufe ein Brot, zwei Flaschen Milch und eine Packung Äpfel.";
export const DIALOGUES={
 greeting:{speaker:"Verkäuferin",line:"Guten Tag! Kann ich Ihnen helfen?",prompt:"Bitte freundlich um Hilfe.",choices:["Guten Tag! Wo finde ich die Milch, bitte?","Eine Fahrkarte nach Köln, bitte.","Ich habe Kopfschmerzen."],correct:0,feedback:"Wo finde ich …? is a polite way to ask where a product is.",reply:"Die Milch finden Sie im Kühlregal."},
 checkout:{speaker:"Kassierer",line:"Guten Tag! Haben Sie alles gefunden?",prompt:"Sage, dass du alles gefunden hast.",choices:["Ich komme morgen mit dem Zug.","Ja, danke. Das ist alles.","Wo ist mein Hotelzimmer?"],correct:1,feedback:"Das ist alles. = That's everything.",reply:"Das macht 8,50 Euro. Zahlen Sie bar oder mit Karte?"},
 payment:{speaker:"Kassierer",line:"Das macht 8,50 Euro. Sie haben 20 Euro in bar.",prompt:"Bezahle mit einem 20-Euro-Schein. Wie viel Wechselgeld bekommst du?",choices:["8,50 Euro","12,50 Euro","11,50 Euro"],correct:2,feedback:"20,00 € minus 8,50 € = 11,50 €.",reply:"Vielen Dank! Hier ist Ihr Wechselgeld. Auf Wiedersehen!"}
};
const STAGES=["greeting","basket","checkout","payment","done"];
export const euros=cents=>(cents/100).toFixed(2).replace(".",",")+" €";
export const basketTotal=items=>PRODUCTS.reduce((sum,p,i)=>sum+p.price*items[i],0);
export const basketMatches=items=>PRODUCTS.every((p,i)=>p.quantity===items[i]);
export const newShop=(best=false)=>({stage:"greeting",items:PRODUCTS.map(()=>0),best:best===true});
export function restoreShop(raw){
 try{
 const s=JSON.parse(raw);
 if(!s||!STAGES.includes(s.stage)||typeof s.best!=="boolean"||!Array.isArray(s.items)||s.items.length!==PRODUCTS.length||s.items.some(n=>!Number.isInteger(n)||n<0||n>20)||basketTotal(s.items)>BUDGET)return newShop();
 if(s.stage==="greeting"&&s.items.some(Boolean)||["checkout","payment","done"].includes(s.stage)&&!basketMatches(s.items)||s.stage==="done"&&!s.best)return newShop();
 return {stage:s.stage,items:s.items,best:s.best};
 }catch{return newShop();}
}
export function changeBasket(s,index,delta){
 if(s.stage!=="basket"||!Number.isInteger(index)||!PRODUCTS[index]||![1,-1].includes(delta))return s;
 const items=s.items.map((n,i)=>i===index?n+delta:n);
 if(items[index]<0||basketTotal(items)>BUDGET)return s;
 return {...s,items};
}
export function goCheckout(s){
 return s.stage==="basket"&&basketMatches(s.items)?{...s,stage:"checkout"}:s;
}
export function answerDialogue(s,index){
 const task=DIALOGUES[s.stage];
 if(!task||task.correct!==index)return s;
 const stage=s.stage==="greeting"?"basket":s.stage==="checkout"?"payment":"done";
 return {...s,stage,best:s.best||stage==="done"};
}
