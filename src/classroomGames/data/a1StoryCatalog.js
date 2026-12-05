export default {
  "version": 1,
  "title": "Lukas lernt Deutsch",
  "characters": {
    "lukas": {
      "name": "Lukas Weber",
      "personality": "curious",
      "color": "blue",
      "voiceLanguage": "de-DE"
    },
    "anna": {
      "name": "Anna Müller",
      "personality": "helpful",
      "color": "red",
      "voiceLanguage": "de-DE"
    },
    "david": {
      "name": "David Schneider",
      "personality": "playful",
      "color": "green",
      "voiceLanguage": "de-DE"
    },
    "lisa": {
      "name": "Lisa Weber",
      "personality": "observant",
      "color": "yellow",
      "voiceLanguage": "de-DE"
    },
    "hoffmann": {
      "name": "Frau Hoffmann",
      "personality": "patient",
      "color": "purple",
      "voiceLanguage": "de-DE"
    },
    "herrWeber": {
      "name": "Herr Weber",
      "personality": "calm",
      "color": "navy",
      "voiceLanguage": "de-DE"
    },
    "frauWeber": {
      "name": "Frau Weber",
      "personality": "warm",
      "color": "orange",
      "voiceLanguage": "de-DE"
    },
    "becker": {
      "name": "Herr Becker",
      "personality": "practical",
      "color": "brown",
      "voiceLanguage": "de-DE"
    },
    "fischer": {
      "name": "Frau Fischer",
      "personality": "friendly",
      "color": "teal",
      "voiceLanguage": "de-DE"
    },
    "wagner": {
      "name": "Dr. Wagner",
      "personality": "reassuring",
      "color": "white",
      "voiceLanguage": "de-DE"
    }
  },
  "episodes": [
    {
      "id": "a1-story-1",
      "day": 1,
      "lessonId": "A1-0.1",
      "aliases": [],
      "title": "Lukas' erster Schultag",
      "location": "Schule",
      "characters": [
        "lukas",
        "hoffmann"
      ],
      "intro": "Lukas ist neu im Deutschkurs. Es ist acht Uhr.",
      "dialogue": {
        "speaker": "hoffmann",
        "text": "Guten Morgen! Wie geht es dir?"
      },
      "mission": "Begrüße die Menschen im Deutschkurs.",
      "closing": "Lukas hat neue Freunde.",
      "vocabulary": [
        "Guten Morgen",
        "Wie geht es dir?",
        "Danke"
      ],
      "next": "a1-story-2",
      "missionEn": "Greet the people in the German class.",
      "audio": {
        "type": "local-speech",
        "language": "de"
      },
      "learningObjectives": [
        "Begrüße die Menschen im Deutschkurs."
      ],
      "scenes": [
        {
          "id": "intro",
          "location": "Schule",
          "dialogue": {
            "speaker": "hoffmann",
            "text": "Guten Morgen! Wie geht es dir?"
          }
        },
        {
          "id": "mission",
          "engine": "existing-curriculum-game",
          "lessonId": "A1-0.1"
        },
        {
          "id": "closing",
          "text": "Lukas hat neue Freunde."
        }
      ],
      "reactions": {
        "success": "Schön, dich zu sehen!",
        "retry": "Wie geht es dir?"
      }
    },
    {
      "id": "a1-story-2",
      "day": 2,
      "lessonId": "A1-0.2_1.1",
      "aliases": [],
      "title": "Der falsche Name",
      "location": "Schulbüro",
      "characters": [
        "lukas",
        "hoffmann"
      ],
      "intro": "Auf dem Namensschild steht ein falscher Name.",
      "dialogue": {
        "speaker": "hoffmann",
        "text": "Wie schreibt man deinen Namen?"
      },
      "mission": "Hilf beim Buchstabieren und bei den Pronomen.",
      "closing": "Die Namensschilder sind fertig.",
      "vocabulary": [
        "buchstabieren",
        "ich",
        "er",
        "lernen"
      ],
      "next": "a1-story-3",
      "missionEn": "Help spell names and practise pronouns.",
      "audio": {
        "type": "local-speech",
        "language": "de"
      },
      "learningObjectives": [
        "Hilf beim Buchstabieren und bei den Pronomen."
      ],
      "scenes": [
        {
          "id": "intro",
          "location": "Schulbüro",
          "dialogue": {
            "speaker": "hoffmann",
            "text": "Wie schreibt man deinen Namen?"
          }
        },
        {
          "id": "mission",
          "engine": "existing-curriculum-game",
          "lessonId": "A1-0.2_1.1"
        },
        {
          "id": "closing",
          "text": "Die Namensschilder sind fertig."
        }
      ],
      "reactions": {
        "success": "Jetzt stimmt der Name!",
        "retry": "Noch einmal, bitte."
      }
    },
    {
      "id": "a1-story-3",
      "day": 3,
      "lessonId": "A1-1.2",
      "aliases": [],
      "title": "Die neuen Freunde",
      "location": "Schule",
      "characters": [
        "lukas",
        "anna"
      ],
      "intro": "Lukas trifft Anna und David im Kurs.",
      "dialogue": {
        "speaker": "anna",
        "text": "Was machst du gern?"
      },
      "mission": "Verbinde Personen mit den richtigen Verben.",
      "closing": "Die Freunde lernen zusammen.",
      "vocabulary": [
        "ich lerne",
        "du spielst",
        "wir wohnen"
      ],
      "next": "a1-story-4",
      "missionEn": "Match people with the correct verbs.",
      "audio": {
        "type": "local-speech",
        "language": "de"
      },
      "learningObjectives": [
        "Verbinde Personen mit den richtigen Verben."
      ],
      "scenes": [
        {
          "id": "intro",
          "location": "Schule",
          "dialogue": {
            "speaker": "anna",
            "text": "Was machst du gern?"
          }
        },
        {
          "id": "mission",
          "engine": "existing-curriculum-game",
          "lessonId": "A1-1.2"
        },
        {
          "id": "closing",
          "text": "Die Freunde lernen zusammen."
        }
      ],
      "reactions": {
        "success": "Wir lernen zusammen!",
        "retry": "Wer macht das?"
      }
    },
    {
      "id": "a1-story-4",
      "day": 4,
      "lessonId": "A1-2",
      "aliases": [],
      "title": "Die falsche Telefonnummer",
      "location": "Straße",
      "characters": [
        "lukas",
        "david"
      ],
      "intro": "Lukas hat falsche Zahlen auf seinem Zettel. Er hilft David auch mit drei Paketen.",
      "dialogue": {
        "speaker": "david",
        "text": "Welche Nummer ist richtig?"
      },
      "mission": "Finde die richtigen Hausnummern für die Pakete.",
      "closing": "Alle Pakete sind am richtigen Ort.",
      "vocabulary": [
        "fünfzehn",
        "siebenundzwanzig",
        "zweiundvierzig"
      ],
      "next": "a1-story-5",
      "missionEn": "Find the correct house numbers for the parcels.",
      "audio": {
        "type": "local-speech",
        "language": "de"
      },
      "learningObjectives": [
        "Finde die richtigen Hausnummern für die Pakete."
      ],
      "scenes": [
        {
          "id": "intro",
          "location": "Straße",
          "dialogue": {
            "speaker": "david",
            "text": "Welche Nummer ist richtig?"
          }
        },
        {
          "id": "mission",
          "engine": "existing-curriculum-game",
          "lessonId": "A1-2"
        },
        {
          "id": "closing",
          "text": "Alle Pakete sind am richtigen Ort."
        }
      ],
      "reactions": {
        "success": "Das Paket ist da!",
        "retry": "Hör auf die Zahl."
      }
    },
    {
      "id": "a1-story-5",
      "day": 5,
      "lessonId": "A1-1.3",
      "aliases": [],
      "title": "Die verschwundene Tasche",
      "location": "Klassenzimmer",
      "characters": [
        "lukas",
        "anna"
      ],
      "intro": "Eine Tasche fehlt. Lukas fragt im Kurs nach.",
      "dialogue": {
        "speaker": "anna",
        "text": "Wie heißt du? Ist das deine Tasche?"
      },
      "mission": "Stelle dich vor und finde die passenden Gegenstände.",
      "closing": "Die Gegenstände sind wieder bei ihren Besitzern.",
      "vocabulary": [
        "der Tisch",
        "die Tasche",
        "das Buch"
      ],
      "next": "a1-story-6",
      "missionEn": "Introduce yourself and identify the objects.",
      "audio": {
        "type": "local-speech",
        "language": "de"
      },
      "learningObjectives": [
        "Stelle dich vor und finde die passenden Gegenstände."
      ],
      "scenes": [
        {
          "id": "intro",
          "location": "Klassenzimmer",
          "dialogue": {
            "speaker": "anna",
            "text": "Wie heißt du? Ist das deine Tasche?"
          }
        },
        {
          "id": "mission",
          "engine": "existing-curriculum-game",
          "lessonId": "A1-1.3"
        },
        {
          "id": "closing",
          "text": "Die Gegenstände sind wieder bei ihren Besitzern."
        }
      ],
      "reactions": {
        "success": "Das gehört uns!",
        "retry": "Achte auf den Artikel."
      }
    },
    {
      "id": "a1-story-6",
      "day": 6,
      "lessonId": "A1-2.3",
      "aliases": [],
      "title": "Besuch bei Lukas",
      "location": "Wohnzimmer",
      "characters": [
        "lukas",
        "lisa"
      ],
      "intro": "Anna besucht Lukas. Lisa zeigt das Familienalbum.",
      "dialogue": {
        "speaker": "lisa",
        "text": "Das ist meine Familie."
      },
      "mission": "Finde Familienmitglieder und sprich über Hobbys.",
      "closing": "Alle kennen die Familie besser.",
      "vocabulary": [
        "die Mutter",
        "der Bruder",
        "Fußball spielen"
      ],
      "next": "a1-story-7",
      "missionEn": "Find family members and talk about hobbies.",
      "audio": {
        "type": "local-speech",
        "language": "de"
      },
      "learningObjectives": [
        "Finde Familienmitglieder und sprich über Hobbys."
      ],
      "scenes": [
        {
          "id": "intro",
          "location": "Wohnzimmer",
          "dialogue": {
            "speaker": "lisa",
            "text": "Das ist meine Familie."
          }
        },
        {
          "id": "mission",
          "engine": "existing-curriculum-game",
          "lessonId": "A1-2.3"
        },
        {
          "id": "closing",
          "text": "Alle kennen die Familie besser."
        }
      ],
      "reactions": {
        "success": "Das ist meine Familie!",
        "retry": "Wer ist das?"
      }
    },
    {
      "id": "a1-story-7",
      "day": 7,
      "lessonId": "A1-3",
      "aliases": [],
      "title": "Die kleine Party",
      "location": "Supermarkt",
      "characters": [
        "lukas",
        "becker"
      ],
      "intro": "Lukas plant eine kleine Party. Er hat eine Einkaufsliste.",
      "dialogue": {
        "speaker": "becker",
        "text": "Was kostet das?"
      },
      "mission": "Kaufe passende Dinge und achte auf die Preise.",
      "closing": "Der Einkauf für die Party ist fertig.",
      "vocabulary": [
        "Wie viel?",
        "Euro",
        "Ich möchte"
      ],
      "next": "a1-story-8",
      "missionEn": "Buy the items and check the prices.",
      "audio": {
        "type": "local-speech",
        "language": "de"
      },
      "learningObjectives": [
        "Kaufe passende Dinge und achte auf die Preise."
      ],
      "scenes": [
        {
          "id": "intro",
          "location": "Supermarkt",
          "dialogue": {
            "speaker": "becker",
            "text": "Was kostet das?"
          }
        },
        {
          "id": "mission",
          "engine": "existing-curriculum-game",
          "lessonId": "A1-3"
        },
        {
          "id": "closing",
          "text": "Der Einkauf für die Party ist fertig."
        }
      ],
      "reactions": {
        "success": "Das kommt in den Einkaufskorb!",
        "retry": "Prüfe den Preis."
      }
    },
    {
      "id": "a1-story-8",
      "day": 8,
      "lessonId": "A1-4",
      "aliases": [],
      "title": "Das internationale Fest",
      "location": "Schule",
      "characters": [
        "lukas",
        "david"
      ],
      "intro": "In der Schule gibt es ein internationales Fest.",
      "dialogue": {
        "speaker": "david",
        "text": "Woher kommst du?"
      },
      "mission": "Ordne Länder und Sprachen richtig zu.",
      "closing": "Die Gäste finden ihre Länder und Sprachen.",
      "vocabulary": [
        "Deutschland",
        "Ghana",
        "Deutsch",
        "Englisch"
      ],
      "next": "a1-story-9",
      "missionEn": "Match countries and languages.",
      "audio": {
        "type": "local-speech",
        "language": "de"
      },
      "learningObjectives": [
        "Ordne Länder und Sprachen richtig zu."
      ],
      "scenes": [
        {
          "id": "intro",
          "location": "Schule",
          "dialogue": {
            "speaker": "david",
            "text": "Woher kommst du?"
          }
        },
        {
          "id": "mission",
          "engine": "existing-curriculum-game",
          "lessonId": "A1-4"
        },
        {
          "id": "closing",
          "text": "Die Gäste finden ihre Länder und Sprachen."
        }
      ],
      "reactions": {
        "success": "Willkommen auf dem Fest!",
        "retry": "Ist das ein Land oder eine Sprache?"
      }
    },
    {
      "id": "a1-story-9",
      "day": 9,
      "lessonId": "A1-5",
      "aliases": [],
      "title": "Der kleine Detektiv",
      "location": "Park",
      "characters": [
        "lukas",
        "becker"
      ],
      "intro": "Ein Hund ist im Park. Lukas hilft bei der Suche.",
      "dialogue": {
        "speaker": "becker",
        "text": "Ich sehe einen Hund."
      },
      "mission": "Löse die Hinweise mit Nominativ und Akkusativ.",
      "closing": "Der Hund ist wieder bei seinem Besitzer.",
      "vocabulary": [
        "der Hund",
        "den Hund",
        "einen Hund"
      ],
      "next": "a1-story-10",
      "missionEn": "Solve clues using nominative and accusative.",
      "audio": {
        "type": "local-speech",
        "language": "de"
      },
      "learningObjectives": [
        "Löse die Hinweise mit Nominativ und Akkusativ."
      ],
      "scenes": [
        {
          "id": "intro",
          "location": "Park",
          "dialogue": {
            "speaker": "becker",
            "text": "Ich sehe einen Hund."
          }
        },
        {
          "id": "mission",
          "engine": "existing-curriculum-game",
          "lessonId": "A1-5"
        },
        {
          "id": "closing",
          "text": "Der Hund ist wieder bei seinem Besitzer."
        }
      ],
      "reactions": {
        "success": "Eine neue Spur!",
        "retry": "Wer oder was? Wen?"
      }
    },
    {
      "id": "a1-story-10",
      "day": 10,
      "lessonId": "A1-6",
      "aliases": [],
      "title": "Die bunte Ausstellung",
      "location": "Ausstellung",
      "characters": [
        "lukas",
        "fischer"
      ],
      "intro": "Für die Ausstellung fehlen einige Gegenstände.",
      "dialogue": {
        "speaker": "fischer",
        "text": "Wo ist die rote Lampe?"
      },
      "mission": "Finde die Gegenstände in der richtigen Farbe.",
      "closing": "Die Ausstellung ist bereit.",
      "vocabulary": [
        "rot",
        "grün",
        "blau",
        "die Lampe"
      ],
      "next": "a1-story-11",
      "missionEn": "Find the objects with the correct colours.",
      "audio": {
        "type": "local-speech",
        "language": "de"
      },
      "learningObjectives": [
        "Finde die Gegenstände in der richtigen Farbe."
      ],
      "scenes": [
        {
          "id": "intro",
          "location": "Ausstellung",
          "dialogue": {
            "speaker": "fischer",
            "text": "Wo ist die rote Lampe?"
          }
        },
        {
          "id": "mission",
          "engine": "existing-curriculum-game",
          "lessonId": "A1-6"
        },
        {
          "id": "closing",
          "text": "Die Ausstellung ist bereit."
        }
      ],
      "reactions": {
        "success": "Das passt zur Ausstellung!",
        "retry": "Schau auf die Farbe."
      }
    },
    {
      "id": "a1-story-11",
      "day": 11,
      "lessonId": "A1-7",
      "aliases": [],
      "title": "Lukas kommt zu spät",
      "location": "Schule",
      "characters": [
        "lukas",
        "anna"
      ],
      "intro": "Lukas möchte Anna treffen. Er muss die Uhr lesen.",
      "dialogue": {
        "speaker": "anna",
        "text": "Wie spät ist es?"
      },
      "mission": "Stelle die Uhren richtig ein.",
      "closing": "Lukas kennt jetzt die richtige Uhrzeit.",
      "vocabulary": [
        "drei Uhr",
        "halb vier",
        "um acht Uhr"
      ],
      "next": "a1-story-12",
      "missionEn": "Set the clocks to the correct times.",
      "audio": {
        "type": "local-speech",
        "language": "de"
      },
      "learningObjectives": [
        "Stelle die Uhren richtig ein."
      ],
      "scenes": [
        {
          "id": "intro",
          "location": "Schule",
          "dialogue": {
            "speaker": "anna",
            "text": "Wie spät ist es?"
          }
        },
        {
          "id": "mission",
          "engine": "existing-curriculum-game",
          "lessonId": "A1-7"
        },
        {
          "id": "closing",
          "text": "Lukas kennt jetzt die richtige Uhrzeit."
        }
      ],
      "reactions": {
        "success": "Jetzt stimmt die Uhr!",
        "retry": "Schau auf die Zeiger."
      }
    },
    {
      "id": "a1-story-12",
      "day": 12,
      "lessonId": "A1-8",
      "aliases": [],
      "title": "Der richtige Zug",
      "location": "Bahnhof",
      "characters": [
        "lukas",
        "becker"
      ],
      "intro": "Lukas möchte mit seinen Freunden fahren.",
      "dialogue": {
        "speaker": "becker",
        "text": "Wann fährt der Zug?"
      },
      "mission": "Lies den Fahrplan und finde die passende Verbindung.",
      "closing": "Die Freunde können ihre Reise beginnen.",
      "vocabulary": [
        "der Zug",
        "die Fahrkarte",
        "achtzehn Uhr"
      ],
      "next": "a1-story-13",
      "missionEn": "Read the timetable and find the right connection.",
      "audio": {
        "type": "local-speech",
        "language": "de"
      },
      "learningObjectives": [
        "Lies den Fahrplan und finde die passende Verbindung."
      ],
      "scenes": [
        {
          "id": "intro",
          "location": "Bahnhof",
          "dialogue": {
            "speaker": "becker",
            "text": "Wann fährt der Zug?"
          }
        },
        {
          "id": "mission",
          "engine": "existing-curriculum-game",
          "lessonId": "A1-8"
        },
        {
          "id": "closing",
          "text": "Die Freunde können ihre Reise beginnen."
        }
      ],
      "reactions": {
        "success": "Das ist unsere Verbindung!",
        "retry": "Prüfe die Abfahrtszeit."
      }
    },
    {
      "id": "a1-story-13",
      "day": 13,
      "lessonId": "A1-3.5",
      "aliases": [],
      "title": "Ein Tag in der Stadt",
      "location": "Ticketschalter",
      "characters": [
        "lukas",
        "fischer"
      ],
      "intro": "Lukas und Anna brauchen Fahrkarten und einen Treffpunkt.",
      "dialogue": {
        "speaker": "fischer",
        "text": "Hast du Zeit?"
      },
      "mission": "Stelle Fragen und berechne die Preise.",
      "closing": "Der Tag in der Stadt ist geplant.",
      "vocabulary": [
        "Wie spät?",
        "Hast du Zeit?",
        "die Fahrkarte"
      ],
      "next": "a1-story-14",
      "missionEn": "Ask questions and calculate prices.",
      "audio": {
        "type": "local-speech",
        "language": "de"
      },
      "learningObjectives": [
        "Stelle Fragen und berechne die Preise."
      ],
      "scenes": [
        {
          "id": "intro",
          "location": "Ticketschalter",
          "dialogue": {
            "speaker": "fischer",
            "text": "Hast du Zeit?"
          }
        },
        {
          "id": "mission",
          "engine": "existing-curriculum-game",
          "lessonId": "A1-3.5"
        },
        {
          "id": "closing",
          "text": "Der Tag in der Stadt ist geplant."
        }
      ],
      "reactions": {
        "success": "Gut, wir können weiter!",
        "retry": "Wo steht das Verb?"
      }
    },
    {
      "id": "a1-story-14",
      "day": 14,
      "lessonId": "A1-3.6",
      "aliases": [],
      "title": "Was können wir machen?",
      "location": "Schule",
      "characters": [
        "lukas",
        "david"
      ],
      "intro": "Die Freunde planen ihren Nachmittag.",
      "dialogue": {
        "speaker": "david",
        "text": "Was wollen wir machen?"
      },
      "mission": "Plane Aktivitäten mit Modalverben.",
      "closing": "Alle haben einen Plan.",
      "vocabulary": [
        "können",
        "müssen",
        "wollen"
      ],
      "next": "a1-story-15",
      "missionEn": "Plan activities using modal verbs.",
      "audio": {
        "type": "local-speech",
        "language": "de"
      },
      "learningObjectives": [
        "Plane Aktivitäten mit Modalverben."
      ],
      "scenes": [
        {
          "id": "intro",
          "location": "Schule",
          "dialogue": {
            "speaker": "david",
            "text": "Was wollen wir machen?"
          }
        },
        {
          "id": "mission",
          "engine": "existing-curriculum-game",
          "lessonId": "A1-3.6"
        },
        {
          "id": "closing",
          "text": "Alle haben einen Plan."
        }
      ],
      "reactions": {
        "success": "Das ist ein guter Plan!",
        "retry": "Das zweite Verb steht am Ende."
      }
    },
    {
      "id": "a1-story-15",
      "day": 15,
      "lessonId": "A1-4.7",
      "aliases": [],
      "title": "Die erste Prüfungsvorbereitung",
      "location": "Schule",
      "characters": [
        "lukas",
        "hoffmann"
      ],
      "intro": "Frau Hoffmann übt mit Lukas für das Sprechen.",
      "dialogue": {
        "speaker": "hoffmann",
        "text": "Stellen Sie sich bitte vor."
      },
      "mission": "Übe Vorstellung, Fragen und höfliche Bitten.",
      "closing": "Lukas fühlt sich sicherer.",
      "vocabulary": [
        "Ich heiße",
        "Woher?",
        "bitte",
        "Vielen Dank"
      ],
      "next": "a1-story-16",
      "missionEn": "Practise introductions, questions and polite requests.",
      "audio": {
        "type": "local-speech",
        "language": "de"
      },
      "learningObjectives": [
        "Übe Vorstellung, Fragen und höfliche Bitten."
      ],
      "scenes": [
        {
          "id": "intro",
          "location": "Schule",
          "dialogue": {
            "speaker": "hoffmann",
            "text": "Stellen Sie sich bitte vor."
          }
        },
        {
          "id": "mission",
          "engine": "existing-curriculum-game",
          "lessonId": "A1-4.7"
        },
        {
          "id": "closing",
          "text": "Lukas fühlt sich sicherer."
        }
      ],
      "reactions": {
        "success": "Sehr gut, Lukas!",
        "retry": "Versuch es noch einmal höflich."
      }
    },
    {
      "id": "a1-story-16",
      "day": 16,
      "lessonId": "A1-9",
      "aliases": [
        "A1-10"
      ],
      "title": "Die falsche Bestellung",
      "location": "Café",
      "characters": [
        "lukas",
        "fischer"
      ],
      "intro": "Lukas bekommt nicht das richtige Essen.",
      "dialogue": {
        "speaker": "fischer",
        "text": "Ist der Kaffee heiß?"
      },
      "mission": "Korrigiere die Bestellung mit kein und nicht.",
      "closing": "Das Missverständnis ist geklärt.",
      "vocabulary": [
        "kein",
        "keinen",
        "nicht",
        "der Kaffee"
      ],
      "next": "a1-story-17",
      "missionEn": "Correct the order using kein and nicht.",
      "audio": {
        "type": "local-speech",
        "language": "de"
      },
      "learningObjectives": [
        "Korrigiere die Bestellung mit kein und nicht."
      ],
      "scenes": [
        {
          "id": "intro",
          "location": "Café",
          "dialogue": {
            "speaker": "fischer",
            "text": "Ist der Kaffee heiß?"
          }
        },
        {
          "id": "mission",
          "engine": "existing-curriculum-game",
          "lessonId": "A1-9"
        },
        {
          "id": "closing",
          "text": "Das Missverständnis ist geklärt."
        }
      ],
      "reactions": {
        "success": "Jetzt stimmt die Bestellung!",
        "retry": "Kein oder nicht?"
      }
    },
    {
      "id": "a1-story-17",
      "day": 17,
      "lessonId": "A1-11",
      "aliases": [],
      "title": "Wo ist der Bahnhof?",
      "location": "Stadt",
      "characters": [
        "lukas",
        "becker"
      ],
      "intro": "Ein Besucher sucht den Bahnhof. Lukas hilft.",
      "dialogue": {
        "speaker": "becker",
        "text": "Entschuldigung, wo ist der Bahnhof?"
      },
      "mission": "Gib höfliche Anweisungen und beachte Schilder.",
      "closing": "Der Besucher findet den Weg.",
      "vocabulary": [
        "geradeaus",
        "links",
        "rechts",
        "verboten"
      ],
      "next": "a1-story-18",
      "missionEn": "Give polite directions and follow signs.",
      "audio": {
        "type": "local-speech",
        "language": "de"
      },
      "learningObjectives": [
        "Gib höfliche Anweisungen und beachte Schilder."
      ],
      "scenes": [
        {
          "id": "intro",
          "location": "Stadt",
          "dialogue": {
            "speaker": "becker",
            "text": "Entschuldigung, wo ist der Bahnhof?"
          }
        },
        {
          "id": "mission",
          "engine": "existing-curriculum-game",
          "lessonId": "A1-11"
        },
        {
          "id": "closing",
          "text": "Der Besucher findet den Weg."
        }
      ],
      "reactions": {
        "success": "Danke für den Weg!",
        "retry": "Schau auf das Schild."
      }
    },
    {
      "id": "a1-story-18",
      "day": 18,
      "lessonId": "A1-12.1",
      "aliases": [],
      "title": "Wo ist mein Schlüssel?",
      "location": "Wohnung",
      "characters": [
        "lukas",
        "lisa"
      ],
      "intro": "Lukas findet seinen Schlüssel nicht.",
      "dialogue": {
        "speaker": "lisa",
        "text": "Wo liegt der Schlüssel?"
      },
      "mission": "Finde Gegenstände und beschreibe ihre Position.",
      "closing": "Der Schlüssel ist wieder da.",
      "vocabulary": [
        "auf dem",
        "auf den",
        "beim Arzt"
      ],
      "next": "a1-story-19",
      "missionEn": "Find objects and describe their positions.",
      "audio": {
        "type": "local-speech",
        "language": "de"
      },
      "learningObjectives": [
        "Finde Gegenstände und beschreibe ihre Position."
      ],
      "scenes": [
        {
          "id": "intro",
          "location": "Wohnung",
          "dialogue": {
            "speaker": "lisa",
            "text": "Wo liegt der Schlüssel?"
          }
        },
        {
          "id": "mission",
          "engine": "existing-curriculum-game",
          "lessonId": "A1-12.1"
        },
        {
          "id": "closing",
          "text": "Der Schlüssel ist wieder da."
        }
      ],
      "reactions": {
        "success": "Da ist der Schlüssel!",
        "retry": "Wo oder wohin?"
      }
    },
    {
      "id": "a1-story-19",
      "day": 19,
      "lessonId": "A1-5.9",
      "aliases": [],
      "title": "Lukas spricht Deutsch",
      "location": "Schule",
      "characters": [
        "lukas",
        "anna"
      ],
      "intro": "Lukas übt mit Anna vor dem Sprechtraining.",
      "dialogue": {
        "speaker": "anna",
        "text": "Kann ich dir helfen?"
      },
      "mission": "Stelle Fragen und formuliere höfliche Bitten.",
      "closing": "Lukas spricht mit mehr Mut.",
      "vocabulary": [
        "Was machst du gern?",
        "Kann ich bitte?",
        "Vielen Dank"
      ],
      "next": "a1-story-20",
      "missionEn": "Ask questions and make polite requests.",
      "audio": {
        "type": "local-speech",
        "language": "de"
      },
      "learningObjectives": [
        "Stelle Fragen und formuliere höfliche Bitten."
      ],
      "scenes": [
        {
          "id": "intro",
          "location": "Schule",
          "dialogue": {
            "speaker": "anna",
            "text": "Kann ich dir helfen?"
          }
        },
        {
          "id": "mission",
          "engine": "existing-curriculum-game",
          "lessonId": "A1-5.9"
        },
        {
          "id": "closing",
          "text": "Lukas spricht mit mehr Mut."
        }
      ],
      "reactions": {
        "success": "Das hast du gut gesagt!",
        "retry": "Frag noch einmal."
      }
    },
    {
      "id": "a1-story-20",
      "day": 20,
      "lessonId": "A1-12.3",
      "aliases": [],
      "title": "Eine wichtige Nachricht",
      "location": "Wohnung",
      "characters": [
        "lukas",
        "hoffmann"
      ],
      "intro": "Lukas ist krank und muss seiner Lehrerin schreiben.",
      "dialogue": {
        "speaker": "hoffmann",
        "text": "Schreiben Sie mir bitte eine E-Mail."
      },
      "mission": "Baue eine kurze formelle Nachricht.",
      "closing": "Die Nachricht ist fertig.",
      "vocabulary": [
        "Sehr geehrte",
        "weil",
        "Mit freundlichen Grüßen"
      ],
      "next": "a1-story-21",
      "missionEn": "Build a short formal message.",
      "audio": {
        "type": "local-speech",
        "language": "de"
      },
      "learningObjectives": [
        "Baue eine kurze formelle Nachricht."
      ],
      "scenes": [
        {
          "id": "intro",
          "location": "Wohnung",
          "dialogue": {
            "speaker": "hoffmann",
            "text": "Schreiben Sie mir bitte eine E-Mail."
          }
        },
        {
          "id": "mission",
          "engine": "existing-curriculum-game",
          "lessonId": "A1-12.3"
        },
        {
          "id": "closing",
          "text": "Die Nachricht ist fertig."
        }
      ],
      "reactions": {
        "success": "Das passt in die Nachricht!",
        "retry": "Achte auf die Wortstellung."
      }
    },
    {
      "id": "a1-story-21",
      "day": 21,
      "lessonId": "A1-13",
      "aliases": [],
      "title": "Das Wetter macht Probleme",
      "location": "Park",
      "characters": [
        "lukas",
        "david"
      ],
      "intro": "Die Freunde wollen in den Park. Aber es regnet.",
      "dialogue": {
        "speaker": "david",
        "text": "Wie ist das Wetter?"
      },
      "mission": "Lies den Wetterbericht und wähle passende Dinge.",
      "closing": "Die Freunde haben einen neuen Plan.",
      "vocabulary": [
        "Es regnet",
        "kalt",
        "der Regenschirm"
      ],
      "next": "a1-story-22",
      "missionEn": "Read the weather and choose suitable items.",
      "audio": {
        "type": "local-speech",
        "language": "de"
      },
      "learningObjectives": [
        "Lies den Wetterbericht und wähle passende Dinge."
      ],
      "scenes": [
        {
          "id": "intro",
          "location": "Park",
          "dialogue": {
            "speaker": "david",
            "text": "Wie ist das Wetter?"
          }
        },
        {
          "id": "mission",
          "engine": "existing-curriculum-game",
          "lessonId": "A1-13"
        },
        {
          "id": "closing",
          "text": "Die Freunde haben einen neuen Plan."
        }
      ],
      "reactions": {
        "success": "Jetzt sind wir bereit!",
        "retry": "Was passt zum Wetter?"
      }
    },
    {
      "id": "a1-story-22",
      "day": 22,
      "lessonId": "A1-14.1",
      "aliases": [],
      "title": "Gute Besserung, Lukas!",
      "location": "Arztpraxis",
      "characters": [
        "lukas",
        "wagner"
      ],
      "intro": "Lukas hat Kopfschmerzen und braucht einen Termin.",
      "dialogue": {
        "speaker": "wagner",
        "text": "Wie kann ich Ihnen helfen?"
      },
      "mission": "Beschreibe Beschwerden und bitte um einen Termin.",
      "closing": "Lukas hat einen Termin. Die Freunde feiern das Ende ihrer A1-Abenteuer. Neue Abenteuer warten in A2!",
      "vocabulary": [
        "Kopfschmerzen",
        "der Termin",
        "Gute Besserung"
      ],
      "next": null,
      "missionEn": "Describe symptoms and ask for an appointment.",
      "audio": {
        "type": "local-speech",
        "language": "de"
      },
      "learningObjectives": [
        "Beschreibe Beschwerden und bitte um einen Termin."
      ],
      "scenes": [
        {
          "id": "intro",
          "location": "Arztpraxis",
          "dialogue": {
            "speaker": "wagner",
            "text": "Wie kann ich Ihnen helfen?"
          }
        },
        {
          "id": "mission",
          "engine": "existing-curriculum-game",
          "lessonId": "A1-14.1"
        },
        {
          "id": "closing",
          "text": "Lukas hat einen Termin. Die Freunde feiern das Ende ihrer A1-Abenteuer. Neue Abenteuer warten in A2!"
        }
      ],
      "reactions": {
        "success": "Danke für die Information!",
        "retry": "Was tut weh?"
      }
    }
  ]
};
