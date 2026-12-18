import { B1_DAY4_AUDIO_KEY } from "../data/b1Day4Listening.js";
import { B1_DAY3_AUDIO_KEY } from "../data/b1Day3Listening.js";

// Exact keys mirror the staff-only server classroom recording registry.
// Do not substitute a different workbook recording when a key is missing.
export const CLASSROOM_RECORDING_KEYS=Object.freeze({
  "A2-1": "a2/day-01/small-talk.mp3",
  "A2-17": "a2/day-17/apotheken-detektiv.mp3",
  "A2-26": "a2/day-26/gefuhle-beschreiben.mp3",
  "A2-28": "a2/day-28/uber-die-zukunft-sprechen.mp3",
  "SWAHILI-A1-15": "swahili/A1/day-15/swahili-a1-day-15-shughuli-za-kila-siku(1).mp3",
  "SWAHILI-A1-13": "swahili/A1/day-13/swahili-a1-day-13-kutaja-saa-na-shughuli-za-kila-siku.mp3",
  "SWAHILI-B1-28": "swahili/B1/day-28/swahili-listening kuntasa.mp3",
  "SWAHILI-B1-27": "swahili/B1/day-27/kuntunza.mp3",
  "SWAHILI-B1-26": "swahili/B1/day-26/swahili-listening matitizo.mp3",
  "B1-3": B1_DAY3_AUDIO_KEY,
  "B1-4": B1_DAY4_AUDIO_KEY,
  "B1-2": "b1/day-02/falowen-b1-hoeren-freunde-furs-leben.mp3",
  "B1-1": "b1/day-01/falowen-b1-hoeren-traumwelten.mp3",
  "B1-28": "b1/day-28/klimafreundlich-leben.mp3",
  "B1-27": "b1/day-27/umweltfreundlich-im-alltag.mp3",
  "B1-26": "a2/day-26/reiseprobleme-und-losungen.mp3",
  "A2-2": "a2/dat-02/personen-beschreiben.mp3",
  "A2-3": "a2/day-03/dinge-und-personen-vergleichen.mp3",
  "A2-4": "a2/day-04/wo-mochten-wir-uns-treffen.mp3",
  "A2-5": "a2/day-05/was-machst-du-in-deiner-freizeit.mp3",
  "A2-7": "a2/day-07/eine-wohnung-suchen.mp3",
  "A2-8": "a2/day-08/im-restaurant-bestellen-und-reagieren.mp3",
  "A2-9": "a2/day-09/urlaub.mp3",
  "A2-10": "a2/day-10/eine-stadt-entdecken-und-etwas-erleben.mp3",
  "A2-11": "a2/day-11/falowen-a2-hoeren-verkehrsmittel-vergleichen.mp3",
  "A2-12": "a2/day-12/falowen-a2-hoeren-mein-traumberuf.mp3",
  "A2-18": "a2/day-18/bank-telefonat.mp3",
  "A2-13": "a2/day-13/falowen-a2-hoeren-ein-vorstellungsgesprach.mp3",
  "A2-14": "a2/day-14/falowen-a2-hoeren-beruf-und-karriere.mp3",
  "A2-16": "a2/day-16/falowen-a2-hoeren-wohlbefinden-und-entspannung.mp3",
  "A2-15": "a2/day-15/falowen-a2-hoeren-mein-lieblingssport.mp3",
  "A2-20": "a2/day-20/reklamation-falsches-hemd.mp3",
  "A2-19": "a2/day-19/einkaufen-wo-und-wie.mp3",
  "A2-21": "a2/day-21/ein-wochenende-planen.mp3",
  "A2-23": "a2/day-23/wie-kommst-du-zur-schule-oder-zur-arbeit.mp3",
  "A2-24": "a2/day-24/einen-urlaub-planen.mp3",
  "A2-27": "a2/day-27/digitale-kommunikation.mp3",
  "A2-25": "a2/day-25/tagesablauf.mp3",
  "B1-25": "b1/day-25/online-shopping-verbraucherservice.mp3"
});
export function classroomRecordingPath(listening, swahili=false) {
  const level=swahili?"SWAHILI-"+listening?.level:listening?.level;
  const day=Number(listening?.day);
  if(!Number.isInteger(day)||!Object.hasOwn(CLASSROOM_RECORDING_KEYS,level+"-"+day)||CLASSROOM_RECORDING_KEYS[level+"-"+day]!==listening.audioKey)return "";
  return "https://www.falowen.app/api/course-media/classroom/"+level.toLowerCase()+"/"+day+"/audio-url";
}
