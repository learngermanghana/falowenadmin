const normalize = value => String(value || "").normalize("NFC").toLowerCase();
export const isTravelDreamSong = ({title="",objectKey=""}={}) =>
  objectKey==="music/b1/day-01/Ein Traum geht nicht verloren.mp3" ||
  /^ein traum geht nicht verloren[.!]?$/u.test(normalize(title).trim());
const entries = [
 [/alten koffer/u,"einen alten Koffer","an old suitcase","suitcase"],
 [/reisebuch/u,"das Reisebuch","travel journal","book"],
 [/um die welt fahren/u,"um die Welt fahren","travel around the world","globe"],
 [/tr[aä]ume? (?:geht nicht|bleiben)|traum geht nicht(?: einfach)? verloren/u,"Ein Traum geht nicht verloren","A dream does not disappear","dream"],
 [/jahre (?:ziehen weiter|weiterziehen)/u,"Die Jahre ziehen weiter","The years go by","clock"],
 [/einen schritt/u,"einen Schritt machen","take a step","path"],
 [/noch nicht zu spät/u,"Es ist noch nicht zu spät","It is not too late","clock"],
 [/neue länder sehen/u,"neue Länder sehen","see new countries","globe"],
 [/großen wunsch/u,"der große Wunsch","the great wish","dream"],
 [/günstigen tickets/u,"günstige Tickets","affordable tickets","ticket"],
 [/reise noch weit entfernt/u,"weit entfernt sein","be a long way off","path"],
 [/geld zurück/u,"Geld zurücklegen","put money aside","savings"],
 [/reisen kostet/u,"Reisen kostet viel","Travelling costs a lot","savings"],
 [/lange warten/u,"lange warten müssen","have to wait a long time","clock"],
 [/näher an mein ziel/u,"näher an mein Ziel kommen","get closer to my goal","target"],
 [/würde gern nach wien/u,"Ich würde gern nach Wien reisen","I would like to travel to Vienna","vienna"],
 [/alten straßen/u,"durch die alten Straßen gehen","walk through the old streets","path"],
 [/neue menschen kennenlernen/u,"neue Menschen kennenlernen","meet new people","people"],
 [/andere kulturen verstehen/u,"andere Kulturen verstehen","understand other cultures","globe"],
 [/nach spanien/u,"nach Spanien fahren","travel to Spain","spain"],
 [/ans meer/u,"ans Meer fahren","go to the seaside","sea"],
 [/hätte ich schon früher angefangen/u,"Hätte ich früher angefangen …","If I had started earlier …","clock"],
 [/wäre ich vielleicht schon dort/u,"… wäre ich vielleicht schon dort","… I might already be there","target"],
 [/früher nur erträumt/u,"etwas erträumen","dream of something","dream"],
 [/wirklich wagen/u,"etwas wagen","dare to do something","target"],
 [/reise zu verschieben/u,"die Reise verschieben","postpone the trip","calendar"],
 [/neue wege gehen/u,"neue Wege gehen","take new paths","path"],
 [/plan auf dem tisch/u,"der Plan","the plan","book"],
 [/auf meiner liste/u,"auf meiner Liste","on my list","calendar"],
 [/neue worte/u,"neue Worte finden","find new words","book"],
 [/alten träume/u,"alte Träume","old dreams","dream"],
];
export function travelDreamVocabulary(line){
 const v=normalize(line);
 const match=entries.find(([pattern])=>pattern.test(v));
 return match?{de:match[1],en:match[2],icon:match[3],mode:/würde gern|hätte ich|wäre ich/u.test(v)?"Konjunktiv II":/obwohl|auch wenn|statt/u.test(v)?"Redemittel":"Wortschatz"}:null;
}
export function drawTravelDreamVocabulary(ctx,card,time,aspect){
 if(!card)return;
 ctx.save();
 // Positioned below the classroom title and above the optional lyric strip.
 ctx.fillStyle="rgba(15,36,52,.94)";ctx.fillRect(55,165,890,230);
 ctx.fillStyle="#f4c96d";ctx.fillRect(55,165,10,230);
 ctx.translate(500,210);ctx.scale(1/aspect,1);ctx.textAlign="center";
 ctx.fillStyle="#f4c96d";ctx.font="bold 26px sans-serif";ctx.fillText(card.mode,0,0,820*aspect);
 ctx.fillStyle="#fff";ctx.font="bold 43px sans-serif";ctx.fillText(card.de,0,64,820*aspect);
 ctx.fillStyle="#d9e8ee";ctx.font="30px sans-serif";ctx.fillText(card.en,0,120,820*aspect);
 ctx.restore();
}
