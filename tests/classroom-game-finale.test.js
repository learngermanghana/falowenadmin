import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getSlidesByCourse } from "../src/data/teachingSlides.js";
import { getA1PresenterReadingLesson } from "../src/data/a1PresenterReadingLessons.js";
import { getClassroomGame } from "../src/data/classroomGames.js";
import { withClassroomGameFinale } from "../src/utils/classroomGameFinale.js";
import { buildTeachingPresenterStages } from "../src/utils/teachingPresenter.js";
import { applyB1GoethePractice } from "../src/utils/b1GoethePresenter.js";

test("A1 Day 9 ends with the existing Nominativ und Akkusativ text and story game", () => {
  const slide = getSlidesByCourse("A1").find(s=>s.assignmentId==="A1-5");
  const reading = getA1PresenterReadingLesson("A1-5");
  const original = [{id:"intro",type:"intro"},{id:"music",type:"published-music"},{id:"reading",type:"reading",reading,items:reading.checks,title:reading.title},{id:"speaking",type:"speaking-activity"},{id:"exit-check",type:"check"},{id:"a1-day9-workbook",type:"workbook"}];
  const result = withClassroomGameFinale(slide,original,{grammarPresenter:true});
  assert.equal(result.at(-2),original[2]);
  assert.equal(result.at(-3),original[1]);
  assert.match(result.at(-2).reading.textDe,/Auf dem Tisch steht ein Glas Wasser/);
  assert.deepEqual(result.at(-2).reading.checks,["Was steht auf dem Tisch?","Was hat Anna?","Wann isst Anna den Apfel?"]);
  assert.equal(result.at(-1).game.title,"Der kleine Detektiv");
  assert.equal(result.at(-1).game.chapter.steps.length,3);
  assert.equal(result.at(-1).game.engine,"curriculum");
  assert.equal(result.at(-1).game.identity,"A1-5");
  assert.deepEqual(result.map(s=>s.id),["intro","music","reading","classroom-game"]);
  assert.deepEqual(withClassroomGameFinale(slide,result,{grammarPresenter:true}),result);
});

test("all regular A2 and B1 slides finish on their authored presentation and matching game", () => {
  for(const level of ["A2","B1"]) {
    let count=0;
    for(const slide of getSlidesByCourse(level)) {
      const original=applyB1GoethePractice(slide,buildTeachingPresenterStages(slide,slide.topic));
      const result=withClassroomGameFinale(slide,original);
      if(!getClassroomGame(slide)){assert.equal(result,original);continue;}
      count++;
      assert.equal(result.at(-1).type,"classroom-game",slide.assignmentId);
      assert.equal(result.at(-1).game.id,slide.assignmentId);
      assert.equal(result.filter(s=>s.id==="classroom-game").length,1);
      assert.ok(["workbook-presentation","b1-workbook-presentation","b1-goethe-practice"].includes(result.at(-2).type),slide.assignmentId);
      assert.deepEqual(result.slice(0,-1).map(s=>s.id).sort(),original.map(s=>s.id).sort());
    }
    assert.equal(count,27,level);
  }
});

test("A1 supported lessons retain the authored reading, including fallback for specialised decks",()=>{
  let count=0;
  for(const slide of getSlidesByCourse("A1")) {
    if(!getClassroomGame(slide))continue;
    count++;
    const original=[{id:"intro",type:"intro"},{id:"practice",type:"practice"},{id:"music",type:"published-music"},{id:"exit-check",type:"check",exitCheck:true},{id:"old-workbook",type:"workbook"}];
    const result=withClassroomGameFinale(slide,original,{grammarPresenter:true});
    assert.equal(result.at(-1).type,"classroom-game",slide.assignmentId);
    assert.equal(result.at(-2).type,"reading",slide.assignmentId);
    assert.deepEqual(result.at(-2).reading,getA1PresenterReadingLesson(slide.assignmentId));
    assert.deepEqual(result.map(s=>s.id),["intro","practice","music","final-reading","classroom-game"],slide.assignmentId);
    assert.deepEqual(withClassroomGameFinale(slide,result,{grammarPresenter:true}),result);
  }
  assert.equal(count,23);
});

