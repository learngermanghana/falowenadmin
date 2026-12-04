export const A1_DAY1_ASSIGNMENT = "A1-0.1";
export const A1_DAY1_PAGES = [
 ["intro","Einführung","Begrüßungen und Wohlbefinden"],
 ["greetings","1 · Begrüßung","Welche Begrüßung passt?"],
 ["farewells","2 · Verabschiedung","Tschüss oder Auf Wiedersehen?"],
 ["register","3 · Du oder Sie?","Wie geht es dir / Ihnen?"],
 ["feelings","4 · Wohlbefinden","Wie geht es dir?"],
 ["dialogue","5 · Sprechen","Zwei kurze Gespräche"],
 ["practice","6 · Wissenstest","Welche Antwort passt?"],
];
export const A1_DAY1_QUIZ = [
 ["07:00 · Du kommst zum Unterricht.",["Guten Morgen!","Gute Nacht!"],0,"Am Morgen sagt man Guten Morgen."],
 ["15:00 · Du betrittst ein Geschäft.",["Guten Abend!","Guten Tag!"],1,"Tagsüber passt Guten Tag."],
 ["19:00 · Du begrüßt jemanden.",["Guten Abend!","Gute Nacht!"],0,"Guten Abend ist eine Begrüßung."],
 ["Du gehst ins Bett.",["Guten Morgen!","Gute Nacht!"],1,"Gute Nacht ist ein Abschiedsgruß vor dem Schlafen."],
 ["Du fragst einen Freund nach seinem Befinden.",["Wie geht es dir?","Wie geht es Ihnen?"],0,"Bei Freunden benutzt man du und dir."],
 ["Du fragst eine unbekannte erwachsene Person höflich.",["Wie geht es dir?","Wie geht es Ihnen?"],1,"Bei formeller Anrede benutzt man Sie und Ihnen."],
 ["Wie geht es dir?",["Mir geht es gut, danke.","Auf Wiedersehen!"],0,"Mir geht es gut beantwortet die Frage."],
 ["Du verabschiedest dich von einem Freund.",["Guten Tag!","Tschüss!"],1,"Tschüss ist ein informeller Abschiedsgruß."],
];

 // Static teaching content for the shared lecture export. Interactive quiz solutions stay in the presenter.
export const A1_DAY1_EXPORT_LINES = {
 intro: ["Hallo! — Hello!", "Wie geht es dir? — How are you?", "Tschüss! — Bye!"],
 greetings: ["07:00 · Guten Morgen!", "14:00 · Guten Tag!", "19:00 · Guten Abend!", "Hallo! · informell", "Gute Nacht ist ein Abschiedsgruß, keine normale Begrüßung am Abend."],
 farewells: ["Tschüss! · informell", "Auf Wiedersehen! · neutral oder formell", "Gute Nacht! · vor dem Schlafen"],
 register: ["Informell: Hallo! Wie geht es dir?", "Formell: Guten Tag! Wie geht es Ihnen?", "du → dir · Sie → Ihnen"],
 feelings: ["Sehr gut!", "Mir geht es gut, danke.", "Es geht.", "Mir geht es nicht so gut.", "Ich bin müde."],
 dialogue: ["A: Hallo! Wie geht es dir? B: Gut, danke. Und dir? A: Sehr gut. Tschüss!", "A: Guten Tag! Wie geht es Ihnen? B: Gut, danke. Und Ihnen? A: Sehr gut. Auf Wiedersehen!"],
 practice: A1_DAY1_QUIZ.map(([prompt,options]) => prompt+" "+options.join(" / ")),
};
