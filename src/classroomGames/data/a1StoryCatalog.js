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
      "location": "Zu Hause → Schule",
      "characters": [
        "lukas",
        "frauWeber",
        "becker",
        "hoffmann",
        "anna"
      ],
      "intro": "Lukas wacht auf. Heute ist sein erster Schultag. Er geht zum Deutschkurs.",
      "dialogue": {
        "speaker": "frauWeber",
        "text": "Guten Morgen, Lukas!",
        "textEn": "Good morning, Lukas!"
      },
      "mission": "Begrüße die Menschen im Deutschkurs.",
      "closing": "Lukas sagt auf Wiedersehen. Morgen bekommt er sein Namensschild.",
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
          "location": "Zu Hause",
          "dialogue": {
            "speaker": "frauWeber",
            "text": "Guten Morgen, Lukas!"
          }
        },
        {
          "id": "story-decision",
          "location": "Zu Hause",
          "dialogue": {
            "speaker": "frauWeber",
            "text": "Guten Morgen, Lukas!",
            "textEn": "Good morning, Lukas!"
          },
          "prompt": "Was sagt Lukas?",
          "options": [
            "Guten Morgen!",
            "Gute Nacht!",
            "Guten Abend!"
          ],
          "correct": 0,
          "outcome": "Lukas steht auf und geht zur Schule.",
          "action": "wave",
          "item": "☀️",
          "promptEn": "What does Lukas say?"
        },
        {
          "id": "mission",
          "engine": "existing-curriculum-game",
          "lessonId": "A1-0.1"
        },
        {
          "id": "closing",
          "text": "Lukas sagt auf Wiedersehen. Morgen bekommt er sein Namensschild."
        }
      ],
      "reactions": {
        "success": "Schön, dich zu sehen!",
        "retry": "Wie geht es dir?"
      },
      "introEn": "Lukas wakes up. Today is his first day of school. He goes to German class."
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
        "text": "Wie schreibt man deinen Namen?",
        "textEn": "How do you spell your name?"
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
          "id": "story-decision",
          "location": "Schulbüro",
          "dialogue": {
            "speaker": "hoffmann",
            "text": "Wie schreibt man deinen Namen?",
            "textEn": "How do you spell your name?"
          },
          "prompt": "Wähle den richtigen Namen.",
          "options": [
            "L-U-K-A-S",
            "L-U-S-A-K",
            "L-A-K-U-S"
          ],
          "correct": 0,
          "outcome": "Das Namensschild ist richtig.",
          "action": "pickup",
          "item": "🪪",
          "promptEn": "Choose the correct name."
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
      },
      "introEn": "The name badge has the wrong name on it."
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
        "text": "Was machst du gern?",
        "textEn": "What do you like doing?"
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
          "id": "story-decision",
          "location": "Schule",
          "dialogue": {
            "speaker": "anna",
            "text": "Ich lerne Deutsch. David auch.",
            "textEn": "I learn German. David does too."
          },
          "prompt": "Was sagt Lukas über David?",
          "options": [
            "Er lernst Deutsch.",
            "Er lernt Deutsch.",
            "Er lernen Deutsch."
          ],
          "correct": 1,
          "outcome": "David kommt zur Gruppe.",
          "action": "wave",
          "item": "",
          "promptEn": "What does Lukas say about David?"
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
      },
      "introEn": "Lukas meets Anna and David in class."
    },
    {
      "id": "a1-story-4",
      "day": 4,
      "lessonId": "A1-2",
      "aliases": [],
      "title": "Die falschen Hausnummern",
      "location": "Straße",
      "characters": [
        "lukas",
        "david"
      ],
      "intro": "David hat drei Pakete. Die Hausnummern auf seinem Zettel sind falsch. Lukas hilft ihm.",
      "dialogue": {
        "speaker": "david",
        "text": "Welche Nummer ist richtig?",
        "textEn": "Which number is correct?"
      },
      "mission": "Finde die richtigen Hausnummern für die Pakete.",
      "closing": "Alle Pakete sind am richtigen Ort. Lukas geht zurück zur Schule.",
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
          "id": "story-decision",
          "location": "Straße",
          "dialogue": {
            "speaker": "david",
            "text": "Das Paket ist für Nummer siebenundzwanzig.",
            "textEn": "The parcel is for number twenty-seven."
          },
          "prompt": "Wähle das Haus.",
          "options": [
            "72",
            "17",
            "27"
          ],
          "correct": 2,
          "outcome": "Lukas bringt das Paket zum Haus.",
          "action": "deliver",
          "item": "📦",
          "promptEn": "Choose the house."
        },
        {
          "id": "mission",
          "engine": "existing-curriculum-game",
          "lessonId": "A1-2"
        },
        {
          "id": "closing",
          "text": "Alle Pakete sind am richtigen Ort. Lukas geht zurück zur Schule."
        }
      ],
      "reactions": {
        "success": "Das Paket ist da!",
        "retry": "Hör auf die Zahl."
      },
      "introEn": "David has three parcels. The house numbers on his note are wrong. Lukas helps him."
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
        "text": "Wie heißt du? Ist das deine Tasche?",
        "textEn": "What's your name? Is this your bag?"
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
          "id": "story-decision",
          "location": "Klassenzimmer",
          "dialogue": {
            "speaker": "anna",
            "text": "Ist das deine Tasche?",
            "textEn": "Is this your bag?"
          },
          "prompt": "Wähle den richtigen Artikel: … Tasche.",
          "options": [
            "der",
            "die",
            "das"
          ],
          "correct": 1,
          "outcome": "Lukas nimmt seine Tasche.",
          "action": "pickup",
          "item": "🎒",
          "promptEn": "Choose the correct article for Tasche (bag)."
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
      },
      "introEn": "A bag is missing. Lukas asks about it in class."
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
        "text": "Das ist meine Familie.",
        "textEn": "This is my family."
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
          "id": "story-decision",
          "location": "Wohnzimmer",
          "dialogue": {
            "speaker": "lisa",
            "text": "Das ist meine Mutter. Sie singt gern.",
            "textEn": "This is my mother. She likes singing."
          },
          "prompt": "Was macht die Mutter gern?",
          "options": [
            "Sie singt.",
            "Sie schwimmt.",
            "Sie liest."
          ],
          "correct": 0,
          "outcome": "Lukas zeigt das Familienfoto.",
          "action": "deliver",
          "item": "🖼️",
          "promptEn": "What does the mother like doing?"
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
      },
      "introEn": "Anna visits Lukas. Lisa shows the family album."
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
        "becker",
        "fischer"
      ],
      "intro": "Lukas plant eine kleine Party. Er hat eine Einkaufsliste.",
      "dialogue": {
        "speaker": "becker",
        "text": "Was kostet das?",
        "textEn": "How much does that cost?"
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
          "id": "story-decision",
          "location": "Supermarkt",
          "dialogue": {
            "speaker": "fischer",
            "text": "Das Brot kostet drei Euro. Der Saft kostet zwei Euro.",
            "textEn": "The bread costs three euros. The juice costs two euros."
          },
          "prompt": "Wie viel kostet beides?",
          "options": [
            "4 Euro",
            "6 Euro",
            "5 Euro"
          ],
          "correct": 2,
          "outcome": "Lukas legt die Sachen in den Korb.",
          "action": "pickup",
          "item": "🛒",
          "promptEn": "How much do both items cost?"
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
      },
      "introEn": "Lukas is planning a small party. He has a shopping list."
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
        "david",
        "anna"
      ],
      "intro": "In der Schule gibt es ein internationales Fest.",
      "dialogue": {
        "speaker": "david",
        "text": "Woher kommst du?",
        "textEn": "Where are you from?"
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
          "id": "story-decision",
          "location": "Fest",
          "dialogue": {
            "speaker": "anna",
            "text": "Ich komme aus Spanien. Ich spreche Spanisch.",
            "textEn": "I come from Spain. I speak Spanish."
          },
          "prompt": "Welche Sprache spricht Anna?",
          "options": [
            "Deutsch",
            "Spanisch",
            "Italienisch"
          ],
          "correct": 1,
          "outcome": "Lukas begrüßt Anna am Stand.",
          "action": "wave",
          "item": "",
          "promptEn": "What language does Anna speak?"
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
      },
      "introEn": "There is an international festival at school."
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
        "becker",
        "hoffmann"
      ],
      "intro": "Ein Hund ist im Park. Lukas hilft bei der Suche.",
      "dialogue": {
        "speaker": "becker",
        "text": "Ich sehe einen Hund.",
        "textEn": "I see a dog."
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
          "id": "story-decision",
          "location": "Schule",
          "dialogue": {
            "speaker": "hoffmann",
            "text": "Der Mann sieht den Hund.",
            "textEn": "The man sees the dog."
          },
          "prompt": "Wer sieht den Hund?",
          "options": [
            "Der Mann",
            "Der Hund",
            "Die Frau"
          ],
          "correct": 0,
          "outcome": "Lukas folgt dem richtigen Hinweis.",
          "action": "walk",
          "item": "🔎",
          "promptEn": "Who sees the dog?"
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
      },
      "introEn": "There is a dog in the park. Lukas helps with the search."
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
        "fischer",
        "hoffmann"
      ],
      "intro": "Für die Ausstellung fehlen einige Gegenstände.",
      "dialogue": {
        "speaker": "fischer",
        "text": "Wo ist die rote Lampe?",
        "textEn": "Where is the red lamp?"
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
          "id": "story-decision",
          "location": "Ausstellung",
          "dialogue": {
            "speaker": "hoffmann",
            "text": "Bring bitte das rote Buch.",
            "textEn": "Please bring the red book."
          },
          "prompt": "Welches Buch braucht sie?",
          "options": [
            "📗 grünes Buch",
            "📘 blaues Buch",
            "📕 rotes Buch"
          ],
          "correct": 2,
          "outcome": "Lukas bringt das Buch zur Ausstellung.",
          "action": "deliver",
          "item": "📕",
          "promptEn": "Which book does she need?"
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
      },
      "introEn": "Some objects are missing from the exhibition."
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
        "text": "Wie spät ist es?",
        "textEn": "What time is it?"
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
          "id": "story-decision",
          "location": "Schule",
          "dialogue": {
            "speaker": "anna",
            "text": "Der Kurs beginnt um neun Uhr.",
            "textEn": "Class starts at nine o'clock."
          },
          "prompt": "Wann beginnt der Kurs?",
          "options": [
            "8:00",
            "9:00",
            "10:00"
          ],
          "correct": 1,
          "outcome": "Lukas geht rechtzeitig los.",
          "action": "walk",
          "item": "",
          "promptEn": "When does class start?"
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
      },
      "introEn": "Lukas wants to meet Anna. He needs to read the clock."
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
        "becker",
        "david"
      ],
      "intro": "Lukas möchte mit seinen Freunden fahren.",
      "dialogue": {
        "speaker": "becker",
        "text": "Wann fährt der Zug?",
        "textEn": "When does the train leave?"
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
          "id": "story-decision",
          "location": "Bahnhof",
          "dialogue": {
            "speaker": "david",
            "text": "Unser Zug fährt um 14:30 Uhr.",
            "textEn": "Our train leaves at 14:30."
          },
          "prompt": "Wähle die Abfahrt.",
          "options": [
            "04:30",
            "12:30",
            "14:30"
          ],
          "correct": 2,
          "outcome": "Lukas geht zum richtigen Zug.",
          "action": "walk",
          "item": "🚆",
          "promptEn": "Choose the departure time."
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
      },
      "introEn": "Lukas wants to travel with his friends."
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
        "text": "Hast du Zeit?",
        "textEn": "Do you have time?"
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
          "id": "story-decision",
          "location": "Stadt",
          "dialogue": {
            "speaker": "fischer",
            "text": "Du brauchst eine Fahrkarte.",
            "textEn": "You need a ticket."
          },
          "prompt": "Welche Frage passt?",
          "options": [
            "Was kostet die Fahrkarte?",
            "Die Fahrkarte kostet was.",
            "Was die Fahrkarte kostet?"
          ],
          "correct": 0,
          "outcome": "Lukas fragt am Schalter.",
          "action": "talk",
          "item": "🎫",
          "promptEn": "Which question fits?"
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
      },
      "introEn": "Lukas and Anna need tickets and a meeting place."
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
        "text": "Was wollen wir machen?",
        "textEn": "What do we want to do?"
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
          "id": "story-decision",
          "location": "Freizeitzentrum",
          "dialogue": {
            "speaker": "david",
            "text": "Das Schwimmbad ist heute geschlossen.",
            "textEn": "The swimming pool is closed today."
          },
          "prompt": "Was passt?",
          "options": [
            "Wir können schwimmen.",
            "Wir können nicht schwimmen.",
            "Wir schwimmen müssen."
          ],
          "correct": 1,
          "outcome": "Lukas plant eine andere Aktivität.",
          "action": "walk",
          "item": "",
          "promptEn": "Which response fits?"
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
      },
      "introEn": "The friends are planning their afternoon."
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
        "text": "Stellen Sie sich bitte vor.",
        "textEn": "Please introduce yourself."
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
          "id": "story-decision",
          "location": "Schule",
          "dialogue": {
            "speaker": "hoffmann",
            "text": "Stellen Sie sich bitte vor.",
            "textEn": "Please introduce yourself."
          },
          "prompt": "Was sagt Lukas?",
          "options": [
            "Ich heiße Lukas Weber.",
            "Wie heißen Sie?",
            "Auf Wiedersehen."
          ],
          "correct": 0,
          "outcome": "Lukas beginnt die Sprechübung.",
          "action": "talk",
          "item": "",
          "promptEn": "What does Lukas say?"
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
      },
      "introEn": "Mrs Hoffmann practises speaking with Lukas."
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
        "text": "Ist der Kaffee heiß?",
        "textEn": "Is the coffee hot?"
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
          "id": "story-decision",
          "location": "Café",
          "dialogue": {
            "speaker": "fischer",
            "text": "Hier ist Ihr Tee.",
            "textEn": "Here is your tea."
          },
          "prompt": "Lukas hat Kaffee bestellt. Was sagt er?",
          "options": [
            "Das ist ein Kaffee.",
            "Das ist kein Tee.",
            "Das ist kein Kaffee."
          ],
          "correct": 2,
          "outcome": "Lukas erklärt den Fehler.",
          "action": "talk",
          "item": "☕",
          "promptEn": "Lukas ordered coffee. What does he say?"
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
      },
      "introEn": "Lukas receives the wrong food."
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
        "text": "Entschuldigung, wo ist der Bahnhof?",
        "textEn": "Excuse me, where is the train station?"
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
          "id": "story-decision",
          "location": "Stadt",
          "dialogue": {
            "speaker": "becker",
            "text": "Gehen Sie nach links.",
            "textEn": "Go left."
          },
          "prompt": "Wohin geht Lukas?",
          "options": [
            "← links",
            "↑ geradeaus",
            "→ rechts"
          ],
          "correct": 0,
          "outcome": "Lukas geht nach links.",
          "action": "walk",
          "item": "←",
          "promptEn": "Which way does Lukas go?"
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
      },
      "introEn": "A visitor is looking for the train station. Lukas helps."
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
        "text": "Wo liegt der Schlüssel?",
        "textEn": "Where is the key?"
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
          "id": "story-decision",
          "location": "Wohnung",
          "dialogue": {
            "speaker": "lisa",
            "text": "Der Schlüssel liegt auf dem Tisch.",
            "textEn": "The key is on the table."
          },
          "prompt": "Wo ist der Schlüssel?",
          "options": [
            "unter dem Tisch",
            "auf dem Tisch",
            "neben dem Tisch"
          ],
          "correct": 1,
          "outcome": "Lukas nimmt den Schlüssel.",
          "action": "pickup",
          "item": "🔑",
          "promptEn": "Where is the key?"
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
      },
      "introEn": "Lukas cannot find his key."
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
        "text": "Kann ich dir helfen?",
        "textEn": "Can I help you?"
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
          "id": "story-decision",
          "location": "Schule",
          "dialogue": {
            "speaker": "anna",
            "text": "Du brauchst einen Stift.",
            "textEn": "You need a pen."
          },
          "prompt": "Welche Bitte passt?",
          "options": [
            "Ich bin ein Stift.",
            "Wo wohnst du?",
            "Gib mir bitte einen Stift."
          ],
          "correct": 2,
          "outcome": "Anna gibt Lukas einen Stift.",
          "action": "pickup",
          "item": "🖊️",
          "promptEn": "Which request fits?"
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
      },
      "introEn": "Lukas practises with Anna before speaking practice."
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
        "text": "Schreiben Sie mir bitte eine E-Mail.",
        "textEn": "Please write me an email."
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
          "id": "story-decision",
          "location": "Wohnung",
          "dialogue": {
            "speaker": "hoffmann",
            "text": "Schreiben Sie mir bitte eine E-Mail.",
            "textEn": "Please write me an email."
          },
          "prompt": "Welche Anrede ist formell?",
          "options": [
            "Liebe Anna,",
            "Sehr geehrte Frau Hoffmann,",
            "Hallo David,"
          ],
          "correct": 1,
          "outcome": "Lukas beginnt seine E-Mail.",
          "action": "talk",
          "item": "✉️",
          "promptEn": "Which greeting is formal?"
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
      },
      "introEn": "Lukas is ill and needs to write to his teacher."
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
        "text": "Wie ist das Wetter?",
        "textEn": "What is the weather like?"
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
          "id": "story-decision",
          "location": "Park",
          "dialogue": {
            "speaker": "david",
            "text": "Es regnet heute.",
            "textEn": "It is raining today."
          },
          "prompt": "Was braucht Lukas?",
          "options": [
            "einen Regenschirm",
            "eine Sonnenbrille",
            "einen Badeanzug"
          ],
          "correct": 0,
          "outcome": "Lukas nimmt den Regenschirm.",
          "action": "pickup",
          "item": "☂️",
          "promptEn": "What does Lukas need?"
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
      },
      "introEn": "The friends want to go to the park. But it is raining."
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
        "text": "Wie kann ich Ihnen helfen?",
        "textEn": "How can I help you?"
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
          "id": "story-decision",
          "location": "Arztpraxis",
          "dialogue": {
            "speaker": "wagner",
            "text": "Was fehlt Ihnen?",
            "textEn": "What is the matter?"
          },
          "prompt": "Lukas hat Kopfschmerzen. Was sagt er?",
          "options": [
            "Ich habe Durst.",
            "Ich habe einen Termin.",
            "Ich habe Kopfschmerzen."
          ],
          "correct": 2,
          "outcome": "Lukas erklärt seine Beschwerden.",
          "action": "talk",
          "item": "",
          "promptEn": "Lukas has a headache. What does he say?"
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
      },
      "introEn": "Lukas has a headache and needs an appointment."
    }
  ]
};
