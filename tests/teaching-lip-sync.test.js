import test from 'node:test';
import assert from 'node:assert/strict';
import {lipEnergy,lipAnalysisUrl} from '../src/utils/teachingLipSync.js';
const samples=new Float32Array(1000).fill(.2);
const buffer={sampleRate:100,numberOfChannels:1,length:samples.length,getChannelData:()=>samples};
const cues=[{start:1,end:2,text:'Hallo'},{start:3,end:4,text:'Tschüss'}];
test('mouth follows recording level only while playing and within timed vocal lines',()=>{
 assert.ok(lipEnergy(buffer,1.2,{cues,timed:true})>.2);
 assert.equal(lipEnergy(buffer,2.5,{cues,timed:true}),0);
 assert.equal(lipEnergy(buffer,1.2,{cues,timed:true,playing:false}),0);
 assert.ok(lipEnergy(buffer,2.5,{timed:false})>.2);
 assert.equal(lipEnergy(buffer,12,{timed:false}),0);
 assert.equal(lipEnergy(null,1),0);
});
test('analysis requests only the existing public music download endpoint',()=>{
 assert.equal(lipAnalysisUrl('https://www.falowen.app/api/music?track=example'),'https://www.falowen.app/api/music?track=example&download=1');
 assert.equal(lipAnalysisUrl('https://evil.example/api/music?track=example'),'');
 assert.equal(lipAnalysisUrl('https://www.falowen.app/api/private?track=example'),'');
});
