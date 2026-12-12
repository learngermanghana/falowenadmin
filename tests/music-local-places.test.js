import test from "node:test";
import assert from "node:assert/strict";
import {places,placeSvg} from "../src/utils/musicPlaces.js";
import {animationBackgroundIds,loadAnimationBackgrounds,illustratedBackgroundSvg} from "../src/utils/musicAnimationBackgrounds.js";
import {buildStoryPlan,STORY_SCENES} from "../src/utils/musicStoryAnimation.js";

test("all twelve locations are available to the storyboard and self contained",()=>{
  assert.equal(Object.keys(places).length,12);
  const scenes=new Set();
  for(const id of Object.keys(places)){
    const svg=illustratedBackgroundSvg(id);
    assert.equal(svg,placeSvg(id));
    assert.ok(STORY_SCENES[id]);
    assert.match(svg,/viewBox="0 0 1600 900"/);
    assert.doesNotMatch(svg,/href=|<script|<image|NaN|undefined|url\((?!#)/);
    scenes.add(svg);
  }
  assert.equal(scenes.size,12);
  assert.equal(placeSvg("__proto__"),null);
});

test("one local decode per location even for concurrent preview and export",async t=>{
  const sources=[];
  const prev=globalThis.Image;
  t.after(()=>{if(prev)globalThis.Image=prev;else delete globalThis.Image;});
  globalThis.Image=class {
    naturalWidth=1600;
    naturalHeight=900;
    set src(value){sources.push(value);queueMicrotask(()=>this.onload());}
  };
  const ids=["bank","home","bank","market","pharmacy","unknown"];
  const [a,b]=await Promise.all([loadAnimationBackgrounds(ids),loadAnimationBackgrounds(ids)]);
  assert.equal(sources.length,4);
  assert.ok(sources.every(s=>s.startsWith("data:image/svg+xml;")));
  assert.equal(a.bank,b.bank);
  assert.equal(a.unknown,undefined);
});

test("bank and neighbourhood beats resolve without the abstract fallback",()=>{
  const plan=buildStoryPlan([{start:0,lines:["Die Bank ist offen."]},{start:3,lines:["Die Nachbarn kommen."]}],{overrides:{0:"bank",1:"community"}});
  const ids=animationBackgroundIds(plan);
  assert.ok(ids.includes("bank")&&ids.includes("community"));
  assert.ok(!ids.includes("bakery"));
});
