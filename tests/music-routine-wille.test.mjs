import test from 'node:test';
import assert from 'node:assert/strict';
import {buildStoryPlan, resolveStoryBeat} from '../src/utils/musicStoryAnimation.js';

function plan(title,lines,opts={}) {
  return buildStoryPlan([{lines,start:0,lineCues:lines.map((_,i)=>({start:i*3,end:i*3+2}))}],{title,...opts})[0];
}
test('routine clocks and activities follow sung lines',()=>{
  const p=plan('Tunasoma Saa Pamoja',['Saa kumi na mbili asubuhi,','Saa mbili kasorobo,','Saa nne na dakika kumi,','Tunasoma, tunaandika,','Saa tisa na nusu alasiri,','Ninalala, ninapumzika.']);
  assert.deepEqual(p.beats.map(b=>b.labels.clock),['6:00','7:45','10:10',undefined,'3:30',undefined]);
  assert.equal(resolveStoryBeat(p,9).action,'write');
  assert.equal(resolveStoryBeat(p,15).key,'bedroom');
  assert.equal(resolveStoryBeat(p,3).props.includes('clock'),true);
});
test('B1 chorus alternates journey and duet, preserving overrides',()=>{
  const lines=['Wo ein Wille ist, ist auch ein Weg,','Ich gebe nicht auf, ich glaube an mich,'];
  const p=plan('Wo ein Wille ist',lines);
  assert.equal(resolveStoryBeat(p,2.9).action,'walk');
  assert.equal(resolveStoryBeat(p,3).action,'duet');
  assert.equal(plan('Wo ein Wille ist',lines,{overrides:{0:'city'},actions:{0:'talk'}}).beats[1].key,'city');
});

test('split phrases preserve the intended clock reading',()=>{
  const p=plan('Tunasoma Saa Pamoja',['Saa tatu kasorobo—','Ni saa mbili na dakika','Arobaini na tano!','Saa kumi na moja','Na dakika ishirini,']);
  assert.deepEqual(p.beats.map(b=>b.labels.clock),['8:45','8:45','8:45','5:20','5:20']);
});

test('manual locations suppress automatic stage duets in both languages',()=>{
  for(const [title,line] of [['Wo ein Wille ist','Ich gebe nicht auf, ich glaube an mich,'],['Tunasoma Saa Pamoja','Tunaimba, tunajifunza!']]){
    const overrides={0:'city'};
    const beat=resolveStoryBeat(plan(title,[line],{overrides}),0);
    assert.equal(beat.key,'city');
    assert.equal(beat.action,'dance');
    assert.equal(resolveStoryBeat(plan(title,[line],{overrides:{0:'stage'}}),0).action,'duet');
    const explicit=resolveStoryBeat(plan(title,[line],{overrides,actions:{0:'duet'}}),0);
    assert.equal(explicit.key,'stage');
    assert.equal(explicit.action,'duet');
  }
});
