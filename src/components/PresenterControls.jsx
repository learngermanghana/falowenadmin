import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './PresenterControls.css';

export function usePresenterKeyboard({ previous, next, first, last, blocked = false, preventNext = false }) {
  useEffect(() => {
    function handleKey(event) {
      if (blocked || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
        event.target?.closest?.('input, textarea, select, button, a, summary, dialog, [contenteditable="true"]')) return;
      const actions = { ArrowRight: next, PageDown: next, ' ': next, ArrowLeft: previous, PageUp: previous, Home: first, End: last };
      const action = actions[event.key];
      if (!action) return;
      event.preventDefault();
      if (preventNext && ['ArrowRight', 'PageDown', ' '].includes(event.key)) return;
      action();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [previous, next, first, last, blocked, preventNext]);
}

export function PresenterActions({ onPresent, onExit, onReport }) {
  return <>
    <button type="button" className="presenter-session-present" onClick={onPresent}>Present full screen</button>
    <button type="button" onClick={onReport}>Lesson report</button>
    <button type="button" className="presenter-session-exit" onClick={onExit}>Exit presenter</button>
  </>;
}

export function PresenterStageJump({ stages, index, onChange }) {
  return <label className="presenter-stage-jump"><span>Jump to</span>
    <select value={index} onChange={event => onChange(Number(event.target.value))}>
      {stages.map((stage, i) => <option key={stage.id} value={i}>{i + 1}. {stage.title}</option>)}
    </select>
  </label>;
}

export default function PresenterControls({ focus = false, compact = false, index, total, atStart, atEnd,
  onPrevious, onNext, onRestore, onReport, nextLabel = 'Next slide →', nextTitle = '', nextLessonHref = '', nextLessonLabel = '', previewOnly = false, annotations = null }) {
  const Tag = focus ? 'nav' : 'footer';
  return <Tag className={focus ? 'presenter-focus-dock presenter-shared-controls' : `presenter-footer presenter-shared-controls${compact ? ' is-compact' : ''}`} aria-label="Lesson navigation">
    <button type="button" onClick={onPrevious} disabled={atStart} aria-label="Previous slide">← Previous</button>
    {!compact && <div className="presenter-progress-wrap" aria-label={`Slide ${index + 1} of ${total}`}>
      <span>{index + 1} / {total}</span>
      {!focus && <div className="presenter-progress-track"><div className="presenter-progress-bar" style={{ width: `${total ? (index + 1) / total * 100 : 0}%` }} /></div>}
    </div>}
    {focus && <button type="button" className="presenter-restore-control" onClick={onRestore} aria-label="Restore presenter controls">Restore controls</button>}
    {annotations && <SlideAnnotationToolbar board={annotations} />}
    {!atEnd && !previewOnly && <button type="button" onClick={onReport}>Lesson report</button>}
    <button type="button" onClick={atEnd ? onReport : onNext} title={nextTitle}>{atEnd ? (previewOnly ? 'Finish preview' : 'Finish lesson · report') : nextLabel}</button>
    {!focus && nextLessonHref && <a className="presenter-next-lesson" href={nextLessonHref}>Next lesson{nextLessonLabel ? ` · ${nextLessonLabel}` : ''} →</a>}
  </Tag>;
}

// Teaching board: all marks live in React memory, scoped to this mounted
// presenter and the current lesson/stage. Never publish them to live state.
const ANNOTATION_COLORS = [
  ['Red', '#c81e1e'], ['Blue', '#1d4ed8'], ['Green', '#15803d'],
  ['Black', '#172033'], ['Yellow', '#f5c518'],
];
const EMPTY_BOARD = { items: [], history: [] };

export function useSlideAnnotations(slideKey) {
  const [boards, setBoards] = useState({});
  const [tool, setTool] = useState('pointer');
  const [open, setOpen] = useState(false);
  const [color, setColor] = useState('#c81e1e');
  const nextId = useRef(0);
  const current = boards[slideKey] || EMPTY_BOARD;
  function change(transform, remember = true) {
    setBoards(previous => {
      const old = previous[slideKey] || EMPTY_BOARD;
      return { ...previous, [slideKey]: {
        items: transform(old.items),
        history: remember ? [...old.history.slice(-39), old.items] : old.history,
      }};
    });
  }
  return {
    slideKey, items: current.items, canUndo: current.history.length > 0,
    open, tool, color, setColor, setTool,
    toggle() { setOpen(!open); if (open) setTool('pointer'); },
    add(item) { const id = ++nextId.current; change(items => [...items, { ...item, id }]); return id; },
    remove(id) { change(items => items.filter(item => item.id !== id)); },
    edit(id, text) { change(items => items.map(item => item.id === id ? { ...item, text } : item), false); },
    rememberEdit() { change(items => items); },
    clear() { change(() => []); },
    undo() {
      setBoards(previous => {
        const old = previous[slideKey] || EMPTY_BOARD;
        if (!old.history.length) return previous;
        return { ...previous, [slideKey]: { items: old.history.at(-1), history: old.history.slice(0, -1) } };
      });
    },
  };
}

export function SlideAnnotationToolbar({ board }) {
  return <>
    <button type="button" aria-expanded={board.open} onClick={board.toggle}>
      {board.open ? 'Done annotating' : 'Annotate'}
    </button>
    {board.open && <div className="slide-annotation-toolbar" role="group" aria-label="Slide annotation tools">
      {[
        ['pointer', 'Pointer'], ['pen', 'Pen'], ['highlight', 'Highlighter'],
        ['text', 'Text box'], ['erase', 'Eraser'],
      ].map(([value, label]) => <button key={value} type="button" aria-pressed={board.tool === value}
        onClick={() => board.setTool(value)}>{label}</button>)}
      <label>Ink <select aria-label="Annotation color" value={board.color} onChange={event => board.setColor(event.target.value)}>
        {ANNOTATION_COLORS.map(([label, value]) => <option key={value} value={value}>{label}</option>)}
      </select></label>
      <button type="button" disabled={!board.canUndo} onClick={board.undo}>Undo</button>
      <button type="button" disabled={!board.items.length} onClick={board.clear}>Clear slide</button>
    </div>}
  </>;
}

export function SlideAnnotationLayer({ board }) {
  const layerRef = useRef(null);
  const gesture = useRef(null);
  const [draft, setDraft] = useState(null);
  const [newTextId, setNewTextId] = useState(null);
  const [viewport, setViewport] = useState({ x: 0, y: 0, w: 0, h: 0 });
  const active = board.tool !== 'pointer';
  const visible = active || board.items.length > 0;
  useLayoutEffect(() => {
    const host = layerRef.current?.parentElement;
    if (!host) return;
    function sync() {
      const next = { x: host.scrollLeft, y: host.scrollTop, w: host.clientWidth, h: host.clientHeight };
      setViewport(old => Object.keys(next).every(key => old[key] === next[key]) ? old : next);
    }
    sync();
    host.addEventListener('scroll', sync, { passive: true });
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sync) : null;
    observer?.observe(host);
    window.addEventListener('resize', sync);
    return () => {
      host.removeEventListener('scroll', sync);
      observer?.disconnect();
      window.removeEventListener('resize', sync);
    };
  }, [visible]);
  if (!visible) return null;

  function position(event) {
    const rect = layerRef.current.getBoundingClientRect();
    return [
      viewport.x + Math.max(0, Math.min(viewport.w, event.clientX - rect.left)),
      viewport.y + Math.max(0, Math.min(viewport.h, event.clientY - rect.top)),
    ];
  }
  function start(event) {
    if (!active || event.button !== 0 || gesture.current) return;
    if (board.tool === 'erase') return;
    event.preventDefault();
    const [x, y] = position(event);
    if (board.tool === 'text') {
      const width = Math.min(300, Math.max(80, viewport.w - 12));
      const id = board.add({ kind: 'text', x: Math.max(viewport.x, Math.min(x, viewport.x + viewport.w - width)), y: Math.max(viewport.y, Math.min(y, viewport.y + viewport.h - 76)), width, color: board.color, text: '' });
      setNewTextId(id);
      return;
    }
    const item = { kind: 'stroke', color: board.tool === 'highlight' && board.color === '#c81e1e' ? '#f5c518' : board.color,
      width: board.tool === 'highlight' ? 16 : 3, opacity: board.tool === 'highlight' ? 0.36 : 1, points: [[x, y]] };
    gesture.current = { pointerId: event.pointerId, item };
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setDraft(item);
  }
  function move(event) {
    const current = gesture.current;
    if (!current || current.pointerId !== event.pointerId || current.item.points.length >= 2000) return;
    current.item = { ...current.item, points: [...current.item.points, position(event)] };
    setDraft(current.item);
  }
  function end(event, commit) {
    const current = gesture.current;
    if (!current || current.pointerId !== event.pointerId) return;
    gesture.current = null;
    setDraft(null);
    if (commit) board.add(current.item);
  }
  function drawStroke(item, key) {
    const points = item.points.length === 1 ? [...item.points, item.points[0]] : item.points;
    return <g key={key}>
      <polyline points={points.map(p => p.join(',')).join(' ')} stroke={item.color} strokeWidth={item.width}
        strokeOpacity={item.opacity} strokeLinecap="round" strokeLinejoin="round" fill="none" pointerEvents="none" />
      {board.tool === 'erase' && item.id && <polyline points={points.map(p => p.join(',')).join(' ')}
        stroke="transparent" strokeWidth={Math.max(18, item.width)} strokeLinecap="round" fill="none" pointerEvents="stroke"
        onPointerDown={event => { event.stopPropagation(); board.remove(item.id); }} />}
    </g>;
  }
  return <div ref={layerRef} className="slide-annotation-layer" data-active={active}
    style={{ top: viewport.y, left: viewport.x, width: viewport.w, height: viewport.h }}>
    <svg className="slide-annotation-ink" aria-hidden="true" width="100%" height="100%"
      viewBox={viewport.w && viewport.h ? [viewport.x, viewport.y, viewport.w, viewport.h].join(' ') : undefined}
      onPointerDown={start} onPointerMove={move} onPointerUp={event => end(event, true)}
      onPointerCancel={event => end(event, false)} onLostPointerCapture={event => end(event, false)}>
      {board.items.filter(item => item.kind === 'stroke').map(item => drawStroke(item, item.id))}
      {draft && drawStroke(draft, 'draft')}
    </svg>
    {board.items.filter(item => item.kind === 'text').map(item => <div key={item.id} className="slide-annotation-note"
      style={{ left: item.x - viewport.x, top: item.y - viewport.y, width: item.width, color: item.color,
        pointerEvents: ['text', 'erase'].includes(board.tool) ? 'auto' : 'none' }}
      onPointerDown={event => { event.stopPropagation(); if (board.tool === 'erase') board.remove(item.id); }}>
      {board.tool === 'text' ? <textarea aria-label="Teaching text box" placeholder="Type here…" rows={3}
        autoFocus={newTextId === item.id} value={item.text} maxLength={1000}
        onFocus={() => { if (newTextId !== item.id) board.rememberEdit(); }}
        onChange={event => board.edit(item.id, event.target.value)}
        onKeyDown={event => event.stopPropagation()} /> : item.text ? <div className="slide-annotation-note-text">{item.text}</div> : null}
    </div>)}
  </div>;
}
