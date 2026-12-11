import catalog from "../../data/a1StoryCatalog.js";
import {scenes as dayOneScenes, recap as dayOneRecap} from "./story.js";

// Each row is a short bilingual situation, a meaningful German choice and a
// specific correction. The order of the correct option varies across scenes.
const rows = {
 "A1-0.2_1.1": [
 ["Auf deinem Schild steht LUKA. Wie buchstabierst du LUKAS?","Your badge says LUKA. How do you spell LUKAS?","L – U – K – A – S","L – U – K – S – A","Das S steht am Ende.","S comes at the end."],
 ["Frau Hoffmann fragt: Welches Pronomen passt zu Lukas?","Which pronoun refers to Lukas?","er","sie","Für Lukas verwenden wir hier er.","Here we use er for Lukas."],
 ["Du zeigst auf dich. Was sagst du?","You point to yourself. What do you say?","Ich lerne Deutsch.","Er lernt Deutsch.","Für dich selbst sagst du ich.","Use ich when referring to yourself."]],
 "A1-1.2": [
 ["Anna fragt: Wo wohnst du?","Anna asks: Where do you live?","Ich wohne in Berlin.","Ich wohnst in Berlin.","Ich wohne, du wohnst.","Ich takes wohne; du takes wohnst."],
 ["David lernt Deutsch. Was sagst du über ihn?","David learns German. What do you say about him?","Er lernt Deutsch.","Er lernen Deutsch.","Er braucht die Endung -t.","Er takes the ending -t."],
 ["Ihr seid alle im Kurs. Was sagst du?","You are all in class. What do you say?","Wir lernen zusammen.","Wir lernt zusammen.","Wir lernen: Das Verb endet auf -en.","With wir, the verb ends in -en."]],
 "A1-2": [
 ["Das erste Paket ist für Nummer siebenundzwanzig.","The first parcel is for number twenty-seven.","27","72","Siebenundzwanzig ist 27.","Twenty-seven is 27."],
 ["Das zweite Paket ist für Nummer zweiundvierzig.","The second parcel is for number forty-two.","42","24","Zweiundvierzig ist 42.","Forty-two is 42."],
 ["Das letzte Paket ist für Nummer fünfzehn.","The last parcel is for number fifteen.","15","50","Fünfzehn ist 15, fünfzig ist 50.","Fifteen is 15; fifty is 50."]],
 "A1-1.3": [
 ["Anna zeigt auf die Tasche. Welcher Artikel passt?","Anna points to the bag. Which article fits?","die Tasche","der Tasche","Tasche hat den Artikel die.","Tasche takes die."],
 ["Auf dem Tisch liegt ein Buch. Welcher Artikel passt?","There is a book on the table. Which article fits?","das Buch","die Buch","Buch hat den Artikel das.","Buch takes das."],
 ["Du suchst deine Tasche. Wie fragst du nach dem Ort?","You are looking for your bag. How do you ask where it is?","Wo ist meine Tasche?","Wer ist meine Tasche?","Wo fragt nach dem Ort.","Wo asks about a place."]],
 "A1-2.3": [
 ["Lisa zeigt ein Foto von ihrer Mutter. Was sagt sie?","Lisa shows a photo of her mother. What does she say?","Das ist meine Mutter.","Das ist mein Bruder.","Mutter ist die Mutter.","Mutter means mother."],
 ["Anna fragt nach deinem Bruder. Er spielt Fußball.","Anna asks about your brother. He plays football.","Mein Bruder spielt Fußball.","Meine Bruder spielt Fußball.","Bruder ist maskulin: mein Bruder.","Bruder is masculine: mein Bruder."],
 ["Anna fragt: Was machst du gern?","Anna asks: What do you like doing?","Ich höre gern Musik.","Ich habe zwei Brüder.","Die Frage ist nach deinem Hobby.","The question asks about your hobby."]],
 "A1-3": [
 ["Du möchtest Brot kaufen. Wie fragst du nach dem Preis?","You want to buy bread. How do you ask the price?","Wie viel kostet das?","Wie spät ist es?","Wie viel kostet das? fragt nach dem Preis.","Wie viel kostet das? asks the price."],
 ["Das Brot kostet 3 Euro, der Saft 2 Euro. Wie viel kostet beides?","Bread costs 3 euros, juice 2 euros. How much are both?","5 Euro","6 Euro","3 plus 2 ist 5.","3 plus 2 is 5."],
 ["Du möchtest ein Brot bestellen. Was sagst du?","You want to order a loaf of bread. What do you say?","Ich möchte ein Brot.","Ich möchte eine Brot.","Brot ist neutral: ein Brot.","Brot is neuter: ein Brot."]],
 "A1-4": [
 ["Ein Gast kommt aus Spanien. Er spricht die Landessprache. Welche Sprache spricht er?","A guest comes from Spain and speaks the national language. Which language does he speak?","Spanisch","Spanien","Spanien ist ein Land, Spanisch eine Sprache.","Spain is a country; Spanish is a language."],
 ["Du fragst Anna nach ihrer Herkunft.","You ask Anna where she is from.","Woher kommst du?","Wo wohnst du?","Woher fragt nach der Herkunft.","Woher asks about origin."],
 ["Ein Gast kommt aus Ghana. Was sagt er?","A guest is from Ghana. What does he say?","Ich komme aus Ghana.","Ich komme in Ghana.","Für die Herkunft verwenden wir aus.","Use aus for origin."]],
 "A1-5": [
 ["Ein Hund läuft im Park. Welcher Artikel passt zum Subjekt?","A dog runs in the park. Which article fits the subject?","Der Hund läuft.","Den Hund läuft.","Das Subjekt steht im Nominativ: der Hund.","The subject takes nominative: der Hund."],
 ["Herr Becker sieht den Hund. Was sagst du?","Mr. Becker sees the dog. What do you say?","Ich sehe den Hund.","Ich sehe der Hund.","Sehen nimmt hier den Akkusativ: den Hund.","Here sehen takes accusative: den Hund."],
 ["Der Besitzer hat einen Hund. Was sagt er?","The owner has a dog. What does he say?","Ich habe einen Hund.","Ich habe ein Hund.","Maskulin im Akkusativ: einen Hund.","Masculine accusative: einen Hund."]],
 "A1-6": [
 ["Frau Fischer braucht eine rote Lampe.","Ms. Fischer needs a red lamp.","🔴 Die rote Lampe","🔵 Die blaue Lampe","Rot ist die gesuchte Farbe.","Red is the colour requested."],
 ["Anna sucht ihr Buch. Es ist grün.","Anna is looking for her book. It is green.","📗 Das grüne Buch","📘 Das blaue Buch","Grün, nicht blau.","Green, not blue."],
 ["Die Tasche gehört dir, Lukas. Was sagst du?","The bag belongs to you, Lukas. What do you say?","Das ist meine Tasche.","Das ist mein Tasche.","Tasche ist feminin: meine Tasche.","Tasche is feminine: meine Tasche."]],
 "A1-7": [
 ["Die Uhr zeigt 03:00. Anna fragt: Wie spät ist es?","The clock shows 3:00. Anna asks what time it is.","Es ist drei Uhr.","Es ist vier Uhr.","03:00 ist drei Uhr.","03:00 is three o’clock."],
 ["Die Uhr zeigt 03:30. Was sagst du?","The clock shows 3:30. What do you say?","Es ist halb vier.","Es ist halb drei.","Halb vier bedeutet 03:30.","Halb vier means 3:30."],
 ["Ihr wollt euch um 8:00 treffen. Was sagst du?","You want to meet at 8:00. What do you say?","Wir treffen uns um acht Uhr.","Wir treffen uns am acht Uhr.","Bei Uhrzeiten verwenden wir um.","Use um with clock times."]],
 "A1-8": [
 ["Der Zug fährt um 18:15. Welche Ansage passt?","The train leaves at 18:15. Which announcement fits?","achtzehn Uhr fünfzehn","acht Uhr fünfzehn","18:15 ist achtzehn Uhr fünfzehn.","18:15 is eighteen fifteen."],
 ["Abfahrt 14:00, Ankunft 16:00. Wie lange dauert die Fahrt?","Departure 14:00, arrival 16:00. How long is the journey?","Zwei Stunden","Vier Stunden","Von 14 bis 16 Uhr sind es zwei Stunden.","From 14 to 16 is two hours."],
 ["Du brauchst die Abfahrtszeit. Was fragst du?","You need the departure time. What do you ask?","Wann fährt der Zug?","Wie heißt der Zug?","Wann fragt nach der Zeit.","Wann asks about time."]],
 "A1-3.5": [
 ["Eine Fahrkarte kostet 7 Euro. Ihr braucht zwei.","A ticket costs 7 euros. You need two.","14 Euro","17 Euro","Zweimal sieben ist vierzehn.","Two times seven is fourteen."],
 ["Du möchtest die Uhrzeit wissen.","You want to know the time.","Wie spät ist es?","Wie viel ist es?","Wie spät? fragt nach der Uhrzeit.","Wie spät? asks the time."],
 ["Du möchtest wissen, ob Anna Zeit hat. Wähle die Ja-Nein-Frage mit dem Verb am Anfang.","You want to know whether Anna has time. Choose the yes/no question with the verb first.","Hast du Zeit?","Du hast Zeit?","Eine Ja-Nein-Frage beginnt hier mit dem Verb.","A yes/no question starts with the verb here."]],
 "A1-3.6": [
 ["Du hast heute Unterricht. Du musst zur Schule.","You have class today. You must go to school.","Ich muss zur Schule gehen.","Ich will zur Schule gehe.","Muss + Infinitiv am Ende: gehen.","Muss takes the infinitive gehen at the end."],
 ["Anna fragt, ob du Deutsch sprechen kannst.","Anna asks whether you can speak German.","Ich kann Deutsch sprechen.","Ich kann spreche Deutsch.","Kann + Infinitiv sprechen am Ende.","Kann takes the infinitive sprechen at the end."],
 ["Ihr möchtet nach Hause. Was sagst du?","You all want to go home. What do you say?","Wir wollen nach Hause gehen.","Wir will nach Hause gehen.","Mit wir heißt es wollen.","Use wollen with wir."]],
 "A1-4.7": [
 ["Frau Hoffmann fragt: Wie heißen Sie?","Ms. Hoffmann asks your name.","Ich heiße Lukas Weber.","Ich komme aus Deutschland.","Antworte mit deinem Namen.","Answer with your name."],
 ["Du möchtest Annas Telefonnummer wissen.","You want to know Anna’s phone number.","Wie ist deine Telefonnummer?","Woher kommt deine Telefonnummer?","Wie ist deine Telefonnummer? ist die passende Frage.","Wie ist deine Telefonnummer? is the appropriate question."],
 ["Du möchtest ein Glas Wasser. Bitte höflich darum.","You want a glass of water. Ask politely.","Ein Glas Wasser, bitte.","Ich bin ein Glas Wasser.","Bitte macht die Bestellung höflich.","Bitte makes the request polite."]],
 "A1-9": [
 ["Du hast keinen Kaffee bestellt. Was sagst du?","You did not order coffee. What do you say?","Ich habe keinen Kaffee bestellt.","Ich habe kein Kaffee bestellt.","Kaffee ist maskulin: keinen im Akkusativ.","Kaffee is masculine: use keinen in accusative."],
 ["Der Tee ist kalt. Verneine heiß.","The tea is cold. Negate hot.","Der Tee ist nicht heiß.","Der Tee ist kein heiß.","Adjektive verneinen wir mit nicht.","Negate adjectives with nicht."],
 ["Anna hat kein Auto. Was sagt sie?","Anna has no car. What does she say?","Ich habe kein Auto.","Ich habe nicht Auto.","Auto ist neutral: kein Auto.","Auto is neuter: kein Auto."]],
 "A1-10": [
 ["Anna möchte Wasser und Tee. Was bestellst du?","Anna wants water and tea. What do you order?","Wasser und Tee, bitte.","Brot und Käse, bitte.","Anna möchte zwei Getränke.","Anna wants two drinks."],
 ["David möchte eine Pizza und ein Glas Wasser.","David wants a pizza and a glass of water.","Eine Pizza und ein Glas Wasser, bitte.","Eine Pizza und ein Glas Tee, bitte.","David möchte Wasser, nicht Tee.","David wants water, not tea."],
 ["Ihr seid fertig und möchtet bezahlen.","You have finished and want to pay.","Die Rechnung, bitte.","Die Speisekarte, bitte.","Mit der Rechnung kannst du bezahlen.","The bill lets you pay."]],
 "A1-11": [
 ["Ein Besucher soll nach links gehen. Wie sagst du das höflich?","A visitor needs to turn left. How do you say it politely?","Biegen Sie links ab.","Biegen Sie rechts ab.","Links ist die Richtung.","Links means left."],
 ["Am Bahnhof siehst du ein Schild: 🚭.","At the station you see a no-smoking sign.","Rauchen verboten.","Rauchen erlaubt.","Das Schild verbietet das Rauchen.","The sign prohibits smoking."],
 ["Der Besucher soll geradeaus gehen. Was sagst du?","The visitor should go straight ahead. What do you say?","Gehen Sie geradeaus.","Gehen Sie zurück.","Geradeaus bedeutet nach vorne, nicht zurück.","Geradeaus means straight ahead, not back."]],
 "A1-12.1": [
 ["Der Schlüssel liegt auf dem Tisch. Wo liegt er?","The key is on the table. Where is it?","Auf dem Tisch.","Auf den Tisch.","Wo? beschreibt den Ort: Dativ.","Wo? describes location: dative."],
 ["Du legst den Schlüssel auf den Tisch. Wohin legst du ihn?","You put the key onto the table. Where to?","Auf den Tisch.","Auf dem Tisch.","Wohin? beschreibt hier die neue Position: Akkusativ.","Wohin? describes the new position here: accusative."],
 ["Anna ist in der Arztpraxis. Wo ist sie?","Anna is at the doctor's office. Where is she?","Sie ist beim Arzt.","Sie ist zum Arzt.","Bei dem wird zu beim.","Bei dem contracts to beim."]],
 "A1-5.9": [
 ["Anna erzählt, dass sie gern Musik hört. Frage nach Davids Hobby.","Anna says she enjoys music. Ask David about his hobby.","Was machst du gern?","Wie viel kostet das?","Was machst du gern? fragt nach dem Hobby.","Was machst du gern? asks about a hobby."],
 ["Im Museum siehst du dieses Schild: 🚫📷.","You see a no-photography sign in the museum.","Fotografieren ist verboten.","Fotografieren ist erlaubt.","Das Schild bedeutet, dass du nicht fotografieren darfst.","The sign means photography is not allowed."],
 ["Du brauchst einen Stift von Anna. Bitte höflich darum.","You need a pen from Anna. Ask politely.","Kann ich bitte einen Stift haben?","Ich bin ein Stift.","Kann ich bitte … haben? ist eine höfliche Bitte.","Kann ich bitte … haben? is a polite request."]],
 "A1-12.3": [
 ["Du schreibst eine formelle Nachricht an Frau Hoffmann.","You are writing a formal message to Ms. Hoffmann.","Sehr geehrte Frau Hoffmann,","Hallo Mama,","Sehr geehrte Frau … ist die formelle Anrede.","Sehr geehrte Frau … is a formal salutation."],
 ["Du erklärst, warum du schreibst. Du bist krank.","You explain why you are writing. You are ill.","Ich schreibe Ihnen, weil ich krank bin.","Ich schreibe Ihnen, weil ich bin krank.","Nach weil steht das Verb am Ende.","After weil, the verb goes at the end."],
 ["Du beendest die formelle Nachricht.","You finish the formal message.","Mit freundlichen Grüßen","Tschüss, Mama!","Mit freundlichen Grüßen ist ein formeller Gruß.","Mit freundlichen Grüßen is a formal closing."]],
 "A1-13": [
 ["Es fallen Regentropfen. Wie ist das Wetter?","Raindrops are falling. What is the weather like?","Es regnet.","Es schneit.","Regentropfen bedeuten Regen.","Raindrops indicate rain."],
 ["Es ist kalt und nass. Was nimmst du mit?","It is cold and wet. What do you take?","Eine Jacke und einen Regenschirm.","Eine Badehose und Sonnencreme.","Bei Kälte und Regen helfen Jacke und Regenschirm.","A jacket and umbrella help in cold, rainy weather."],
 ["Gestern gab es Regen. Was sagst du im Perfekt?","It rained yesterday. What do you say in the perfect tense?","Gestern hat es geregnet.","Gestern ist es regnet.","Perfekt: hat + geregnet.","Perfect tense: hat + geregnet."]],
 "A1-14.1": [
 ["Du hast Kopfschmerzen und brauchst einen Termin.","You have a headache and need an appointment.","Ich brauche einen Termin.","Ich brauche eine Fahrkarte.","Termin ist das passende Wort in der Praxis.","Termin is the appropriate word at the clinic."],
 ["Dr. Wagner fragt: Was fehlt Ihnen? Du hast Kopfschmerzen.","Dr. Wagner asks what is wrong. You have a headache.","Ich habe Kopfschmerzen.","Ich habe eine Fahrkarte.","Beschreibe deine Beschwerden.","Describe your symptoms."],
 ["Du hast einen Termin bekommen. Bedanke dich höflich.","You got an appointment. Thank them politely.","Vielen Dank!","Gute Nacht!","Vielen Dank ist ein höflicher Dank.","Vielen Dank is a polite thank-you."]]
};

