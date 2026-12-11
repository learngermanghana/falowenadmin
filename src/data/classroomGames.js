// Snapshot of the learner's original optional game content, not exam or marking data.
// Source: falowenexamtrainer/web/src/data/a1ChapterGames.js, topicGameScenarios.js, topicGames.js.
// Update these in tandem when game content changes. Source blob SHAs: 587c8eebbd12544ca52162f2ff6560bae60a6d57, 7c642f414c65d191f88ee338126b6e8c80146a30, 1244c7cd8b918e3fd4825c46dc69794507ea0b8d.
const pick=(prompt,answer,distractors,feedback)=>({type:"pick",prompt,answer,options:[answer,...distractors],feedback});
const order=(prompt,answer,feedback)=>({type:"order",prompt,answer:answer.split(" "),feedback});
const collect=(prompt,answer,options,feedback)=>({type:"collect",prompt,answer,options,feedback});
const number=(prompt,answer,feedback)=>({type:"number",prompt,answer:String(answer),feedback});
const oral=(prompt,model,speaking)=>({type:"oral",prompt,model,speaking,feedback:"Compare your spoken answer with the example. You can try again; this is self-practice, not an assessed recording."});
export const A1_CLASSROOM_GAMES={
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
 "A1-2":{name:"Zahlenjagd",icon:"🔢",scene:"Read house numbers and a phone note in the city.",steps:[
  number("Tippe: siebenundzwanzig.",27,"Siebenundzwanzig is 27."),
  number("Hausnummer: zweiundvierzig.",42,"Zweiundvierzig is 42."),
  number("Du hast zehn Euro. Du bekommst fünf Euro dazu. Wie viel hast du?",15,"10 + 5 = 15, fünfzehn.")]},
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
 "A1-6":{name:"Farben im Zimmer",icon:"🎨",scene:"Find objects by their colours.",steps:[
  collect("Sammle nur Farben.",["rot","blau","grün"],["Tisch","rot","blau","Buch","grün"],"Rot, blau and grün are colours."),
  pick("Welche Farbe hat 🍌?","gelb",["blau","schwarz"],"A typical ripe banana is gelb."),
  order("Describe a blue bag.","Die Tasche ist blau.","After sein, the adjective is unchanged.")]},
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
 "A1-10":{name:"Essen bestellen",icon:"🍽️",scene:"Choose food and order a meal in German.",related:"restaurant",steps:[
  collect("Wähle nur Getränke.",["Wasser","Tee"],["Brot","Wasser","Käse","Tee"],"Wasser and Tee are drinks."),
  order("Order a pizza politely.","Ich hätte gern eine Pizza.","Eine Pizza is the accusative object."),
  pick("Du bist fertig mit dem Essen. Was sagst du?","Die Rechnung, bitte.",["Wo ist Gleis 2?","Guten Morgen, Herr Müller."],"Ask for the bill: Die Rechnung, bitte.")]},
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

// Each row is keyed by the published lesson day. The first response is the
// suggested move. The game varies its position and lets learners try again.
export const A2_SCENARIOS = {
  1: ["Ein neuer Kollege", "Beim ersten Treffen erzählt Leon, dass er neu in der Stadt ist. Halte das Gespräch in Gang.", "Wie gefällt dir die Stadt bisher?", "Du musst mir deine Adresse sagen.", "Eine offene Frage lädt Leon zum Erzählen ein."],
  2: ["Wen sucht die Gruppe?", "Die gesuchte Person trägt eine Brille und hat lockige Haare. Was meldest du?", "Sie hat lockige Haare und trägt eine Brille.", "Sie trägt einen großen Hut.", "Beschreibe die erkennbaren Merkmale."],
  3: ["Der passende Rucksack", "Rucksack A kostet 25 Euro, B kostet 40 Euro. Was sagst du?", "A ist günstiger als B.", "A ist genauso teuer wie B.", "Mit „als“ vergleichst du zwei unterschiedliche Preise."],
  4: ["Treffpunkt im Regen", "Der Park ist zu nass. Schlage einen neuen Treffpunkt und eine Uhrzeit vor.", "Treffen wir uns um drei im Café?", "Ich war gestern im Park.", "Ort und Zeit machen deinen Vorschlag klar."],
  5: ["Der freie Samstag", "Mina möchte sich bewegen, aber es regnet. Was könnt ihr vorschlagen?", "Wollen wir in die Kletterhalle gehen?", "Wir könnten auf der nassen Wiese grillen.", "Die Halle passt zu Minas Wunsch und zum Wetter."],
  6: ["Ein Regal zieht ein", "Die Wand neben dem Sofa ist frei. Wo steht das Regal nach dem Umzug?", "Das Regal steht neben dem Sofa.", "Das Sofa steht in dem Regal.", "„Neben dem Sofa“ beschreibt den festen Standort."],
  7: ["Wohnungsdetektiv", "Die Anzeige nennt nur die Zimmerzahl. Das Budget ist knapp. Frage nach der Warmmiete.", "Wie hoch ist die Warmmiete?", "Wie spät fährt der nächste Zug?", "Mit der Warmmiete kannst du den Preis besser einschätzen."],
  8: ["Eine Bestellung retten", "Du hast Suppe bestellt. Der Kellner bringt Salat. Reagiere höflich.", "Entschuldigung, ich hatte die Suppe bestellt.", "Die Rechnung bitte, ich möchte noch bestellen.", "Du nennst das Problem und die richtige Bestellung."],
  9: ["Zimmer mit Frühstück", "Du brauchst ein Zimmer für zwei Nächte und möchtest morgens im Hotel essen.", "Haben Sie ein Zimmer für zwei Nächte? Ist Frühstück dabei?", "Kann ich hier für drei Wochen ein Fahrrad kaufen?", "Eine klare Anfrage nennt Dauer und Wunsch."],
  10: ["Fest als Gast", "Auf einem Fest beginnt ein Tanz, den du nicht kennst. Du möchtest mitmachen.", "Darf ich mitmachen? Können Sie mir die Schritte zeigen?", "Alle müssen jetzt meinen Tanz lernen.", "Du zeigst Interesse und fragst nach den Regeln."],
  11: ["Zug oder Bus?", "Der Bus braucht 40 Minuten und der Zug 20. Du musst in 30 Minuten da sein.", "Ich nehme den Zug, weil er schneller ist.", "Ich nehme den Bus, weil er schneller ist.", "Der Zug erfüllt die Zeitvorgabe. Nach „weil“ steht das Verb am Ende."],
  12: ["Berufswerkstatt", "Du reparierst gern Dinge und interessierst dich für Fahrräder. Welches Praktikum passt?", "Ich möchte in einer Fahrradwerkstatt arbeiten.", "Ich möchte Fahrräder nur im Schaufenster ansehen.", "Verbinde deinen Berufswunsch mit dem, was du gern tust."],
  13: ["Eine Stärke zeigen", "Im Gespräch fragt man: „Warum arbeiten Sie gut im Team?“ Antworte mit einem Beispiel.", "Im letzten Projekt habe ich Aufgaben mit drei Kollegen geplant.", "Das Projekt war im letzten Jahr.", "Ein konkretes Beispiel zeigt die Stärke."],
  14: ["Der nächste Karriereschritt", "Die neue Stelle verlangt Excel. Du möchtest dich darauf vorbereiten.", "Ich möchte einen Excel-Kurs machen.", "Ich möchte meinen Termin vergessen.", "Ein Kurs passt zu der Fähigkeit, die du lernen willst."],
  15: ["Probetraining", "Du möchtest Volleyball testen und hast donnerstags Zeit.", "Gibt es am Donnerstag ein Probetraining?", "Kann man am Montag im See schwimmen?", "Deine Frage passt zu Sport und Termin."],
  16: ["Pause im Kalender", "Markus ist müde und hat nur zwanzig Minuten Pause. Schlage etwas Ruhiges vor.", "Wir könnten einen kurzen Spaziergang machen.", "Wir sollten sofort ein langes Turnier beginnen.", "Ein kurzer Spaziergang passt in die Pause."],
  17: ["In der Apotheke", "Du kaufst ein bekanntes Produkt und möchtest wissen, wie es angewendet wird.", "Können Sie mir erklären, wie ich das anwende?", "Kann ich damit an der Kasse bezahlen?", "Bei Fragen zur Anwendung hilft das Apothekenpersonal."],
  18: ["Die Karte fehlt", "Du hast deine Bankkarte verloren. Was sagst du am Telefon?", "Ich habe meine Karte verloren und möchte sie sperren lassen.", "Ich möchte Eintrittskarten für morgen abholen.", "Nenne das Problem und was die Bank tun soll."],
  19: ["Anprobieren", "Du brauchst heute Schuhe und kennst deine Größe in dieser Marke nicht.", "Ich gehe ins Geschäft und probiere zwei Größen an.", "Ich bestelle ohne Anprobe mit Lieferung nächste Woche.", "Im Laden kannst du Größe und Sitz gleich prüfen."],
  20: ["Der kaputte Reißverschluss", "Eine neue Jacke ist kaputt. Bitte um eine Lösung.", "Der Reißverschluss ist kaputt. Kann ich die Jacke umtauschen?", "Die Jacke gefällt mir. Ich möchte sie verschenken.", "Eine Reklamation beschreibt den Mangel und den gewünschten nächsten Schritt."],
  21: ["Zwei Kalender", "Mia kann nur Samstag. Karim kann Samstag erst ab vier.", "Gehen wir am Samstag um fünf ins Kino?", "Gehen wir am Sonntag früh ins Kino?", "Der Termin passt zu beiden."],
  23: ["Der Arbeitsweg", "Deine Kollegin fragt, wie du bei Regen zur Arbeit kommst.", "Bei Regen fahre ich mit dem Bus zur Arbeit.", "Mein Büro ist blau und hell.", "„Mit dem Bus“ beschreibt das Verkehrsmittel."],
  24: ["Urlaub für zwei", "Ihr wollt wandern, aber das Budget reicht nur für eine einfache Unterkunft.", "Wir buchen eine günstige Pension am Wanderweg.", "Wir buchen das teuerste Resort am Meer.", "Die Pension erfüllt beide Wünsche."],
  25: ["Der vertauschte Tagesplan", "Um sieben stehst du auf, um acht fährst du los. Was kommt zuerst?", "Zuerst stehe ich auf, danach fahre ich los.", "Zuerst fahre ich los, danach stehe ich auf.", "„Zuerst“ und „danach“ bringen den Ablauf in Ordnung."],
  26: ["Gute Nachricht", "Nora lächelt und erzählt, dass sie endlich die Zusage hat. Wie fühlt sie sich?", "Sie ist erleichtert und freut sich.", "Sie ist enttäuscht über die Zusage.", "Die Zusage erklärt, warum Nora erleichtert ist."],
  27: ["Die missverständliche Nachricht", "Im Gruppenchat fehlt der Ort für das Treffen. Kläre ihn freundlich.", "Wo treffen wir uns genau? Ich finde den Ort im Chat nicht.", "Okay, dann komme ich ohne Adresse.", "Eine konkrete Rückfrage verhindert ein Missverständnis."],
  28: ["Ein Plan für morgen", "Du willst nächstes Jahr besser Deutsch sprechen. Mache einen konkreten Plan.", "Ich werde jede Woche mit einer Partnerin üben.", "Letztes Jahr habe ich ein Buch gekauft.", "Die regelmäßige Handlung macht deinen Zukunftsplan konkret."],
};

export const B1_SCENARIOS = {
  1: ["Ein Traum wird ein Plan", "Du würdest gern im Ausland leben, weißt aber noch nicht, wo. Was ist ein realistischer erster Schritt?", "Ich würde zunächst prüfen, wo ich arbeiten und die Sprache lernen könnte.", "Ich würde sofort kündigen und später nachdenken.", "Der Konjunktiv II verbindet den Wunsch mit einem realistischen nächsten Schritt."],
  2: ["Die vergessene Verabredung", "Eine Freundin hat dich ohne Nachricht warten lassen. Sprich das Problem an.", "Ich war enttäuscht, weil ich gewartet habe. Was ist passiert?", "Du bist immer unzuverlässig und hast keine Erklärung.", "Du beschreibst deine Erfahrung und lässt Raum für eine Antwort."],
  3: ["Eine Erfolgsgeschichte erzählen", "Eine Bäckerin hat nach zwei gescheiterten Versuchen eröffnet. Was macht den Wendepunkt deutlich?", "Nachdem der zweite Versuch gescheitert war, änderte sie ihr Konzept.", "Sie ist erfolgreich, weil sie schon immer erfolgreich war.", "Ein konkreter Wendepunkt macht die Geschichte nachvollziehbar."],
  4: ["Miete mit Nebenkosten", "Wohnung A kostet 590 Euro kalt plus 140 Euro. B kostet 700 Euro warm. Dein Limit ist 720 Euro.", "B passt, weil die Warmmiete 700 Euro beträgt.", "A passt, weil nur die Kaltmiete zählt.", "Vergleiche die Gesamtkosten mit deinem Limit."],
  5: ["Besichtigung unter Zeitdruck", "Du bemerkst einen feuchten Fleck an der Wand. Was fragst du bei der Besichtigung?", "Ist der Fleck durch einen Wasserschaden entstanden?", "Kann ich unterschreiben, ohne noch etwas anzusehen?", "Eine konkrete Frage klärt, woher der Fleck kommen könnte."],
  6: ["Stadt oder Land?", "Du brauchst regelmäßig Busverbindungen, möchtest aber möglichst ruhig wohnen.", "Ein ruhiger Stadtrand mit guter Busverbindung wäre ein Kompromiss.", "Nur der lauteste Platz im Zentrum kommt infrage.", "Ein guter Vorschlag berücksichtigt beide Bedürfnisse."],
  7: ["Das Abendessen-Duell", "Ihr habt zwanzig Minuten und möchtet wissen, was im Essen ist.", "Wir kochen eine schnelle Suppe aus Zutaten, die wir kennen.", "Wir bestellen etwas, dessen Zutaten niemand kennt.", "Der Vorschlag erfüllt Zeitvorgabe und Wunsch."],
  8: ["Ein verständlicher Termin", "Beim Arzttermin möchtest du sagen, seit wann du Beschwerden hast.", "Seit drei Tagen habe ich Halsschmerzen.", "Um drei Uhr habe ich gestern vielleicht etwas.", "„Seit drei Tagen“ nennt die Dauer klar."],
  9: ["Feierabend verhandeln", "Dein Team schreibt abends regelmäßig Nachrichten, obwohl wenig davon dringend ist.", "Können wir vereinbaren, dass wir abends nur dringende Fälle melden?", "Wir antworten künftig alle rund um die Uhr.", "Eine gemeinsame Regel setzt Grenzen und berücksichtigt Ausnahmen."],
  10: ["Eine Stunde offline", "Du willst Nachrichten erst nach dem Essen prüfen, musst für wichtige Anrufe aber erreichbar bleiben.", "Ich schalte Chat-Benachrichtigungen stumm und lasse Anrufe zu.", "Ich schalte alles aus und überprüfe jede Minute den Bildschirm.", "Eine gezielte Einstellung erfüllt beide Ziele."],
  11: ["Der Papierbrücken-Plan", "Im Team wollen alle gleichzeitig bauen. Die Brücke hält so nicht.", "Eine Person plant, zwei bauen, und eine testet die Brücke.", "Alle arbeiten am selben Teil ohne Absprache.", "Klare Rollen machen Zusammenarbeit möglich."],
  12: ["Das Wetter dreht", "Auf einer Wanderung zieht ein Gewitter auf. Triff eine Entscheidung und begründe sie.", "Wir kehren um, weil der Weg auf dem Hügel sehr offen ist.", "Wir gehen auf den höchsten Punkt, um einen besseren Ausblick zu haben.", "Eine gute Begründung verbindet die Entscheidung mit dem Risiko."],
  13: ["Kinojury", "Die Handlung war vorhersehbar, aber das Spiel der Hauptdarstellerin überzeugte dich.", "Obwohl die Handlung vorhersehbar war, hat mich die Hauptdarstellerin überzeugt.", "Alles war gut, obwohl alles genauso gut war.", "„Obwohl“ verbindet zwei unterschiedliche Bewertungen."],
  14: ["Lernformat wählen", "Eine Klasse braucht flexible Wiederholung und persönliche Rückfragen.", "Kurze Lernvideos mit einer festen Fragestunde verbinden beide Vorteile.", "Wir streichen jede Möglichkeit, Fragen zu stellen.", "Der Vorschlag verbindet Flexibilität und Austausch."],
  15: ["Ein Team im Homeoffice", "Drei Personen arbeiten zu anderen Zeiten. Entscheidungen gehen in Chats verloren.", "Wir halten Entscheidungen in einem gemeinsamen Protokoll fest.", "Wir rufen uns zu zufälligen Zeiten an und schreiben nichts auf.", "Ein Protokoll ist auch später für alle zugänglich."],
  16: ["Vor dem Prüfungstag", "Am Abend bist du nervös und hast bereits mehrere Stunden gelernt. Plane den Rest des Abends.", "Ich wiederhole kurz meine Stichpunkte und plane Zeit zum Schlafen ein.", "Ich fange sämtliche Themen neu an und bleibe die ganze Nacht wach.", "Eine überschaubare Wiederholung lässt Zeit für Erholung."],
  17: ["Das Feld im Formular", "Im Formular steht „derzeitiger Wohnsitz“. Welche Information gehört hinein?", "Die Adresse, an der ich aktuell wohne.", "Die Adresse eines Ortes, an dem ich Urlaub machen möchte.", "„Derzeitig“ bezieht sich auf die Gegenwart."],
  18: ["Der Weg zum Wunschberuf", "Du willst Erzieherin werden und weißt nicht, welche Voraussetzungen gelten.", "Ich erkundige mich bei einer Fachschule nach den Voraussetzungen.", "Ich warte darauf, dass jemand automatisch einen Platz reserviert.", "Eine Anfrage bei der Fachschule liefert die passenden Informationen."],
  19: ["Ein schwieriges Gespräch", "Man fragt nach einem Fehler bei der Arbeit. Zeige Verantwortung und was du gelernt hast.", "Ich habe eine Frist falsch notiert und nutze seitdem eine gemeinsame Terminliste.", "Ich mache grundsätzlich keine Fehler.", "Ein konkretes Beispiel zeigt, wie du dich verbessert hast."],
  20: ["Ausbildung oder Kurs?", "Dein Ziel ist ein anerkannter Berufsabschluss. Die Kurzschulung bietet nur eine Teilnahmebestätigung.", "Ich prüfe, welche Ausbildung zum anerkannten Abschluss führt.", "Ich gehe davon aus, dass jede Teilnahmebestätigung ein Berufsabschluss ist.", "Teilnahme und Berufsabschluss bezeichnen verschiedene Nachweise."],
  21: ["Eine WG-Vereinbarung", "Eine Person arbeitet nachts und braucht morgens Ruhe. Andere frühstücken laut.", "Wir vereinbaren leise Zeiten und besprechen Ausnahmen gemeinsam.", "Nur eine Person darf die Wohnung nach ihren Regeln nutzen.", "Eine gemeinsame Regel verbindet verschiedene Lebensrhythmen."],
  22: ["Gemeinsam entscheiden", "Dein Partner möchte mehr gemeinsame Zeit, du brauchst aber regelmäßig Zeit für dich.", "Lass uns einen festen gemeinsamen Abend und freie Zeiten einplanen.", "Einer von uns muss seinen Wunsch ganz aufgeben.", "Ein konkreter Vorschlag berücksichtigt beide Bedürfnisse."],
  24: ["Der zweite Lebenslauf einer Jacke", "Eine Jacke hat ein kleines Loch. Was vermeidet Abfall und unnötige Ausgaben?", "Ich lasse das Loch reparieren und trage die Jacke weiter.", "Ich werfe sie weg und kaufe sofort zwei neue.", "Reparieren verlängert die Nutzungsdauer."],
  25: ["Der verdächtige Online-Shop", "Der Preis ist extrem niedrig, und es gibt weder Kontaktadresse noch Rückgabeinformationen.", "Ich prüfe Anbieter und Rückgaberegeln, bevor ich bestelle.", "Ich überweise sofort, weil der Shop Druck macht.", "Fehlende Informationen sind ein Grund, den Anbieter genauer zu prüfen."],
  26: ["Anschluss verpasst", "Dein Zug hatte Verspätung, und du findest deinen Anschluss nicht mehr.", "Mein Anschluss ist weg. Welche Verbindung kann ich stattdessen nehmen?", "Ich fahre mit irgendeinem Zug und sage niemandem Bescheid.", "Eine konkrete Anfrage hilft, eine Alternative zu finden."],
  27: ["Der Abfall am Fluss", "Nach eurem Picknick bleibt Verpackung am Ufer. Du bemerkst es zuerst.", "Ich spreche die Gruppe an und wir nehmen den Abfall mit.", "Ich verschweige es, weil es unangenehm ist.", "Ein unangenehmer Moment lässt sich in eine konkrete Reparatur verwandeln."],
  28: ["Eine Woche anders unterwegs", "Viele kurze Autofahrten lassen sich zu Fuß erledigen. Plane einen Versuch für nächste Woche.", "Ich gehe für kurze Einkäufe zu Fuß und notiere, welche Wege gut funktionieren.", "Ich verspreche, ab morgen nie wieder irgendein Fahrzeug zu benutzen.", "Ein machbarer Versuch zeigt, was sich im Alltag wirklich ändern lässt."],
};


export const RIVER_ROUNDS = [
  {
    title: "Was sagen wir?",
    situation: "Nach einem Fest liegt Müll am Fluss. Das Team hatte ein sauberes Fest versprochen und schämt sich.",
    choices: [
      { label: "Wir erklären, was passiert ist, und übernehmen Verantwortung.", result: "Die Nachbarn erfahren, wer sich um die Folgen kümmern wird.", river: 0, trust: 1 },
      { label: "Wir reden nur über die schönen Momente.", result: "Der Müll bleibt sichtbar. Die Nachbarn erfahren nichts über die Aufräumpläne.", river: 0, trust: -1 },
    ],
  },
  {
    title: "Was tun wir heute?",
    situation: "Der Wind weht Verpackungen ans Wasser. Ihr habt eine Stunde und Helferinnen und Helfer.",
    choices: [
      { label: "Wir hängen am Eingang ein neues Plakat auf.", result: "Das Plakat erinnert an Sauberkeit. Der Abfall am Ufer bleibt liegen.", river: -1, trust: 0 },
      { label: "Wir organisieren mit der Stadt eine sichere Reinigung am Ufer.", result: "Verpackungen am Ufer werden eingesammelt, bevor noch mehr ins Wasser gelangt.", river: 2, trust: 1 },
    ],
  },
  {
    title: "Was ändern wir beim nächsten Fest?",
    situation: "Der Caterer bietet ein Pfandsystem an. Ihr könnt Rückgaben und Restabfall messen.",
    choices: [
      { label: "Wir testen das Pfandsystem und veröffentlichen die Ergebnisse.", result: "Ihr könnt zeigen, ob weniger Abfall übrig bleibt und wo ihr nachbessern müsst.", river: 1, trust: 1 },
      { label: "Wir versprechen ein grünes Fest und behalten den alten Ablauf bei.", result: "Das Versprechen ändert den Ablauf nicht. Der gleiche Abfall kann wieder anfallen.", river: -1, trust: -1 },
    ],
  },
];

export const PILOT_CLASSROOM_IDS = ["A1-12.1", "A2-3.8", "B1-2.4"];
function getLegacyClassroomGame(slide = {}) {
  const id = String(slide.assignmentId || "").trim().toUpperCase();
  const level = String(slide.course || id.split("-")[0]).toUpperCase();
  if (level === "A1") {
    const pack = A1_CLASSROOM_GAMES[id];
    return pack ? { id, level, title: pack.name, ...pack, pilot: PILOT_CLASSROOM_IDS.includes(id) } : null;
  }
  const day = Number(slide.dayNumber || id.split(".").at(-1));
  const row = (level === "A2" ? A2_SCENARIOS : level === "B1" ? B1_SCENARIOS : {})[day];
  if (!row || !id.startsWith(level + "-")) return null;
  const [title, situation, suggested, alternative, feedback] = row;
  return { id, level, day, title: level === "B1" && day === 27 ? "Scham am Fluss" : title, situation, suggested, alternative, feedback, river: level === "B1" && day === 27, pilot: PILOT_CLASSROOM_IDS.includes(id) };
}

// Shared Campus source snapshot: 8a04765d0b5e2d67fdbbcd69ee8885404cec3cc4.
import storyCatalog from "../classroomGames/data/a1StoryCatalog.js";
import {getFocusedA1Story} from "../classroomGames/components/A1DayOneAdventure/focusedStories.js";
import {getFocusedA2Story} from "../classroomGames/data/a2FocusedStories.js";
import {getB1Story} from "../classroomGames/data/b1StoryCatalog.js";
import { missionById } from "../classroomGames/data/a1ChapterGames.js";
import { A1_STARTER } from "../classroomGames/data/a1StarterWorlds.js";
import { A2_VISUAL } from "../classroomGames/data/a2VisualMissions.js";
import { A2_PLANNING } from "../classroomGames/data/a2PlanningMissions.js";
import { getDecisionWorld, WORLDS } from "../classroomGames/data/curriculumGameMetadata.js";
import { getTopicGame } from "../classroomGames/data/topicGames.js";
const currentTitles={"A1-2.3":"Familienbaum","A1-12.1":"Zimmer-Detektiv","A1-4.7":"Sprechstudio","A1-5.9":"Sprech-Challenge","A1-3":"Supermarkt-Abenteuer","A1-8":"Am Bahnhof","A1-11":"Finde den Weg","A2:11":"Bahnreise","A2:13":"Job Challenge"};
export function getClassroomGame(slide={}){
 const legacy=getLegacyClassroomGame(slide);
 if(!legacy)return null;
 const identity=legacy.level==="A1"?legacy.id:legacy.level+":"+legacy.day;
 const chapter=legacy.level==="A1"?missionById(identity):null;
 const topic=chapter?null:getTopicGame(legacy.level,legacy.day);
 if(!chapter&&!topic)return null;
 const title=(chapter&&getFocusedA1Story(identity)?.episode.title)||getFocusedA2Story(identity)?.episode.title||getB1Story(identity)?.title||(chapter&&storyCatalog.episodes.find(e=>e.lessonId===identity||e.aliases.includes(identity))?.title)||A1_STARTER[identity]?.name||A2_PLANNING[identity]?.title||A2_VISUAL[identity]?.title||getDecisionWorld(identity)?.title||WORLDS[identity]?.title||currentTitles[identity]||chapter?.name||topic?.title||legacy.title;
 return {...legacy,title,identity,chapter,topic,pilot:false,engine:"curriculum"};
}
