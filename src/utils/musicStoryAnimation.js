import { places } from "./musicPlaces.js";
import { isGreetingSong, greetingBeat, drawGreetingStory } from "./musicGreetingStory.js";
import { isInterviewSong, interviewStep, drawInterviewStory } from "./musicInterviewStory.js";
import { friendSongKey } from "./musicFriendGrammar.js";
import { isRadZugTrack, transportBeat, illustrativeTransportBeat, drawRadZug } from "./musicRadZugStory.js";
import { isWeatherAppointmentSong, weatherAppointmentStep, drawWeatherAppointment } from "./musicWeatherAppointmentStory.js";
import { isObjectSearchSong, objectSearchStep, drawObjectSearchRoom } from "./musicObjectSearchStory.js";
import { directionRouteStep, drawDirectionsTown, isDirectionsSong } from "./musicDirectionsStory.js";
import { isDogCasesSong, dogCasesStep, drawDogCasesGarden } from "./musicDogCasesStory.js";
import { drawIllustratedActor } from "./musicCharacterRig.js";
import { vocabularyAction } from "./musicExtraVocabulary.js";
import { drawVocabularyProps, shoppingBeat, vocabularyProps, vocabularyLabels } from "./musicVocabularyProps.js";
import { backgroundId, paintLessonPlace } from "./musicAnimationBackgrounds.js";
// Local, deterministic scene matching. No network, generated images or paid services.
export const STORY_SCENES = {
  bedroom:places.bedroom,
  greetings:"Greetings / A1 Day 1", interview:"Job interview / A2 Day 13", friendGrammar:"Mein Bester Freund / grammar", dogCases:"Garden / dog and ball", radZug:"Bike / train journey", weatherAppointment:"Weather / appointments", homeSearch:"Home / object search", directions:"City directions / public signs", football:"Football / park", abstract:"Abstract / symbolic", transport:"Transport / commute", station:"Station / waiting", bank:"Bank / card payment", city:"City / housing", research:"Research / information", civic:"Public meeting / participation", community:"Neighborhood / teamwork", stage:"Theater / performance", technology:"Technology / digital life",
  home:"Home / furniture", family:"Family / relationships", school:"School / learning",
  work:"Work / office", restaurant:"Restaurant", market:"Market / shopping", bakery:"Bakery", supermarket:"Supermarket", pharmacy:"Pharmacy",
  beach:"Beach / seaside", holiday:"Holiday / hotel", museum:"Museum / gallery",
  health:"Health / hospital", nature:"Nature / environment", world:"Culture / world"
};
export const STORY_ACTIONS = {idle:"Stand",walk:"Walk",dance:"Dance",duet:"Duet · dance together",call:"Phone call",eat:"Eat",drink:"Drink",work:"Work / study",talk:"Talk",wait:"Wait",sit:"Sit",rest:"Rest",ride:"Ride",headache:"Feel unwell",examine:"Examination",read:"Read",write:"Write",greet:"Greet / wave",throw:"Throw",pickup:"Pick up",search:"Search", "open-door":"Open door",carry:"Carry",give:"Give",look:"Look",buy:"Buy",cycle:"Cycle",run:"Run"};
const retailScenes = new Set(["market", "bakery", "supermarket", "pharmacy"]);
const terms = {
  bakery: /(?:^|[^\p{L}])(?:bäckerei(?:en)?|baeckerei(?:en)?|duka la mikate)(?![\p{L}])/u,
  supermarket: /\b(?:supermarkt|supermärkte[n]?|duka kubwa|maduka makubwa)\b/u,
  pharmacy: /\b(?:apotheke[n]?|duka la dawa|mfamasia|wafamasia|famasia)\b/u,
  museum: /\b(?:museum|museen|kunstgalerie[n]?|kunstausstellung(?:en)?|makumbusho|maonyesho ya sanaa)\b/u,
  beach: /\b(?:strand(?:bad|urlaub|korb|spaziergang)?|strände[n]?|am meer|sandstrand|sonnenschirm[e]?|ufukweni|ufukwe|pwani)\b/u,
  holiday: /\b(?:urlaub(?:sreise|sort|stag[e]?)?|ferien(?:wohnung)?|hotel[s]?|sommerferien|hoteli|likizo|utalii|watalii)\b/u,
  football:/\b(fußball|fussball|football|chelsea|manchester|lieblingssport|tor(?:e|en)?|mpira wa miguu)\b/u,
  station:/\b(bahnhof\w*|bahnhöfe[n]?|fahrkarte[n]?|haltestelle\w*|verspät\w*|warten|station|kituoni|kituo cha basi|kituo cha treni|kituo|kusubiri|ninasubiri|inasubiri)\b/u,
  transport:/\b(zug|züge|bahn|bus\w*|fahr\w*|auto\w*|reise\w*|verkehr|train|treni|gari|magari|safari|barabara|basi|mabasi|nauli|usafiri|safarini|viwanja vya ndege)\b/u,
  produce: /(?:^|[^\p{L}])(?:apfel|äpfel[n]?|gemüse|obst|karotte[n]?|möhr[e]n?|tomate[n]?|kartoffel[n]?)(?![\p{L}])/u,
  home:/\b(zimmer|wohnung\w*|haus|hause|heim|häuser|möbel|bett\w*|schrank\w*|sofa|tisch\w*|nyumba|chumba|kitanda|meza|samani|vyumba|nyumbani|sebuleni|makazi|mwenye nyumba|kupanga nyumba|shughuli za kila siku)\b/u,
  family:/\b(familie\w*|mutter|vater|freund(?:e|en|es|s|in|innen)?|liebe|kind\w*|familia|rafiki|marafiki|mama|baba|watoto|upendo|ndugu|uhusiano|mahusiano|mazungumzo mafupi|utambulisho|salamu|kuelezea watu|kulinganisha vitu na watu|kuelezea hisia)\b/u,
  school:/\b(schule\w*|lernen|lerne|unterricht|stud\w*|prüfung\w*|buch|bücher|shule|kusoma|nasoma|wanafunzi|mwalimu|kitabu|vitabu|shuleni|darasa|darasani|elimu|mtihani|mitihani|kujifunza|kalenda|ratiba ya kila siku|namba na umri|saa na siku)\b/u,
  work:/\b(arbeit\w*|beruf\w*|büro|kolleg\w*|vorstellungsgespräch|job\w*|kazi|ofisi|mfanyakazi|wafanyakazi|mahojiano|usaili|wasifu|ajira|taaluma|kazini|mafunzo kazini|meneja|sifa za kitaaluma)\b/u,
  restaurant:/\b(restaurant\w*|kellner\w*|speisekarte|menü|bestell\w*|getränk\w*|essen|küche|mgahawa\w*|mkahawa|mkahawani|mhudumu|orodha ya chakula|menyu|chakula|kupika|mpishi|water|wasser|wein|saft)\b/u,
  bank:/\b(bank\w*|bankkarte|ec-karte|debitkarte|kreditkarte|konto|geldautomat|pin|überweis\w*|bezahlen|bezahl\w*|karte funktioniert|karte geht nicht|banku|benki|akaunti|kadi ya benki|kadi ya malipo)\b/u,
  city:/\b(stadt\w*|viertel\w*|nachbarschaft|straße[n]?|strasse[n]?|wohnblock|altbau|neubau|gebäude|stadtentwicklung|ländlich|mji|miji|mjini|kijijini|jijini)\b/u,
  civic:/\b(demokratie|gemeinderat|mitbestimmung|stimmzettel|wahl\w*|abstimmung|versammlung|sitzung|teilhabe|verwaltung|formular|amt|bürger\w*|tagesordnung|ushiriki wa raia|huduma za umma|mkutano wa hadhara|serikali ya mtaa|fomu|kupiga kura)\b/u,
  research:/\b(studie[n]?|forschung|forscher\w*|quelle[n]?|bericht\w*|daten|these[n]?|beweis\w*|erkenntnis|information\w*|nachrichten|medien|statistik|messwert\w*|deutung\w*|utafiti|takwimu|ushahidi|ripoti|uvumbuzi|taarifa potofu|vyombo vya habari|sayansi)\b/u,
  community:/\b(nachbar\w*|zusammenhalt|ehrenamt|engagement|gemeinschaft|team\w*|fähigkeit\w*|generation\w*|integration|beziehung\w*|hilfe|zusammenarbeit|ushirikiano|kujitolea|jamii|majirani|uhamiaji|timu|usawa wa kijamii|tungependa kukutana wapi)\b/u,
  stage:/\b(theater\w*|vorhang|applaus|konzert\w*|publikum|bühne|saal\w*|sängerin|sänger|filamu|tamthilia|ukumbi wa michezo|hadhira|burudani)\b/u,
  technology:/\b(algorithm\w*|bildschirm\w*|digital\w*|gerät\w*|maschine[n]?|technik\w*|app[s]?|netz\w*|automatisierung|roboter\w*|strom|verbindung|system\w*|ki|teknolojia|kidijitali|skrini|faragha|kompyuta|barua pepe|mitandao ya kijamii|mkutano wa video|nenosiri|nishati ya jua)\b/u,
  market:/\b(einkauf\w*|markt\w*|supermarkt\w*|kaufen|preis\w*|geld|paket\w*|karton\w*|konsum\w*|soko\w*|duka\w*|kununua|bei|matunda|pesa|ununuzi|risiti|punguzo|bidhaa|biashara|shilingi|kuwasilisha malalamiko|matumizi ya fedha)\b/u,
  health:/\b(arzt|ärzt\w*|termin|praxis|fieber|krankenhaus|krank\w*|apotheke\w*|gesund\w*|hospitali|daktari|afya|dawa|wagonjwa|hospitalini|kliniki|mgonjwa|homa|kikohozi)\b/u,
  nature:/(?<![\p{L}\p{N}])(?:umwelt|natur|wald|bäum\w*|klima|meer|fluss|bach|wasserfall|ufer|wandern|wiesen|landschaft|recycling|nachhaltig\w*|grün\w*|verpackung\w*|reparatur|mazingira|miti|msitu|bahari|mto|hali ya hewa|tabianchi|taka|takataka|kilimo|bustani|bustanini|mboji|nishati|uchafuzi|uendelevu|shughuli za mwisho wa wiki)(?![\p{L}\p{N}])/u,
  world:/\b(kultur\w*|identität\w*|mehrsprach\w*|globalisierung|welt|sprache\w*|herkunft|utamaduni|dunia|lugha|ataifa|mataifa|historia|fasihi|urithi|mila|sherehe za jadi|kimataifa)\b/u
};
function match(text){
  const value=String(text||"").normalize("NFC").toLowerCase();
  // Whole-word matches, with explicitly permitted suffixes for German inflections.
  if (/\bbank\b.*\b(?:fluss|ufer|park|wiese)\b/u.test(value)) return "community";
  if (/\bquelle\b.*\b(?:bach|fluss|wasser|wald)\b/u.test(value)) return "nature";
  // Specific Kiswahili topics take precedence over words shared with other scenes.
  if (/\bafya ya jamii\b/u.test(value)) return "health";
  if (/\bteknolojia kazini\b/u.test(value)) return "technology";
  if (/\butambulisho wa kitamaduni\b/u.test(value)) return "world";
  const key = Object.keys(terms).find(key => terms[key].test(value));
  return key === "produce" ? "market" : key || "";
}
function routineTime(line) {
  const text=line.toLowerCase();
  if(text.startsWith("ni saa mbili na dakika") || text.startsWith("arobaini na tano"))return "8:45";
  if(text.trim()==="saa kumi na moja")return "5:20";
  const hours={"kumi na mbili":6,"kumi na moja":5,kumi:4,moja:7,mbili:8,tatu:9,nne:10,saba:1,tisa:3};
  const hour=text.match(/^saa (kumi na mbili|kumi na moja|kumi|moja|mbili|tatu|nne|saba|tisa)\b/)?.[1];
  if(!hour) return text.startsWith("na dakika ishirini") ? "5:20" : "";
  if(text.includes("kasorobo"))return (hours[hour]-1)+":45";
  return hours[hour]+(text.includes("na nusu")?":30":text.includes("na robo")?":15":text.includes("dakika kumi")?":10":":00");
}

