import test from "node:test";
import assert from "node:assert/strict";
import {B1_STORIES,getB1Story} from "../src/classroomGames/data/b1StoryCatalog.js";
import a1 from "../src/classroomGames/data/a1StoryCatalog.js";
test("28 unique B1 chapters have three interactive objects, meaningful branches and continuity",()=>{
 assert.equal(B1_STORIES.length,28);
 assert.equal(new Set(B1_STORIES.map(e=>e.assignmentId)).size,28);
 for(const [i,e] of B1_STORIES.entries()){
 assert.equal(e.day,i+1);assert.equal(getB1Story("B1:"+(i+1)),e);assert.equal(getB1Story(e.assignmentId),e);assert.ok(a1.characters[e.speaker]);assert.equal(e.next,B1_STORIES[i+1]?.id??null);assert.equal(e.objects.length,3);assert.ok(e.objects.every(o=>o.icon&&o.label&&o.detail));assert.ok(e.choices.length>=2&&e.choices.every(o=>o.text&&o.outcome));assert.ok(e.plan.length>=3&&e.help&&e.closing);assert.equal(new Set(e.choices.map(o=>o.outcome)).size,e.choices.length);
 }
 assert.equal(getB1Story("A2:1"),undefined);assert.equal(getB1Story("B2:1"),undefined);assert.equal(getB1Story("B1:29"),undefined);
});
