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
    <button type="button" onClick={onPrevious} disabled={atStart || annotations?.whiteboard} aria-label="Previous slide">← Previous</button>
    {!compact && <div className="presenter-progress-wrap" aria-label={`Slide ${index + 1} of ${total}`}>
      <span>{index + 1} / {total}</span>
      {!focus && <div className="presenter-progress-track"><div className="presenter-progress-bar" style={{ width: `${total ? (index + 1) / total * 100 : 0}%` }} /></div>}
    </div>}
    {focus && <button type="button" className="presenter-restore-control" onClick={onRestore} aria-label="Restore presenter controls">Restore controls</button>}
    {annotations && <SlideAnnotationToolbar board={annotations} />}
    {!atEnd && !previewOnly && <button type="button" onClick={onReport}>Lesson report</button>}
    <button type="button" onClick={atEnd ? onReport : onNext} disabled={annotations?.whiteboard} title={nextTitle}>{atEnd ? (previewOnly ? 'Finish preview' : 'Finish lesson · report') : nextLabel}</button>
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

export function useSlideAnnotations(stageKey, lessonKey = stageKey) {
  const [whiteboardLesson, setWhiteboardLesson] = useState(null);
  const whiteboard = whiteboardLesson === lessonKey;
  const slideKey = whiteboard ? JSON.stringify(['whiteboard', lessonKey]) : stageKey;
  const [boards, setBoards] = useState({});
  const [tool, setTool] = useState('pointer');
  const [open, setOpen] = useState(false);
  const [color, setColor] = useState('#c81e1e');
  const [vanishMs, setVanishMs] = useState(3000);
  const [temporary, setTemporary] = useState([]);
  const expiryTimers = useRef(new Map());
  const nextId = useRef(0);
  useEffect(() => {
    setTemporary(previous => previous.length ? [] : previous);
    const timers = expiryTimers.current;
    return () => { timers.forEach(timer => clearTimeout(timer)); timers.clear(); };
  }, [slideKey]);
  const temporaryItems = temporary.filter(item => item.slideKey === slideKey);
  function removeTemporary(id) {
    clearTimeout(expiryTimers.current.get(id));
    expiryTimers.current.delete(id);
    setTemporary(previous => previous.filter(item => item.id !== id));
  }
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
    open, tool, color, setColor, setTool, whiteboard, vanishMs, setVanishMs, temporaryItems,
    toggleWhiteboard() { setWhiteboardLesson(whiteboard ? null : lessonKey); setOpen(true); setTool(whiteboard ? 'pointer' : 'pen'); },
    toggle() { setOpen(!open); if (open) setTool('pointer'); },
    add(item) {
      const id = ++nextId.current;
      if (item.kind === 'stroke' && [3000, 5000, 10000].includes(item.vanishMs)) {
        setTemporary(previous => [...previous, { ...item, id, slideKey }]);
        expiryTimers.current.set(id, setTimeout(() => removeTemporary(id), item.vanishMs));
      } else {
        change(items => [...items, { ...item, id }]);
      }
      return id;
    },
    remove(id) {
      if (temporaryItems.some(item => item.id === id)) removeTemporary(id);
      else change(items => items.filter(item => item.id !== id));
    },
    edit(id, text) { change(items => items.map(item => item.id === id ? { ...item, text } : item), false); },
    rememberEdit() { change(items => items); },
    updateNote(id, patch) { change(items => items.map(item => item.id === id && item.kind === 'text' ? { ...item, ...patch } : item)); },
    clear() {
      temporaryItems.forEach(item => removeTemporary(item.id));
      if (current.items.length) change(() => []);
    },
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
    <button type="button" aria-pressed={board.whiteboard} onClick={board.toggleWhiteboard}>{board.whiteboard ? 'Back to slide' : 'Whiteboard'}</button>
    {board.open && <div className="slide-annotation-toolbar" role="group" aria-label="Slide annotation tools">
      {[
        ['pointer', 'Pointer'], ['pen', 'Pen'], ['vanish', 'Vanishing Pen'], ['highlight', 'Highlighter'],
        ['text', 'Text box'], ['erase', 'Eraser'],
      ].map(([value, label]) => <button key={value} type="button" aria-pressed={board.tool === value}
        onClick={() => board.setTool(value)}>{label}</button>)}
      <label>Ink <select aria-label="Annotation color" value={board.color} onChange={event => board.setColor(event.target.value)}>
        {ANNOTATION_COLORS.map(([label, value]) => <option key={value} value={value}>{label}</option>)}
      </select></label>
      {board.tool === 'vanish' && <label>Disappear after <select aria-label="Vanishing pen duration" value={board.vanishMs} onChange={event => board.setVanishMs(Number(event.target.value))}>
        {[3000, 5000, 10000].map(ms => <option key={ms} value={ms}>{ms / 1000} s</option>)}
      </select></label>}
      <button type="button" disabled={!board.canUndo} onClick={board.undo}>Undo</button>
      <button type="button" disabled={!board.items.length && !board.temporaryItems.length} onClick={board.clear}>{board.whiteboard ? 'Clear whiteboard' : 'Clear slide'}</button>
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
  const visible = board.whiteboard || active || board.items.length > 0 || board.temporaryItems.length > 0;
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

  const originX = board.whiteboard ? 0 : viewport.x;
  const originY = board.whiteboard ? 0 : viewport.y;
  function position(event) {
    const rect = layerRef.current.getBoundingClientRect();
    return [
      originX + Math.max(0, Math.min(viewport.w, event.clientX - rect.left)),
      originY + Math.max(0, Math.min(viewport.h, event.clientY - rect.top)),
    ];
  }
  function start(event) {
    if (!active || event.button !== 0 || gesture.current) return;
    if (board.tool === 'erase') return;
    event.preventDefault();
    const [x, y] = position(event);
    if (board.tool === 'text') {
      const width = Math.min(300, Math.max(80, viewport.w - 12));
      const height = Math.min(130, Math.max(72, viewport.h - 12));
      const id = board.add({ kind: 'text', x: Math.max(originX, Math.min(x, originX + viewport.w - width)), y: Math.max(originY, Math.min(y, originY + viewport.h - height)), width, height, fontSize: 22, color: board.color, text: '' });
      setNewTextId(id);
      return;
    }
    const item = { kind: 'stroke', color: board.tool === 'highlight' && board.color === '#c81e1e' ? '#f5c518' : board.color,
      width: board.tool === 'highlight' ? 16 : board.tool === 'vanish' ? 5 : 3, opacity: board.tool === 'highlight' ? 0.36 : 1, points: [[x, y]],
      ...(board.tool === 'vanish' ? { vanishMs: board.vanishMs } : {}) };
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
    const fading = Boolean(item.id && item.vanishMs);
    return <g key={key} className={fading ? 'slide-vanishing-stroke' : undefined}
      style={fading ? { animationDuration: `${item.vanishMs}ms` } : undefined}>
      <polyline points={points.map(p => p.join(',')).join(' ')} stroke={item.color} strokeWidth={item.width}
        strokeOpacity={item.opacity} strokeLinecap="round" strokeLinejoin="round" fill="none" pointerEvents="none" />
      {board.tool === 'erase' && item.id && <polyline points={points.map(p => p.join(',')).join(' ')}
        stroke="transparent" strokeWidth={Math.max(18, item.width)} strokeLinecap="round" fill="none" pointerEvents="stroke"
        onPointerDown={event => { event.stopPropagation(); board.remove(item.id); }} />}
    </g>;
  }
  return <div ref={layerRef} className="slide-annotation-layer" data-active={active} data-whiteboard={board.whiteboard} aria-label={board.whiteboard ? "Blank teaching whiteboard" : "Slide annotations"}
    style={{ top: viewport.y, left: viewport.x, width: viewport.w, height: viewport.h }}>
    <svg className="slide-annotation-ink" aria-hidden="true" width="100%" height="100%"
      viewBox={viewport.w && viewport.h ? [originX, originY, viewport.w, viewport.h].join(' ') : undefined}
      onPointerDown={start} onPointerMove={move} onPointerUp={event => end(event, true)}
      onPointerCancel={event => end(event, false)} onLostPointerCapture={event => end(event, false)}>
      {board.items.filter(item => item.kind === 'stroke').map(item => drawStroke(item, item.id))}
      {board.temporaryItems.map(item => drawStroke(item, item.id))}
      {draft && drawStroke(draft, 'draft')}
    </svg>
    {board.items.filter(item => item.kind === 'text').map(item => <SlideTextNote key={item.id}
      item={item} board={board} originX={originX} originY={originY} viewport={viewport}
      autoFocus={newTextId === item.id} onEdited={() => setNewTextId(null)} />)}
  </div>;
}

function bounded(value, minimum, maximum) {
  return Math.min(Math.max(minimum, maximum), Math.max(minimum, value));
}

// Preview drag/resize locally; commit one undoable change on release.
function SlideTextNote({ item, board, originX, originY, viewport, autoFocus, onEdited }) {
  const [preview, setPreview] = useState(null);
  const gesture = useRef(null);
  const value = preview || item;
  const height = value.height || 130;
  const fontSize = value.fontSize || 22;
  const editing = board.tool === 'text';
  const clampPatch = (mode, start, dx, dy) => mode === 'move' ? {
    x: bounded(start.x + dx, originX, originX + viewport.w - start.width),
    y: bounded(start.y + dy, originY, originY + viewport.h - (start.height || 130)),
  } : {
    width: bounded(start.width + dx, 80, originX + viewport.w - start.x),
    height: bounded((start.height || 130) + dy, 72, originY + viewport.h - start.y),
  };
  function begin(event, mode) {
    if (event.button !== 0 || gesture.current) return;
    event.preventDefault();
    event.stopPropagation();
    gesture.current = { pointer: event.pointerId, mode, x: event.clientX, y: event.clientY, item };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }
  function move(event) {
    const g = gesture.current;
    if (!g || g.pointer !== event.pointerId) return;
    const patch = clampPatch(g.mode, g.item, event.clientX - g.x, event.clientY - g.y);
    g.patch = patch;
    setPreview({ ...g.item, ...patch });
  }
  function end(event, commit) {
    const g = gesture.current;
    if (!g || g.pointer !== event.pointerId) return;
    gesture.current = null;
    setPreview(null);
    if (commit && g.patch) board.updateNote(item.id, g.patch);
  }
  function keyboard(event, mode) {
    const directions = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] };
    const delta = directions[event.key];
    if (!delta) return;
    event.preventDefault();
    event.stopPropagation();
    board.updateNote(item.id, clampPatch(mode, item, ...delta));
  }
  function handle(mode, label, glyph) {
    return <button type="button" className={'slide-note-' + mode} aria-label={label} title={label + ' (drag or arrow keys)'}
      onPointerDown={event => begin(event, mode)} onPointerMove={move}
      onPointerUp={event => end(event, true)} onPointerCancel={event => end(event, false)}
      onLostPointerCapture={event => end(event, false)} onKeyDown={event => keyboard(event, mode)}>{glyph}</button>;
  }
  return <div className="slide-annotation-note" data-editing={editing}
    style={{ left: value.x - originX, top: value.y - originY, width: value.width, height, fontSize, color: value.color,
      pointerEvents: editing || board.tool === 'erase' ? 'auto' : 'none' }}
    onPointerDown={event => { event.stopPropagation(); if (board.tool === 'erase') board.remove(item.id); }}>
    {editing ? <>
      <div className="slide-note-tools">
        {handle('move', 'Move text box', '↕')}
        <button type="button" aria-label="Decrease text size" onClick={() => board.updateNote(item.id, { fontSize: Math.max(12, fontSize - 2) })} disabled={fontSize <= 12}>A−</button>
        <button type="button" aria-label="Increase text size" onClick={() => board.updateNote(item.id, { fontSize: Math.min(56, fontSize + 2) })} disabled={fontSize >= 56}>A+</button>
        <button type="button" aria-label="Delete text box" onClick={() => board.remove(item.id)}>×</button>
      </div>
      <textarea aria-label="Teaching text box" placeholder="Type here…" autoFocus={autoFocus}
        value={item.text} maxLength={1000}
        onFocus={() => { if (!autoFocus) board.rememberEdit(); }}
        onBlur={onEdited} onChange={event => board.edit(item.id, event.target.value)}
        onKeyDown={event => event.stopPropagation()} />
      {handle('resize', 'Resize text box', '↘')}
    </> : item.text ? <div className="slide-annotation-note-text">{item.text}</div> : null}
  </div>;
}
