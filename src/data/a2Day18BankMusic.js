// A2 Day 18 music and the private Banktelefonat are separate activities.
import { A2_DAY_18_MUSIC_RECORDING } from './curatedLessonMusic.js';

export const A2_DAY18_BANK_MUSIC = Object.freeze({
  ...A2_DAY_18_MUSIC_RECORDING,
  mediaType: 'music',
  studentPurpose: 'Höre „Ein neues Leben“. Warum braucht die Person ein Bankkonto?',
  teacherPurpose: 'Slide 2: Falowen Music aus Cloudflare R2. Slide 3: separates privates Banktelefonat mit fünf Richtig/Falsch-Fragen.',
  nextStep: 'Weiter zur eigenständigen Hören-Aufgabe: Banktelefonat mit Frau Weber. Das Musiklied ist unbewertet.',
});
