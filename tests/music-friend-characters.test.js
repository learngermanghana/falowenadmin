import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { friendScene, friendGrammarParts, drawFriendGrammar } from "../src/utils/musicFriendGrammar.js";

test("friend and brother scenes use a second actor, not a dog or an abstract panel",()=>{
  assert.deepEqual(friendScene("Ich treffe meinen Freund."),{prop:"",partner:true,brother:false,action:"meet"});
  assert.equal(friendScene("Ich besuche meinen Bruder.").brother,true);
  assert.equal(friendScene("Er wird ein guter Koch.").action,"cook");
  assert.equal(friendScene("Ich brauche dich!").partner,true);
});
test("each concrete noun and action follows the lyric",()=>{
  for(const [line,prop,action] of [
    ["Ich liebe meinen Hund.","dog","love"],
    ["Ich brauche einen Tisch.","table","need"],
    ["Ich kaufe einen Stuhl.","chair","buy"],
    ["Ich suche meinen Schlüssel.","key","search"],
    ["Ich finde meinen Schlüssel.","key","find"],
    ["Ich sehe einen Bus.","bus","look"],
    ["Ich nehme einen Bus.","bus","board"]
  ]) {
    assert.equal(friendScene(line).prop,prop);
    assert.equal(friendScene(line).action,action);
    assert.equal(friendScene(line).partner,false);
  }
  assert.equal(friendScene("").prop,"");
  assert.equal(friendScene("").partner,false);
});
test("same vocabulary shows the correct grammatical phrase in both cases",()=>{
  assert.equal(friendGrammarParts("Das ist mein Freund.").find(p=>p.role==="nominative").text,"mein Freund");
  assert.equal(friendGrammarParts("Ich treffe meinen Freund.").find(p=>p.role==="accusative").text,"meinen Freund");
  assert.deepEqual(friendGrammarParts(""),[]);
});
test("renderer draws active scenes and clears lyric grammar on silence in both formats",()=>{
  for(const [width,height] of [[640,360],[720,1280]]){
    const labels=[];
    const ctx=new Proxy({canvas:{width,height},fillText(value){labels.push(value)},createLinearGradient(){return {addColorStop(){}}}},{
      get(target,key){return key in target?target[key]:()=>{};}
    });
    for(const line of ["Ich treffe meinen Freund.","Er wird ein guter Koch.","Ich liebe meinen Hund.","Ich brauche einen Tisch.","Ich kaufe einen Stuhl.","Ich suche meinen Schlüssel.","Ich finde meinen Schlüssel.","Ich sehe einen Bus.","Ich besuche meinen Bruder."]){
      labels.length=0;
      drawFriendGrammar(ctx,line,1);
      assert.ok(labels.includes("Mein Bester Freund"));
      assert.ok(labels.includes("Verb"));
    }
    labels.length=0;
    drawFriendGrammar(ctx,"",0);
    assert.deepEqual(labels,["Mein Bester Freund"]);
  }
});
test("classroom and Studio use the shared exact-recording renderer",()=>{
  const classroom=readFileSync(new URL("../src/components/TeachingSongAnimation.jsx",import.meta.url),"utf8");
  const studio=readFileSync(new URL("../src/utils/musicLyricsVideo.js",import.meta.url),"utf8");
  assert.match(classroom,/objectKey===friendSongKey/);
  assert.match(classroom,/drawFriendGrammar\(ctx,line/);
  assert.match(studio,/drawFriendGrammar\(ctx, line/);
});