const translations = {
 "A1-0.2_1.1":["L – U – K – A – S|L – U – K – S – A","he|she/they","I learn German.|He learns German."],
 "A1-1.2":["I live in Berlin.|I lives in Berlin.","He learns German.|He learn German.","We learn together.|We learns together."],
 "A1-2":["27|72","42|24","15|50"],
 "A1-1.3":["the bag (feminine)|the bag (masculine)","the book (neuter)|the book (feminine)","Where is my bag?|Who is my bag?"],
 "A1-2.3":["This is my mother.|This is my brother.","My brother plays football.|My brother plays football (wrong possessive).","I like listening to music.|I have two brothers."],
 "A1-3":["How much does it cost?|What time is it?","5 euros|6 euros","I would like bread.|I would like bread (wrong article)."],
 "A1-4":["Spanish|Spain","Where are you from?|Where do you live?","I come from Ghana.|I come in Ghana."],
 "A1-5":["The dog runs (nominative).|The dog runs (wrong case).","I see the dog (accusative).|I see the dog (wrong case).","I have a dog (accusative).|I have a dog (wrong article)."],
 "A1-6":["The red lamp|The blue lamp","The green book|The blue book","This is my bag.|This is my bag (wrong possessive)."],
 "A1-7":["It is three o’clock.|It is four o’clock.","It is half past three.|It is half past two.","We meet at eight.|We meet at eight (wrong preposition)."],
 "A1-8":["18:15|08:15","Two hours|Four hours","When does the train leave?|What is the train called?"],
 "A1-3.5":["14 euros|17 euros","What time is it?|How much is it?","Do you have time?|You have time?"],
 "A1-3.6":["I must go to school.|I want go to school (wrong form).","I can speak German.|I can speaks German (wrong order).","We want to go home.|We wants to go home."],
 "A1-4.7":["My name is Lukas Weber.|I am from Germany.","What is your phone number?|Where does your phone number come from?","A glass of water, please.|I am a glass of water."],
 "A1-9":["I did not order coffee.|I did not order coffee (wrong article).","The tea is not hot.|The tea is no hot.","I have no car.|I have not car."],
 "A1-10":["Water and tea, please.|Bread and cheese, please.","A pizza and a glass of water, please.|A pizza and a glass of tea, please.","The bill, please.|The menu, please."],
 "A1-11":["Turn left.|Turn right.","No smoking.|Smoking allowed.","Go straight ahead.|Go back."],
 "A1-12.1":["On the table (location).|Onto the table (direction).","Onto the table (direction).|On the table (location).","She is at the doctor’s.|She is to the doctor’s."],
 "A1-5.9":["What do you like doing?|How much does it cost?","Photography forbidden.|Photography allowed.","May I have a pen, please?|I am a pen."],
 "A1-12.3":["Dear Ms. Hoffmann, (formal)|Hi Mum,","I am writing because I am ill.|I am writing because I am ill (wrong word order).","Kind regards (formal)|Bye, Mum!"],
 "A1-13":["It is raining.|It is snowing.","A jacket and umbrella.|Swimwear and sunscreen.","It rained yesterday.|It rained yesterday (wrong perfect form)."],
 "A1-14.1":["I need an appointment.|I need a ticket.","I have a headache.|I have a ticket.","Thank you very much!|Good night!"]
};

