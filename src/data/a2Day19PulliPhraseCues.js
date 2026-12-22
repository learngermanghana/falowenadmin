import { A2_DAY19_RECORDING_KEY } from '../utils/recordedLessonMusic.js';

// Estimated bilingual phrase boundaries derived from the approved 116.376 s R2 MP3.
// SHA-256: def75521692b104ccca3758f6ce01bf488a5eec0c64b48c3d3bce50a980e9256
// Deliberately omit unresolved singing and ad-libs rather than filling the gaps.
const phraseCues = [
  {"start": 9.64, "end": 15.0, "de": "Ich wollte einen neuen Pulli. Online oder im Laden?", "en": "I wanted a new sweater. Online or in the shop?"},
  {"start": 15.0, "end": 20.6, "de": "Ich ging lieber in den Laden, denn dort konnte ich ihn anprobieren.", "en": "I preferred to go to the shop, because I could try it on there."},
  {"start": 20.6, "end": 25.84, "de": "Blau oder grün, ich nahm Blau, denn der blaue Pulli stand mir gut.", "en": "Blue or green? I chose blue, because the blue sweater looked good on me."},
  {"start": 25.84, "end": 28.98, "de": "Bar oder mit Karte? Ich nahm die Karte,", "en": "Cash or card? I chose to pay by card,"},
  {"start": 28.98, "end": 32.16, "de": "denn ich hatte kein Bargeld dabei.", "en": "because I didn’t have any cash with me."},
  {"start": 32.16, "end": 34.26, "de": "Im Laden sah ich zwei Pullis.", "en": "I saw two sweaters in the shop."},
  {"start": 34.26, "end": 37.18, "de": "Ich nahm beide mit zur Kabine.", "en": "I took both to the fitting room."},
  {"start": 37.18, "end": 39.86, "de": "Der grüne war mir zu groß.", "en": "The green one was too big for me."},
  {"start": 39.86, "end": 42.58, "de": "Der blaue passte mir genau.", "en": "The blue one fit me perfectly."},
  {"start": 42.58, "end": 44.94, "de": "Ich ging mit ihm zur Kasse.", "en": "I took it to the checkout."},
  {"start": 44.94, "end": 47.5, "de": "Dort bezahlte ich mit Karte.", "en": "I paid by card there."},
  {"start": 47.5, "end": 50.3, "de": "Ich steckte ihn in meine Tasche.", "en": "I put it in my bag."},
  {"start": 50.3, "end": 52.62, "de": "Dann ging ich froh nach Hause.", "en": "Then I went home happy."},
  {"start": 52.62, "end": 57.9, "de": "Blau oder grün, ich nahm Blau, denn der blaue Pulli stand mir gut.", "en": "Blue or green? I chose blue, because the blue sweater looked good on me."},
  {"start": 57.9, "end": 60.9, "de": "Bar oder mit Karte? Ich nahm die Karte,", "en": "Cash or card? I chose to pay by card,"},
  {"start": 60.9, "end": 63.88, "de": "denn ich hatte kein Bargeld dabei.", "en": "because I didn’t have any cash with me."},
  {"start": 63.88, "end": 66.64, "de": "Zu Hause zog ich den Pulli an.", "en": "At home I put the sweater on."},
  {"start": 66.64, "end": 69.66, "de": "Er passte gut zu meiner Jeans.", "en": "It went well with my jeans."},
  {"start": 69.66, "end": 71.98, "de": "Ich sah mich im Spiegel an.", "en": "I looked at myself in the mirror."},
  {"start": 71.98, "end": 74.22, "de": "Der Einkauf hat sich gelohnt.", "en": "The purchase was worth it."},
  {"start": 74.22, "end": 75.38, "de": "Mein blauer Pulli.", "en": "My blue sweater."},
  {"start": 86.12, "end": 89.1, "de": "… ich zog den Pulli an.", "en": "… I put the sweater on."},
  {"start": 89.1, "end": 91.66, "de": "Denn der Wind war stark.", "en": "Because the wind was strong."},
  {"start": 91.66, "end": 95.2, "de": "So ging ich dann nach Haus.", "en": "So then I went home."},
  {"start": 95.2, "end": 100.64, "de": "Blau oder grün, ich nahm Blau, denn der blaue Pulli stand mir gut.", "en": "Blue or green? I chose blue, because the blue sweater looked good on me."},
  {"start": 100.64, "end": 103.66, "de": "Bar oder mit Karte? Ich nahm die Karte,", "en": "Cash or card? I chose to pay by card,"},
  {"start": 103.66, "end": 106.28, "de": "denn ich hatte kein Bargeld dabei.", "en": "because I didn’t have any cash with me."},
  {"start": 106.28, "end": 107.0, "de": "Mein blauer Pulli.", "en": "My blue sweater."}
];

export function getA2Day19PulliPhraseCues(objectKey, duration) {
  // Allow for small encoder/decoder reporting differences. Do not use these
  // timings if the media at the key reports a different recording length.
  return objectKey === A2_DAY19_RECORDING_KEY && Math.abs(duration - 116.376) <= 0.25
    ? phraseCues : null;
}

// The standard classroom quiz can reuse the continuous, understood section
// without including the later sections with unclear or partial phrases.
export function getA2Day19PulliQuizPack(objectKey, duration) {
  const recognized = getA2Day19PulliPhraseCues(objectKey, duration)?.filter(cue => cue.end <= 74.22);
  if (!recognized?.length) return null;
  return {
    objectKey,
    timingStatus: 'estimated',
    lyrics: recognized.map(cue => cue.de).join('\n'),
    cues: recognized.map(({start, end, de}) => ({start, end, text: de})),
  };
}