// Recording-specific cues shared by teaching playback and Studio exports.
function lessonChoreography(title, objectKey) {
  const name = String(title).trim().toLowerCase();
  if (objectKey === "swahili/music/A1/day-13/Tunasoma Saa Pamoja.mp3.mpeg" || name === "tunasoma saa pamoja") {
    return {opening:"school", clock:true, rules:[
      [/habari gani/, "school", "greet"],
      [/tunaimba|tunasoma saa|shughuli za kila siku/, "stage", "duet"],
      [/saa ngapi|asubuhi mpaka|na robo.*nusu|dakika (kumi na tano|thelathini)|arobaini|ni saa mbili/, "school", "talk"],
      [/kumi na mbili asubuhi|ninaamka|mazoezi|ninaanza siku/, "bedroom", "dance"],
      [/ninanawa|ninaoga|ninavaa|kuswaki|ninaswaki/, "home", "idle"],
      [/kiamsha|ninakula/, "home", "eat"],
      [/kwenda shule|ninarudi/, "city", "walk"],
      [/tunaandika|kuandika/, "school", "write"],
      [/masomo|saa mbili asubuhi|tunajifunza/, "school", "work"],
      [/tunapumzika|tunazungumza|tunafurahi|saba mchana/, "community", "talk"],
      [/familia/, "family", "talk"],
      [/ninacheza/, "nature", "dance"],
      [/kitabu/, "home", "read"],
      [/ninalala|usiku mwema|siku yangu imekwisha|saa tatu usiku/, "bedroom", "rest"],
      [/ninapumzika/, "home", "rest"]
    ]};
  }
  if (objectKey === "music/b1/day-03/Träume warten auf mich.mp3" || name === "wo ein wille ist") {
    return {opening:"school", rules:[
      [/großen traum|von vorne/, "school", "write"],
      [/glaubten|kopf nicht hängen/, "school", "talk"],
      [/wo ein wille|im wege|höhen|schatten|weg fand/, "nature", "walk"],
      [/gebe nicht auf|träume warten/, "stage", "duet"],
      [/schliefen/, "bedroom", "rest"],
      [/zähne|zweifel|selbst in die hand/, "work", "work"],
      [/zeiten zu warten/, "city", "wait"]
    ]};
  }
}