const titles = ["Erste Aufgabe", "Die nächste Aufgabe", "Letzte Aufgabe"];
const positions = [19,40,56,76];
const settings = {
 "A1-2":"street", "A1-2.3":"home", "A1-3":"shop", "A1-5":"park",
 "A1-8":"station", "A1-3.5":"station", "A1-9":"cafe", "A1-10":"cafe",
 "A1-11":"street", "A1-12.1":"home", "A1-12.3":"home", "A1-13":"park", "A1-14.1":"clinic"
};
const closingEn = {
 "A1-0.2_1.1":"The name badges are ready.", "A1-1.2":"The friends learn together.",
 "A1-2":"All parcels have arrived.", "A1-1.3":"The objects are back with their owners.",
 "A1-2.3":"Everyone knows the family better.", "A1-3":"The shopping for the party is done.",
 "A1-4":"The guests find their countries and languages.", "A1-5":"The dog is back with its owner.",
 "A1-6":"The exhibition is ready.", "A1-7":"Lukas knows the right time.",
 "A1-8":"The friends can begin their journey.", "A1-3.5":"The day in town is planned.",
 "A1-3.6":"Everyone has a plan.", "A1-4.7":"Lukas feels more confident.",
 "A1-9":"The misunderstanding is resolved.", "A1-10":"The friends have paid for their meal.",
 "A1-11":"The visitor finds the way.", "A1-12.1":"The key is found.",
 "A1-5.9":"Lukas speaks with more confidence.", "A1-12.3":"The message is ready.",
 "A1-13":"The friends have a new plan.", "A1-14.1":"Lukas has an appointment. The friends celebrate the end of A1. New adventures await in A2!"
};
export function getFocusedA1Story(identity) {
 const episode = catalog.episodes.find(e=>e.lessonId===identity || e.aliases.includes(identity));
 if (!episode) return null;
 if (identity==="A1-0.1") return {episode, scenes:dayOneScenes, recap:dayOneRecap,
  closing:"Du hast Frau Hoffmann und Anna kennengelernt.", closingEn:"You met Ms. Hoffmann and Anna."};
 const pack=rows[identity];
 if (!pack) return null;
 const alias=identity==="A1-10";
 const storyEpisode=alias?{...episode,title:"Ein Besuch im Café",intro:"Lukas und seine Freunde bestellen im Café.",introEn:"Lukas and his friends order in the café.",closing:"Die Freunde haben bezahlt."}:episode;
 const scenes=pack.map(([line,lineEn,right,wrong,retry,retryEn],index)=>{
  const [rightEn,wrongEn]=translations[identity][index].split("|");
  const flip=(episode.day+index+Number(alias))%2===0;
  const options=[{text:right,en:rightEn},{text:wrong,en:wrongEn}];
  return {title:titles[index],place:storyEpisode.location,zone:settings[identity]||"school",
   start:positions[index],destination:positions[index+1],
   situation:index===0?storyEpisode.intro:"Lukas macht weiter.",
   situationEn:index===0?storyEpisode.introEn:"Lukas continues.",
   speaker:"Mission",line,lineEn,prompt:"Wähle die passende Antwort.",promptEn:"Choose the appropriate answer.",
   choices:flip?options.reverse():options,answer:flip?1:0,
   reply:retry,replyEn:retryEn,retry,retryEn};
 });
 return {episode:storyEpisode,scenes,recap:pack.map((row,index)=>({de:row[2],en:translations[identity][index].split("|")[0]})),closing:storyEpisode.closing,closingEn:closingEn[identity]};
}
