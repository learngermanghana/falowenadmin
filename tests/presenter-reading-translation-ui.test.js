import test from 'node:test';
import assert from 'node:assert/strict';
import Module from 'node:module';
import {resolve} from 'node:path';
import {build} from 'esbuild';
import {JSDOM} from 'jsdom';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {getSlidesByCourse} from '../src/data/teachingSlides.js';
import {buildTeachingPresenterStages} from '../src/utils/teachingPresenter.js';
import {applyB1GoethePractice} from '../src/utils/b1GoethePresenter.js';
import {withClassroomGameFinale} from '../src/utils/classroomGameFinale.js';
import {presentationPrompt} from '../src/utils/classPresentation.js';
import {B1_WORKBOOK_PRESENTATIONS} from '../src/data/b1WorkbookPresentations.js';
import {A2_WORKBOOK_PRESENTATIONS} from '../src/data/a2WorkbookPresentations.js';
import {PRESENTER_READING_TRANSLATIONS} from '../src/data/presenterReadingTranslations.js';

// Keep the real presenter, numbered reading, navigation and translation controls.
// Unrelated media/roster widgets cannot contact external services during this test.
const leaves=new Set(['LessonSongStage.jsx','C2GrammarTeaching.jsx','B1HousingChoicePractice.jsx','B1SustainabilityDecisions.jsx','A2SportMatchmaker.jsx','InteractiveLessonOpening.jsx','PresenterStudentPicker.jsx','PresenterSessionTimer.jsx','GameSoundtrack.jsx']);
const bundle=await build({entryPoints:['src/components/TeachingSlidePresenter.jsx'],bundle:true,platform:'node',format:'cjs',packages:'external',jsx:'automatic',loader:{'.css':'empty','.webp':'dataurl'},define:{'import.meta.env':'{}'},write:false,plugins:[{name:'unrelated-presenter-widgets',setup(b){
 b.onResolve({filter:/\.jsx$/},args=>leaves.has(args.path.split('/').at(-1))?{path:args.path,namespace:'presenter-leaf'}:args.path.endsWith('MusicTeachingStages.jsx')?{path:args.path,namespace:'presenter-music'}:undefined);
 b.onLoad({filter:/.*/,namespace:'presenter-leaf'},()=>({contents:'export default function Widget(){return null;}',loader:'js'}));
 b.onLoad({filter:/.*/,namespace:'presenter-music'},()=>({contents:'export const MusicVideoStage=()=>null;export const MusicReadingStage=()=>null;',loader:'js'}));
}}]});
const compiled=new Module(resolve('tests/reading-presenter-compiled.cjs'));compiled.paths=Module._nodeModulePaths(process.cwd());compiled._compile(bundle.outputFiles[0].text,resolve('tests/reading-presenter-compiled.cjs'));
const Presenter=compiled.exports.default;
for(const level of ['A2','B1'])test(level+' all 28 real reading slides reveal only the selected sentence and reset on navigation',async(t)=>{
 const dom=new JSDOM('<div id="root"></div>',{url:'https://admin.falowen.app',pretendToBeVisual:true});const w=dom.window;
 Object.assign(globalThis,{window:w,document:w.document,localStorage:w.localStorage,IS_REACT_ACT_ENVIRONMENT:true});
 w.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){}});
 w.HTMLElement.prototype.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};
 globalThis.ResizeObserver=class {observe(){}disconnect(){}};
 let fetches=0;globalThis.fetch=()=>{fetches++;throw Error('Saved translations must not call an API');};
 const root=createRoot(document.getElementById('root'));t.after(async()=>{await act(async()=>root.unmount());dom.window.close();});
 const click=async node=>{assert.ok(node);await act(async()=>node.click());};
 const button=text=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===text);
 for(const slide of getSlidesByCourse(level)){
  await act(async()=>root.render(React.createElement(Presenter,{slide,onExit(){}})));
  const stages=withClassroomGameFinale(slide,applyB1GoethePractice(slide,slide.classroomStages?.length?slide.classroomStages:buildTeachingPresenterStages(slide)));const index=stages.findIndex(s=>s.variant==='lesson-reading');
  const jump=document.querySelector('.presenter-stage-jump select');assert.ok(jump,slide.assignmentId);
  if(level==='B1' && [17,23].includes(slide.dayNumber)) {
   assert.equal(index,-1,'dedicated Goethe lesson does not have a regular reading stage');
   assert.ok(stages.some(s=>s.id==='b1-goethe-practice'));
   const practice=stages.findIndex(s=>s.id==='b1-goethe-practice');
   await act(async()=>{jump.value=String(practice);jump.dispatchEvent(new w.Event('change',{bubbles:true}));});
   assert.ok(document.querySelector('main').textContent.includes(stages[practice].title));
   continue;
  }
  assert.ok(index>=0,slide.assignmentId+' must have a reading stage');
  if (level === 'A2' && [2, 23].includes(slide.dayNumber)) {
   const first = stages.findIndex(stage => stage.type === 'workbook-grammar');
   await act(async () => {
    jump.value = String(first);
    jump.dispatchEvent(new w.Event('change', { bubbles: true }));
   });
   const grammarPages = stages.filter(stage => stage.type === 'workbook-grammar');
   for (const page of grammarPages) {
    const board = document.querySelector('.presenter-content-workbook-grammar');
    assert.equal(board.querySelector('h1').textContent, page.title);
    assert.equal(board.querySelectorAll('blockquote').length, page.items.filter(item => item.example).length);
    for (const solution of board.querySelectorAll('details')) {
     assert.equal(solution.open, false);
     await click(solution.querySelector('summary'));
     assert.equal(solution.open, true);
    }
    await click(button('Next slide →'));
   }
   assert.ok(document.querySelector('.presenter-stage-common-mistakes'));
  }
  if (level === 'B1' && slide.dayNumber === 2) {
   const grammarIndex = stages.findIndex(stage => stage.id === 'workbook-grammar');
   const grammar = stages[grammarIndex];
   const navigate = async target => {
    await act(async () => {
     jump.value = String(target);
     jump.dispatchEvent(new w.Event('change', { bubbles: true }));
    });
   };
   await navigate(grammarIndex);
   const board = document.querySelector('.presenter-stage-workbook-grammar');
   assert.equal(board.querySelector('h1').textContent, grammar.title);
   assert.equal(board.querySelector('blockquote').textContent, grammar.items[0].example);
   assert.equal(board.querySelector('details').open, false);
   await click(board.querySelector('summary'));
   assert.equal(board.querySelector('details').open, true);
   assert.equal(board.querySelector('details p').textContent, grammar.items.at(-1).answer);
   await click(button('Next slide →'));
   assert.ok(document.querySelector('.presenter-stage-common-mistakes'));
   await navigate(grammarIndex);
   assert.equal(document.querySelector('.presenter-stage-workbook-grammar details').open, false);
  }
  await act(async()=>{jump.value=String(index);jump.dispatchEvent(new w.Event('change',{bubbles:true}));});
  assert.ok(document.querySelector('.presenter-knowledge.has-saved-translations'),slide.assignmentId);
  assert.equal(document.querySelector('.presenter-translation-meaning'),null,'English is hidden on each new slide');
  assert.equal(button('Select a sentence to translate').disabled,true);
  await click(document.querySelector('[aria-label="Highlight sentence 3"]'));
  assert.equal(document.querySelector('.presenter-translation-meaning'),null,'selecting alone does not reveal English');
  await click(button('Translate sentence 3'));
  const saved=PRESENTER_READING_TRANSLATIONS[slide.assignmentId].reading;
  assert.equal(document.querySelector('.presenter-translation-meaning p').textContent,saved[2].en);
  assert.equal(document.querySelectorAll('.presenter-translation-meaning').length,1);
  await click(document.querySelector('[aria-label="Highlight sentence 4"]'));
  assert.equal(document.querySelector('.presenter-translation-meaning p').textContent,saved[3].en,'a new selection replaces the one translation');
  assert.ok(document.querySelector('.presenter-knowledge-text').textContent.includes(saved[2].de),'German stays visible');
  await click(button('Hide translation'));assert.equal(document.querySelector('.presenter-translation-meaning'),null);
  await click(button('Translate sentence 4'));
  await click(button('Next slide →'));
  assert.equal(document.querySelector('.presenter-translation-meaning'),null,'next slide clears English');
  await act(async()=>{jump.value=String(index);jump.dispatchEvent(new w.Event('change',{bubbles:true}));});
  assert.equal(document.querySelector('.presenter-translation-meaning'),null,'returning to the reading keeps English hidden');
  assert.equal(button('Select a sentence to translate').disabled,true);
  if(level==='B1'){
   const navigate=async id=>{await act(async()=>{jump.value=String(stages.findIndex(s=>s.id===id));jump.dispatchEvent(new w.Event('change',{bubbles:true}));});};
   if (slide.dayNumber === 15) {
    await navigate('grammar-check');
    const lab = document.querySelector('[aria-label="B1 Tag 15: Abläufe im Homeoffice"]');
    assert.ok(lab);
    assert.equal(lab.querySelectorAll('tbody tr').length, 3);
    assert.equal(lab.querySelector('.a2-application-lab__model'), null);
    await click(button('Lösung zeigen'));
    assert.match(lab.querySelector('.a2-application-lab__model').textContent, /Die Dateien werden täglich online geteilt/);
    await click(button('✓ Sicher'));
    assert.match(lab.querySelector('.a2-application-lab__footer').textContent, /1 von 3 überprüft · 1 sicher/);
    await click(button('Weiter →'));
    assert.equal(lab.querySelector('.a2-application-lab__model'), null);
    assert.match(lab.querySelector('h2').textContent, /Modalpassiv/);
   }
   await navigate('common-mistakes');
   assert.equal(document.querySelector('.presenter-grammar-check h1').textContent,'Common mistakes · Häufige Fehler');
   await navigate('workbook-presentation');
   const task=B1_WORKBOOK_PRESENTATIONS[slide.dayNumber],panel=()=>document.querySelector('[role="tabpanel"]');
   const tab=text=>[...document.querySelectorAll('[role="tab"]')].find(b=>b.textContent===text);
   assert.equal(document.querySelector('.presenter-b1-presentation h2').textContent,task.choices?.[0].prompt||task.prompt);
   assert.ok(panel().textContent.includes(task.instructions));
   assert.equal(document.querySelector('.presenter-b1-presentation-outline'),null,'outline is hidden until requested');
   await click(tab('Gliederung'));
   assert.equal(document.querySelectorAll('.presenter-b1-presentation-outline > li').length,task.structure.length);
   const starter=panel().querySelector('details');if(starter){assert.equal(starter.open,false);await click(starter.querySelector('summary'));assert.equal(starter.open,true);}
   if(tab('Ideen & Redemittel')){await click(tab('Ideen & Redemittel'));const idea=panel().querySelector('details');assert.equal(idea.open,false);await click(idea.querySelector('summary'));assert.equal(idea.open,true);}
   if(task.choices){
    const select=document.querySelector('.presenter-b1-presentation-choice select');
    await act(async()=>{select.value='1';select.dispatchEvent(new w.Event('change',{bubbles:true}));});
    assert.equal(document.querySelector('.presenter-b1-presentation h2').textContent,task.choices[1].prompt);
    assert.equal(tab('Aufgabe').getAttribute('aria-selected'),'true');
   }
   await click(tab('Gliederung'));
   await act(async()=>tab('Gliederung').dispatchEvent(new w.KeyboardEvent('keydown',{key:'Home',bubbles:true})));
   assert.equal(tab('Aufgabe').getAttribute('aria-selected'),'true','keyboard tab navigation selects task');
   assert.ok(button('Next slide →'));
   if(stages.at(-1).type==='classroom-game'){
    await click(button('Next slide →'));
    assert.ok(document.querySelector('[aria-label="Classroom game"]'),slide.assignmentId+' game follows presentation');
    assert.ok(button('Next slide →'), 'the classroom game is not the final presenter stage');
   }else await navigate('lesson-summary');
   assert.equal(document.querySelector('[aria-label="B1 workbook presentation"]'),null);
   await navigate('workbook-presentation');assert.equal(tab('Aufgabe').getAttribute('aria-selected'),'true','navigation resets the panel');
   const select=document.querySelector('.presenter-b1-presentation-choice select');if(select)assert.equal(select.value,'0');
  }
  if(level==='A2'){
   const navigate=async id=>{await act(async()=>{jump.value=String(stages.findIndex(s=>s.id===id));jump.dispatchEvent(new w.Event('change',{bubbles:true}));});};
   await navigate('common-mistakes');
   assert.equal(document.querySelector('.presenter-grammar-check h1').textContent,'Common mistakes · Häufige Fehler');
   const correction=document.querySelector('.presenter-grammar-check details');
   assert.equal(correction.open,false);
   await click(correction.querySelector('summary'));assert.equal(correction.open,true);
   await navigate('workbook-presentation');
   const task=A2_WORKBOOK_PRESENTATIONS[slide.dayNumber];
   const workbookStage=stages.find(s=>s.id==='workbook-presentation');
   if(!workbookStage.speakingMock){
    assert.ok(document.querySelector('[aria-label="Workbook presentation"]'));
    assert.equal(document.querySelector('.presenter-workbook-presentation h2').textContent,task.presentationPractice?.prompt || task.prompt);
    if(task.presentationPractice)assert.ok(document.querySelector('[aria-label="Individual presentation practice"]'));
    const guide=document.querySelector('[aria-label="Presentation question mode"]');
    const prompt=presentationPrompt(task);
    assert.deepEqual([...guide.querySelectorAll('li strong')].map(node=>node.textContent),prompt.questions);
    await click(button('Keyword mode · exam practice'));
    assert.deepEqual([...guide.querySelectorAll('li strong')].map(node=>node.textContent),prompt.keywords);
    await click(button('Question mode'));
    if(task.presentationPractice)assert.equal(document.querySelectorAll('.presenter-presentation-points li').length,prompt.questions.length+task.branches.length);
    const starter=document.querySelector('.presenter-presentation-points details');
    if(starter){assert.equal(starter.open,false);await click(starter.querySelector('summary'));assert.equal(starter.open,true);
    assert.equal(starter.querySelector('p').textContent,(task.presentationPractice||task).branches[0].starter);}
   }else{
    const mock=document.querySelector('[aria-label="Goethe A2 Sprechprüfung"]');
    assert.ok(mock);
    const select=mock.querySelector('select');
    assert.equal(select.options.length,workbookStage.speakingMock.length);
    await act(async()=>{select.value='1';select.dispatchEvent(new w.Event('change',{bubbles:true}));});
    assert.equal(mock.querySelector('h2').textContent,workbookStage.speakingMock[1].title);
   }
   assert.ok(button('Next slide →'));
   if(stages.at(-1).type==='classroom-game'){
    await click(button('Next slide →'));
    assert.ok(document.querySelector('[aria-label="Classroom game"]'),slide.assignmentId+' game follows presentation');
    assert.ok(button('Next slide →'), 'the classroom game is not the final presenter stage');
   }else await navigate('lesson-summary');
   assert.equal(document.querySelector('[aria-label="Workbook presentation"]'),null);
   await navigate('workbook-presentation');
   assert.ok(document.querySelector(workbookStage.speakingMock?'[aria-label="Goethe A2 Sprechprüfung"]':'[aria-label="Workbook presentation"]'));
   const select=document.querySelector('.presenter-presentation-choice select');
   if(select)assert.equal(select.value,'0','mock selection resets on navigation');
  }
 }
 assert.equal(fetches,0);
});
