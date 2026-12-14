import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { transformWithEsbuild } from 'vite';
const require = createRequire(import.meta.url);
const React = require('react');
const { JSDOM } = require('jsdom');

test('annotation board keeps local per-slide notes, clears and undoes; editing is not navigation', async () => {
  const dom = new JSDOM('<div id="root"></div>', { pretendToBeVisual: true });
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const { createRoot } = require('react-dom/client');
  const path = 'src/components/PresenterControls.jsx';
  const { code } = await transformWithEsbuild(fs.readFileSync(path, 'utf8'), path, { loader: 'jsx', format: 'cjs', jsx: 'automatic' });
  const module = { exports: {} };
  new Function('require', 'module', 'exports', code)(name => name.endsWith('.css') ? {} : require(name), module, module.exports);
  const { useSlideAnnotations, SlideAnnotationLayer, SlideAnnotationToolbar } = module.exports;
  let board;
  function Harness({ slide }) {
    board = useSlideAnnotations(slide, 'lesson');
    return React.createElement(React.Fragment, null,
      React.createElement(SlideAnnotationToolbar, { board }),
      React.createElement('main', { className: 'presenter-content' }, React.createElement(SlideAnnotationLayer, { key: slide, board })));
  }
  const root = createRoot(document.querySelector('#root'));
  const render = slide => React.act(() => root.render(React.createElement(Harness, { slide })));
  const click = label => React.act(() => [...document.querySelectorAll('button')].find(b => b.textContent === label).click());
  try {
    await render('lesson:one');
    assert.equal(document.querySelector('.slide-annotation-layer'), null);
    await click('Annotate');
    await click('Pen');
    await React.act(() => board.add({ kind: 'stroke', points: [[10, 12], [20, 22]], width: 3, color: '#c81e1e', opacity: 1 }));
    await React.act(() => board.add({ kind: 'text', x: 10, y: 30, width: 220, color: '#172033', text: 'Verb am Ende' }));
    assert.equal(document.querySelector('.slide-annotation-note-text').textContent, 'Verb am Ende');
    await click('Text box');
    assert.equal(document.querySelector('textarea').value, 'Verb am Ende');
    await React.act(() => board.edit(board.items[1].id, 'Neuer Satz'));
    await React.act(() => board.updateNote(board.items[1].id, { x: 60, y: 70, width: 260, height: 150, fontSize: 30 }));
    assert.equal(document.querySelector('.slide-annotation-note').style.fontSize, '30px');
    assert.equal(document.querySelector('.slide-annotation-note').style.width, '260px');
    await click('Undo');
    assert.equal(board.items[1].width, 220);
    await click('Whiteboard');
    assert.equal(board.items.length, 0);
    assert.equal(document.querySelector('.slide-annotation-layer').dataset.whiteboard, 'true');
    await React.act(() => board.add({ kind: 'text', x: 5, y: 5, width: 200, text: 'Whiteboard example' }));
    await click('Back to slide');
    assert.equal(board.items.length, 2);
    await render('lesson:two');
    await click('Whiteboard');
    assert.equal(board.items[0].text, 'Whiteboard example');
    await click('Clear whiteboard');
    await click('Undo');
    assert.equal(board.items.length, 1);
    await click('Back to slide');
    await render('lesson:one');
    await click('Done annotating');
    assert.equal(board.tool, 'pointer');
    assert.equal(document.querySelector('.slide-annotation-note-text').textContent, 'Neuer Satz');
    await render('lesson:two');
    assert.equal(board.items.length, 0);
    await render('lesson:one');
    assert.equal(board.items.length, 2);
    await click('Annotate');
    await click('Clear slide');
    assert.equal(board.items.length, 0);
    await click('Undo');
    assert.equal(board.items.length, 2);
  } finally {
    await React.act(() => root.unmount());
    dom.window.close();
    delete globalThis.window;
    delete globalThis.document;
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  }
});

test('all three teacher presenters wire the shared layer and controls', () => {
  for (const path of ['TeachingSlidePresenter.jsx', 'A1GrammarPresenter.jsx', 'SwahiliTeachingSlides.jsx']) {
    const source = fs.readFileSync('src/components/' + path, 'utf8');
    assert.match(source, /const annotations = useSlideAnnotations\(/);
    assert.match(source, /<SlideAnnotationLayer key=\{annotations.slideKey\} board=\{annotations\}/);
    assert.match(source, /<PresenterControls (?:focus )?annotations=\{annotations\}/);
  }
});
