import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { transformWithEsbuild } from 'vite';
const require = createRequire(import.meta.url);
const React = require('react');
const { JSDOM } = require('jsdom');

test('annotation board keeps local per-slide notes, clears and undoes; editing is not navigation', async () => {
  const dom = new JSDOM('<div id="root"></div>', { pretendToBeVisual: true, url: "https://test.example" });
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
  function Harness({ slide, dockable = false }) {
    board = useSlideAnnotations(slide, 'lesson');
    return React.createElement('div', { className: 'presenter-stage' },
      React.createElement('footer', null, React.createElement(SlideAnnotationToolbar, { board, dockable })),
      React.createElement('main', { className: 'presenter-content' }, React.createElement(SlideAnnotationLayer, { key: slide, board })));
  }
  const root = createRoot(document.querySelector('#root'));
  const render = (slide, dockable = false) => React.act(() => root.render(React.createElement(Harness, { slide, dockable })));
  const click = label => React.act(() => [...document.querySelectorAll('button')].find(b => (b.getAttribute('aria-label') || b.textContent) === label || b.textContent === label).click());
  try {
    await render('lesson:one');
    assert.equal(document.querySelector('.slide-annotation-layer'), null);
    await click('Annotate');
    await click('Collapse tools');
    assert.equal(document.querySelector('.slide-annotation-toolbar').dataset.collapsed, 'true');
    await click('Show tools');
    await React.act(() => document.querySelector('.slide-toolbar-grip').dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true })));
    assert.match(document.querySelector('.slide-annotation-toolbar').style.transform, /-24px/);
    await click('Reset position');
    await click('Spotlight');
    await React.act(() => document.querySelector('.slide-annotation-ink').dispatchEvent(new window.MouseEvent('pointermove', { bubbles: true, clientX: 10, clientY: 10 })));
    assert.ok(document.querySelector('.slide-spotlight'));
    await click('Laser pointer');
    await React.act(() => document.querySelector('.slide-annotation-ink').dispatchEvent(new window.MouseEvent('pointermove', { bubbles: true, clientX: 10, clientY: 10 })));
    assert.ok(document.querySelector('.slide-laser'));
    assert.equal(board.items.length, 0);
    await click('Rectangle');
    await React.act(() => {
      const svg = document.querySelector('.slide-annotation-ink');
      for (const type of ['pointerdown', 'pointermove', 'pointerup']) svg.dispatchEvent(new window.MouseEvent(type, { bubbles: true, button: 0, clientX: 10, clientY: 10 }));
    });
    assert.equal(board.items[0].points.length, 5);
    await click('Undo');
    await React.act(() => window.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'v', altKey: true, shiftKey: true })));
    assert.equal(board.tool, 'vanish');
    await click('Vanishing Pen');
    const duration = document.querySelector('[aria-label="Vanishing pen duration"]');
    assert.equal(duration.value, '3000');
    assert.deepEqual([...duration.options].map(option => option.value), ['3000', '5000', '10000']);
    await React.act(() => { duration.value = '5000'; duration.dispatchEvent(new window.Event('change', { bubbles: true })); });
    assert.equal(board.vanishMs, 5000);
    await React.act(() => { duration.value = '3000'; duration.dispatchEvent(new window.Event('change', { bubbles: true })); });
    const ink = document.querySelector('.slide-annotation-ink');
    await React.act(() => {
      for (const type of ['pointerdown', 'pointermove', 'pointerup']) {
        ink.dispatchEvent(new window.MouseEvent(type, { bubbles: true, button: 0, clientX: 10, clientY: 10 }));
      }
    });
    assert.equal(board.temporaryItems.length, 1);
    assert.equal(board.temporaryItems[0].vanishMs, 3000);
    assert.equal(board.items.length, 0);
    assert.equal(board.canUndo, false);
    assert.equal(document.querySelector('.slide-vanishing-stroke').style.animationDuration, '3000ms');
    await click('Pen');
    await React.act(() => new Promise(resolve => setTimeout(resolve, 3100)));
    assert.equal(board.temporaryItems.length, 0);
    assert.equal(document.querySelector('.slide-vanishing-stroke'), null);
    const temporaryStroke = { kind: 'stroke', points: [[10, 12], [20, 22]], width: 5, color: '#c81e1e', opacity: 1, vanishMs: 10000 };
    await React.act(() => board.add(temporaryStroke));
    await click('Clear slide');
    assert.equal(board.temporaryItems.length, 0);
    assert.equal(board.canUndo, false);
    await React.act(() => board.add(temporaryStroke));
    await render('lesson:two');
    assert.equal(board.temporaryItems.length, 0);
    await render('lesson:one');
    assert.equal(board.temporaryItems.length, 0);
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
    await click('Done annotating');
    await render('lesson:one', true);
    await click('Annotate');
    const dock = () => document.querySelector('.slide-annotation-dock');
    assert.equal(dock().dataset.dock, 'bottom');
    assert.equal(dock().parentElement.tagName, 'FOOTER');
    assert.deepEqual([...dock().querySelectorAll('button')].map(b => b.getAttribute('aria-label') || b.textContent),
      ['Pointer', 'Vanishing Pen', 'Text box', 'Undo', 'More']);
    await click('More');
    assert.ok(dock().querySelector('[aria-label="Highlighter"]'));
    await click('Dock on left');
    assert.equal(dock().dataset.dock, 'left');
    assert.equal(dock().parentElement.className, 'presenter-stage');
    assert.equal(document.activeElement.textContent, 'More');
    await click('Done annotating');
    await click('Annotate');
    assert.equal(dock().dataset.dock, 'left');
    await click('More');
    await click('Dock at bottom');
    assert.equal(dock().dataset.dock, 'bottom');
    assert.equal(document.activeElement.textContent, 'More');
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
    assert.match(source, /<PresenterControls\b[^\n]*\bannotations=\{annotations\}/);
    assert.equal(source.includes(' dockAnnotations annotations='), path !== 'SwahiliTeachingSlides.jsx');
  }
});
