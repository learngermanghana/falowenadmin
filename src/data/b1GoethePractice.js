// Each row contains practice to run alongside the existing tutor-marked assignment.
const rows = [
  ["Traumwelten", 2, "Schreiben Sie im Forum: Soll man einen alten Traum noch verfolgen? Begründen Sie Ihre Meinung und nennen Sie ein Beispiel.", "Halten Sie eine Kurzpräsentation über einen Zukunftstraum. Beschreiben Sie ein Erlebnis und nennen Sie Vor- und Nachteile.", "Nachdem ich mein Reisebuch wiedergefunden hatte, machte ich einen Plan. Bevor ich buche, vergleiche ich die Preise."],
  ["Freunde fürs Leben", 1, "Schreiben Sie einem Freund: Wie haben Sie eine wichtige Person kennengelernt, warum ist die Freundschaft besonders und wann möchten Sie sich treffen?", "Planen Sie zu zweit ein Wiedersehen. Einigen Sie sich auf Ort, Zeit, Anreise und eine Alternative bei Regen."],
  ["Erfolgsgeschichten", 3, "Entschuldigen Sie sich bei Ihrer Kursleitung für einen verpassten Vortrag. Nennen Sie den Grund und bitten Sie um einen Ersatztermin.", "Präsentieren Sie eine Erfolgsgeschichte und beantworten Sie eine Rückfrage zu einer Schwierigkeit."],
  ["WG-Suche", 2, "Schreiben Sie im Forum: Ist eine WG für Berufseinsteiger sinnvoll? Nennen Sie ein Erlebnis und begründen Sie Ihre Meinung.", "Sie suchen gemeinsam ein WG-Zimmer. Vergleichen Sie Preis, Lage und Regeln. Einigen Sie sich auf eine Besichtigung und teilen Sie die Aufgaben."],
  ["Wohnungsbesichtigung", 3, "Schreiben Sie an die Vermieterin. Nennen Sie Ihre Mietabsicht, fragen Sie nach den Nebenkosten und bitten Sie um einen Besichtigungstermin.", "Planen Sie gemeinsam eine Besichtigung: Termin, Verkehrsmittel, Unterlagen und Fragen an die Vermieterin."],
  ["Stadt oder Land", 2, "Schreiben Sie im Forum: Wo lebt es sich besser? Vergleichen Sie Stadt und Land und begründen Sie Ihre Wahl.", "Präsentieren Sie Stadt oder Land anhand eigener Erfahrungen und eines Beispiels aus Ihrem Herkunftsland."],
  ["Fast Food", 2, "Schreiben Sie im Forum: Sollte es an Schulen weniger Fast Food geben? Nennen Sie ein Beispiel, einen Vorteil und einen Nachteil.", "Planen Sie gemeinsam ein günstiges und ausgewogenes Kursmittagessen. Einigen Sie sich auf Menü, Budget und Einkauf.", "Drücken Sie Grund und Gegensatz mit weil und obwohl aus. Als Vorbereitung auf Tag 17 vergleichen Sie der Preis – des Preises, das Essen – des Essens und die Qualität – der Qualität."],
  ["Gesundheit, Arzt und Apotheke", 1, "Schreiben Sie einer Freundin über Ihren Arztbesuch. Beschreiben Sie die Symptome, erklären Sie die Empfehlung und schlagen Sie einen neuen Termin für Ihr Treffen vor.", "Eine Person hat seit drei Tagen Halsschmerzen und Fieber. Die andere fragt in der Arztpraxis nach Dauer, Beschwerden und Versicherungskarte. Danach fragen Sie in der Apotheke, wie ein verordnetes Mittel angewendet wird.", "Seit wann haben Sie Beschwerden? · Ich habe seit drei Tagen Halsschmerzen. · Muss ich meine Versicherungskarte mitbringen? · Wie soll ich das Mittel anwenden?"],
  ["Work-Life-Balance", 2, "Schreiben Sie im Forum, ob flexible Arbeitszeiten die Work-Life-Balance verbessern. Nennen Sie Vor- und Nachteile und ein konkretes Beispiel.", "Planen Sie mit einer Kollegin eine Arbeitswoche. Einigen Sie sich auf Arbeitszeiten, Erreichbarkeit und Pausen."],
  ["Digitale Auszeit", 2, "Schreiben Sie im Forum: Helfen handyfreie Abende? Beschreiben Sie eine Erfahrung und begründen Sie Ihre Position.", "Halten Sie eine Kurzpräsentation über digitale Auszeiten und beantworten Sie eine kritische Rückfrage."],
  ["Teamspiele", 2, "Schreiben Sie im Forum, ob Teamspiele im Kurs das Lernen verbessern. Nennen Sie eine Erfahrung und vertreten Sie Ihre Meinung.", "Planen Sie ein Teamspiel und vereinbaren Sie Material, Rollen, Zeit und Regeln."],
  ["Abenteuer erzählen", 1, "Schreiben Sie einem Freund über einen Ausflug: Erzählen Sie, was passiert ist, erklären Sie den schönsten Moment und laden Sie ihn zum nächsten Ausflug ein.", "Präsentieren Sie ein Abenteuer und beantworten Sie eine Rückfrage dazu.", "Ordnen Sie die Ereignisse mit bevor, nachdem und während. Nutzen Sie Präteritum für war, hatte und Modalverben und Perfekt für mündliche Erlebnisse."],
  ["Film und Kultur", 2, "Schreiben Sie im Forum, ob ein regionales Filmfestival gefördert werden sollte. Nennen Sie ein konkretes Beispiel und begründen Sie Ihren Standpunkt.", "Präsentieren Sie ein regionales Fest oder eine lokale Tradition. Erläutern Sie Herkunft, Ablauf und Bedeutung für die Gemeinde.", "Vorgangspassiv im Präteritum: Der Film wurde 2020 gedreht. Die Szenen wurden in Wien aufgenommen. Vergleichen Sie mit: Der Film wird heute gezeigt."],
  ["Lernen im Alltag", 3, "Sagen Sie eine Teilnahme an einem Lerntreffen formell ab. Erklären Sie kurz den Grund und fragen Sie nach einem Alternativtermin.", "Planen Sie eine Lerngruppe. Entscheiden Sie gemeinsam über Ort, Zeiten und Aufgaben."],
  ["Homeoffice", 2, "Schreiben Sie im Forum: Soll Homeoffice freiwillig sein? Nennen Sie Vor- und Nachteile und begründen Sie Ihre Position.", "Planen Sie die Einarbeitung im Homeoffice und einigen Sie sich auf Aufgaben, Termine und Rückmeldungen.", "Üben Sie Vorgangspassiv im Präsens: Aufgaben werden verteilt. Nachrichten werden beantwortet. Vergleichen Sie mit dem Aktiv: Das Team verteilt Aufgaben."],
  ["Prüfungsstress und Lernstrategien", 2, "Schreiben Sie im Forum, welche Lernstrategie gegen Prüfungsstress hilft. Nennen Sie eine Erfahrung und begründen Sie Ihre Wahl.", "Planen Sie zu zweit eine Woche vor der Prüfung. Einigen Sie sich auf Wiederholung, Pausen, Schlaf und einen Probedurchlauf.", "Verbinden Sie Methode, Grund und Ziel: Es hilft, kleine Ziele zu setzen, weil sie erreichbar sind. Ich mache Pausen, damit ich konzentriert bleibe."],
  ["Behörden und Formulare", 3, "Schreiben Sie an das Bürgerbüro. Erklären Sie, dass Sie Ihre Wohnung anmelden möchten, bitten Sie um einen Termin und fragen Sie nach den erforderlichen Unterlagen.", "Eine Person braucht einen Termin zur Anmeldung. Die andere spielt die Sachbearbeitung. Klären Sie Angaben im Formular, Unterlagen und Termin. Verwenden Sie erfundene Angaben.", "Lesen Sie diesen Übungshinweis: Wegen des Umbaus bleibt das Bürgerbüro am Freitag geschlossen. Trotz der Schließung können Anträge online eingereicht werden. Welcher Weg bleibt möglich? Bilden Sie des Umbaus und der Schließung selbst."],
  ["Wunschberuf", 3, "Schreiben Sie auf eine Stellenanzeige. Nennen Sie die Stelle, eine passende Qualifikation und bitten Sie um ein Gespräch.", "Präsentieren Sie Ihren Wunschberuf mit persönlichen Erfahrungen, der Situation im Herkunftsland und Vor- und Nachteilen."],
  ["Vorstellungsgespräch", 3, "Bedanken Sie sich höflich für die Einladung und bitten Sie wegen eines Terminkonflikts um einen Ersatztermin. Schlagen Sie eine Uhrzeit vor.", "Präsentieren Sie eine berufliche Entscheidung und beantworten Sie eine Nachfrage zu Ihren Stärken."],
  ["Ausbildung", 3, "Schreiben Sie an einen Ausbildungsbetrieb. Fragen Sie nach Beginn und Voraussetzungen und erläutern Sie kurz Ihr Interesse.", "Präsentieren Sie einen Ausbildungsweg und beantworten Sie eine Frage zu seinen Chancen und Grenzen."],
  ["Lebensformen", 2, "Schreiben Sie im Forum, ob generationenübergreifendes Wohnen sinnvoll ist. Begründen Sie Ihre Meinung und geben Sie ein Beispiel.", "Präsentieren Sie eine Wohn- oder Lebensform, die in Ihrer Region üblich ist."],
  ["Beziehungen", 1, "Schreiben Sie einer Freundin über ein Missverständnis. Erklären Sie den Anlass, beschreiben Sie die Lösung und schlagen Sie ein Treffen vor.", "Planen Sie ein gemeinsames Gespräch: Wo treffen Sie sich, welche Themen sprechen Sie an und wie teilen Sie die Zeit ein?"],
  ["Goethe B1 Speaking Mock", 0, "", "", "Übungsprüfung mit Partner. Vorbereitung: 15 Minuten. Sprechen: etwa 15 Minuten zu zweit. Nutzen Sie Stichpunkte und sprechen Sie frei."],
  ["Konsum und Nachhaltigkeit", 2, "Schreiben Sie im Forum: Sollte man häufiger gebraucht kaufen? Begründen Sie Ihre Meinung und nennen Sie ein Beispiel.", "Planen Sie einen Tauschmarkt. Vereinbaren Sie Zielgruppe, Ort, Termin und Werbung."],
  ["Online einkaufen – Rechte und Risiken", 3, "Reklamieren Sie ein beschädigtes Produkt. Nennen Sie Bestellung und Mangel, verlangen Sie höflich Ersatz oder Erstattung und bitten Sie um Rückmeldung.", "Einigen Sie sich auf eine Lösung für eine beschädigte Lieferung: Ersatz, Rückgabe oder Erstattung."],
  ["Reiseprobleme und Lösungen", 3, "Schreiben Sie an ein Hotel in Wien. Erklären Sie Ihre verspätete Anreise und fragen Sie nach späterem Check-in und der Gültigkeit Ihrer Reservierung.", "Ihr Zug hat Verspätung. Vereinbaren Sie eine alternative Verbindung, wer das Hotel kontaktiert und wann Sie sich treffen."],
  ["Umweltfreundlich im Alltag", 2, "Schreiben Sie im Forum über eine umweltfreundliche Gewohnheit. Erklären Sie, was hilft und was im Alltag schwierig ist.", "Planen Sie eine umweltfreundliche Kursveranstaltung. Einigen Sie sich auf Anreise, Essen und Abfallvermeidung."],
  ["Klimafreundlich leben", 2, "Schreiben Sie im Forum: Welche Klimaschutzmaßnahme ist langfristig realistisch? Nennen Sie ein Hindernis und begründen Sie Ihre Entscheidung.", "Präsentieren Sie eine Klimaschutzidee und reagieren Sie auf eine Rückfrage zur Umsetzbarkeit.", "Wiederholen Sie Grund, Folge, Gegensatz und Mittel mit weil, deshalb, obwohl, trotzdem, indem und dadurch, dass. Formulieren Sie zu einer Maßnahme je ein Beispiel."],
];

