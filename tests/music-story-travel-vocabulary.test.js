import test from "node:test";
import assert from "node:assert/strict";
import { isTravelDreamSong, travelDreamVocabulary } from "../src/utils/musicTravelDreamVocabulary.js";
import { buildStoryPlan, resolveStoryBeat } from "../src/utils/musicStoryAnimation.js";
const title="Ein Traum geht nicht verloren";
test("B1 Day 1 recognizes travel vocabulary and conditional grammar",()=>{
 assert.ok(isTravelDreamSong({title}));
 assert.ok(!isTravelDreamSong({title:"Mein Tag"}));
 assert.equal(travelDreamVocabulary("Darin liegt mein Reisebuch von damals.").de,"das Reisebuch");
 assert.equal(travelDreamVocabulary("Ich lege jeden Monat Geld zurück,").de,"Geld zurücklegen");
 assert.equal(travelDreamVocabulary("Ich würde gern nach Wien reisen,").mode,"Konjunktiv II");
 assert.equal(travelDreamVocabulary("Hätte ich schon früher angefangen,").mode,"Konjunktiv II");
 assert.equal(travelDreamVocabulary("Oh, yeah…"),null);
});
test("Vocabulary follows the recorded lyric cues without changing established travel scenes",()=>{
 const lines=["Im Keller finde ich einen alten Koffer.","Wir suchen gemeinsam nach günstigen Tickets,","Ich würde gern nach Wien reisen,"];
 const [plan]=buildStoryPlan([{lines,start:0,lineCues:lines.map((_,i)=>({start:i*4,end:i*4+4}))}],{title});
 assert.equal(resolveStoryBeat(plan,2).key,"home");
 assert.equal(resolveStoryBeat(plan,5).travelVocabulary.de,"günstige Tickets");
 assert.equal(resolveStoryBeat(plan,9).key,"holiday");
 assert.equal(resolveStoryBeat(plan,9).travelVocabulary.mode,"Konjunktiv II");
 const [other]=buildStoryPlan([{lines,start:0,lineCues:lines.map((_,i)=>({start:i*4}))}],{title:"Andere Musik"});
 assert.equal(resolveStoryBeat(other,5).travelVocabulary,null);
});
