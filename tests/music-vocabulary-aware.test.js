import test from "node:test";
import assert from "node:assert/strict";
import { EXTRA_VOCABULARY, extraVocabularyMatches, drawExtraVocabulary, vocabularyAction } from "../src/utils/musicExtraVocabulary.js";
import { vocabularyProps, vocabularyLabels, vocabularyHighlight, drawVocabularyProps } from "../src/utils/musicVocabularyProps.js";
import { buildStoryPlan, chooseStoryScene, resolveStoryBeat, storyAction, drawStoryScene } from "../src/utils/musicStoryAnimation.js";
import { actorPose } from "../src/utils/musicCharacterRig.js";

test("German and Kiswahili concrete nouns share the same illustrated assets",()=>{
  for(const [line,keys] of [
    ["Der Hund spielt mit dem Ball.",["dog","ball"]],
    ["Mbwa anacheza na mpira.",["dog","ball"]],
    ["Ich lese ein Buch.",["book"]],["Ninasoma kitabu.",["book"]],
    ["Die Schlüssel liegen auf dem Tisch.",["key","table"]],
    ["Funguo ziko juu ya meza.",["key","table"]],
    ["Ich fahre mit dem Fahrrad.",["bicycle"]],["Ninaendesha baiskeli.",["bicycle"]],
    ["Ninanunua mkate na kahawa.",["bread","coffee"]],
    ["Die Frau sieht den Hund.",["dog","woman"]],
    ["Daktari ana dawa.",["medicine","doctor"]]
  ])assert.deepEqual(vocabularyProps(line),keys,line);
  assert.deepEqual(vocabularyProps("hundert, Ballon, Apfelbaum, Buchhandlung"),[]);
  assert.deepEqual(vocabularyProps("ndege"),[]);
  assert.ok(vocabularyProps("Tiketi ya ndege").includes("airplane"));
  assert.ok(vocabularyProps("Ndege yuko kwenye mti").includes("bird"));
  assert.deepEqual(vocabularyLabels("Der Hund und der Ball"),{dog:"Hund",ball:"Ball"});
  assert.deepEqual(vocabularyLabels("Mbwa na mpira"),{dog:"Mbwa",ball:"mpira"});
});
test("known actions select articulated poses without replacing existing transport rules",()=>{
  assert.equal(storyAction("Ich werfe den Ball."),"throw");
  assert.equal(storyAction("Ninatupa mpira."),"throw");
  assert.equal(storyAction("Ich nehme den Bus."),"ride");
  assert.equal(storyAction("Ninakunywa chai."),"drink");
  assert.equal(storyAction("Ich öffne mein Buch."),"read");
  assert.equal(vocabularyAction("Ich werfe den Ball nicht."),"");
  assert.notDeepEqual(actorPose("throw",.5).right,actorPose("idle",.5).right);
  assert.notDeepEqual(actorPose("carry").left,actorPose("idle").left);
  assert.notDeepEqual(actorPose("run",.2).legs,actorPose("walk",.2).legs);
});
test("lyrics change objects and labels at the supplied media time, not estimated timestamps",()=>{
  const lines=["Der Hund ist klein.","Ich werfe den Ball.","Ninasoma kitabu."];
  const cues=[{start:2,end:4},{start:6,end:8},{start:10,end:12}];
  const [plan]=buildStoryPlan([{start:2,lines,lineCues:cues}]);
  assert.deepEqual(resolveStoryBeat(plan,5).props,["dog"]);
  assert.deepEqual(resolveStoryBeat(plan,6).props,["ball"]);
  assert.deepEqual(resolveStoryBeat(plan,10).labels,{book:"kitabu"});
  assert.equal(resolveStoryBeat(plan,6).action,"throw");
  assert.deepEqual(vocabularyHighlight({line:lines[1],cue:cues[1],time:5}),[]);
  assert.deepEqual(vocabularyHighlight({line:lines[1],cue:cues[1],time:7}),["ball"]);
});
test("every new vocabulary item has a finite vector renderer in portrait and landscape",()=>{
  for(const [width,height] of [[1280,720],[720,1280]]){
    const labels=[];
    const ctx=new Proxy({canvas:{width,height},fillText:s=>labels.push(s),createLinearGradient:()=>({addColorStop(){}})},{get:(t,k)=>t[k]??((...args)=>{for(const a of args)if(typeof a==="number")assert.ok(Number.isFinite(a));}),set:(t,k,v)=>(t[k]=v,true)});
    for(const key of Object.keys(EXTRA_VOCABULARY))assert.equal(drawExtraVocabulary(ctx,key,2),true,key);
    drawVocabularyProps(ctx,["dog","ball"],1,width/height,["dog"],"",0,{dog:"Hund",ball:"Ball"});
    assert.ok(labels.includes("Hund")&&labels.includes("Ball"));
    assert.doesNotThrow(()=>drawStoryScene(ctx,"abstract",1,"",{props:["dog","ball"],labels:{dog:"Hund",ball:"Ball"},action:"throw"}));
  }
});

