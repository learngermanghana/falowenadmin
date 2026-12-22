export const A2_CURRICULUM_PRACTICE = {
  8: {
    title: "Einen Tisch reservieren",
    tasks: [
      { label: "E-Mail · 30–40 Wörter", prompt: "Schreiben Sie dem Restaurant. Reservieren Sie einen Tisch für vier Personen, nennen Sie den Tag und die Uhrzeit und fragen Sie nach einem vegetarischen Gericht." },
    ],
  },
  11: {
    title: "Unterwegs mit Bus und Bahn",
    tasks: [
      { label: "SMS · 20–30 Wörter", prompt: "Ihr Bus fällt aus. Entschuldigen Sie sich für die Verspätung, nennen Sie den Grund und schlagen Sie einen neuen Treffpunkt mit Uhrzeit vor." },
      { label: "E-Mail · 30–40 Wörter", prompt: "Schreiben Sie an das Reisezentrum. Nennen Sie Ziel und Reisetag, fragen Sie nach dem Preis und fragen Sie, ob Sie ein Fahrrad mitnehmen können." },
    ],
  },
  14: {
    "title": "Anmeldeformular und Kurswechsel",
    "tasks": [
      {
        "label": "Rollenspiel",
        "prompt": "Ihre Arbeitszeit hat sich geändert. Sie sind noch im Vormittagskurs. Bitten Sie um einen Platz im Abendkurs."
      },
      {
        "label": "E-Mail an die Sprachschule",
        "prompt": "Sie besuchen einen Deutschkurs am Vormittag. Ab nächster Woche müssen Sie vormittags arbeiten. Schreiben Sie an das Kursbüro. Erklären Sie, warum Sie vormittags nicht mehr kommen können. Bitten Sie um einen Wechsel in den Abendkurs. Fragen Sie nach der Anfangszeit und bitten Sie um eine Bestätigung."
      }
    ],
    "fields": [
      "Name (Beispiel)",
      "Kursniveau",
      "Gewünschter Kurstag",
      "Uhrzeit"
    ],
    "listening": {
      "script": "Kursbüro: Guten Tag, Sprachschule Mitte. – Ama: Guten Tag, ich möchte den Kurs wechseln, weil ich jetzt vormittags arbeite. Ist im Abendkurs noch ein Platz frei? – Kursbüro: Der Kurs am Dienstag ist voll. Am Donnerstag um 18 Uhr haben wir noch einen Platz. – Ama: Donnerstag passt mir. Muss ich noch etwas bezahlen? – Kursbüro: Nein. Ich schicke Ihnen heute eine Bestätigung per E-Mail.",
      "questions": [
        "Warum möchte Ama wechseln?",
        "Wann ist ein Platz frei?",
        "Was bekommt sie heute?"
      ],
      "answers": [
        "Sie arbeitet vormittags.",
        "Donnerstag um 18 Uhr ist ein Platz frei.",
        "Sie bekommt eine Bestätigung per E-Mail."
      ]
    }
  },
  18: {
    title: "Auf der Post und bei der Anmeldung",
    tasks: [
      { label: "Rollenspiel", prompt: "Sie möchten ein Paket nach Österreich schicken. Fragen Sie nach dem Preis, der Lieferzeit und der Sendungsnummer. Wechseln Sie danach die Rollen." },
      { label: "Anmeldeformular", prompt: "Melden Sie die fiktive Person Eva Berg für einen Abendkurs an. Eva wurde am 12. Mai 1998 geboren, wohnt in der Gartenstraße 8, 53111 Bonn, und nutzt eva.berg@example.com." },
    ],
    fields: ["Vorname", "Nachname", "Geburtsdatum", "Straße und Hausnummer", "PLZ und Ort", "E-Mail"],
  },
  19: {
    title: "Bewusst einkaufen",
    tasks: [
      { label: "E-Mail · 30–40 Wörter", prompt: "Schreiben Sie einer Freundin oder einem Freund. Sagen Sie, wo Sie gern einkaufen, erklären Sie einen Vorteil und schlagen Sie vor, zusammen auf den Wochenmarkt zu gehen." },
    ],
  },
  21: {
    "title": "Am Telefon · Einen Ersatztermin finden",
    "tasks": [
      {
        "label": "Rollenspiel",
        "prompt": "Der Termin ist am Montag um 9 Uhr. Sie müssen arbeiten. Bitten Sie um einen neuen Termin."
      }
    ],
    "listening": {
      "script": "Praxis: Praxis am Markt, guten Tag. – Ben: Guten Tag, hier ist Ben Klein. Ich muss meinen Termin am Montag um zehn leider absagen. Mein Sohn ist krank. – Praxis: Können Sie am Dienstag um neun kommen? – Ben: Leider nicht. Hätten Sie am Donnerstag etwas frei? – Praxis: Ja, um halb vier am Nachmittag. – Ben: Donnerstag um 15 Uhr 30 passt mir. Vielen Dank!",
      "questions": [
        "Warum sagt Ben ab?",
        "Welchen Vorschlag lehnt er ab?",
        "Welchen Termin bestätigt er?"
      ],
      "answers": [
        "Sein Sohn ist krank.",
        "Dienstag um 9 Uhr passt nicht.",
        "Er bestätigt Donnerstag um 15.30 Uhr."
      ]
    }
  },
  23: {
    title: "Auf dem Weg zur Arbeit",
    tasks: [
      { label: "SMS · 20–30 Wörter", prompt: "Ihre S-Bahn hat Verspätung. Informieren Sie einen Kollegen, nennen Sie Ihre neue Ankunftszeit und bitten Sie ihn, das Team zu informieren." },
      { label: "E-Mail · 30–40 Wörter", prompt: "Beschreiben Sie einer Freundin oder einem Freund Ihren Arbeits- oder Schulweg. Nennen Sie Verkehrsmittel und Fahrzeit und erklären Sie einen Vorteil oder Nachteil." },
    ],
    listening: {
      script: "Normalerweise fahre ich um sieben Uhr mit der S-Bahn zur Arbeit. Heute fährt sie wegen Bauarbeiten nicht. Deshalb nehme ich den Bus Nummer zwölf. Die Fahrt dauert vierzig Minuten, fünfzehn Minuten länger als sonst. Von der Haltestelle gehe ich noch fünf Minuten zu Fuß. Morgen möchte ich mit meiner Kollegin Jana fahren. Sie holt mich um Viertel vor sieben ab.",
      questions: ["Warum fährt die S-Bahn heute nicht?", "Welche Buslinie nimmt die Person?", "Wie lange dauert die Busfahrt?", "Wann holt Jana die Person morgen ab?"],
      answers: ["Wegen Bauarbeiten.", "Linie 12.", "40 Minuten.", "Um 6:45 Uhr."],
    },
  },
  25: {
    title: "Arbeitstag und freier Tag",
    tasks: [
      { label: "Sprechen · Teil 2", prompt: "Vergleichen Sie Ihren Arbeitstag mit einem freien Tag. Sprechen Sie über den Morgen, den Nachmittag und den Abend. Nennen Sie mindestens zwei Unterschiede." },
    ],
    listening: {
      script: "An Arbeitstagen stehe ich um halb sieben auf. Ich frühstücke schnell und fahre mit dem Rad ins Büro. Nachmittags arbeite ich bis vier Uhr. Abends koche ich zu Hause. An freien Tagen stehe ich erst um neun Uhr auf. Nach dem Frühstück gehe ich oft auf den Markt. Nachmittags treffe ich meine Schwester. Abends essen wir manchmal zusammen im Restaurant.",
      questions: ["Wann steht die Person an Arbeitstagen auf?", "Wie kommt sie ins Büro?", "Wen trifft sie an freien Tagen am Nachmittag?", "Wo isst sie manchmal an einem freien Abend?"],
      answers: ["Um 6:30 Uhr.", "Mit dem Fahrrad.", "Ihre Schwester.", "Im Restaurant."],
    },
  },
  28: {
    title: "A2-Abschluss · Goethe-Zertifikat Erwachsene",
    tasks: [
      { label: "Lesen · 4 Teile · 30 Minuten", prompt: "Bearbeiten Sie im Goethe-Modellsatz alle vier Teile. Markieren Sie im Anschluss, welche Wörter oder Textstellen die richtige Lösung belegen." },
      { label: "Hören · 4 Teile · ca. 30 Minuten", prompt: "Bearbeiten Sie alle vier Teile mit dem offiziellen Audio. Halten Sie sich an die Anweisungen zur Anzahl der Wiederholungen. Prüfen Sie danach Zahlen, Zeiten und Ortsangaben." },
      { label: "Schreiben · 2 Teile · 30 Minuten", prompt: "Teil 1: Schreiben Sie eine SMS mit 20–30 Wörtern. Teil 2: Schreiben Sie eine E-Mail mit 30–40 Wörtern. Bearbeiten Sie alle drei Punkte pro Aufgabe und wählen Sie eine passende Anrede." },
      { label: "Sprechen · 3 Teile · ca. 15 Minuten pro Paar", prompt: "Stellen und beantworten Sie persönliche Fragen, erzählen Sie einzeln etwas über sich und planen Sie dann gemeinsam eine Aktivität. Nutzen Sie für die Generalprobe die Karten im offiziellen Modellsatz." },
      { label: "Grammatik wiederholen", prompt: "Erzählen Sie von einem Erlebnis im Perfekt, beschreiben Sie eine frühere Situation mit war oder hatte und nennen Sie einen Zukunftsplan. Begründen Sie eine Entscheidung mit weil und prüfen Sie die Verbposition." },
      { label: "Fehler auswerten", prompt: "Wählen Sie nach dem Modellsatz pro Fertigkeit eine Aufgabe zum Wiederholen. Notieren Sie Ihren Fehler, die Korrektur und ein neues Beispiel." },
    ],
    url: "https://www.goethe.de/de/spr/prf/ueb/pa2.html",
  },
};
