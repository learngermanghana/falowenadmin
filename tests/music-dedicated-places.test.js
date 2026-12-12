import test from "node:test";
import assert from "node:assert/strict";
import {animationBackgroundIds,illustratedBackgroundSvg} from "../src/utils/musicAnimationBackgrounds.js";
import {buildStoryPlan,drawStoryScene,resolveStoryBeat} from "../src/utils/musicStoryAnimation.js";
import {drawFriendGrammar,friendSongKey} from "../src/utils/musicFriendGrammar.js";
import {interviewSongKey} from "../src/utils/musicInterviewStory.js";

for(const [title,text,key,place,objectKey] of [
  ["Mein Bester Freund","Ich treffe meinen Freund.","friendGrammar","community",friendSongKey],
  ["Ich sehe den Hund","Ich sehe den Hund.","dogCases","garden"],
  ["Am Montag fange ich an","Der Arbeitsvertrag liegt hier.","interview","meetingRoom",interviewSongKey],
  ["Hallo, wie geht's?","Guten Morgen!","greetings","community"],
  ["Mit dem Rad, mit dem Zug","Ich fahre mit dem Rad.","radZug","community"],
  ["Wo ist mein Schlüssel?","Unter dem Bett.","homeSearch","studyWall"],
  ["Bina, tut mir leid","Es regnet.","weatherAppointment","studyWall"],
  ["Wo ist der Bahnhof?","Gehen Sie geradeaus!","directions","townPlan"],
]){
  test(title+" keeps its own actions over local scenery",()=>{
    const plan=buildStoryPlan([{start:0,lines:[text],lineCues:[{start:0,end:3}]}],{title,objectKey});
    const beat=resolveStoryBeat(plan[0],1);
    assert.equal(beat.key,key);
    assert.ok(animationBackgroundIds(plan).includes(place));
    assert.doesNotMatch(illustratedBackgroundSvg(place),/href=|<image|NaN|undefined/);
    const image={naturalWidth:1600,naturalHeight:900};
    const backgrounds={[place]:image};
    for(const [width,height] of [[1280,720],[720,1280]]){
      const drawn=[];
      const ctx=new Proxy({canvas:{width,height},drawImage:value=>drawn.push(value),
        createLinearGradient:()=>({addColorStop(){}}),measureText:s=>({width:s.length*10})},
        {get:(obj,k)=>obj[k]??(()=>{})});
      if(key==="friendGrammar")drawFriendGrammar(ctx,text,1,backgrounds,1);
      else drawStoryScene(ctx,key,1,"",{...beat,backgrounds,beatStart:0,beatEnd:3});
      assert.deepEqual(drawn,[image]);
    }
  });
}
