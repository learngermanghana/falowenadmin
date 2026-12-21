import { A2_DAY19_RECORDING_KEY } from '../utils/recordedLessonMusic.js';

// Teacher-approved untimed reading aid, aligned with the student song reference (#4290).
const rows = [
  {
    "de": "Ich wollte einen neuen Pulli.",
    "en": "I wanted a new sweater."
  },
  {
    "de": "Online oder im Laden?",
    "en": "Online or in the shop?"
  },
  {
    "de": "Ich ging lieber in den Laden,",
    "en": "I preferred to go to the shop,"
  },
  {
    "de": "denn dort konnte ich ihn anprobieren.",
    "en": "because I could try it on there."
  },
  {
    "de": "Blau oder grün, ich nahm Blau,",
    "en": "Blue or green? I chose blue,"
  },
  {
    "de": "denn der blaue Pulli stand mir gut.",
    "en": "because the blue sweater looked good on me."
  },
  {
    "de": "Bar oder mit Karte? Ich nahm die Karte,",
    "en": "Cash or card? I chose to pay by card,"
  },
  {
    "de": "denn ich hatte kein Bargeld dabei.",
    "en": "because I didn’t have any cash with me."
  },
  {
    "de": "Im Laden sah ich zwei Pullis.",
    "en": "I saw two sweaters in the shop."
  },
  {
    "de": "Ich nahm beide mit zur Kabine.",
    "en": "I took both to the fitting room."
  },
  {
    "de": "Der grüne war mir zu groß.",
    "en": "The green one was too big for me."
  },
  {
    "de": "Der blaue passte mir genau.",
    "en": "The blue one fit me perfectly."
  },
  {
    "de": "Ich ging mit ihm zur Kasse.",
    "en": "I took it to the checkout."
  },
  {
    "de": "Dort bezahlte ich mit Karte.",
    "en": "I paid by card there."
  },
  {
    "de": "Ich steckte ihn in meine Tasche.",
    "en": "I put it in my bag."
  },
  {
    "de": "Dann ging ich froh nach Hause.",
    "en": "Then I went home happy."
  },
  {
    "de": "Blau oder grün, ich nahm Blau,",
    "en": "Blue or green? I chose blue,"
  },
  {
    "de": "denn der blaue Pulli stand mir gut.",
    "en": "because the blue sweater looked good on me."
  },
  {
    "de": "Bar oder mit Karte? Ich nahm die Karte,",
    "en": "Cash or card? I chose to pay by card,"
  },
  {
    "de": "denn ich hatte kein Bargeld dabei.",
    "en": "because I didn’t have any cash with me."
  },
  {
    "de": "Zu Hause zog ich den Pulli an.",
    "en": "At home I put the sweater on."
  },
  {
    "de": "Er passte gut zu meiner Jeans.",
    "en": "It went well with my jeans."
  },
  {
    "de": "Ich sah mich im Spiegel an.",
    "en": "I looked at myself in the mirror."
  },
  {
    "de": "Der Einkauf hat sich gelohnt.",
    "en": "The purchase was worth it."
  },
  {
    "de": "Mein blauer Pulli, uh yoo.",
    "en": "My blue sweater, uh yoo."
  }
];
const pairedLines = Object.freeze(rows.map(line => Object.freeze(line)));

export const getA2Day19PulliLyricReference = (objectKey) =>
  objectKey === A2_DAY19_RECORDING_KEY ? pairedLines : null;
