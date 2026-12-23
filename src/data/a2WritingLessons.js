import { getA2WritingTaskSpec } from "./a2WritingTaskSpecs.js";
import { getA2B1WritingRequirement } from "../utils/a2B1WritingCadence.js";

// A teacher example is a possible response, never a required answer.
const examples = {
  1: ["sich melden · die Familie", "Hallo Felix, ich schreibe dir, weil …",
    "Hallo Felix,\nich schreibe dir, weil wir lange keinen Kontakt hatten. Ich arbeite jetzt in einer Schule und wohne mit meiner Schwester in Accra. Wie geht es dir? Was gibt es Neues?\nLiebe Grüße\nAma",
    "Hi Felix, I’m writing because we haven’t been in touch for a long time. I now work at a school and live with my sister in Accra. How are you? What’s new? Best wishes, Ama"],
  3: ["größer als · genauso … wie", "Hallo Felix, meine Mutter ist …",
    "Hallo Felix,\nmeine Mutter ist kleiner als mein Vater und hat kurze Haare. Sie ist ruhig, aber er redet viel. Beide sind sehr geduldig. Das mag ich besonders. Wie sind deine Eltern?\nViele Grüße\nKojo",
    "Hi Felix, my mother is shorter than my father and has short hair. She’s quiet but he talks a lot. Both are very patient. I especially like that. What are your parents like? Best wishes, Kojo"],
  4: ["gesperrt · gegenüber · passen", "Hallo Anna, der Eingang …",
    "Hallo Anna, der Eingang am Bahnhof ist gesperrt. Treffen wir uns vor der Bäckerei gegenüber? Passt dir 15 Uhr noch?",
    "Hi Anna, the station entrance is closed. Shall we meet outside the bakery opposite? Does 3 pm still work for you?"],
  6: ["umziehen · neben dem Fenster", "Hallo Lina, ich bin gerade …",
    "Hallo Lina,\nich bin gerade umgezogen und möchte dir von meinem Zimmer erzählen. Es ist klein, aber hell. Mein Schreibtisch steht neben dem Fenster. Das gefällt mir, weil ich dort gut lernen kann.\nLiebe Grüße\nAma",
    "Hi Lina, I just moved and want to tell you about my room. It’s small but bright. My desk is beside the window. I like that because I can study well there. Best wishes, Ama"],
  7: ["frei · die Miete · die Besichtigung", "Sehr geehrter Herr Berger, ich suche …",
    "Sehr geehrter Herr Berger,\nich suche ab Juni eine Wohnung in Berlin. Haben Sie noch eine Wohnung mit zwei Zimmern für höchstens 800 Euro frei? Wie hoch ist die Kaution? Wann kann ich sie besichtigen?\nMit freundlichen Grüßen\nAma",
    "Dear Mr Berger, I’m looking for a flat in Berlin from June. Do you have a two-room flat for up to 800 euros? How much is the deposit? When can I view it? Kind regards, Ama"],
  9: ["die Verspätung · ankommen · warten", "Hallo Ben, es tut mir leid, …",
    "Hallo Ben, es tut mir leid, mein Zug hat Verspätung. Ich komme erst um 17 Uhr an und warte vor dem Bahnhof auf dich.",
    "Hi Ben, I’m sorry, my train is delayed. I won’t arrive until 5 pm and I’ll wait for you outside the station."],
  10: ["entdecken · lieber · der Treffpunkt", "Hallo Mia, ich möchte mit dir …",
    "Hallo Mia,\nich möchte mit dir Köln entdecken, weil ich den Dom sehen möchte. Wir können auch am Rhein spazieren gehen. Was möchtest du lieber machen? Treffen wir uns am Samstag am Bahnhof?\nLiebe Grüße\nBen",
    "Hi Mia, I’d like to explore Cologne with you because I want to see the cathedral. We could also walk along the Rhine. Which would you prefer? Shall we meet at the station on Saturday? Best wishes, Ben"],
  12: ["die Stelle · Erfahrung haben", "Sehr geehrte Damen und Herren, haben Sie …",
    "Sehr geehrte Damen und Herren,\nhaben Sie noch eine freie Stelle im Verkauf? Ich habe zwei Jahre Erfahrung, spreche Deutsch und kann gut mit Kunden arbeiten. Wie sind die Arbeitszeiten und wie hoch ist das Gehalt?\nMit freundlichen Grüßen\nKojo",
    "Dear Sir or Madam, do you have a vacancy in sales? I have two years of experience, speak German and work well with customers. What are the hours and salary? Kind regards, Kojo"],
  13: ["sich bewerben · zuverlässig · die Aufgaben", "Sehr geehrte Damen und Herren, ich bewerbe mich …",
    "Sehr geehrte Damen und Herren,\nich bewerbe mich bei CityMall als Verkäuferin, weil ich gern Kunden berate. Ich habe schon in einem Geschäft gearbeitet und bin zuverlässig. Welche Aufgaben hätte ich bei Ihnen?\nMit freundlichen Grüßen\nAma",
    "Dear Sir or Madam, I’m applying for a sales position at CityMall because I enjoy advising customers. I have worked in a shop and I’m reliable. What duties would I have? Kind regards, Ama"],
  14: ["den Kurs wechseln · in den Abendkurs wechseln · bestätigen", "Sehr geehrte Damen und Herren, ich möchte den Kurs wechseln, weil …",
    "Sehr geehrte Damen und Herren,\nich möchte den Kurs wechseln, weil ich ab Montag vormittags arbeite. Könnte ich bitte in den Abendkurs wechseln? Wann beginnt der Unterricht? Bitte bestätigen Sie mir den Wechsel.\nMit freundlichen Grüßen\nAma",
    "Dear Sir or Madam, I’d like to change courses because I’ll be working mornings from Monday. Could I switch to the evening class? When does the lesson start? Please confirm the change. Kind regards, Ama"],
  15: ["das Training · absagen · stattdessen", "Hallo Jan, leider kann ich …",
    "Hallo Jan, leider kann ich heute nicht zum Fußballtraining kommen, weil mein Knie wehtut. Können wir stattdessen am Samstag zusammen trainieren?",
    "Hi Jan, I can’t come to football training today because my knee hurts. Could we train together on Saturday instead?"],
  16: ["sich entspannen · guttun · mitkommen", "Lieber Markus, nach der Arbeit …",
    "Lieber Markus,\nnach der Arbeit gehe ich oft im Park spazieren. Das tut mir gut, weil ich dort Ruhe habe und frische Luft bekomme. Hast du Lust, nächstes Wochenende mitzukommen?\nViele Grüße\nAma",
    "Dear Markus, I often walk in the park after work. It helps because it’s peaceful and I get fresh air. Would you like to join me next weekend? Best wishes, Ama"],
  18: ["gesperrt · entsperren · die Unterlagen", "Sehr geehrte Damen und Herren, meine Bankkarte …",
    "Sehr geehrte Damen und Herren,\nich bin zurzeit in Ghana und meine Bankkarte ist gesperrt. Können Sie die Karte bitte entsperren? Welche Unterlagen brauchen Sie dafür? Wie lange dauert das?\nMit freundlichen Grüßen\nBen",
    "Dear Sir or Madam, I’m in Ghana and my bank card is blocked. Could you unblock it? Which documents do you need? How long will it take? Kind regards, Ben"],
  20: ["defekt · umtauschen · ersetzen", "Sehr geehrte Damen und Herren, letzte Woche …",
    "Sehr geehrte Damen und Herren,\nletzte Woche habe ich bei Ihnen einen Wasserkocher gekauft. Leider funktioniert er nicht. Das Licht geht an, aber das Wasser bleibt kalt. Könnten Sie das Gerät bitte umtauschen?\nMit freundlichen Grüßen\nMia",
    "Dear Sir or Madam, I bought a kettle from you last week. Unfortunately it doesn’t work. The light comes on but the water stays cold. Could you exchange it? Kind regards, Mia"],
  21: ["absagen · verschieben · passen", "Hallo Mia, es tut mir leid, …",
    "Hallo Mia, es tut mir leid, ich muss unser Treffen heute absagen, weil ich länger arbeite. Können wir es auf Freitag um 16 Uhr verschieben?",
    "Hi Mia, I’m sorry, I have to cancel today’s meeting because I’m working late. Can we move it to Friday at 4 pm?"],
  24: ["die Reise · planen · lieber", "Liebe Sandra, lass uns …",
    "Liebe Sandra,\nlass uns zusammen unseren Urlaub planen! Hast du am Sonntag um drei Uhr Zeit? Wir könnten uns im Café am Markt treffen. Möchtest du lieber ans Meer oder in die Berge fahren?\nLiebe Grüße\nLea",
    "Dear Sandra, let’s plan our holiday together! Are you free on Sunday at three? We could meet at the café by the market. Would you prefer the sea or the mountains? Best wishes, Lea"],
  26: ["nervös · Angst haben · üben", "Hi Lena, ich bin …",
    "Hi Lena, ich bin heute sehr nervös, weil ich morgen meine erste Deutschprüfung habe. Kannst du heute Abend mit mir sprechen üben?",
    "Hi Lena, I’m very nervous because I have my first German exam tomorrow. Could you practise speaking with me this evening?"],
  27: ["die Einladung · zusagen · schicken", "Hallo Tom, danke für …",
    "Hallo Tom, danke für die Einladung zu deiner Party! Ich komme sehr gern. Kannst du mir bitte noch die genaue Adresse schicken?",
    "Hi Tom, thanks for inviting me to your party! I’d love to come. Could you send me the exact address?"],
  28: ["die Ausbildung · später · vorhaben", "Hallo Ben, nächstes Jahr möchte ich …",
    "Hallo Ben,\nnächstes Jahr möchte ich eine Ausbildung als Koch machen, weil ich gern für andere koche. Später möchte ich auch eine eigene Wohnung haben. Was hast du nach der Schule vor?\nLiebe Grüße\nKojo",
    "Hi Ben, next year I’d like to train as a cook because I like cooking for others. Later I’d also like a flat of my own. What are your plans after school? Best wishes, Kojo"],
};

export function getA2WritingLesson(assignmentId) {
  const task = getA2WritingTaskSpec(assignmentId);
  if (!task || !getA2B1WritingRequirement({ level: "A2", assignmentId })) return null;
  const day = Number(assignmentId.split(".").at(-1));
  if (!examples[day]) return null;
  const [hint, starter, model, english] = examples[day];
  const sms = task.textType === "message";
  const format = sms ? "SMS · du" : task.register === "formal" ? "Formelle E-Mail · Sie" : "Informelle E-Mail · du";
  return { ...task, format, hint, starter, model, english, minutes: sms ? 5 : 8 };
}
