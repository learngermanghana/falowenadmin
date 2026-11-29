// B2 supplementary core teaching profiles; mirror this file byte-for-byte in learner and admin.
// Original source lesson days and assessment prompts remain unchanged.
const profiles = [
  {
    "number": 1,
    "topic": "Müllvermeidung und Recycling",
    "sourceDays": [
      1,
      2
    ],
    "coreDay": 1,
    "grammar": "indem / dadurch, dass",
    "explanation": "Eine Methode erklären; das Verb steht im Nebensatz am Ende.",
    "example": "Haushalte sparen Rohstoffe, indem sie Verpackungen mehrfach verwenden.",
    "exercise": "Haushalte trennen Abfall. So gewinnen sie Wertstoffe zurück.",
    "solution": "Haushalte gewinnen Wertstoffe zurück, indem sie Abfall trennen.",
    "vocabulary": [
      "Abfall vermeiden",
      "Wertstoffe zurückgewinnen",
      "Ressourcen schonen"
    ],
    "question": "Wie können Haushalte und Kommunen Abfall reduzieren?",
    "ideas": [
      "Mehrweg – Pfandsysteme",
      "Mülltrennung – getrennte Behälter",
      "Reparatur – längere Nutzung",
      "Kosten – Entsorgung",
      "Verantwortung – Handel und Haushalte"
    ],
    "writing": "Forumsbeitrag: Mehrwegpflicht und Recycling. Äußern Sie Ihre Meinung, begründen Sie diese, nennen Sie eine Alternative oder Maßnahme und erläutern Sie deren Vorteile.",
    "summary": "Ich kann zum Thema „Müllvermeidung und Recycling“ eine begründete Position vertreten, ein konkretes Beispiel nennen und indem / dadurch, dass sinnvoll einsetzen."
  },
  {
    "number": 2,
    "topic": "Nachhaltiger Konsum und Lebensmittelverschwendung",
    "sourceDays": [
      3,
      4
    ],
    "coreDay": 3,
    "grammar": "je … desto / ohne … zu",
    "explanation": "Je leitet einen Nebensatz ein, desto steht vor dem Komparativ; ohne zu beschreibt eine vermiedene Handlung.",
    "example": "Je sorgfältiger man einkauft, desto weniger Lebensmittel werden entsorgt.",
    "exercise": "Man plant Mahlzeiten genauer. Man wirft weniger Essen weg.",
    "solution": "Je genauer man Mahlzeiten plant, desto weniger Essen wirft man weg.",
    "vocabulary": [
      "Lebensmittel retten",
      "bewusst einkaufen",
      "Verpackungsmüll reduzieren"
    ],
    "question": "Wie lässt sich nachhaltiger Konsum fördern?",
    "ideas": [
      "Einkaufsplanung – Vorräte",
      "Haltbarkeit – Mindesthaltbarkeitsdatum",
      "Verpackung – Nachfüllsysteme",
      "Preise – Budget",
      "Handel – Spenden"
    ],
    "writing": "Forumsbeitrag: Lebensmittelverschwendung. Äußern Sie Ihre Meinung, begründen Sie diese, nennen Sie eine Alternative oder Maßnahme und erläutern Sie deren Vorteile.",
    "summary": "Ich kann zum Thema „Nachhaltiger Konsum und Lebensmittelverschwendung“ eine begründete Position vertreten, ein konkretes Beispiel nennen und je … desto / ohne … zu sinnvoll einsetzen."
  },
  {
    "number": 3,
    "topic": "Nachhaltige Mobilität und öffentlicher Verkehr",
    "sourceDays": [
      5
    ],
    "coreDay": 5,
    "grammar": "während / wohingegen",
    "explanation": "Beide Konnektoren können Gegensätze zwischen zwei Aussagen ausdrücken.",
    "example": "Während das Auto flexibel ist, ist die Bahn häufig umweltfreundlicher.",
    "exercise": "Busse sind günstig. Ein Auto bietet mehr Flexibilität.",
    "solution": "Während Busse günstig sind, bietet ein Auto mehr Flexibilität.",
    "vocabulary": [
      "Nahverkehr ausbauen",
      "Emissionen senken",
      "auf das Auto verzichten"
    ],
    "question": "Wie kann öffentlicher Verkehr attraktiver werden?",
    "ideas": [
      "Preis – Tickets",
      "Zuverlässigkeit – Taktung",
      "Infrastruktur – Radwege",
      "Zugang – Land",
      "Umwelt – Emissionen"
    ],
    "writing": "Forumsbeitrag: Verkehrsmittel im Alltag. Äußern Sie Ihre Meinung, begründen Sie diese, nennen Sie eine Alternative oder Maßnahme und erläutern Sie deren Vorteile.",
    "summary": "Ich kann zum Thema „Nachhaltige Mobilität und öffentlicher Verkehr“ eine begründete Position vertreten, ein konkretes Beispiel nennen und während / wohingegen sinnvoll einsetzen."
  },
  {
    "number": 4,
    "topic": "Klimaschutz und erneuerbare Energien",
    "sourceDays": [
      6,
      7
    ],
    "coreDay": 6,
    "grammar": "Modalpassiv / sodass",
    "explanation": "Modalverb + Partizip II + werden bezeichnet notwendige oder mögliche Maßnahmen; sodass eine Folge.",
    "example": "Gebäude müssen gedämmt werden, sodass weniger Energie verloren geht.",
    "exercise": "Die Kommune muss Gebäude sanieren.",
    "solution": "Gebäude müssen von der Kommune saniert werden.",
    "vocabulary": [
      "Energie einsparen",
      "erneuerbare Energien ausbauen",
      "Gebäude sanieren"
    ],
    "question": "Wie verbindet man Klimaschutz mit bezahlbarer Energie?",
    "ideas": [
      "Dämmung – Heizkosten",
      "Solarenergie – Investitionen",
      "Stromnetz – Versorgung",
      "Förderung – Einkommen",
      "Grünflächen – Stadtklima"
    ],
    "writing": "Forumsbeitrag: Energieeinsparung. Äußern Sie Ihre Meinung, begründen Sie diese, nennen Sie eine Alternative oder Maßnahme und erläutern Sie deren Vorteile.",
    "summary": "Ich kann zum Thema „Klimaschutz und erneuerbare Energien“ eine begründete Position vertreten, ein konkretes Beispiel nennen und Modalpassiv / sodass sinnvoll einsetzen."
  },
  {
    "number": 5,
    "topic": "Bildungsgerechtigkeit und Schulsystem",
    "sourceDays": [
      8,
      9
    ],
    "coreDay": 8,
    "grammar": "um … zu / damit",
    "explanation": "Um zu verlangt in der Regel dasselbe Subjekt; damit erlaubt verschiedene Subjekte.",
    "example": "Schulen bieten Förderkurse an, damit alle Kinder lernen können.",
    "exercise": "Schulen bieten Material kostenlos an. Kinder sollen unabhängig vom Einkommen lernen können.",
    "solution": "Schulen bieten Material kostenlos an, damit Kinder unabhängig vom Einkommen lernen können.",
    "vocabulary": [
      "Bildungschancen verbessern",
      "Lernende fördern",
      "Leistungen beurteilen"
    ],
    "question": "Wie kann das Schulsystem faire Chancen schaffen?",
    "ideas": [
      "Finanzen – Lernmittel",
      "Förderung – Nachhilfe",
      "Leistung – Bewertung",
      "Personal – Klassen",
      "Verantwortung – Eltern und Schule"
    ],
    "writing": "Forumsbeitrag: Bildungsgerechtigkeit. Äußern Sie Ihre Meinung, begründen Sie diese, nennen Sie eine Alternative oder Maßnahme und erläutern Sie deren Vorteile.",
    "summary": "Ich kann zum Thema „Bildungsgerechtigkeit und Schulsystem“ eine begründete Position vertreten, ein konkretes Beispiel nennen und um … zu / damit sinnvoll einsetzen."
  },
  {
    "number": 6,
    "topic": "Digitale Bildung und künstliche Intelligenz",
    "sourceDays": [
      11,
      21
    ],
    "coreDay": 11,
    "grammar": "falls / sofern",
    "explanation": "Falls und sofern leiten Bedingungen ein; das finite Verb steht am Ende.",
    "example": "KI kann helfen, sofern Lernende die Ergebnisse selbst überprüfen.",
    "exercise": "Lernplattformen sind hilfreich. Alle müssen Zugang haben.",
    "solution": "Lernplattformen sind hilfreich, sofern alle Zugang haben.",
    "vocabulary": [
      "Medienkompetenz erwerben",
      "Quellen überprüfen",
      "selbstständig lernen"
    ],
    "question": "Unter welchen Bedingungen verbessert KI den Unterricht?",
    "ideas": [
      "Zugang – Geräte",
      "Lernhilfe – Erklärungen",
      "Eigenleistung – Prüfung",
      "Datenschutz – Daten",
      "Regeln – Transparenz"
    ],
    "writing": "Forumsbeitrag: KI in der Schule. Äußern Sie Ihre Meinung, begründen Sie diese, nennen Sie eine Alternative oder Maßnahme und erläutern Sie deren Vorteile.",
    "summary": "Ich kann zum Thema „Digitale Bildung und künstliche Intelligenz“ eine begründete Position vertreten, ein konkretes Beispiel nennen und falls / sofern sinnvoll einsetzen."
  },
  {
    "number": 7,
    "topic": "Studium und lebenslanges Lernen",
    "sourceDays": [
      12
    ],
    "coreDay": 12,
    "grammar": "zwar … jedoch / Konjunktiv II",
    "explanation": "Zwar räumt einen Punkt ein, jedoch setzt einen Gegensatz; könnte formuliert einen Vorschlag.",
    "example": "Weiterbildung kostet zwar Zeit, jedoch könnte sie Berufschancen verbessern.",
    "exercise": "Studiengebühren finanzieren Angebote. Sie können den Zugang erschweren.",
    "solution": "Studiengebühren finanzieren zwar Angebote, jedoch können sie den Zugang erschweren.",
    "vocabulary": [
      "Studium finanzieren",
      "sich weiterqualifizieren",
      "Berufschancen verbessern"
    ],
    "question": "Wie lässt sich lebenslanges Lernen für alle ermöglichen?",
    "ideas": [
      "Finanzen – Stipendien",
      "Zeit – Teilzeitkurse",
      "Motivation – Ziele",
      "Arbeitgeber – Lernzeit",
      "Zugang – flexible Angebote"
    ],
    "writing": "Forumsbeitrag: Weiterbildung und Studienkosten. Äußern Sie Ihre Meinung, begründen Sie diese, nennen Sie eine Alternative oder Maßnahme und erläutern Sie deren Vorteile.",
    "summary": "Ich kann zum Thema „Studium und lebenslanges Lernen“ eine begründete Position vertreten, ein konkretes Beispiel nennen und zwar … jedoch / Konjunktiv II sinnvoll einsetzen."
  },
  {
    "number": 8,
    "topic": "Wissenschaft und Informationskompetenz",
    "sourceDays": [
      13,
      14
    ],
    "coreDay": 13,
    "grammar": "Quellenangaben / Konjunktiv I",
    "explanation": "Quellenangaben und indirekte Rede trennen fremde Aussagen von der eigenen Bewertung.",
    "example": "Die Forscherin erklärt, die Studie sei noch nicht abgeschlossen.",
    "exercise": "Die Expertin sagt: Die Studie ist noch nicht abgeschlossen.",
    "solution": "Die Expertin sagt, die Studie sei noch nicht abgeschlossen.",
    "vocabulary": [
      "Studien auswerten",
      "Belege überprüfen",
      "Behauptungen einordnen"
    ],
    "question": "Wie beurteilt man wissenschaftliche Informationen zuverlässig?",
    "ideas": [
      "Quelle – Autor und Datum",
      "Methode – Stichprobe",
      "Belege – Vergleich",
      "Unsicherheit – Grenzen",
      "Medien – Überschriften"
    ],
    "writing": "Forumsbeitrag: Verlässliche Informationsquellen. Äußern Sie Ihre Meinung, begründen Sie diese, nennen Sie eine Alternative oder Maßnahme und erläutern Sie deren Vorteile.",
    "summary": "Ich kann zum Thema „Wissenschaft und Informationskompetenz“ eine begründete Position vertreten, ein konkretes Beispiel nennen und Quellenangaben / Konjunktiv I sinnvoll einsetzen."
  },
  {
    "number": 9,
    "topic": "Wohnraummangel und bezahlbares Wohnen",
    "sourceDays": [
      15
    ],
    "coreDay": 15,
    "grammar": "Relativsätze mit Präpositionen",
    "explanation": "Präposition und Kasus richten sich nach dem Ausdruck im Relativsatz.",
    "example": "Wohnungen, für die Familien zu viel bezahlen, sollten nicht der Normalfall sein.",
    "exercise": "Das ist ein Wohnprojekt. Die Kommune investiert in das Projekt.",
    "solution": "Das ist ein Wohnprojekt, in das die Kommune investiert.",
    "vocabulary": [
      "Wohnraum schaffen",
      "Mietbelastung senken",
      "Wohnungsbau fördern"
    ],
    "question": "Wie kann bezahlbarer Wohnraum geschaffen werden?",
    "ideas": [
      "Neubau – Genehmigungen",
      "Mieten – Schutz",
      "Förderung – Sozialwohnungen",
      "Infrastruktur – Anbindung",
      "Kosten – Finanzierung"
    ],
    "writing": "Forumsbeitrag: Hohe Mieten. Äußern Sie Ihre Meinung, begründen Sie diese, nennen Sie eine Alternative oder Maßnahme und erläutern Sie deren Vorteile.",
    "summary": "Ich kann zum Thema „Wohnraummangel und bezahlbares Wohnen“ eine begründete Position vertreten, ein konkretes Beispiel nennen und Relativsätze mit Präpositionen sinnvoll einsetzen."
  },
  {
    "number": 10,
    "topic": "Stadt oder Land – Lebensqualität",
    "sourceDays": [
      16
    ],
    "coreDay": 16,
    "grammar": "je … desto / wohingegen",
    "explanation": "Je-desto beschreibt einen Zusammenhang; wohingegen kontrastiert Aussagen.",
    "example": "Je besser die Anbindung ist, desto attraktiver wird das Landleben.",
    "exercise": "Auf dem Land ist es ruhiger. In der Stadt sind Dienstleistungen näher.",
    "solution": "Auf dem Land ist es ruhiger, wohingegen in der Stadt Dienstleistungen näher sind.",
    "vocabulary": [
      "Infrastruktur verbessern",
      "Dienstleistungen erreichen",
      "Lebensqualität erhöhen"
    ],
    "question": "Was macht einen Wohnort langfristig lebenswert?",
    "ideas": [
      "Verkehr – Pendelzeit",
      "Wohnkosten – Mieten",
      "Gesundheit – Versorgung",
      "Freizeit – Natur und Kultur",
      "Arbeit – Stellen"
    ],
    "writing": "Forumsbeitrag: Wohnortwahl. Äußern Sie Ihre Meinung, begründen Sie diese, nennen Sie eine Alternative oder Maßnahme und erläutern Sie deren Vorteile.",
    "summary": "Ich kann zum Thema „Stadt oder Land – Lebensqualität“ eine begründete Position vertreten, ein konkretes Beispiel nennen und je … desto / wohingegen sinnvoll einsetzen."
  },
  {
    "number": 11,
    "topic": "Familie, Kinderbetreuung und Beruf",
    "sourceDays": [
      17,
      10
    ],
    "coreDay": 17,
    "grammar": "ohne … zu / statt … zu / damit",
    "explanation": "Ohne zu und statt zu drücken eine vermiedene Handlung oder Alternative aus; damit ein Ziel.",
    "example": "Eltern arbeiten flexibel, ohne ihre beruflichen Ziele aufzugeben.",
    "exercise": "Die Firma bietet Gleitzeit an. Eltern sollen Kinder abholen können.",
    "solution": "Die Firma bietet Gleitzeit an, damit Eltern Kinder abholen können.",
    "vocabulary": [
      "Betreuungsplätze ausbauen",
      "Familie und Beruf vereinbaren",
      "Arbeitszeit gestalten"
    ],
    "question": "Wie lassen sich Familie und Beruf besser vereinbaren?",
    "ideas": [
      "Betreuung – Kita",
      "Arbeitszeit – Gleitzeit",
      "Aufgaben – Verteilung",
      "Kosten – Gebühren",
      "Förderung – frühe Bildung"
    ],
    "writing": "Forumsbeitrag: Kinderbetreuung und Beruf. Äußern Sie Ihre Meinung, begründen Sie diese, nennen Sie eine Alternative oder Maßnahme und erläutern Sie deren Vorteile.",
    "summary": "Ich kann zum Thema „Familie, Kinderbetreuung und Beruf“ eine begründete Position vertreten, ein konkretes Beispiel nennen und ohne … zu / statt … zu / damit sinnvoll einsetzen."
  },
  {
    "number": 12,
    "topic": "Arbeitswelt und Fachkräftemangel",
    "sourceDays": [
      18
    ],
    "coreDay": 18,
    "grammar": "Nominalisierung / Passiv",
    "explanation": "Nominalisierungen verdichten Vorgänge; Passiv stellt Prozesse in den Vordergrund.",
    "example": "Die Förderung beruflicher Weiterbildung kann Fachkräftemangel verringern.",
    "exercise": "Unternehmen qualifizieren ihre Beschäftigten.",
    "solution": "Beschäftigte werden von Unternehmen qualifiziert.",
    "vocabulary": [
      "Fachkräfte gewinnen",
      "Qualifikationen anerkennen",
      "Weiterbildung fördern"
    ],
    "question": "Wie lässt sich Fachkräftemangel abbauen?",
    "ideas": [
      "Ausbildung – Plätze",
      "Weiterbildung – Fähigkeiten",
      "Migration – Anerkennung",
      "Arbeitsbedingungen – Bindung",
      "Technik – Entlastung"
    ],
    "writing": "Forumsbeitrag: Fachkräftemangel. Äußern Sie Ihre Meinung, begründen Sie diese, nennen Sie eine Alternative oder Maßnahme und erläutern Sie deren Vorteile.",
    "summary": "Ich kann zum Thema „Arbeitswelt und Fachkräftemangel“ eine begründete Position vertreten, ein konkretes Beispiel nennen und Nominalisierung / Passiv sinnvoll einsetzen."
  },
  {
    "number": 13,
    "topic": "Homeoffice und Work-Life-Balance",
    "sourceDays": [
      19
    ],
    "coreDay": 19,
    "grammar": "obwohl / trotz / dennoch",
    "explanation": "Obwohl leitet einen Nebensatz ein; trotz steht vor einer Nominalgruppe; dennoch im Hauptsatz.",
    "example": "Obwohl Homeoffice flexibel ist, kann Erreichbarkeit Stress verursachen.",
    "exercise": "Homeoffice spart Zeit. Die Abgrenzung bleibt schwierig.",
    "solution": "Homeoffice spart Zeit; dennoch bleibt die Abgrenzung schwierig.",
    "vocabulary": [
      "Grenzen setzen",
      "Erholungszeiten einhalten",
      "Arbeitsbelastung reduzieren"
    ],
    "question": "Welche Regeln ermöglichen gesundes hybrides Arbeiten?",
    "ideas": [
      "Arbeitszeit – klare Zeiten",
      "Kommunikation – Erreichbarkeit",
      "Arbeitsplatz – Ausstattung",
      "Team – Zusammenarbeit",
      "Erholung – Pausen"
    ],
    "writing": "Forumsbeitrag: Homeoffice und Erreichbarkeit. Äußern Sie Ihre Meinung, begründen Sie diese, nennen Sie eine Alternative oder Maßnahme und erläutern Sie deren Vorteile.",
    "summary": "Ich kann zum Thema „Homeoffice und Work-Life-Balance“ eine begründete Position vertreten, ein konkretes Beispiel nennen und obwohl / trotz / dennoch sinnvoll einsetzen."
  },
  {
    "number": 14,
    "topic": "Soziale Medien und Privatsphäre",
    "sourceDays": [
      20
    ],
    "coreDay": 20,
    "grammar": "wodurch / sodass",
    "explanation": "Wodurch bezieht sich auf einen vorausgehenden Sachverhalt; sodass markiert eine Folge.",
    "example": "Viele Nutzer teilen private Daten, wodurch Missbrauch erleichtert wird.",
    "exercise": "Nutzer beschränken die Sichtbarkeit. Weniger Personen sehen Beiträge.",
    "solution": "Nutzer beschränken die Sichtbarkeit, sodass weniger Personen Beiträge sehen.",
    "vocabulary": [
      "Privatsphäre schützen",
      "Daten preisgeben",
      "Reichweite begrenzen"
    ],
    "question": "Wie viel Privates sollte man online teilen?",
    "ideas": [
      "Identität – Selbstdarstellung",
      "Sicherheit – Sichtbarkeit",
      "Kontakte – Austausch",
      "Dauer – digitale Spuren",
      "Verantwortung – Einwilligung"
    ],
    "writing": "Forumsbeitrag: Soziale Medien. Äußern Sie Ihre Meinung, begründen Sie diese, nennen Sie eine Alternative oder Maßnahme und erläutern Sie deren Vorteile.",
    "summary": "Ich kann zum Thema „Soziale Medien und Privatsphäre“ eine begründete Position vertreten, ein konkretes Beispiel nennen und wodurch / sodass sinnvoll einsetzen."
  },
  {
    "number": 15,
    "topic": "Künstliche Intelligenz und Automatisierung",
    "sourceDays": [
      22
    ],
    "coreDay": 22,
    "grammar": "Modalpassiv / sofern",
    "explanation": "Modalpassiv formuliert Anforderungen; sofern ergänzt eine Voraussetzung.",
    "example": "Beschäftigte müssen weitergebildet werden, sofern sich Aufgaben verändern.",
    "exercise": "Betriebe sollen Mitarbeitende vorbereiten.",
    "solution": "Mitarbeitende sollen vorbereitet werden.",
    "vocabulary": [
      "Arbeitsabläufe automatisieren",
      "Beschäftigte weiterbilden",
      "Arbeitsplätze sichern"
    ],
    "question": "Wie kann Automatisierung fair gestaltet werden?",
    "ideas": [
      "Produktivität – Routine",
      "Berufe – Wandel",
      "Qualifikation – Weiterbildung",
      "Kontrolle – menschliche Prüfung",
      "Sicherheit – Übergang"
    ],
    "writing": "Forumsbeitrag: Automatisierung. Äußern Sie Ihre Meinung, begründen Sie diese, nennen Sie eine Alternative oder Maßnahme und erläutern Sie deren Vorteile.",
    "summary": "Ich kann zum Thema „Künstliche Intelligenz und Automatisierung“ eine begründete Position vertreten, ein konkretes Beispiel nennen und Modalpassiv / sofern sinnvoll einsetzen."
  },
  {
    "number": 16,
    "topic": "Datenschutz und personalisierte Werbung",
    "sourceDays": [
      23
    ],
    "coreDay": 23,
    "grammar": "Passiv / Relativsätze mit Präpositionen",
    "explanation": "Passiv beschreibt Prozesse; im Relativsatz bestimmt die Präposition den Kasus.",
    "example": "Daten, mit denen Werbeprofile erstellt werden, sollten geschützt werden.",
    "exercise": "Plattformen speichern Nutzerdaten.",
    "solution": "Nutzerdaten werden von Plattformen gespeichert.",
    "vocabulary": [
      "Daten erheben",
      "Einwilligung erteilen",
      "Werbeprofile erstellen"
    ],
    "question": "Welche Regeln sollten für personalisierte Werbung gelten?",
    "ideas": [
      "Transparenz – Datennutzung",
      "Einwilligung – Auswahl",
      "Nutzen – Angebote",
      "Risiken – Profile",
      "Kontrolle – Löschen"
    ],
    "writing": "Forumsbeitrag: Personalisierte Werbung. Äußern Sie Ihre Meinung, begründen Sie diese, nennen Sie eine Alternative oder Maßnahme und erläutern Sie deren Vorteile.",
    "summary": "Ich kann zum Thema „Datenschutz und personalisierte Werbung“ eine begründete Position vertreten, ein konkretes Beispiel nennen und Passiv / Relativsätze mit Präpositionen sinnvoll einsetzen."
  },
  {
    "number": 17,
    "topic": "Gesundheit und moderne Medizin",
    "sourceDays": [
      24
    ],
    "coreDay": 24,
    "grammar": "indem / Modalpassiv / sofern",
    "explanation": "Indem bezeichnet Methoden, Modalpassiv Anforderungen und sofern Voraussetzungen.",
    "example": "Termine können schneller organisiert werden, indem Praxen Online-Buchungen anbieten.",
    "exercise": "Gesundheitsdaten müssen geschützt sein. Digitale Beratung kann angeboten werden.",
    "solution": "Digitale Beratung kann angeboten werden, sofern Gesundheitsdaten geschützt sind.",
    "vocabulary": [
      "Versorgung verbessern",
      "Gesundheitsdaten schützen",
      "Beratung anbieten"
    ],
    "question": "Wann ist digitale medizinische Beratung sinnvoll?",
    "ideas": [
      "Zugang – ländliche Regionen",
      "Zeit – Wartezeiten",
      "Qualität – Untersuchung",
      "Datenschutz – Vertraulichkeit",
      "Alternativen – Praxisbesuch"
    ],
    "writing": "Forumsbeitrag: Digitale Gesundheit. Äußern Sie Ihre Meinung, begründen Sie diese, nennen Sie eine Alternative oder Maßnahme und erläutern Sie deren Vorteile.",
    "summary": "Ich kann zum Thema „Gesundheit und moderne Medizin“ eine begründete Position vertreten, ein konkretes Beispiel nennen und indem / Modalpassiv / sofern sinnvoll einsetzen."
  },
  {
    "number": 18,
    "topic": "Reisen und nachhaltiger Tourismus",
    "sourceDays": [
      25
    ],
    "coreDay": 25,
    "grammar": "obwohl / während / indem",
    "explanation": "Unterscheide Einräumung, Vergleich und Vorgehensweise.",
    "example": "Obwohl Tourismus Arbeitsplätze schafft, müssen Regionen Ressourcen schützen.",
    "exercise": "Reisende wählen lokale Anbieter. Dadurch stärken sie die Wirtschaft.",
    "solution": "Reisende stärken die Wirtschaft, indem sie lokale Anbieter wählen.",
    "vocabulary": [
      "lokale Wirtschaft stärken",
      "Besucherströme lenken",
      "Umweltbelastung verringern"
    ],
    "question": "Wie kann Tourismus wirtschaftlich und ökologisch verträglich sein?",
    "ideas": [
      "Mobilität – Bahnreisen",
      "Umwelt – Naturgebiete",
      "Wirtschaft – lokale Anbieter",
      "Bevölkerung – Wohnkosten",
      "Regulierung – Besuchergrenzen"
    ],
    "writing": "Forumsbeitrag: Nachhaltiger Tourismus. Äußern Sie Ihre Meinung, begründen Sie diese, nennen Sie eine Alternative oder Maßnahme und erläutern Sie deren Vorteile.",
    "summary": "Ich kann zum Thema „Reisen und nachhaltiger Tourismus“ eine begründete Position vertreten, ein konkretes Beispiel nennen und obwohl / während / indem sinnvoll einsetzen."
  },
  {
    "number": 19,
    "topic": "Migration, Integration und Sprache",
    "sourceDays": [
      26
    ],
    "coreDay": 26,
    "grammar": "obgleich / trotz / Relativsätze",
    "explanation": "Obgleich leitet einen Einräumungsnebensatz ein; trotz verlangt meist Genitiv.",
    "example": "Obgleich Zugewanderte Erfahrung mitbringen, ist die Anerkennung nicht immer einfach.",
    "exercise": "Menschen brauchen Zugang zu Kursen. Durch diese Kurse orientieren sie sich besser.",
    "solution": "Menschen brauchen Zugang zu Kursen, durch die sie sich besser orientieren können.",
    "vocabulary": [
      "Sprachkenntnisse erwerben",
      "Abschlüsse anerkennen",
      "Teilhabe ermöglichen"
    ],
    "question": "Welche Maßnahmen fördern Integration und Teilhabe?",
    "ideas": [
      "Sprache – Kurse",
      "Arbeit – Anerkennung",
      "Bildung – Orientierung",
      "Begegnung – Vereine",
      "Hürden – Diskriminierung"
    ],
    "writing": "Forumsbeitrag: Integration und Sprache. Äußern Sie Ihre Meinung, begründen Sie diese, nennen Sie eine Alternative oder Maßnahme und erläutern Sie deren Vorteile.",
    "summary": "Ich kann zum Thema „Migration, Integration und Sprache“ eine begründete Position vertreten, ein konkretes Beispiel nennen und obgleich / trotz / Relativsätze sinnvoll einsetzen."
  },
  {
    "number": 20,
    "topic": "Gleichstellung und gesellschaftlicher Zusammenhalt",
    "sourceDays": [
      27
    ],
    "coreDay": 27,
    "grammar": "nicht nur … sondern auch / sowohl … als auch",
    "explanation": "Verbinde gleichartige Satzglieder parallel und begründe ihre Wirkung.",
    "example": "Gleichstellung erfordert nicht nur Regeln, sondern auch faire Umsetzung.",
    "exercise": "Faire Verfahren fördern Vertrauen. Sie verbessern auch die Teilhabe.",
    "solution": "Faire Verfahren fördern sowohl Vertrauen als auch Teilhabe.",
    "vocabulary": [
      "Benachteiligung abbauen",
      "Chancengleichheit fördern",
      "Zusammenhalt stärken"
    ],
    "question": "Wie kann eine Gesellschaft gleiche Chancen und Zusammenhalt fördern?",
    "ideas": [
      "Bildung – Zugang",
      "Arbeit – faire Auswahl",
      "Rechte – Beschwerdewege",
      "Dialog – Begegnung",
      "Verantwortung – Institutionen"
    ],
    "writing": "Forumsbeitrag: Chancengleichheit. Äußern Sie Ihre Meinung, begründen Sie diese, nennen Sie eine Alternative oder Maßnahme und erläutern Sie deren Vorteile.",
    "summary": "Ich kann zum Thema „Gleichstellung und gesellschaftlicher Zusammenhalt“ eine begründete Position vertreten, ein konkretes Beispiel nennen und nicht nur … sondern auch / sowohl … als auch sinnvoll einsetzen."
  }
];
export const B2_CORE_TEACHING = Object.freeze(profiles.map(profile => Object.freeze({...profile, sourceDays: Object.freeze(profile.sourceDays), vocabulary: Object.freeze(profile.vocabulary), ideas: Object.freeze(profile.ideas)})));
export const getB2CoreTeaching = day => B2_CORE_TEACHING.find(profile => profile.sourceDays.includes(Number(day))) || null;