const presentationDays = new Set([1, 3, 6, 10, 12, 13, 18, 19, 20, 21, 28]);
const writingFormats = {
  1: "Goethe B1 Schreiben Teil 1 · Persönliche E-Mail · ca. 80 Wörter",
  2: "Goethe B1 Schreiben Teil 2 · Forumsbeitrag · ca. 80 Wörter",
  3: "Goethe B1 Schreiben Teil 3 · Formelle E-Mail · ca. 40 Wörter",
};

const mock = [
  {label:"Goethe B1 Sprechen Teil 1 · Gemeinsam planen", prompt:"Planen Sie mit Ihrem Partner einen offenen Nachmittag im Sprachkurs. Besprechen Sie Termin, Ort, Programm und Aufgaben. Reagieren Sie auf Vorschläge und einigen Sie sich."},
  {label:"Goethe B1 Sprechen Teil 2 · Ein Thema präsentieren", prompt:"Wählen Sie «Sollte man öfter mit dem Zug reisen?» oder «Ist Lernen in der Gruppe besser?». Stellen Sie Thema und Aufbau vor. Beschreiben Sie eine persönliche Erfahrung, die Situation in Ihrem Herkunftsland, Vor- und Nachteile sowie Ihre Meinung. Schließen Sie den Vortrag ab. Danach präsentiert Ihr Partner."},
  {label:"Goethe B1 Sprechen Teil 3 · Rückmeldung und Fragen", prompt:"Geben Sie eine konkrete Rückmeldung zur Präsentation Ihres Partners und stellen Sie eine Frage. Beantworten Sie anschließend die Fragen zu Ihrer eigenen Präsentation."},
];

