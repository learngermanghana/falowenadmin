import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile, unlink } from 'node:fs/promises';
import { build } from 'esbuild';
import { JSDOM } from 'jsdom';
import React, {act} from 'react';
import {createRoot} from 'react-dom/client';

test('animation follows the existing player and shows lyrics only with complete matching cues',async()=>{
 const out='.teaching-song-test-bundle.mjs';
 await build({entryPoints:['src/components/TeachingSongAnimation.jsx'],outfile:out,bundle:true,format:'esm',platform:'node',jsx:'automatic',external:['react','react/jsx-runtime'],loader:{'.css':'empty'},logLevel:'silent'});
 const dom=new JSDOM('<div id="root"></div>',{url:'https://example.test/'});
 const previous={window:globalThis.window,document:globalThis.document,requestAnimationFrame:globalThis.requestAnimationFrame,cancelAnimationFrame:globalThis.cancelAnimationFrame,IS_REACT_ACT_ENVIRONMENT:globalThis.IS_REACT_ACT_ENVIRONMENT};
 globalThis.window=dom.window;globalThis.document=dom.window.document;globalThis.IS_REACT_ACT_ENVIRONMENT=true;
 globalThis.requestAnimationFrame=()=>1;globalThis.cancelAnimationFrame=()=>{};
 const words=[];const ctx=new Proxy({canvas:{width:1280,height:720},measureText:text=>({width:text.length*20}),createLinearGradient:()=>({addColorStop(){}}),fillText:(s)=>words.push(s)},{get:(t,k)=>k in t?t[k]:()=>{},set:(t,k,v)=>(t[k]=v,true)});
 dom.window.HTMLCanvasElement.prototype.getContext=()=>ctx;
 const player=new dom.window.EventTarget();player.currentTime=2;player.paused=true;player.ended=false;
 const {default:Component}=await import('../'+out+'?test='+Date.now());
 const root=createRoot(document.getElementById('root'));
 try{
  const props={audioRef:{current:player},title:'Ich brauche einen Termin',lyrics:'Hallo\nTschüss',cues:[{start:1,end:2.5,text:'Hallo'},{start:4,text:'Tschüss'}],timingStatus:'estimated'};
  await act(()=>root.render(React.createElement(Component,props)));
  const checkbox=document.querySelector('input');assert.equal(checkbox.disabled,false);assert.equal(words.includes('Hallo'),false);
  await act(()=>checkbox.click());assert.equal(document.querySelectorAll("canvas").length,2);assert.ok(words.includes('Hallo'));assert.match(document.body.textContent,/geschätzt/);
  const strip=document.querySelector('.song-caption-strip');assert.equal(strip.hidden,false);
  player.currentTime=3;await act(()=>player.dispatchEvent(new dom.window.Event('seeked')));assert.equal(strip.hidden,true);
  words.length=0;player.currentTime=4.5;await act(()=>player.dispatchEvent(new dom.window.Event('seeked')));assert.ok(words.includes('Tschüss'));
  assert.equal(strip.hidden,false);
  await act(()=>root.render(React.createElement(Component,{...props,cues:[{start:1,text:'unrelated'}]})));
  assert.equal(document.querySelectorAll("canvas").length,1);assert.equal(document.querySelector('input').disabled,true);assert.match(document.body.textContent,/noch nicht verfügbar/);
 }finally{await act(()=>root.unmount());dom.window.close();Object.assign(globalThis,previous);await unlink(out);}
});

test('all three-tab teaching music players mount the animation in their listening view',async()=>{
 for(const file of ['PublishedSongLessonStage.jsx','LinkedPublishedSongLessonStage.jsx','SwahiliSlideMusic.jsx']){
  const source=await readFile('src/components/'+file,'utf8');assert.match(source,/TeachingSongAnimation/);assert.match(source,/view\s*===\s*['"]listen['"]/);
 }
});