export function chooseStoryScene({line="",screen="",title="",topic="",override="auto",objectKey=""}={}){
  if(override!=="auto" && Object.hasOwn(STORY_SCENES,override))return override;
  const choreography=lessonChoreography(title,objectKey);
  if(choreography)return choreography.opening;
  const named=String(title||"").normalize("NFC").toLowerCase();
  if(/\bein abend zu zweit\b/u.test(named))return "restaurant";
  if(/\bdie karte funktioniert nicht\b/u.test(named))return "bank";
  if(/\bfahrrad zur schule\b/u.test(named))return "radZug";
  if(objectKey===friendSongKey)return "friendGrammar";
  if(isGreetingSong({title,objectKey}))return "greetings";
  if(/\bdie bank am fluss\b/u.test(named))return "community";
  if(/\bzwischen stadt und land\b|\bdie stadt aus schichten\b/u.test(named))return "city";
  if(/\bwir gewinnen zusammen\b|\ban einem gemeinsamen tisch\b|\bdie hände am samstag\b|\bdas band im treppenhaus\b|\bwas bleibt, wenn wir gehen\b/u.test(named))return "community";
  if(/\bein umweg zum ziel\b|\bdie rechnung der landschaft\b|\bmorgen etwas grüner\b/u.test(named))return "nature";
  if(/\bhand in hand am rhein\b/u.test(named))return "nature";
  if(/\bnach dem letzten applaus\b/u.test(named))return "stage";
  if(/\bdie stimmen im saal\b|\bdie andere seite der tür\b|\bdas fenster im amt\b/u.test(named))return "civic";
  if(/\bwas die studie nicht sagt\b|\bdie quelle mit\b/u.test(named))return "research";
  if(/\bder wunsch im algorithmus\b|\bdie skizze von morgen\b|\bwenn das licht ausgeht\b|\bim schatten der maschine\b/u.test(named))return "technology";
  if(/\bdie brücke im plan\b|\bder zug fährt nicht\b/u.test(named))return "transport";
  if(/\bnicht noch ein karton\b|\bdas paket kam nicht an\b/u.test(named))return "market";
  if(/\bmein erster kleiner erfolg\b|\bvor der prüfung\b|\bdas offene heft\b/u.test(named))return "school";
  if(/\bdie stimme in der leitung\b/u.test(named))return "health";
  return isInterviewSong({title,objectKey})?"interview":isDogCasesSong({title,objectKey})?"dogCases":isRadZugTrack({title})?"radZug":isWeatherAppointmentSong({title,topic})?"weatherAppointment":isObjectSearchSong({title,topic})?"homeSearch":isDirectionsSong({title,topic})?"directions":match(line)||match(screen)||match(title)||match(topic)||"abstract";
}
export function storyTempo(genre=""){
  const g=String(genre).toLowerCase();
  return /trap|hip.hop/.test(g)?1.35:/amapiano|afrobeat|afropop|afro.pop|pop/.test(g)?1.2:/palm|acoustic|soul/.test(g)?.65:1;
}
export const STORY_CHARACTERS={
  amber:{skin:"#a66b48",shirt:"#e9af53",hair:"#29212c"},
  teal:{skin:"#754b37",shirt:"#55b9b2",hair:"#252329"},
  violet:{skin:"#bd8864",shirt:"#a595da",hair:"#382632"},
  kwame:{name:"Kwame",skin:"#875338",shirt:"#e9af53",hair:"#27232a",style:"short"},
  ama:{name:"Ama",skin:"#9b6246",shirt:"#cb788a",hair:"#30212b",style:"braids"},
  jonas:{name:"Jonas Müller",skin:"#9f6744",shirt:"#267675",hair:"#211c27",style:"curls"},
  leila:{name:"Leila",skin:"#bb7755",shirt:"#7554a3",hair:"#241d30",style:"bob"},
  emma:{name:"Emma Schneider",skin:"#d99a74",shirt:"#b83e60",hair:"#492736",style:"ponytail"},
  lukas:{name:"Lukas Weber",skin:"#e5b394",shirt:"#688ebd",hair:"#68452e",style:"swept"},
  amina:{name:"Amina",skin:"#704733",shirt:"#55b9b2",hair:"#252329",style:"bun"}
};
export function musicLead(title="",language="de"){
  if(language==="sw")return "kwame";
  return /\b(?:emma|die bank anrufen)\b/i.test(title) ? "emma" : "lukas";
}
export function musicPartner(lead){
  return ({jonas:"leila",leila:"jonas",lukas:"emma",emma:"lukas",kwame:"ama",ama:"kwame",amina:"kwame"})[lead] || "amina";
}
export function storyAction(text=""){
  const v=String(text).toLowerCase();
  const rules=[
    ["duet",/\b(?:wir tanzen (?:zusammen|zu zweit)|komm,? wir tanzen|tuna(?:cheza|imba) pamoja)\b/u],
    ["call",/telefon|anruf|anrufen|ruf\w*.*\ban\b|nampigia|\b(?:kupiga|ninapiga|anapiga|alipiga|tunapiga) simu\b/u],
    ["give",/bezahl\w*|\b(?:kulipa|ninalipa|nalipa|tunalipa|nimelipa)\b|\bzahl(?:e|en|st|t)\b|\b(bar|mit karte|stimmzettel|stimm\w* ab|kreuz.*stimmzettel)\b/u],
    ["cycle",/fahr\w*.*\b(?:rad|fahrrad|baiskeli)\b/u],
    ["talk",/bestell\w*|\b(?:kuagiza|ninaagiza|tunaagiza|tunajadili|kujadili|ninajadili|kueleza|ninaeleza)\b|möchte gern|ich hätte gern|diskut\w*|argumentier\w*|erklär\w*|präsentier\w*|vortrag|erzäh\w*|hör\w* zu/u],
    ["examine",/untersuch\w*|abhör\w*|chunguz\w*/u],
    ["headache",/kopf.*weh|kopfschmerz|hals.*weh|fieber|kichwa.*um\w*|homa/u],
    ["ride",/\b(bus|zug|treni|basi)\b/u],
    ["eat",/\b(ess\w*|kula|nakula|ninakula|tunakula|anakula)\b/u],
    ["read",/\b(lese\w*|liest|gelesen)\b|(?:nasoma|kusoma).*\b(?:kitabu|vitabu)\b/u],
    ["write",/\b(schreib\w*|geschrieben|kuandika|ninaandika|niliandika|tunaandika|ninaziandika|kujaza|ninajaza)\b/u],
    ["greet",/\b(wink\w*|begrüß\w*|salim\w*|ninasalimia|hallo|guten morgen|guten tag|guten abend|grüß dich|salamu|shikamoo|marahaba|hujambo|hamjambo|habari za (?:asubuhi|mchana|jioni)|tunasalimiana)\b/u],
    ["rest",/ausruh|ruhe|schlaf|bett|pumzik|lala|kitanda/u],
    ["drink",/trink|tee|kunywa|chai/u],
    ["sit",/\b(sitz\w*|setzen|kukaa|nimekaa|nakaa)\b/u],
    ["walk",/\b(geh\w*|lauf\w*|spazier\w*|kwenda|naenda|kutembea|natemb[eé]a)\b/u],
    ["dance",/\b(tanz\w*|tanzen|kucheza|nacheza)\b/u],
    ["talk",/\b(sprich\w*|sprech\w*|rede\w*|zungumza\w*|kuongea|naongea)\b/u],
    ["work",/\b(arbeit\w*|lern\w*|reparier\w*|umschul\w*|konzentrier\w*|prüf\w*|kusoma|nasoma|kufanya kazi)\b/u],
    ["wait",/\b(wart\w*|kusubiri|ninasubiri|tunasubiri)\b/u],
    ["call",/\bsimu\b/u]
  ];
  return rules.find(([,rule])=>rule.test(v))?.[0]||vocabularyAction(v)||"idle";
}
export function storyMood(text=""){
  const v=String(text).toLowerCase();
  return /krank|fieber|kopf tut weh|mgonjwa|homa|geht es nicht gut|nicht gut/u.test(v)?"sick":/sorge|angst|wasiwasi/u.test(v)?"worried":/traurig|huzuni|weinen|kulia/u.test(v)?"sad":/glücklich|fröhlich|furaha|tabasamu|geht es gut|mir geht es gut/u.test(v)?"happy":/ruhe|pumzik/u.test(v)?"relaxed":"neutral";
}
// Location changes are tied to explicit lyric content, never to individual visemes.
function explicitLocation(line,appointment,travelDream){
  const text=String(line||"").normalize("NFC").toLowerCase();
  if(appointment){
    if(/untersuch|arzt.*(frag|sag|hör|nimmt)|praxis|sprechstunde|daktari.*chunguz/u.test(text))return "health";
    if(/\b(bus|zug|bahn|basi|treni)\b/u.test(text))return "transport";
    if(/krank|fieber|kopf|hals|ruhe|bett|tee|telefon|anruf|ruf\w*.*\ban\b|zu hause|nach hause|mgonjwa|homa|kitanda|chai/u.test(text))return "home";
    // Asking for an appointment is not evidence that the patient is already at the clinic.
    return "";
  }
  if (travelDream) {
    if (/im keller|mein reisebuch|geld zurück|reisen kostet|plan auf dem tisch|auf meiner liste/u.test(text)) return "home";
    if (/\btickets\b/u.test(text)) return "station";
    if (/reise noch weit entfernt/u.test(text)) return "";
    if (/ans meer/u.test(text)) return "beach";
    if (/nach wien reisen|nach spanien|alte[n]? straßen|neue länder/u.test(text)) return "holiday";
    if (/andere kulturen/u.test(text)) return "world";
  }
  return match(text);
}
export function buildStoryPlan(scenes,{title="",topic="",overrides={},actions={},objectKey=""}={}){
  const choreography=lessonChoreography(title,objectKey);
  const repeated=new Map();
  let lastLocation="", interviewLocation="prepare";
  let greetingState, routePosition, searchState, weatherState, dogState, transportState="bike";
  const greetingSong=isGreetingSong({title,objectKey});
  const interviewSong=isInterviewSong({title,objectKey});
  const friendGrammar=objectKey===friendSongKey;
  const dogCases=isDogCasesSong({title,objectKey});
  const radZug=isRadZugTrack({title,objectKey});
  const weatherAppointment=isWeatherAppointmentSong({title,topic,objectKey});
  const objectSearch=isObjectSearchSong({title,topic,objectKey});
  const directions=isDirectionsSong({title,topic,objectKey});
  const appointment=/ich brauche einen termin/i.test(title);
  const travelDream=objectKey==="music/b1/day-01/Ein Traum geht nicht verloren.mp3";
  return scenes.map((scene,index)=>{
    const screen=scene.lines.join(" ");
    const signature=screen.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
    const override=overrides[index];
    const manual=override&&override!=="auto"&&Object.hasOwn(STORY_SCENES,override);
    const firstExplicit=scene.lines.map(line=>explicitLocation(line,appointment,travelDream)).find(Boolean);
    const automatic=choreography?.opening || (greetingSong?"greetings":interviewSong?"interview":friendGrammar?"friendGrammar":dogCases?"dogCases":radZug?"radZug":weatherAppointment?"weatherAppointment":objectSearch?"homeSearch":directions?"directions":repeated.get(signature)||firstExplicit||lastLocation||chooseStoryScene({screen,title,topic}));
    repeated.set(signature,automatic);
    let location=manual?override:(lastLocation||automatic);
    const beats=scene.lines.map((line,i)=>{
      const rule=choreography?.rules.find(([pattern])=>pattern.test(line.toLowerCase()));
      const next=explicitLocation(line,appointment,travelDream);
      const contextualMarket = next === "market" && !/\b(?:wochen)?markt\b/iu.test(line);
      if (manual) location=override;
      else if (choreography) location=rule?.[1] || location;
      else if (greetingSong) location="greetings";
      else if (interviewSong) location="interview";
      else if (friendGrammar) location="friendGrammar";
      else if (dogCases) location="dogCases";
      else if (radZug) location="radZug";
      else if (weatherAppointment) location="weatherAppointment";
      else if (objectSearch) location="homeSearch";
      else if (directions) location="directions";
      else if (next && !(retailScenes.has(location) && contextualMarket)) location=next;
      const shopping = retailScenes.has(location) ? shoppingBeat(line) : "";
      const cue=scene.lineCues?.[i];
      const explicitAction=Object.hasOwn(STORY_ACTIONS,actions[index]);
      let selected=explicitAction?actions[index]:(rule?.[2] || storyAction(line));
      // The duet renderer owns the whole stage. Keep automatic dancing in the chosen location.
      if(manual && location!=="stage" && !explicitAction && selected==="duet")selected="dance";
      const route=location==="directions"?directionRouteStep(line,routePosition):undefined;
      if(route)routePosition=route.to;
      const search=location==="homeSearch"?objectSearchStep(line,searchState):undefined;
      if(search)searchState=search.after;
      const weather=location==="weatherAppointment"?weatherAppointmentStep(line,weatherState):undefined;
      if(weather)weatherState=weather.after;
      const greeting=location==="greetings"?greetingBeat(line,greetingState):undefined;
      if(greeting)greetingState=greeting;
      const dog=location==="dogCases"?dogCasesStep(line,dogState):undefined;
      if(dog)dogState=dog.after;
      const journey=location==="radZug"?transportBeat(line,transportState):undefined;
      if(journey)transportState=journey;
      const interview=location==="interview"?interviewStep(line,interviewLocation):undefined;
      if(interview)interviewLocation=interview.stage;
      const labels=vocabularyLabels(line);
      const props=vocabularyProps(line);
      const time=choreography?.clock && routineTime(line);
      if(time){
        labels.clock=time;
        if(!props.includes("clock"))props.unshift("clock");
      }
      return {key:selected==="duet"?"stage":location,greeting,interview,start:Number.isFinite(cue?.start)?cue.start:(i===0?scene.start:null),end:cue?.end??scene.lineCues?.[i+1]?.start,action:selected,mood:storyMood(line),props,labels,shopping,route,search,weather,journey,dog};
    });
    lastLocation=location;
    return {key:manual?override:automatic,start:scene.start,beats,objectKey};
  });
}
// Hold a beat across silent gaps; change scenery only at a recorded line start.
export function resolveStoryBeat(planEntry,time){
  if(!planEntry)return {key:"abstract",start:0,action:"idle",mood:"neutral"};
  const beats=planEntry.beats||[];
  let beat=null;
  for(const candidate of beats)if(Number.isFinite(candidate.start)&&candidate.start<=time)beat=candidate;
  return beat||{key:planEntry.key,start:planEntry.start,action:"idle",mood:"neutral",props:planEntry.props,labels:planEntry.labels};
}
export function chooseStoryCamera({override="auto", hasVocal=false, hasMouthCue=false}={}){
  if (["wide","medium","close"].includes(override)) return override;
  return hasVocal ? (hasMouthCue ? "close" : "medium") : "wide";
}
export function storyAtmosphere(text=""){
 const v=String(text).toLowerCase();
 return {rain:/regen|regnet|mvua/u.test(v),night:/nachts|nacht|abends|jioni|usiku/u.test(v)};
}
export function drawStoryScene(ctx,key,time,genre="",options={}){
  const {width:w,height:h}=ctx.canvas;
  const t=Math.max(0,time)*storyTempo(genre);
  const danceTime=Number.isFinite(options.pulse)?options.pulse*Math.PI/5:t;
  const style=/palm|highlife/i.test(genre)?"highlife":/afro|amapiano/i.test(genre)?"afro":"pop";
  const elapsed=Math.max(0,time-(options.beatStart||0));
  const traveling=["walk","run"].includes(options.action);
  const travel=traveling?Math.tanh(elapsed*(options.action==="run"?1.1:.58)):0;
  ctx.save();ctx.scale(w/1000,h/1000);
  // Keep the camera fixed within a shot. Character and environmental animation
  // still use t, but mouth cues must never cause visible reframing or drift.
  const zoom=1.02;ctx.translate(500,500);ctx.scale(zoom,zoom);ctx.translate(-500,-500);
  if(options.action==="duet"){
    drawDuet(ctx,w/h,danceTime,options,style);
    ctx.restore();
    return;
  }
  const backdrop=(id,dim)=>paintLessonPlace(ctx,options.backgrounds,id,time,dim);
  if(key==="greetings"){
    const aspect=w/h;
    drawGreetingStory(ctx,options.greeting,time,aspect,(x,y,action,who,mood)=>{
      const character=STORY_CHARACTERS[who==="mia"?"ama":who==="ben"?(options.character==="lukas"?"jonas":"lukas"):(options.character||"kwame")]||STORY_CHARACTERS.kwame;
      const fit=Math.min(1.05,aspect*1.7);
      ctx.save();ctx.translate(x,y);ctx.scale(fit/aspect,fit);
      drawIllustratedActor(ctx,character,{time:t,action,mood:mood||"neutral",mouthShape:"X"});
      ctx.restore();
    },backdrop);ctx.restore();return;
  }
  if(key==="interview"){
    const aspect=w/h, lead=STORY_CHARACTERS[options.character]||STORY_CHARACTERS.kwame;
    const partner=STORY_CHARACTERS[options.character==="ama"?"amina":"ama"];
    const conversation=["interview","experience","duties","offer"].includes(options.interview?.stage);
    if(conversation && options.camera!=="wide"){
      const question=options.interview.labels?.some(v=>/frag/i.test(v));
      const length=(options.beatEnd??0)-(options.beatStart??0);
      const edge=length>0?Math.min(elapsed,Math.max(0,length-elapsed)):0;
      const ease=Math.sin(Math.min(1,edge/.65)*Math.PI/2)**2;
      const zoom=1+.065*ease;
      const focus=question?675:325;
      ctx.translate(focus,450);ctx.scale(zoom,zoom);ctx.translate(-focus,-450);
    }
    drawInterviewStory(ctx,options.interview,time,aspect,(x,y,action,isPartner)=>{
      const fit=Math.min(conversation?1.76:1.52,aspect*(conversation?1.65:2.1));
      ctx.save();ctx.translate(x,y);ctx.scale((isPartner?-1:1)*fit/aspect,fit);
      drawIllustratedActor(ctx,isPartner?partner:lead,{time:t,elapsed,action,mood:options.mood||"neutral",mouthShape:isPartner?"X":options.mouthShape||"X"});
      ctx.restore();
    },backdrop);ctx.restore();return;
  }
  if(key==="dogCases"){
    const aspect=w/h, character=STORY_CHARACTERS[options.character]||STORY_CHARACTERS.kwame;
    const woman=STORY_CHARACTERS[options.character==="ama"?"amina":"ama"];
    drawDogCasesGarden(ctx,options.dog,time,options.beatStart,options.beatEnd,aspect,(x,y,action,isWoman)=>{
      const fit=Math.min(1.32,aspect*2.0);
      ctx.save();ctx.translate(x,y);ctx.scale(fit/aspect,fit);
      drawIllustratedActor(ctx,isWoman?woman:character,{time:t,action,mood:"happy",mouthShape:isWoman?"X":options.mouthShape||"X"});
      ctx.restore();
    },backdrop);ctx.restore();return;
  }
  if(key==="radZug"){
    const aspect=w/h,character=STORY_CHARACTERS[options.character]||STORY_CHARACTERS.kwame;
    drawRadZug(ctx,options.journey||illustrativeTransportBeat(time),time,(x,y,action,partner)=>{
      const fit=Math.min(1.05,aspect*1.6);
      ctx.save();ctx.translate(x,y);ctx.scale(fit/aspect,fit);
      drawIllustratedActor(ctx,partner?STORY_CHARACTERS[options.character==="ama"?"amina":"ama"]:character,{time:t,action,mood:"happy",mouthShape:partner?"X":options.mouthShape||"X"});
      ctx.restore();
    },backdrop);
    if(options.props?.length)drawVocabularyProps(ctx,options.props,t,aspect,options.highlights||[],"",Math.max(0,time-(options.beatStart??time)),options.labels||{});
    ctx.restore();return;
  }
  if(key==="weatherAppointment"){
    const aspect=w/h, character=STORY_CHARACTERS[options.character]||STORY_CHARACTERS.amber;
    const partner=STORY_CHARACTERS[options.character==="ama"?"amina":"ama"];
    drawWeatherAppointment(ctx,options.weather,time,options.beatStart,options.beatEnd,(x,y,action,mood,isPartner)=>{
      const fit=Math.min(1.38,aspect*2.3);
      ctx.save();ctx.translate(x,y);ctx.scale(fit/aspect,fit);
      drawIllustratedActor(ctx,isPartner?partner:character,{time:t,action,mood,mouthShape:isPartner?"X":options.mouthShape||"X"});
      ctx.restore();
    },backdrop);ctx.restore();return;
  }
  if(key==="homeSearch"){
    const aspect=w/h, character=STORY_CHARACTERS[options.character]||STORY_CHARACTERS.amber;
    const helper=STORY_CHARACTERS[options.character==="ama"?"amina":"ama"];
    drawObjectSearchRoom(ctx,options.search,time,options.beatStart,options.beatEnd,(x,y,action,isHelper)=>{
      const fit=Math.min(.94,aspect*1.4);
      ctx.save();ctx.translate(x,y);ctx.scale(fit/aspect,fit);
      drawIllustratedActor(ctx,isHelper?helper:character,{time:t,action,mood:action==="greet"?"happy":options.mood||"neutral",mouthShape:isHelper?"X":options.mouthShape||"X"});
      ctx.restore();
    },backdrop);ctx.restore();return;
  }
  if(key==="directions"){
    const aspect=w/h, character=STORY_CHARACTERS[options.character]||STORY_CHARACTERS.amber;
    drawDirectionsTown(ctx,options.route,time,options.beatStart,options.beatEnd,action=>{
      ctx.save();ctx.translate(760,700);ctx.scale(.70/aspect,.70);
      drawIllustratedActor(ctx,character,{time:t,action,mood:options.mood||"neutral",mouthShape:options.mouthShape||"X"});
      ctx.restore();
    },backdrop);ctx.restore();return;
  }
  const palette={
    football:["#193e48","#59945f","#f4d989"],
    transport:["#143b52","#5686a0","#eac16b"],station:["#233e52","#557d8b","#ffc56b"],
    home:["#563b54","#ad7f80","#eac7a0"],family:["#553b51","#aa7888","#efba9a"],
    school:["#244c4a","#729d88","#f4d997"],work:["#263950","#647f99","#c2dfed"],
    restaurant:["#55392d","#ab8054","#ffd18b"],bank:["#263d50","#648699","#e7c77e"],market:["#4b5136","#91a25e","#f8c56e"],
    city:["#455d6b","#718f99","#f2d18b"],research:["#304752","#6e9290","#d5e4d5"],civic:["#354454","#738a94","#dfc584"],
    community:["#315548","#74966b","#f1d18a"],stage:["#342b46","#76546a","#f6d895"],technology:["#26384c","#5b8295","#b5dbe0"],
    health:["#234c52","#70a5a4","#d8f1df"],nature:["#21493d","#719b69","#f5d484"],
    beach:["#225567","#55aeba","#ffe4a7"], holiday:["#274e5a","#89b8b4","#f7dbac"],
    museum:["#474766","#a49cba","#e9d7b6"],
    world:["#283a64","#738fc6","#bce5df"],abstract:["#292b52","#65589b","#b9d9d2"]
  };
  const [dark,mid,light]=palette[key]||palette.abstract;
  const rect=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,a,b);};
  const circle=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();};
  const line=(x,y,a,b,c,width=8)=>{ctx.strokeStyle=c;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();};
  // Follow walking shots with a shallow pan. Keep speech and lyric framing fixed.
  if(traveling)ctx.translate(8-16*travel,0);
  let actorCount=0;
  const person=(x,y,phase=0)=>{
    const isLead=actorCount++===0;
    const supporting=key==="school"?"leila":key==="work"?"jonas":key==="health"?"leila":musicPartner(options.character);
    const partner=supporting===options.character?musicPartner(options.character):supporting;
    const character=isLead?(STORY_CHARACTERS[options.character]||STORY_CHARACTERS.amber):STORY_CHARACTERS[actorCount===2?partner:["jonas","ama","kwame"].find(id=>id!==partner && id!==options.character)];
    const action=isLead?(options.action||"idle"):(key==="health"?(options.action==="examine"?"doctor":"talk"):options.action==="greet"?"greet":options.action==="give"?"buy":options.action==="talk"?"listen":"idle");
    const mood=isLead?(options.mood||"neutral"):"neutral";
    const aspect=w/h;
    // Compensate for scene-space stretching so the illustrated actor is not distorted.
    const camera=options.camera||"medium";
    const scale=isLead?(camera==="close"?3.0:camera==="medium"?2.35:1.65):1.55;
    const sideBySide=["school","work"].includes(key) && ["talk","greet"].includes(options.action);
    const fit=Math.min(scale,aspect*(sideBySide?2.85:action==="open-door"?3.1:5.8));
    const shift=isLead&&traveling?(travel-.5)*(aspect<1?155:250):0;
    if(isLead){
      x=key==="health"?650:key==="performance"?500:aspect<1?500:Math.min(710,Math.max(320,x));
      y=camera==="close"?545:camera==="medium"?560:570;
      if(action==="rest"||action==="sit"||action==="ride")y+=24;
    }else if(key==="health"){x=315;y=585;}
    if(sideBySide){
      x=isLead?700:300;
      y=816-fit*156;
    }
    if(action==="open-door")x=Math.min(x,970-136*fit/aspect);
    ctx.save();ctx.translate(x+shift,y);ctx.scale(fit/aspect,fit);
    ctx.fillStyle="rgba(25,19,36,.2)";
    ctx.beginPath();ctx.ellipse(0,["sit","ride","rest"].includes(action)?132:156,47,6,0,0,Math.PI*2);ctx.fill();
    if(action==="sit"){
      rect(-37,45,74,12,"#7a4530");
      rect(-32,55,7,73,"#553225");rect(25,55,7,73,"#553225");
    }
    if(action==="open-door"){
      const open=1-Math.exp(-elapsed*3);
      rect(44,-128,68,282,"#36283c");
      rect(44,-128,68-38*open,282,"#ac7147");
      circle(100-38*open,-10,5,"#fce09c");
    }
    drawIllustratedActor(ctx,character,{time:action==="dance"?danceTime:t+phase,style,elapsed,action,mood,mouthShape:isLead?options.mouthShape||"X":"X",doctor:!isLead&&key==="health",performance:isLead?options.performance:undefined});
    ctx.restore();
  };
  const image=options.backgrounds?.[backgroundId(key,options.action)];
  if(image){
    // The approved background is behind all articulated actors and dynamic foreground layers.
    const place=backgroundId(key,options.action);
    if(Object.hasOwn(places,place) && image.naturalWidth){
      drawLocalPlace(ctx,image,place,w/h,time,travel);
    }else ctx.drawImage(image,0,0,1000,1000);
    if(options.night)rect(0,0,1000,1000,"rgba(21,31,62,.24)");
    if(key==="transport"&&options.action==="ride"){
      // Passing reflections provide motion without moving the camera.
      for(let i=0;i<4;i++){const x=((i*260-t*65)%1100+1100)%1100-80;rect(x,112,35,390,"rgba(255,255,255,.08)");}
    }
    if(key==="football"){circle(460+65*Math.sin(t*.45),420,8,"#fff7df");person(240,755);person(500,790,1);person(760,755,2);}
    else if(key==="health"){person(650,690);person(360,690,1);}
    else if(key==="family"){person(300,640);person(510,640,1);person(710,660,2);}
    else if(!["home","transport","nature"].includes(key))person(key==="performance"?500:650,570);
  }else{
  // Existing fallback is available before decoding or when images fail.
  const indoor=["home","family","school","work","restaurant","market","bakery","supermarket","pharmacy","health","bank","research","civic","stage","technology"].includes(key);
  const wall=ctx.createLinearGradient(0,0,0,1000);
  wall.addColorStop(0,options.night?"#465978":indoor?"#f8edda":"#a7d6df");
  wall.addColorStop(1,options.night?"#2c3f56":indoor?light:mid);
  ctx.fillStyle=wall;ctx.fillRect(0,0,1000,1000);
  if(indoor){
    rect(0,684,1000,316,"#bd9d82");rect(0,680,1000,12,"rgba(103,75,58,.24)");
    for(let x=0;x<1000;x+=160)line(x,700,x-80,1000,"rgba(88,65,50,.12)",3);
    rect(40,90,250,150,"rgba(255,255,255,.32)");rect(54,104,222,122,"#b8d9dc");line(165,104,165,226,"#f7f3e8",9);line(54,165,276,165,"#f7f3e8",8);
    circle(840,110,45,"rgba(255,244,196,.55)");
  }else {circle(800,175,95,options.night?"#c9d7e7":"#ffeab4");rect(0,700,1000,300,mid);}

  if(key==="football"){
    // Friends watch a match on a screen in the park; the song does not say they play.
    rect(0,0,1000,700,"#80b9c9");circle(810,140,65,"#ffe29a");
    rect(0,610,1000,390,"#75a866");
    for(const x of [80,910]){rect(x,390,25,250,"#67513b");circle(x+12,355,105,"#568d57");}
    rect(285,300,430,235,"#273b43");rect(301,316,398,203,"#7fba70");
    line(500,316,500,519,"#e6f1db",4);ctx.strokeStyle="#e6f1db";ctx.lineWidth=4;ctx.beginPath();ctx.arc(500,417,48,0,Math.PI*2);ctx.stroke();
    circle(460+70*Math.sin(t*.45),420,10,"#fff7df");
    rect(475,535,50,90,"#38464b");rect(405,620,190,18,"#38464b");
    person(240,755,0);person(500,790,1);person(760,755,2);
  }else if(key==="transport"&&options.action==="ride"){
    // Bus interior: passing city silhouettes, upholstered seats and hand rails.
    rect(0,0,1000,730,"#dce5e1");rect(50,105,900,440,"#a7cdd7");
    for(let i=0;i<9;i++){const x=((i*150-t*65)%1350+1350)%1350-150;rect(x,230+(i%3)*60,115,315-(i%3)*60,"#87a8ac");}
    for(const x of [50,350,650,950])rect(x,100,15,450,"#567785");
    rect(0,550,1000,450,"#829fa5");rect(450,470,460,270,"#3c7580");rect(460,480,440,45,"#659da5");
    rect(105,80,12,700,"#d6aa50");rect(890,80,12,700,"#d6aa50");rect(105,80,795,12,"#d6aa50");
  }else if(key==="transport"||key==="station"){
    for(let i=0;i<9;i++)rect(i*125,320+(i%3)*45,100,380-(i%3)*45,mid);
    rect(0,755,1000,18,light);rect(0,830,1000,18,light);
    const x=key==="transport"?((t*115)%1500)-450:160;
    rect(x,535,420,210,light);rect(x+12,560,385,90,dark);
    for(let i=0;i<4;i++)rect(x+30+i*92,570,72,68,mid);
    circle(x+85,748,27,dark);circle(x+330,748,27,dark);
    if(key==="station"){circle(760,265,60,light);circle(760,265,51,dark);line(760,265,760+36*Math.sin(t*.25),265-36*Math.cos(t*.25),light);line(760,265,790,270,light);person(870,680);}
  }else if(key==="home"){
    rect(110,270,245,210,light);rect(125,285,215,180,mid);line(232,285,232,465,dark);line(125,375,340,375,dark);
    rect(90,620,380,100,light);rect(90,545,110,80,mid);rect(90,720,22,75,dark);rect(448,720,22,75,dark);
    const x=590;rect(x,585,245,105,"#e8dbca");rect(x,555,80,45,"#fff9e9");rect(x+12,690,18,70,dark);rect(x+210,690,18,70,dark);
    rect(450,715,115,16,"#92705b");rect(465,731,12,60,"#785848");rect(540,731,12,60,"#785848");
    rect(491,685,28,29,"#faf5e5");line(518,692,528,698,"#faf5e5",4);
    // Sofa, cushions, plant and lamp form a reusable home set.
    rect(490,500,420,170,"#d8c7b0");rect(475,605,450,115,"#c7a88f");
    rect(500,530,90,84,"#bb7b79");rect(805,530,85,84,"#6f9f96");
    rect(70,440,12,185,"#76604b");circle(76,429,35,"#ffe7af");
    rect(920,610,55,68,"#a97558");for(let i=0;i<5;i++)circle(947+25*Math.sin(i*2),590-i*13,20,"#609575");
  }else if(key==="family"){person(300,640);person(510,640,1);person(710,660,2);circle(500,310,85+8*Math.sin(t),mid);}
  else if(key==="city"){
    rect(0,0,1000,690,"#9cc8d1");circle(820,130,58,"#ffe2a0");
    for(let i=0;i<7;i++){const x=35+i*145,hg=230+(i%3)*90;rect(x,620-hg,118,hg,["#6f8790","#8e9b91","#c09b7f"][i%3]);for(let y=650-hg;y<610;y+=48)for(let dx=18;dx<105;dx+=38)rect(x+dx,y,18,24,"#f2d78e");}
    rect(0,620,1000,380,"#859b82");rect(0,780,1000,120,"#586b70");for(let x=20;x<1000;x+=100)rect(x,836,48,6,"#f5e8c3");person(650,690);
  }else if(key==="research"){
    rect(0,0,1000,680,"#e4ebe4");rect(130,150,740,390,"#48646b");rect(160,180,680,325,"#f3f0df");
    for(let i=0;i<5;i++)rect(205,220+i*45,230+25*Math.sin(t+i),9,"#8b9d9a");
    line(520,440,600,375,"#cf805e",9);line(600,375,690,400,"#cf805e",9);line(690,400,790,270,"#cf805e",9);
    for(const [x,y] of [[520,440],[600,375],[690,400],[790,270]])circle(x,y,10,"#e6b556");
    rect(180,700,520,28,"#8b674c");rect(210,728,22,90,"#644e40");rect(655,728,22,90,"#644e40");person(770,650);
  }else if(key==="civic"){
    rect(0,0,1000,670,"#dfe8e6");rect(180,170,640,320,"#536f7b");rect(210,200,580,270,"#b8d1d1");
    rect(270,560,460,52,"#745844");rect(305,612,24,100,"#624b3e");rect(670,612,24,100,"#624b3e");
    for(let i=0;i<5;i++){rect(80+i*175,660,115,50,"#9d8064");rect(95+i*175,710,14,80,"#705a48");rect(167+i*175,710,14,80,"#705a48");}
    person(500,580);person(800,620,1);
  }else if(key==="community"){
    circle(835,125,52,"#ffe3a1");rect(0,650,1000,350,"#82ad78");rect(80,610,840,28,"#946d4c");
    rect(140,640,24,110,"#77583e");rect(835,640,24,110,"#77583e");rect(275,700,450,32,"#9c7652");
    rect(330,730,20,88,"#74563e");rect(650,730,20,88,"#74563e");person(360,600);person(630,600,1);
  }else if(key==="stage"){
    rect(0,0,1000,1000,"#332a42");rect(80,0,150,760,"#8f4352");rect(770,0,150,760,"#8f4352");
    for(let x=220;x<800;x+=90)rect(x,40,28,700,"rgba(201,112,120,.44)");
    circle(500,400,260,"rgba(255,232,170,.16)");rect(220,700,560,55,"#a47761");person(510,650);person(800,700,1);
  }else if(key==="technology"){
    rect(95,180,540,360,"#1f3644");rect(115,200,500,315,"#a7d2d6");rect(145,230,215,245,"#75a5a6");rect(390,230,195,12,"#f6d58c");
    for(let i=0;i<4;i++)rect(390,270+i*42,130+18*Math.sin(t+i),8,"#658e99");
    rect(320,545,90,24,"#344b55");rect(250,570,230,18,"#344b55");person(710,650);
  }else if(key==="bank"){
    rect(0,0,1000,680,"#dce8e6");rect(650,230,220,360,"#426779");rect(675,255,170,100,"#b9d9d8");
    rect(700,390,120,18,"#263f4b");rect(720,430,80,90,"#e1ba68");rect(740,452,40,22,"#fff4d6");rect(695,535,130,18,"#263f4b");person(435,650);
  }else if(key==="school"||key==="work"){
    rect(135,290,730,290,mid);rect(155,310,690,250,dark);
    for(let i=0;i<4;i++)rect(210,350+i*45,280+80*Math.sin(t*.4+i),12,light);
    person(770,645);rect(150,700,400,35,light);rect(180,735,24,95,dark);rect(490,735,24,95,dark);
    if(key==="work"){rect(280,625,150,75,light);rect(290,635,130,55,dark);}
  }else if(key==="beach"){
    rect(0,425,1000,255,"#43aabb");
    rect(0,660,1000,340,"#f6d895");
    circle(170,190,76,"#fff4b8");
    line(180,515,180,750,"#663f45",10);
    ctx.beginPath();ctx.arc(180,515,112,Math.PI,Math.PI*2);ctx.fillStyle="#e67c63";ctx.fill();
  }else if(key==="holiday"||key==="museum"){
    rect(0,690,1000,310,"#aebcba");
    for(let i=0;i<3;i++){
      const x=80+i*287;
      rect(x,240,220,295,"#685a56");
      rect(x+12,252,196,271,key==="museum"?"#efd9ae":"#a9dae2");
      circle(x+65,336,30,"#fff0ac");
      rect(x+12,407,196,116,key==="museum"?"#849074":"#76b8a6");
    }
  }else if(["restaurant","market","bakery","supermarket","pharmacy"].includes(key)){
    for(let i=0;i<3;i++){const x=65+i*320;rect(x,415,260,48,light);rect(x,465,22,260,mid);rect(x+238,465,22,260,mid);rect(x,675,260,65,light);for(let j=0;j<4;j++)circle(x+35+j*60,650-7*Math.sin(t+j),22,mid);}
    person(500+60*Math.sin(t*.6),765);
  }else if(key==="health"){
    // Consultation room: examination couch, cabinet, medical cross and two people.
    rect(95,310,210,230,"#f6f8f3");rect(112,325,176,195,"#c9e1df");
    rect(170,355,54,122,"#e7f2ef");rect(137,389,120,52,"#e7f2ef");
    rect(380,610,310,75,"#f5faf8");rect(390,590,100,32,"#d2e9e7");
    rect(400,685,18,75,"#718b8d");rect(655,685,18,75,"#718b8d");
    rect(750,405,125,160,"#f5f8f4");rect(765,420,95,60,"#b3d3d2");
    rect(105,570,235,42,"#b6d3d1");rect(115,612,14,132,"#75928d");rect(310,612,14,132,"#75928d");
    rect(150,537,70,34,"#6e8a91");rect(158,542,54,22,"#c5e2db");
    person(650,690);person(360,690,1);
  }else if(key==="performance"){
    rect(0,0,1000,1000,"#315c65");circle(500,300,260,"#568f89");
    for(let i=0;i<5;i++)circle(120+i*190,160+(i%2)*70,30,"rgba(255,231,174,.55)");
    rect(0,730,1000,270,"#294752");person(500,690);
  }else if(key==="nature"){
    for(let i=0;i<6;i++){const x=90+i*170;rect(x,530,22,245,dark);circle(x+11+12*Math.sin(t+i),490,85,light);}
    for(let i=0;i<5;i++)circle((t*25+i*210)%1000,180+i*20,25,mid);
  }else if(key==="world"){
    circle(500,500,280,mid);ctx.strokeStyle=light;ctx.lineWidth=8;
    for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(500,500,45+i*67,280,0,0,Math.PI*2);ctx.stroke();}
    for(let i=0;i<3;i++)line(260,360+i*140,740,360+i*140,light,5);
    circle(500+240*Math.sin(t*.5),500+170*Math.cos(t*.5),22,light);
  }else{
    for(let i=0;i<9;i++)circle(500+340*Math.sin(t*.23+i*2.4),500+330*Math.cos(t*.19+i*1.7),45+i*8,i%2?mid:light);
  }
  }
  if(["home","transport","nature"].includes(key))person(key==="home"?710:650,570);
  if(key==="home"&&options.action==="rest"){
    // Front blanket layer covers the resting body but leaves the face unobstructed.
    const center=w/h<1?500:710;rect(center-180,670,360,170,"#9bafbb");rect(center-180,670,360,18,"#d9e6e4");
    for(let i=0;i<5;i++)line(center-160+i*72,690,center-160+i*72,830,"rgba(55,84,105,.18)",2);
  }
  if(!actorCount)person(800,670);
  if(actorCount===1 && ["school","work"].includes(key) && ["talk","greet"].includes(options.action))person(300,600,1);
  const props=options.props?.length ? options.props : key==="holiday" ? ["suitcase"] : [];
  if(props.length || options.shopping)drawVocabularyProps(ctx,props,t,w/h,options.highlights,options.shopping,Math.max(0,time-(options.beatStart ?? time)),options.labels);
  if(options.rain)for(let i=0;i<32;i++){const x=(i*83+t*60)%1000,y=(i*137+t*340)%1000;line(x,y,x-10,y+30,"rgba(185,220,240,.45)",3);}
  if(!image)for(let i=0;i<5;i++)circle(80+i*215+12*Math.sin(t*.35+i),950,48,mid);

  ctx.restore();
}

