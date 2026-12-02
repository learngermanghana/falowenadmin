// A1 optional original practice. Lesson metadata is derived from the canonical catalog.
// These are games, not exam questions, assignments, or official marks.
import {getLessonsByLevel} from "./lessonCatalog.js";

const pick=(prompt,answer,distractors,feedback)=>({type:"pick",prompt,answer,options:[answer,...distractors],feedback});
const order=(prompt,answer,feedback)=>({type:"order",prompt,answer:answer.split(" "),feedback});
const collect=(prompt,answer,options,feedback)=>({type:"collect",prompt,answer,options,feedback});
const number=(prompt,answer,feedback)=>({type:"number",prompt,answer:String(answer),feedback});
const oral=(prompt,model,speaking)=>({type:"oral",prompt,model,speaking,feedback:"Compare your spoken answer with the example. You can try again; this is self-practice, not an assessed recording."});
const packs={
 "A1-0.1":{name:"Hallo, neue Freunde!",icon:"👋",scene:"You meet someone at a language school in the morning.",steps:[
  pick("Es ist 8 Uhr. Was sagst du?","Guten Morgen!",["Gute Nacht!","Auf Wiedersehen!"],"Guten Morgen is a greeting in the morning."),
  order("Ask how your new friend is:","Wie geht es dir?","Wie geht es dir? = How are you?"),
  pick("Dein Freund fragt: Wie geht es dir?","Mir geht es gut, danke.",["Ich heiße gut.","Es kostet drei Euro."],"Mir geht es gut is a natural answer.")]},
 "A1-0.2_1.1":{name:"Alphabet-Detektiv",icon:"🔤",scene:"Help the school receptionist complete a name badge.",steps:[
  order("Spell the name AMA in order:","A M A","A–M–A spells Ama."),
  pick("Welches Pronomen passt zu Lukas?","er",["sie","wir"],"Use er for Lukas in this example."),
  order("Build: I learn German.","Ich lerne Deutsch.","With ich, lernen becomes lerne.")]},
 "A1-1.2":{name:"Wer macht was?",icon:"🧩",scene:"Meet classmates and connect people with their actions.",steps:[
  pick("Ama sagt: Ich ___ in Accra.","wohne",["wohnst","wohnen"],"Ich wohne; du wohnst; wir wohnen."),
  order("Tell Lukas: You learn German.","Du lernst Deutsch.","Du takes lernst."),
  order("Build: We are students.","Wir sind Schüler.","Sein: wir sind.")]},
 "A1-2":{name:"Zahlenjagd",icon:"📦",scene:"Deliver three parcels to the right doors.",steps:[
  pick("Hausnummer siebenundzwanzig","27",["72","22"],"Siebenundzwanzig is 27."),
  pick("Hausnummer zweiundvierzig","42",["24","44"],"Zweiundvierzig is 42."),
  pick("Hausnummer fünfzehn","15",["50","55"],"Fünfzehn is 15. Fünfzig is 50.")]},
 "A1-1.3":{name:"Mein Namensschild",icon:"🪪",scene:"Introduce yourself and label classroom objects.",steps:[
  order("Introduce yourself as Ama.","Ich heiße Ama.","Ich heiße … introduces a name."),
  collect("Sammle die Wörter mit dem Artikel der.",["der Tisch","der Stuhl"],["die Tasche","der Tisch","das Buch","der Stuhl"],"Der Tisch and der Stuhl are masculine nouns."),
  oral("Say your name, where you come from and where you live in German.","Ich heiße Ama. Ich komme aus Ghana. Ich wohne in Accra.",{"partner":"lukas","role":"Mitschüler","intro":"Hallo! Wir sind im Deutschkurs.","questions":["Wie heißt du?","Woher kommst du?","Wo wohnst du?"],"keywords":["Name","Herkunft","Wohnort"],"seconds":30})]},
 "A1-2.3":{name:"Familienalbum",icon:"👪",scene:"Help a friend describe a family album and free time.",steps:[
  collect("Wähle die Familienmitglieder.",["die Mutter","der Bruder"],["der Bahnhof","die Mutter","das Brot","der Bruder"],"Mutter and Bruder are family members."),
  order("Tell your friend: My sister plays football.","Meine Schwester spielt Fußball.","Meine Schwester is feminine; spielt agrees with sie."),
  oral("Describe two family members and one hobby.","Meine Mutter heißt Anna. Ich habe einen Bruder. Ich spiele gern Fußball.",{"partner":"ama","role":"Freundin","intro":"Erzähl mir etwas über deine Familie und Freizeit.","questions":["Wie heißt deine Mutter oder dein Vater?","Hast du Geschwister?","Was machst du gern in deiner Freizeit?"],"keywords":["Eltern","Geschwister","Hobby"],"seconds":60})]},
 "A1-3":{name:"Auf dem Markt",icon:"🛒",scene:"Find a good price and ask a seller politely.",related:"shop",steps:[
  pick("Du möchtest den Preis wissen. Was fragst du?","Wie viel kostet das?",["Wo wohnst du?","Wie spät ist es?"],"Wie viel kostet das? asks the price."),
  number("Ein Brot kostet 3 Euro. Zwei Brote kosten wie viel?",6,"Two loaves at 3 euros each cost 6 euros."),
  order("Ask for a loaf of bread.","Ich möchte ein Brot.","Ich möchte … is a polite request.")]},
 "A1-4":{name:"Reisepass der Sprachen",icon:"🌍",scene:"Travel between countries and meet speakers of different languages.",steps:[
  pick("Woher kommt Lukas? Er kommt aus Deutschland. Welche Sprache spricht er in diesem Beispiel?","Deutsch",["Spanisch","Italienisch"],"Deutschland – Deutsch is the pair in this scenario."),
  collect("Wähle die Sprachen, nicht die Länder.",["Deutsch","Englisch"],["Ghana","Deutsch","Frankreich","Englisch"],"Deutsch and Englisch are languages."),
  order("Say: I come from Ghana.","Ich komme aus Ghana.","Use aus for origin.")]},
 "A1-5":{name:"Kasus-Werkstatt",icon:"🐕",scene:"Help a dog owner make correct nominative and accusative sentences.",steps:[
  pick("___ Hund ist klein.","Der",["Den","Das"],"Der Hund is the subject, so nominative der."),
  pick("Ich sehe ___ Hund.","den",["der","das"],"Masculine accusative der becomes den."),
  order("Build: I have a dog.","Ich habe einen Hund.","Haben takes an accusative object; einen Hund.")]},
 "A1-6":{name:"Farben im Zimmer",icon:"🎨",scene:"Solve three clues by finding objects in the room.",steps:[
  pick("Finde die rote Lampe.","lamp",["bag","book"],"Die Lampe ist rot."),
  pick("Finde das grüne Buch.","book",["lamp","bag"],"Das Buch ist grün."),
  pick("Finde die blaue Tasche.","bag",["book","lamp"],"Die Tasche ist blau.")]},
 "A1-7":{name:"Uhren-Laden",icon:"🕒",scene:"Read clocks to arrange a meeting.",steps:[
  pick("Es ist 3:00 Uhr. Was sagst du?","Es ist drei Uhr.",["Es ist vier Uhr.","Es ist halb drei."],"3:00 is drei Uhr."),
  pick("Es ist 3:30 Uhr. Wie spät ist es?","Es ist halb vier.",["Es ist halb drei.","Es ist vier Uhr."],"Halb vier means half an hour before four."),
  order("Arrange a meeting at eight.","Wir treffen uns um acht Uhr.","Um introduces a clock time.")]},
 "A1-8":{name:"Fahrplan lesen",icon:"🚆",scene:"Read a 24-hour timetable and make a train plan.",related:"station",steps:[
  pick("Der Zug fährt um 18:15 Uhr. Welche Uhrzeit passt?","achtzehn Uhr fünfzehn",["acht Uhr fünfzehn","achtzehn Uhr fünfzig"],"18:15 = achtzehn Uhr fünfzehn."),
  number("Der Zug fährt um 14 Uhr und kommt um 16 Uhr an. Wie viele Stunden dauert die Fahrt?",2,"16 − 14 = 2 Stunden."),
  order("Ask when the train leaves.","Wann fährt der Zug?","Wann asks about time.")]},
 "A1-3.5":{name:"Zeit, Geld und Fragen",icon:"🗓️",scene:"Organize a day using numbers, prices and questions.",steps:[
  number("Zwei Tickets kosten je 7 Euro. Gesamtpreis?",14,"14 Euro = vierzehn Euro."),
  order("Ask the time.","Wie spät ist es?","W-question: question word, verb, subject."),
  order("Make a yes/no question: Do you have time?","Hast du Zeit?","A yes/no question begins with the verb.")]},
 "A1-3.6":{name:"Was kannst du?",icon:"🎯",scene:"Plan what you can, must and want to do today.",steps:[
  pick("Ich ___ heute arbeiten. Es ist Pflicht.","muss",["kann","möchte"],"Müssen expresses necessity."),
  order("Say: I can speak German.","Ich kann Deutsch sprechen.","The modal verb is in second position; the infinitive goes at the end."),
  order("Say: We want to go home.","Wir wollen nach Hause gehen.","Wollen + infinitive gehen.")]},
 "A1-4.7":{name:"Sprechstudio",icon:"🎙️",scene:"Practise a short introduction and polite requests. No official exam scoring.",steps:[
  oral("Introduce yourself: name, country, residence and language.","Ich heiße Lukas. Ich komme aus Deutschland. Ich wohne in Berlin. Ich spreche Deutsch.",{"partner":"amina","role":"Gesprächspartnerin","intro":"Guten Tag! Stellen Sie sich bitte vor.","questions":["Wie heißen Sie?","Woher kommen Sie?","Wo wohnen Sie?","Welche Sprachen sprechen Sie?"],"keywords":["Name","Land","Wohnort","Sprachen"],"seconds":60}),
  order("Ask for someone's telephone number.","Wie ist deine Telefonnummer?","A clear W-question for a familiar conversation."),
  oral("Ask politely for a glass of water, then thank the person.","Ein Glas Wasser, bitte. Vielen Dank!",{"partner":"kwame","role":"Kellner","intro":"Guten Tag! Was möchten Sie trinken?","questions":["Was möchten Sie trinken?","Wie bitten Sie höflich darum?","Wie bedanken Sie sich?"],"keywords":["Wasser","Bitte","Dank"],"seconds":30})]},
 "A1-9":{name:"Nein, danke!",icon:"🚫",scene:"Correct misunderstandings using kein and nicht.",steps:[
  pick("Ich habe ___ Auto.","kein",["nicht","keine"],"Kein negates an indefinite neuter noun: ein Auto → kein Auto."),
  pick("Der Kaffee ist ___ heiß.","nicht",["kein","keine"],"Nicht negates adjectives such as heiß."),
  order("Say: I do not have a dog.","Ich habe keinen Hund.","Masculine accusative: keinen Hund.")]},
 "A1-10":{name:"Essen bestellen",icon:"🍽️",scene:"Fill your customer's tray.",related:"restaurant",steps:[
  collect("Ich hätte gern Wasser und Tee.",["Wasser","Tee"],["Brot","Wasser","Käse","Tee"],"Danke für das Wasser und den Tee!"),
  collect("Eine Pizza und ein Glas Wasser, bitte.",["Pizza","Wasser"],["Tee","Pizza","Brot","Wasser"],"Danke, das sieht lecker aus!"),
  collect("Die Rechnung, bitte.",["Rechnung"],["Rechnung","Käse","Tee"],"Danke! Auf Wiedersehen!")]},
 "A1-11":{name:"Finde den Weg",icon:"🧭",scene:"Guide a visitor around the city using instructions and signs.",related:"city",steps:[
  pick("⬅️ Welche Anweisung passt?","Biegen Sie links ab.",["Biegen Sie rechts ab.","Gehen Sie zurück."],"Links = left; Biegen Sie … ab is the polite imperative."),
  pick("🚭 Was bedeutet das Schild?","Rauchen verboten.",["Rauchen erlaubt.","Eingang rechts."],"Rauchen verboten = no smoking."),
  order("Tell a visitor to go straight ahead politely.","Gehen Sie geradeaus.","The formal imperative uses the verb followed by Sie.")]},
 "A1-12.1":{name:"Wo ist mein Schlüssel?",icon:"🔑",scene:"Find lost objects and describe their position or movement.",steps:[
  pick("Der Schlüssel liegt ___ Tisch. (Wo?)","auf dem",["auf den","auf die"],"Location with auf takes dative: auf dem Tisch."),
  pick("Ich lege den Schlüssel ___ Tisch. (Wohin?)","auf den",["auf dem","auf der"],"Movement to a new location takes accusative here."),
  order("Say: I am at the doctor’s.","Ich bin beim Arzt.","Bei always takes dative; bei dem = beim.")]},
 "A1-5.9":{name:"Sprech-Challenge",icon:"💬",scene:"Build confidence with everyday questions, requests and signs.",steps:[
  oral("Ask a partner about their hobbies and respond with your own hobby.","Was machst du gern? Ich höre gern Musik.",{"partner":"lukas","role":"Freund","intro":"Hallo! Ich spiele gern Fußball. Und du?","questions":["Wie fragst du deinen Freund nach seinem Hobby?","Was machst du selbst gern?"],"keywords":["Frage","Hobby"],"seconds":30}),
  pick("Ein Schild zeigt 🚫📷. Was sagst du?","Fotografieren ist verboten.",["Fotografieren ist erlaubt.","Die Kamera ist billig."],"Verboten means forbidden."),
  oral("Ask politely to borrow a pen, then thank your partner.","Kann ich bitte einen Stift haben? Vielen Dank!",{"partner":"ama","role":"Mitschülerin","intro":"Hallo! Kann ich dir helfen?","questions":["Was brauchst du?","Wie bittest du höflich darum?","Wie bedankst du dich?"],"keywords":["Stift","Bitte","Dank"],"seconds":30})]},
 "A1-12.3":{name:"Briefwerkstatt",icon:"✉️",scene:"Build a short message to a teacher.",steps:[
  pick("Wähle eine formelle Anrede für Frau Müller.","Sehr geehrte Frau Müller,",["Hallo Mama,","Tschüss Frau Müller,"],"Sehr geehrte Frau Müller is a formal salutation."),
  order("Explain: I am writing to you because I am sick.","Ich schreibe Ihnen, weil ich krank bin.","With weil, the conjugated verb goes at the end."),
  pick("Wähle den passenden formellen Gruß am Ende.","Mit freundlichen Grüßen",["Guten Morgen","Wie geht es dir?"],"Mit freundlichen Grüßen is a standard formal closing.")]},
 "A1-13":{name:"Wetterstation",icon:"🌦️",scene:"Read a weather report and choose appropriate plans.",steps:[
  pick("☔ Wie ist das Wetter?","Es regnet.",["Es schneit.","Die Sonne scheint."],"Es regnet = It is raining."),
  collect("Es ist kalt und es regnet. Wähle passende Dinge.",["Jacke","Regenschirm"],["Jacke","Badehose","Regenschirm","Sonnencreme"],"A jacket and umbrella suit cold rainy weather."),
  order("Say: Yesterday it rained.","Gestern hat es geregnet.","Perfekt: hat + geregnet.")]},
 "A1-14.1":{name:"Ein Termin beim Arzt",icon:"🩺",scene:"Practise explaining symptoms and booking a fictional appointment, not medical advice.",steps:[
  pick("Du möchtest einen Arzttermin. Was sagst du?","Ich brauche einen Termin.",["Ich möchte eine Fahrkarte.","Ich kaufe Milch."],"Ich brauche einen Termin = I need an appointment."),
  collect("Wähle die Körperteile.",["Kopf","Bauch","Arm"],["Kopf","Bahnhof","Bauch","Arm","Tisch"],"Kopf, Bauch and Arm are body parts."),
  oral("Tell the receptionist you have a headache and ask for an appointment.","Guten Tag. Ich habe Kopfschmerzen. Ich brauche bitte einen Termin.",{"partner":"amina","role":"Praxisempfang","intro":"Guten Tag! Praxis am Markt. Wie kann ich Ihnen helfen?","questions":["Wie begrüßen Sie die Mitarbeiterin?","Welche Beschwerden haben Sie?","Was brauchen Sie?"],"keywords":["Begrüßung","Kopfschmerzen","Termin"],"seconds":30})]},
};
export const A1_GAME_MISSIONS=getLessonsByLevel("A1").filter(l=>l.day>=1&&l.day<=22&&packs[l.id]).map(l=>({...packs[l.id],id:l.id,day:l.day,chapter:l.chapter,title:l.title}));
export const missionById=id=>A1_GAME_MISSIONS.find(m=>m.id===id);
export const blankChapterProgress=()=>({});
export function restoreChapterProgress(raw){
 try{
 const parsed=JSON.parse(raw);
 if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))return {};
 return Object.fromEntries(A1_GAME_MISSIONS.flatMap(m=>{
  const p=parsed[m.id];
  if(!p||!Number.isInteger(p.next)||p.next<0||p.next>m.steps.length||typeof p.best!=="boolean"||p.next===m.steps.length&&!p.best)return [];
  return [[m.id,{next:p.next,best:p.best}]];
 }));
 }catch{return {};}
}
export const chapterProgress=(progress,id)=>progress[id]||{next:0,best:false};
export function isCorrect(step,value){
 if(!step)return false;
 if(step.type==="oral")return value===true;
 if(step.type==="order")return Array.isArray(value)&&value.length===step.answer.length&&value.every((v,i)=>v===step.answer[i]);
 if(step.type==="collect")return Array.isArray(value)&&value.length===step.answer.length&&new Set(value).size===step.answer.length&&step.answer.every(x=>value.includes(x));
 return String(value).trim()===step.answer;
}
export function advanceChapter(progress,id,value){
 const mission=missionById(id),p=chapterProgress(progress,id);
 if(!mission||!isCorrect(mission.steps[p.next],value))return progress;
 const next=p.next+1;
 return {...progress,[id]:{next,best:p.best||next===mission.steps.length}};
}
export function replayChapter(progress,id){
 if(!missionById(id))return progress;
 return {...progress,[id]:{next:0,best:chapterProgress(progress,id).best}};
}
// Stable, deterministic card order, with unique indices for repeated words.
export function shuffledCards(items,seed=1){
 const result=items.map((text,index)=>({text,index}));
 let s=(seed>>>0)||1;
 for(let i=result.length-1;i>0;i--){s=(Math.imul(s,1664525)+1013904223)>>>0;const j=s%(i+1);[result[i],result[j]]=[result[j],result[i]];}
 if(result.length>1&&result.every((x,i)=>x.index===i))result.push(result.shift());
 return result;
}