test("combined music and reading stages are split without repeating the reading",()=>{
  const slide=getSlidesByCourse("A1").find(s=>s.assignmentId==="A1-1.3");
  const reading=getA1PresenterReadingLesson(slide.assignmentId);
  const original=[{id:"intro",type:"intro"},{id:"music",type:"published-music",day5CombinedReading:true,reading},{id:"workbook",type:"workbook"}];
  const result=withClassroomGameFinale(slide,original,{grammarPresenter:true});
  assert.equal(result.at(-3).type,"published-music");
  assert.ok(!result.at(-3).day5CombinedReading);
  assert.deepEqual(result.at(-2).reading,reading);
  assert.equal(result.at(-1).type,"classroom-game");
});

test("embedded exit music becomes a separate stage and no workbook slide follows",()=>{
  const slide=getSlidesByCourse("A1").find(s=>s.assignmentId==="A1-12.1");
  const original=[{id:"intro",type:"intro"},{id:"exit-check",type:"a1-day18",step:"exit",hasMusic:true,exitCheck:true}];
  const result=withClassroomGameFinale(slide,original,{grammarPresenter:true});
  assert.equal(result.at(-3).type,"published-music");
  assert.equal(result.at(-2).type,"reading");
  assert.equal(result.at(-1).type,"classroom-game");
  assert.ok(!result.some(s=>s.id==="exit-check"));
});

test("a reading stage originally before music is moved after it once",()=>{
  const slide=getSlidesByCourse("A1").find(s=>s.assignmentId==="A1-8");
  const reading={id:"timetable",type:"a1-day12",step:"timetable"};
  const music={id:"music",type:"a1-day12",step:"music"};
  const original=[{id:"intro",type:"intro"},reading,music,{id:"wrapup",step:"recap"}];
  const result=withClassroomGameFinale(slide,original,{grammarPresenter:true});
  assert.equal(result.at(-3),music);
  assert.equal(result.at(-2),reading);
  assert.equal(result.at(-1).type,"classroom-game");
  assert.equal(result.filter(s=>s===reading).length,1);
});

test("both live presenter render paths use the dedicated game stage",()=>{
  for(const file of ["A1GrammarPresenter.jsx","TeachingSlidePresenter.jsx"]){
    const source=readFileSync(new URL("../src/components/"+file,import.meta.url),"utf8");
    assert.match(source,/withClassroomGameFinale\(slide,/);
    assert.match(source,/stage\.type === "classroom-game" \? <ClassroomGame/);
    assert.doesNotMatch(source,/<PilotMissionLauncher/);
  }
});

test("all supported A1–B1 slides map to the Campus interactive engine",()=>{
 for(const [level,total] of [["A1",23],["A2",27],["B1",27]]){
  const games=getSlidesByCourse(level).map(getClassroomGame).filter(Boolean);
  assert.equal(games.length,total,level);
  for(const game of games){assert.equal(game.engine,"curriculum");assert.equal(game.pilot,false);assert.equal(game.identity,level==="A1"?game.id:level+":"+game.day);assert.ok(game.chapter||game.topic);}
 }
 const source=readFileSync(new URL("../src/components/ClassroomGame.jsx",import.meta.url),"utf8");assert.match(source,/<CurriculumGame/);assert.doesNotMatch(source,/<TopicRound|<RiverGame|<PilotMission/);
});


test("classroom game experience retains transient storage and approved public music",()=>{
 const read=name=>readFileSync(new URL("../src/classroomGames/components/"+name,import.meta.url),"utf8");
 const dispatcher=read("CurriculumGame.jsx"),frame=read("GameSoundFrame.jsx"),music=read("GameSoundtrack.jsx");
 assert.match(dispatcher,/level=\{topic\?\.level/);
 assert.match(frame,/GameSoundtrack/);assert.match(frame,/subscribeToGameReaction/);
 assert.match(music,/const origin = "https:\/\/www\.falowen\.app"/);
 assert.match(music,/fetch\(origin \+ \(sw \? "\/music\/swahili-catalog\.json" : "\/music\/catalog\.json"\)/);
 assert.match(music,/song\.approved === false \|\| \(!sw && song\.approved !== true\)/);
 assert.match(music,/song\.audioUrl === origin \+ "\/api\/music\?track=" \+ encodeURIComponent\(song\.id\)/);
 assert.doesNotMatch(music,/autoPlay/);
 for(const name of ["RailwayJourney.jsx","RestaurantServiceGame.jsx","JobInterviewGame.jsx"]){assert.match(read(name),/classroomStorage as localStorage/);assert.match(read(name),/GameProgress/);assert.doesNotMatch(read(name),/useGameCheckpoint/);}
});