// Keep both performers in frame in a landscape lesson and a vertical short.
// Motion uses playback time so scrubbing and exporting reproduce the same pose.
function drawDuet(ctx,aspect,time,options,style){
  const lead=options.character || "lukas";
  const cast=[lead,musicPartner(lead)];
  const sky=ctx.createLinearGradient(0,0,0,1000);
  sky.addColorStop(0,"#201835");
  sky.addColorStop(.69,"#734059");
  sky.addColorStop(1,"#251831");
  ctx.fillStyle=sky;
  ctx.fillRect(0,0,1000,1000);
  const scale=Math.min(2.12,aspect*2.52);
  const spacing=Math.min(238,225/aspect);
  const floor=760;
  const accent=(1+Math.cos(time*10))*.5;
  for(let j=0;j<19;j++){
    ctx.fillStyle=j%2?"#f9c68c":"#96dae0";
    ctx.beginPath();ctx.arc(50+50*j,85+60*Math.sin(Math.PI*j/18),3+accent*1.5,0,Math.PI*2);ctx.fill();
  }
  for(let j=0;j<6;j++){
    ctx.fillStyle="rgba(255,211,163,.12)";
    ctx.fillRect(0,floor+j*j*8,1000,2);
  }
  for(let i=0;i<2;i++){
    const side=i?1:-1;
    const x=500+side*spacing;
    const lamp=x+side*45*Math.sin(time*.65);
    ctx.fillStyle=i?"rgba(255,179,104,.15)":"rgba(127,222,247,.15)";
    ctx.beginPath();
    ctx.moveTo(lamp-24,0);ctx.lineTo(lamp+24,0);
    ctx.lineTo(x+205,floor);ctx.lineTo(x-205,floor);ctx.fill();
    ctx.fillStyle="#ffe4ac";
    ctx.beginPath();ctx.ellipse(lamp,27,25,10,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="rgba(20,12,35,.55)";
    ctx.beginPath();ctx.ellipse(x,floor,scale*60/aspect,scale*7,0,0,Math.PI*2);ctx.fill();
    ctx.save();
    ctx.translate(x,floor-scale*156);
    ctx.scale(-side*scale/aspect,scale);
    drawIllustratedActor(ctx,STORY_CHARACTERS[cast[i]]||STORY_CHARACTERS.lukas,{
      time:time+i*.045,style,action:"dance",mood:"happy",
      mouthShape:i?"X":options.mouthShape||"X",performance:i?undefined:options.performance
    });
    ctx.restore();
  }
}

// Crop in source coordinates, so round objects remain round on vertical exports.
// Drift is limited to the overscan margin and follows the audio clock.
function drawLocalPlace(ctx,image,place,aspect,time,travel){
  const w=image.naturalWidth,h=image.naturalHeight;
  const scale=Math.min(w/aspect,h)/1.025;
  const sw=scale*aspect,sh=scale;
  const focus=place==="bank"?.65:place==="school"?.61:.5;
  const x=(w-sw)*(focus+.025*Math.sin(time*.31)+.04*travel);
  const y=(h-sh)*.5;
  ctx.drawImage(image,x,y,sw,sh,0,0,1000,1000);
  ctx.save();
  ctx.scale(1000/sw,1000/sh);ctx.translate(-x,-y);
  if(place==="station"){
    const angle=time*Math.PI/30;
    ctx.strokeStyle="#a34732";ctx.lineWidth=2.5;ctx.beginPath();
    ctx.moveTo(817,198);ctx.lineTo(817+53*Math.sin(angle),198-53*Math.cos(angle));ctx.stroke();
  }else if(place==="bank"){
    ctx.fillStyle="rgba(205,255,226,"+(.5+.4*Math.cos(time*4))+")";
    for(const left of [730,1116])ctx.fillRect(left+88,375,123,7);
  }else if(["home","bedroom","restaurant","school","work"].includes(place)){
    ctx.fillStyle="rgba(255,245,198,.39)";
    for(let i=0;i<16;i++){
      ctx.beginPath();ctx.arc(190+i*24+15*Math.sin(time*.65+i),525-(i*53+time*12)%310,1.2+i%3*.45,0,Math.PI*2);ctx.fill();
    }
  }
  ctx.restore();
}
