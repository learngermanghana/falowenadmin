import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getSlidesByCourse } from "../src/data/teachingSlides.js";
import { getClassroomGame } from "../src/data/classroomGames.js";
import { withClassroomGameFinale } from "../src/utils/classroomGameFinale.js";
import { buildTeachingPresenterStages } from "../src/utils/teachingPresenter.js";
import { applyB1GoethePractice } from "../src/utils/b1GoethePresenter.js";

test("A1 Day 9 ends with music, Kasus-Werkstatt and the real workbook sections", () => {
  const slide = getSlidesByCourse("A1").find(s=>s.assignmentId==="A1-5");
  const original = [{id:"intro",type:"intro"},{id:"grammar",type:"check"},{id:"music",type:"published-music"},{id:"reading",type:"reading"},{id:"speaking",type:"speaking-activity"},{id:"exit-check",type:"check"},{id:"a1-day9-workbook",type:"workbook"}];
  const result = withClassroomGameFinale(slide,original,{grammarPresenter:true});
  assert.deepEqual(result.slice(0,3), original.slice(0,3));
  assert.equal(result.length,5);
  assert.equal(result.at(-2).game.title,"Kasus-Werkstatt");
  assert.equal(result.at(-1).workbookUrl,"/campus/course/a1-chapter-5-german-cases-workbook");
  assert.deepEqual(result.at(-1).items.map(item=>item.label),["Teil 1: Vocabulary Review","Teil 2: Nominative Case","Teil 3: Accusative Case"]);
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

test("all supported A1 chapters discard post-music activities and end with exactly one summary",()=>{
  let count=0;
  for(const slide of getSlidesByCourse("A1")) {
    if(!getClassroomGame(slide))continue;
    count++;
    const original=[{id:"intro",type:"intro"},{id:"music",type:"published-music"},{id:"reading",type:"reading"},{id:"old-summary",type:"workbook"}];
    for(const grammarPresenter of [true,false]){
      const result=withClassroomGameFinale(slide,original,{grammarPresenter});
      assert.deepEqual(result.map(s=>s.id),["intro","music","classroom-game","a1-workbook-summary"],slide.assignmentId);
      assert.equal(result.at(-1).type,grammarPresenter?"workbook":"summary");
      assert.ok(result.at(-1).items.length,slide.assignmentId);
      assert.ok(grammarPresenter?result.at(-1).workbookUrl:result.at(-1).nextSteps.length,slide.assignmentId);
      assert.deepEqual(withClassroomGameFinale(slide,result,{grammarPresenter}),result);
    }
  }
  assert.equal(count,23);
});

test("unified Day 2 uses the current five-part foundations workbook, not retired assignments",()=>{
  const slide=getSlidesByCourse("A1").find(s=>s.assignmentId==="A1-0.2_1.1");
  const result=withClassroomGameFinale(slide,[{id:"intro",type:"intro"},{id:"music",type:"a1-day2",step:"music"},{id:"recap",step:"recap"}],{grammarPresenter:true});
  assert.equal(result.at(-1).workbookUrl,"/campus/course/a1-day-2-foundations-workbook");
  assert.equal(result.at(-1).items.length,5);
  assert.equal(result.at(-3).step,"music");
});

test("specialised decks with a song embedded in an exit or workbook page use a standalone music stage",()=>{
  const slide=getSlidesByCourse("A1").find(s=>s.assignmentId==="A1-12.1");
  const result=withClassroomGameFinale(slide,[{id:"intro",type:"intro"},{id:"exit-check",type:"a1-day18",step:"exit",hasMusic:true}],{grammarPresenter:true});
  assert.equal(result.at(-3).type,"published-music");
  assert.equal(result.at(-2).type,"classroom-game");
  assert.equal(result.at(-1).id,"a1-workbook-summary");
  assert.ok(!result.some(s=>s.id==="exit-check"));
});

test("both live presenter render paths use the dedicated game stage",()=>{
  for(const file of ["A1GrammarPresenter.jsx","TeachingSlidePresenter.jsx"]){
    const source=readFileSync(new URL("../src/components/"+file,import.meta.url),"utf8");
    assert.match(source,/withClassroomGameFinale\(slide,/);
    assert.match(source,/stage\.type === "classroom-game" \? <ClassroomGame/);
    assert.doesNotMatch(source,/<PilotMissionLauncher/);
  }
});
