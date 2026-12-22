// Original ungraded A1–A2 practice; never used for assessment marking.
export const START=[3,2];
export const PLACES=[
 {id:"shop",name:"Supermarkt",x:0,y:0,icon:"🛒"},
 {id:"train",name:"Bahnhof",x:6,y:0,icon:"🚆"},
 {id:"pharmacy",name:"Apotheke",x:0,y:4,icon:"💊"},
 {id:"post",name:"Post",x:3,y:0,icon:"✉️"},
 {id:"cafe",name:"Restaurant",x:6,y:4,icon:"🍽️"}
];
export const MISSIONS=[
 {place:"shop",directions:"Gehe drei Felder nach links und zwei Felder nach oben.",hint:"Go left three spaces, then up two.",questions:[
 {prompt:"Du möchtest Brot kaufen. Was sagst du?",choices:["Ich hätte gern ein Brot.","Ich fahre mit dem Zug.","Ich brauche einen Arzt."],correct:0,feedback:"Ich hätte gern ein Brot. = I would like a loaf of bread."},
 {prompt:"Das Brot kostet 2 Euro. Was fragst du an der Kasse?",choices:["Wie spät ist es?","Kann ich mit Karte bezahlen?","Wo ist Gleis zwei?"],correct:1,feedback:"Mit Karte bezahlen = pay by card."}]},
 {place:"train",directions:"Gehe sechs Felder nach rechts zum Bahnhof.",hint:"Go six spaces to the right.",questions:[
 {prompt:"Du möchtest nach Berlin fahren. Was sagst du?",choices:["Wo ist die Apotheke?","Eine Fahrkarte nach Berlin, bitte.","Ich möchte die Rechnung."],correct:1,feedback:"Eine Fahrkarte nach Berlin, bitte. = A ticket to Berlin, please."},
 {prompt:"Dein Zug fährt um 14 Uhr von Gleis 3. Wohin gehst du?",choices:["Zu Gleis 1.","Zum Ausgang.","Zu Gleis 3."],correct:2,feedback:"Gleis 3 = platform/track 3."}]},
 {place:"pharmacy",directions:"Gehe vier Felder nach unten und dann sechs Felder nach links.",hint:"Go down four spaces, then left six.",questions:[
 {prompt:"Du hast Kopfschmerzen. Was sagst du?",choices:["Ich habe Hunger.","Ich suche einen Bahnhof.","Ich habe Kopfschmerzen."],correct:2,feedback:"Ich habe Kopfschmerzen. = I have a headache."},
 {prompt:"Du möchtest wissen, wie oft du ein Medikament nehmen sollst. Was fragst du?",choices:["Wie oft soll ich das Medikament nehmen?","Wie viel Uhr ist es?","Wo kann ich Brot kaufen?"],correct:0,feedback:"Wie oft? = How often? Always follow the pharmacist's instructions."}]},
 {place:"cafe",directions:"Gehe sechs Felder nach rechts zum Restaurant.",hint:"Go right six spaces.",questions:[
 {prompt:"Du hast Durst. Was bestellst du?",choices:["Eine Fahrkarte, bitte.","Ein Wasser, bitte.","Eine Briefmarke, bitte."],correct:1,feedback:"Ein Wasser, bitte. = A water, please."},
 {prompt:"Du möchtest bezahlen. Was sagst du?",choices:["Die Rechnung, bitte.","Wo ist die Post?","Guten Appetit!"],correct:0,feedback:"Die Rechnung, bitte. = The bill, please."}]},
 {place:"post",directions:"Gehe drei Felder nach links und dann vier Felder nach oben zur Post.",hint:"Go left three spaces, then up four.",questions:[
 {prompt:"Du möchtest einen Brief schicken. Was brauchst du?",choices:["Eine Speisekarte.","Eine Fahrkarte.","Eine Briefmarke."],correct:2,feedback:"Die Briefmarke = the stamp."},
 {prompt:"Du möchtest den Preis wissen. Was fragst du?",choices:["Wie spät ist es?","Was kostet die Briefmarke?","Wo ist der Bahnhof?"],correct:1,feedback:"Was kostet die Briefmarke? = How much is the stamp?"}]}
];
export const isRoad=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<=6&&y>=0&&y<=4&&(x%3===0||y%2===0);
export const newGame=()=>({position:[...START],mission:0,question:0,best:0});
export const targetFor=state=>PLACES.find(p=>p.id===MISSIONS[state.mission]?.place);
export const arrived=state=>{const t=targetFor(state);return !!t&&state.position[0]===t.x&&state.position[1]===t.y;};
export function moveCity(state,dx,dy){
 if(state.mission>=MISSIONS.length||arrived(state)||!Number.isInteger(dx)||!Number.isInteger(dy)||Math.abs(dx)+Math.abs(dy)!==1)return state;
 const [x,y]=[state.position[0]+dx,state.position[1]+dy];
 return isRoad(x,y)?{...state,position:[x,y]}:state;
}
export function completeAnswer(state,choice){
 const question=MISSIONS[state.mission]?.questions[state.question];
 if(!arrived(state)||!question||choice!==question.correct)return state;
 if(state.question+1<MISSIONS[state.mission].questions.length)return {...state,question:state.question+1};
 const mission=state.mission+1;
 return {...state,mission,question:0,best:Math.max(state.best,mission)};
}
export function restoreCity(raw){
 try{
 const s=JSON.parse(raw);
 if(!s||!Array.isArray(s.position)||s.position.length!==2||!isRoad(...s.position)||!Number.isInteger(s.mission)||s.mission<0||s.mission>MISSIONS.length||!Number.isInteger(s.question)||s.question<0||s.question>1||!Number.isInteger(s.best)||s.best<s.mission||s.best>MISSIONS.length)return newGame();
 if(s.mission===MISSIONS.length&&s.question!==0||s.question>0&&!arrived(s))return newGame();
 return {position:s.position,mission:s.mission,question:s.question,best:s.best};
 }catch{return newGame();}
}
