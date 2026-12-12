// Three fictional, tap-only rounds for the seven previously single-question C1 lessons.
import { C1_SCENARIOS } from "./topicGameScenarios.js";

const extra = {
22: [
["Rückmeldung", "Ein Vorschlag wird abgelehnt. Wie bleibt die Beteiligung nachvollziehbar?", ["Die Verwaltung nennt den Ablehnungsgrund und mögliche Alternativen.", "Die Verwaltung veröffentlicht nur eine kurze Absage.", "Die Entscheidung bleibt grundsätzlich geheim."], "Eine begründete Rückmeldung macht den Einfluss des Bürgerrats nachvollziehbar."],
["Bilanz", "Woran erkennt Lukas, ob die Beteiligung Wirkung hatte?", ["An dokumentierten Entscheidungen und dem Stand der Umsetzung.", "Allein an der Zahl der Anmeldungen.", "An der Länge der Sitzung."], "Umsetzung und begründete Entscheidungen zeigen mehr als reine Teilnahmezahlen."]
],
23: [
["Ursachen", "Die Sportkurse sind gut besucht, trotzdem klagen Beschäftigte über Erschöpfung. Was prüfst du?", ["Arbeitszeit, Erholungsphasen und die Verteilung der Aufgaben.", "Nur die Beliebtheit der Sportkurse.", "Die Zahl der angebotenen Sportarten."], "Die Arbeitsbedingungen müssen getrennt vom Freizeitangebot betrachtet werden."],
["Maßnahme", "Welche Vereinbarung lässt sich überprüfen?", ["Überstunden und Erholungszeiten werden nach einem Monat erneut verglichen.", "Alle sollen sich künftig einfach besser erholen.", "Die Sportkurse werden ohne weitere Prüfung verdoppelt."], "Ein konkreter Zeitraum und messbare Kriterien machen die Maßnahme überprüfbar."]
],
24: [
["Zugang", "Die Brücke verkürzt die Autofahrt. Ein Fußweg zur Haltestelle bleibt unsicher. Was folgt daraus?", ["Der Nutzen unterscheidet sich je nach Verkehrsmittel und Zugang.", "Die Brücke verbessert zwangsläufig alle Wege.", "Sichere Fußwege sind für die Planung unerheblich."], "Die gesamte Wegekette entscheidet über den tatsächlichen Zugang."],
["Vergleich", "Welche Daten braucht die Mobilitätskommission?", ["Reisezeiten, sichere Zugänge und Erreichbarkeit verschiedener Gruppen.", "Nur die Höchstgeschwindigkeit auf der Brücke.", "Nur die Baukosten."], "Mehrere Kriterien zeigen, für wen die Infrastruktur eine Verbesserung bedeutet."]
],
25: [
["Einordnung", "Zwei Studien verwenden unterschiedliche Stichproben. Welche Aussage ist zulässig?", ["Die Ergebnisse sind erst nach Prüfung der Vergleichbarkeit einzuordnen.", "Die größere Stichprobe beweist automatisch die Ursache.", "Widersprüche machen beide Studien wertlos."], "Unterschiedliche Bedingungen können abweichende Ergebnisse erklären."],
["Empfehlung", "Wie formulierst du die vorläufige Schlussfolgerung?", ["Die Empfehlung gilt unter den untersuchten Bedingungen; Unsicherheiten bleiben.", "Der Effekt tritt unter allen Umständen ein.", "Weitere Untersuchungen sind grundsätzlich überflüssig."], "Eine begrenzte Schlussfolgerung vermeidet unbelegte Verallgemeinerungen."]
],
26: [
["Belege", "Die Verpackung trägt ein Recycling-Symbol. Welche Information fehlt?", ["Ob das Produkt tatsächlich gesammelt und verwertet werden kann.", "Ob das Symbol groß genug gedruckt ist.", "Ob die Werbung viele Klicks erzielt."], "Ein Symbol allein belegt keine funktionierende Rücknahme oder Verwertung."],
["Entscheidung", "Was gehört in eine differenzierte Kaufempfehlung?", ["Haltbarkeit, Reparierbarkeit und tatsächliche Entsorgungsmöglichkeiten.", "Nur die Farbe des Siegels.", "Ausschließlich die Zahl der Werbeversprechen."], "Die Bewertung berücksichtigt mehrere Phasen des Lebenszyklus."]
],
27: [
["Kennzahlen", "Die Bearbeitungszeit sinkt, die Abbruchquote steigt. Was bedeutet das?", ["Schnellere Bearbeitung beweist noch keinen besseren Zugang.", "Das Verfahren ist für alle Antragsteller erfolgreicher.", "Abbrüche können grundsätzlich ignoriert werden."], "Bearbeitung und Zugang sind unterschiedliche Erfolgsdimensionen."],
["Lösung", "Welche Maßnahme prüft den Zugang am besten?", ["Unterstützte Anträge anbieten und Abbrüche sowie Bearbeitungszeiten vergleichen.", "Nur abgeschlossene Anträge schneller bearbeiten.", "Den persönlichen Zugang sofort abschaffen."], "Die Auswertung muss auch Menschen berücksichtigen, die den Antrag nicht abschließen."]
],
28: [
["Abwägung", "Ein Projekt bringt erst in zehn Jahren Nutzen. Wie wird es berücksichtigt?", ["Heutige Kosten und zukünftige Auswirkungen werden gemeinsam bewertet.", "Es zählt ausschließlich die aktuelle Nutzerzahl.", "Langfristige Folgen bleiben unberücksichtigt."], "Generationengerechtigkeit erfordert mehrere Zeithorizonte."],
["Beschluss", "Was macht den Haushaltsbeschluss nachvollziehbar?", ["Bedarf, Zielkonflikte, Folgekosten und Kriterien werden offengelegt.", "Nur die endgültige Gesamtsumme wird veröffentlicht.", "Die lauteste Interessengruppe entscheidet allein."], "Transparente Kriterien machen die Abwägung überprüfbar."]
]
};
export const C1_FINAL_WORLDS = Object.fromEntries(Object.entries(extra).map(([day, rounds]) => {
 const [title, intro, suggested, alternative, feedback] = C1_SCENARIOS[day];
 const first = {title:"Ausgangslage",prompt:"Welche Entscheidung ist am besten begründet?",choices:[[suggested,[3],feedback],[alternative,[0],"Diese Entscheidung berücksichtigt die Ausgangslage nicht ausreichend."]]};
 const further = rounds.map(([title,prompt,options,feedback], index) => ({
   title,prompt,choices:options.map((label,i)=>[label,[i===0?3:0],i===0?feedback:"Diese Option berücksichtigt die entscheidenden Informationen nicht."])
 }));
 // Vary answer position without randomness; keep replay and keyboard order stable.
 const all=[first,...further].map((round,index)=>{const n=(Number(day)+index)%round.choices.length;return {...round,choices:[...round.choices.slice(n),...round.choices.slice(0,n)]};});
 return ["C1:"+day,{title,intro,labels:["Nachvollziehbarkeit"],rounds:all}];
}));