test("Kiswahili A1–B2 lessons select scenes and label only the matched lyric vocabulary", () => {
  const cases = [
    ["A1", "Angalia Kalenda", "Angalia kalenda, leo ni Jumatatu", "school", { calendar: "kalenda" }],
    ["A1", "Salamu, Salamu", "Shikamoo mwalimu!", "school", { teacher: "mwalimu" }],
    ["A2", "Mgahawani", "Mhudumu anatuletea orodha ya chakula", "restaurant", { menu: "orodha ya chakula" }],
    ["A2", "Kupiga simu benki", "Ninalipa kwa kadi ya benki", "bank", { bankCard: "kadi ya benki" }],
    ["B1", "Ununuzi mtandaoni", "Ninarudisha kifurushi na risiti", "market", { parcel: "kifurushi", receipt: "risiti" }],
    ["B1", "Mawasiliano na maisha ya kidijitali", "Ninatuma barua pepe kwenye kompyuta", "technology", { envelope: "barua pepe", computer: "kompyuta" }],
    ["B2", "Mazingira na usimamizi wa taka", "Tunatenganisha taka za plastiki", "nature", { waste: "taka za plastiki" }],
    ["B2", "Faragha na mitandao ya kijamii", "Tunalinda nenosiri kwenye mitandao ya kijamii", "technology", { lock: "nenosiri" }],
    ["B2", "Sayansi, nishati na uvumbuzi", "Tunalinganisha takwimu za nishati ya jua", "research", { chart: "takwimu", solarPanel: "nishati ya jua" }],
  ];
  for (const [level, title, line, scene, labels] of cases) {
    const cue = { start: 2, end: 5 };
    const [plan] = buildStoryPlan([{ start: 2, lines: [line], lineCues: [cue] }], { title });
    const beat = resolveStoryBeat(plan, 3);
    assert.equal(beat.key, scene, level + " " + title);
    assert.deepEqual(beat.labels, labels, line);
    assert.deepEqual(new Set(beat.props), new Set(Object.keys(labels)), line);
    assert.deepEqual(vocabularyHighlight({ line, cue, time: 5 }), []);
    assert.deepEqual(new Set(vocabularyHighlight({ line, cue, time: 3 })), new Set(beat.props));
  }
  assert.equal(storyAction("Shikamoo mwalimu!"), "greet");
  assert.equal(storyAction("Ninaagiza wali na mboga"), "talk");
  assert.equal(chooseStoryScene({ title: "Afya ya jamii na mtindo wa maisha" }), "health");
  assert.equal(chooseStoryScene({ title: "Teknolojia kazini na mustakabali wa ajira" }), "technology");
  assert.deepEqual(vocabularyProps("Ninataka kujifunza barua nyingine."), []);
});

test("Kiswahili additions draw their labeled props in both video orientations", () => {
  const props = ["calendar", "envelope", "window", "receipt", "waste", "solarPanel", "lock"];
  for (const [width, height] of [[1280, 720], [720, 1280]]) {
    const labels = [];
    const ctx = new Proxy({ canvas: { width, height }, fillText: label => labels.push(label) }, {
      get: (target, key) => target[key] ?? ((...args) => {
        for (const value of args) if (typeof value === "number") assert.ok(Number.isFinite(value));
      }),
      set: (target, key, value) => (target[key] = value, true),
    });
    for (const prop of props) {
      drawVocabularyProps(ctx, [prop], 2, width / height, [prop], "", 0, { [prop]: prop });
    }
    for (const prop of props) assert.ok(labels.includes(prop));
  }
});
