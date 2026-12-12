import {B2_SCENARIOS} from "./topicGameScenarios.js";

// Optional fictional practice, not exam material. Each chapter has a specific
// counterargument and an evidence check; no external factual claims are made.
const cases={
1:["Identitätsforum","Ein Ortswechsel allein erklärt nicht jede Veränderung.","ein konkretes persönliches Beispiel","travel"],
2:["Konfliktgespräch","Eine Erklärung der Absicht reicht möglicherweise nicht aus.","die Sicht des Gesprächspartners","friends"],
3:["Datenschutzrat","Mehr öffentliche Angaben könnten Rückfragen erleichtern.","Einwilligung und Zweck der Veröffentlichung","media"],
5:["Lernlabor","Neue Aufgaben könnten unterschiedlich schwierig sein.","vergleichbare Aufgaben und begründete Lösungen","classroom"],
6:["Integrationsforum","Ein Vormittagstermin könnte andere Personen ausschließen.","Teilnahme und Betreuungshürden zu verschiedenen Zeiten","classroom"],
7:["Personalrat","Zusätzliche Anforderungen könnten die Auswahl erleichtern.","die tatsächlichen Anforderungen der Stelle","office"],
8:["Bürgerrat","Eine Verkehrszählung kostet Zeit und löst die Gefahr noch nicht.","Verkehrsaufkommen und beobachtete Gefahren","mobility"],
9:["Digitalrat","Zwei Ausweisformen könnten mehr Aufwand verursachen.","Zugang, Aufwand und Nutzungsprobleme beider Wege","forms"],
11:["Pausenrat","Geschützte Pausen könnten bei hoher Arbeitslast schwer umsetzbar sein.","tatsächlich genommene Pausen und Arbeitslast","office"],
12:["Medienprüfung","Eine offengelegte Provision beseitigt mögliche Interessenkonflikte nicht.","Bewertungskriterien und unabhängige Informationen","media"],
13:["Mobilitätsrat","Ein Vergleich von Tür zu Tür erfordert zusätzliche Angaben.","gleiche Startpunkte, Ziele und Reisezeiten","rail"],
14:["Nachbarschaftsrat","Feste Spielzeiten könnten manche Familien benachteiligen.","Erfahrungen beider Gruppen während des Versuchs","housing"],
15:["Ausstellungsjury","Eine gemeinsame Frage könnte andere Deutungen verdecken.","Bilddetails und unterschiedliche Interpretationen","cinema"],
16:["Forschungsrat","Häufiges Üben könnte bereits vor der App-Nutzung begonnen haben.","Ausgangswerte und vergleichbare Gruppen","classroom"],
17:["Kulturforum","Die Erklärung eines Gastgebers muss nicht für alle gelten.","mehrere Stimmen und deren jeweiliger Kontext","friends"],
18:["Vereinsrat","Eine Änderung könnte neue Mitglieder erreichen, aber andere verlieren.","Rückmeldungen und erneute Teilnahme","team"],
19:["Speiseplan-Rat","Zusätzliche Informationen könnten die Karte unübersichtlich machen.","verständliche Zutatenangaben und Rückmeldungen","restaurant"],
20:["Mode-Detektiv","Ein einzelner Nachweis sagt nicht alles über ein Kleidungsstück aus.","produktbezogene Material- und Produktionsnachweise","onlineShop"],
21:["Fairness im Team","Eine Ausnahme könnte als ungerecht empfunden werden.","Häufigkeit der Verspätungen und nachvollziehbare Meldewege","office"],
22:["Sachliche Anfrage","Die Behörde kann möglicherweise nicht bis Freitag antworten.","eine klare Rückfrage, die Frist und den nächsten Schritt","forms"],
23:["Leihsystem-Pilot","Ein erfolgreicher Start garantiert keine zuverlässigen Rückgaben.","Rückgabequote, Aufwand und Schwierigkeiten an den Teststandorten","general"],
24:["Zugang zur Beratung","Ein zusätzlicher Anmeldeweg könnte mehr Personal erfordern.","Abbrüche, Wartezeiten und Zugänglichkeit für verschiedene Altersgruppen","forms"],
25:["Lieferketten-Rat","Eine zusätzliche Ersatzquelle könnte die Kosten erhöhen.","Lieferzeiten, Kosten und Ersatzmöglichkeiten bei Störungen","office"],
26:["Szenenwerkstatt","Eine subtile Handlung könnte für manche Leser mehrdeutig bleiben.","konkrete Handlungen und ihre Wirkung im Kontext der Szene","cinema"],
27:["Lernplan-Challenge","Mehr Hörübungen allein garantieren noch keine Verbesserung.","Hauptgedanken und Signalwörter in einem neuen Hörbeispiel","classroom"],
28:["Feedback auf der Bühne","Ein kurzer Schluss könnte wichtige Einschränkungen auslassen.","die Verbindung zwischen Beispiel, These und Schlussfolgerung","classroom"]
};
export const B2_DEBATE_WORLDS=Object.fromEntries(Object.entries(cases).map(([day,[title,objection,evidence,scene]])=>{
 const [originalTitle,situation,suggested,alternative,feedback]=B2_SCENARIOS[day];
 return ["B2:"+day,{title,scene,labels:["Begründung","Perspektiven","Prüfbarkeit"],intro:situation,evidence:[situation,"Offene Prüffrage: "+evidence+"."],rounds:[
 {title:"Position beziehen",prompt:"Welche Vorgehensweise schlägst du zunächst vor?",choices:[[suggested,[3,2,3],feedback],[alternative,[1,1,1],"Diese Vorgehensweise lässt einen wichtigen Aspekt der Situation offen."],["Ich vergleiche beide Vorschläge anhand des Ziels und sammle weitere Informationen.",[2,3,3],"Du hältst die Entscheidung offen, bis die Kriterien geklärt sind."]]},
 {title:"Einwand verhandeln",prompt:objection+" Wie reagierst du?",choices:[["Ich erkenne den Einwand an und schlage einen begrenzten Versuch vor.",[3,3,2],"Der Einwand wird berücksichtigt und die Maßnahme bleibt überprüfbar."],["Ich frage nach einem konkreten Gegenbeispiel und passe den Vorschlag gegebenenfalls an.",[2,3,3],"Die andere Perspektive wird genauer untersucht."],["Ich halte an meiner Position fest, ohne auf den Einwand einzugehen.",[1,0,0],"Die offene Frage bleibt ungeklärt."]]},
 {title:"Belege und Bilanz",prompt:"Welche Grundlage brauchst du für eine begründete Bilanz?",choices:[["Ich prüfe "+evidence+".",[3,2,3],"Die Bilanz bezieht sich auf die entscheidenden Informationen."],["Ich dokumentiere, was bekannt ist, und benenne ausdrücklich die offenen Fragen.",[2,3,3],"Die Grenzen der Schlussfolgerung bleiben sichtbar."],["Ich erkläre den Vorschlag ohne weitere Prüfung für erfolgreich.",[0,0,0],"Für diese Schlussfolgerung fehlt eine überprüfbare Grundlage."]]}],reflection:"Einerseits …, andererseits … Zwar …, jedoch … Unter der Voraussetzung, dass … Begründe deine Position, entkräfte einen Einwand und benenne einen überprüfbaren nächsten Schritt."}];
}));