export function getB1GoethePractice(day) {
  const row = rows[Number(day) - 1];
  if (!row) return null;
  const [title, writingPart, writing, speaking, focus] = row;
  const tasks = writingPart ? [
    {label:writingFormats[writingPart], prompt:writing},
    presentationDays.has(Number(day))
      ? {label:"Goethe B1 Sprechen Teil 2 und 3 · Präsentation und Rückfragen", prompt:speaking + " Gliedern Sie den Vortrag in Einführung, eigene Erfahrung, Situation im Herkunftsland, Vor- und Nachteile mit Meinung sowie Abschluss. Ihr Partner gibt eine Rückmeldung und stellt eine Frage."}
      : {label:Number(day) === 8 ? "B1 Sprechen · Alltagsdialog" : "Goethe B1 Sprechen Teil 1 · Gemeinsam planen", prompt:speaking},
  ] : mock;
  if (Number(day) === 8) tasks.push({
    label: "Goethe B1 Sprechen Teil 1 · Gemeinsam planen",
    prompt: "Planen Sie gemeinsam einen Besuch bei einem kranken Kursteilnehmer. Einigen Sie sich auf Termin, Anreise, Mitbringsel und eine Alternative, falls kein Besuch möglich ist.",
  });
  if (Number(day) === 17) tasks.unshift({
    label: "B1 Lesen und Schreiben · Formular und Hinweis",
    prompt: "Übungsfall: Samira Özdemir zieht am 12. Mai in die Lindenstraße 14, 2. OG. Tragen Sie Familienname, Vorname, Einzugsdatum, Straße, Hausnummer und Etage in ein eigenes Raster ein. Lesen Sie den Hinweis oben. Entscheiden Sie, ob ein Antrag am Freitag online möglich ist, und markieren Sie den Satz, der Ihre Entscheidung stützt.",
  });
  return {title, focus, tasks};
}
