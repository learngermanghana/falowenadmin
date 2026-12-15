import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './PresenterControls.css';

export function usePresenterKeyboard({ previous, next, first, last, focus, exit, scope, blocked = false, preventNext = false }) {
  useEffect(() => {
    function handleKey(event) {
      if (blocked || event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey ||
        event.target?.closest?.('input, textarea, select, dialog, [contenteditable]:not([contenteditable="false"]), .sw-classroom-game, [role="application"], [role="tablist"], [role="menu"], [role="toolbar"]')) return;
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      if (key === ' ' && event.target?.closest?.('button, a, summary, [role="button"], [role="region"]')) return;
      if (['Home', 'End', 'PageUp', 'PageDown'].includes(key) && event.target?.closest?.('[role="region"]')) return;
      if (key === 'r' && !event.repeat) {
        const stage = scope?.current?.querySelector('.presenter-stage');
        const reveal = [...(stage?.querySelectorAll('[data-presenter-reveal-next]') || [])]
          .find(button => !button.disabled && button.getClientRects().length && getComputedStyle(button).visibility === 'visible');
        if (reveal) { event.preventDefault(); reveal.click(); }
        return;
      }
      if (event.repeat && key === 'f') return;
      const actions = { ArrowRight: next, PageDown: next, ' ': next, ArrowLeft: previous, PageUp: previous, Home: first, End: last, f: focus, Escape: exit };
      const action = actions[key];
      if (!action) return;
      event.preventDefault();
      if (preventNext && ['ArrowRight', 'PageDown', ' '].includes(event.key)) return;
      action();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [previous, next, first, last, focus, exit, scope, blocked, preventNext]);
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
  onPrevious, onNext, onRestore, onReport, nextLabel = 'Next slide →', nextTitle = '', nextLessonHref = '', nextLessonLabel = '', previewOnly = false, annotations = null, dockAnnotations = false, onFocus, peopleOpen, onTogglePeople }) {
  const Tag = focus ? 'nav' : 'footer';
  return <Tag className={focus ? 'presenter-focus-dock presenter-shared-controls' : `presenter-footer presenter-shared-controls${compact ? ' is-compact' : ''}`} aria-label="Lesson navigation">
    <button type="button" onClick={onPrevious} disabled={atStart || annotations?.whiteboard} aria-label="Previous slide">← Previous</button>
    {!compact && <div className="presenter-progress-wrap" aria-label={`Slide ${index + 1} of ${total}`}>
      <span>{index + 1} / {total}</span>
      {!focus && <div className="presenter-progress-track"><div className="presenter-progress-bar" style={{ width: `${total ? (index + 1) / total * 100 : 0}%` }} /></div>}
    </div>}
    {focus && <button type="button" className="presenter-restore-control" onClick={onRestore} aria-label="Restore presenter controls">Restore controls</button>}
    {!focus && onFocus && <button type="button" onClick={onFocus} aria-keyshortcuts="F" title="F · Focus mode">Focus</button>}
    {focus && onTogglePeople && <button type="button" onClick={onTogglePeople} aria-pressed={peopleOpen}>{peopleOpen ? "Hide students" : "Students"}</button>}
    {annotations && <SlideAnnotationToolbar board={annotations} dockable={dockAnnotations} />}
    {!focus && !atEnd && !previewOnly && <button type="button" onClick={onReport}>Lesson report</button>}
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
const ANNOTATION_PREFS = 'falowen.teacher.annotation.v1';
function readAnnotationPrefs() {
  try { return JSON.parse(window.localStorage.getItem(ANNOTATION_PREFS)) || {}; } catch { return {}; }
}
function saveAnnotationPrefs(patch) {
  try { window.localStorage.setItem(ANNOTATION_PREFS, JSON.stringify({ ...readAnnotationPrefs(), ...patch })); } catch { /* storage is optional */ }
}
const ANNOTATION_TOOLS = [
  ['pointer', 'Pointer', 'P', '↖'], ['pen', 'Pen', 'D', '✎'], ['vanish', 'Vanishing Pen', 'V', '✦'],
  ['highlight', 'Highlighter', 'H', '▰'], ['spotlight', 'Spotlight', 'S', '◉'], ['laser', 'Laser pointer', 'L', '•'],
  ['rectangle', 'Rectangle', 'R', '□'], ['ellipse', 'Circle', 'C', '○'], ['text', 'Text box', 'T', 'T'], ['erase', 'Eraser', 'E', '⌫'],
];

export function useSlideAnnotations(stageKey, lessonKey = stageKey) {
  const [whiteboardLesson, setWhiteboardLesson] = useState(null);
  const whiteboard = whiteboardLesson === lessonKey;
  const slideKey = whiteboard ? JSON.stringify(['whiteboard', lessonKey]) : stageKey;
  const [boards, setBoards] = useState({});
  const [tool, setTool] = useState('pointer');
  const [open, setOpen] = useState(false);
  const [color, setColor] = useState(() => {
    const saved = readAnnotationPrefs().color;
    return ANNOTATION_COLORS.some(([, value]) => value === saved) ? saved : '#c81e1e';
  });
  const [vanishMs, setVanishMs] = useState(() => {
    const saved = readAnnotationPrefs().vanishMs;
    return [3000, 5000, 10000].includes(saved) ? saved : 3000;
  });
  useEffect(() => { saveAnnotationPrefs({ color, vanishMs }); }, [color, vanishMs]);
  useEffect(() => {
    if (!open) return;
    function shortcut(event) {
      if (!event.altKey || !event.shiftKey || event.ctrlKey || event.metaKey || event.defaultPrevented ||
        event.target?.closest?.('input, textarea, select, [contenteditable="true"]')) return;
      const next = ANNOTATION_TOOLS.find(([, , key]) => key === event.key.toUpperCase());
      if (next) { event.preventDefault(); setTool(next[0]); }
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, [open]);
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

export function SlideAnnotationToolbar({ board, dockable = false }) {
  if (!dockable) return <FloatingAnnotationToolbar board={board} />;
  return <>
    <button type="button" aria-expanded={board.open} onClick={board.toggle}>
      {board.open ? 'Done annotating' : 'Annotate'}
    </button>
    <button type="button" aria-pressed={board.whiteboard} onClick={board.toggleWhiteboard}>{board.whiteboard ? 'Back to slide' : 'Whiteboard'}</button>
    {board.open && <DockedAnnotationTools board={board} />}
  </>;
}

const QUICK_ANNOTATION_TOOLS = new Set(['pointer', 'vanish', 'text']);
function DockedAnnotationTools({ board }) {
  const anchor = useRef(null);
  const moreButton = useRef(null);
  const restoreFocus = useRef(false);
  const [stage, setStage] = useState(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [dock, setDock] = useState(() => readAnnotationPrefs().annotationDock === 'left' ? 'left' : 'bottom');
  useLayoutEffect(() => { setStage(anchor.current?.closest('.presenter-stage') || null); }, []);
  useLayoutEffect(() => {
    if (restoreFocus.current) {
      restoreFocus.current = false;
      moreButton.current?.focus();
    }
  }, [dock]);
  const leftDock = dock === 'left' && Boolean(stage);
  function changeDock() {
    const next = leftDock ? 'bottom' : 'left';
    saveAnnotationPrefs({ annotationDock: next });
    restoreFocus.current = true;
    setMoreOpen(false);
    setDock(next);
  }
  const toolButton = ([value, label, key, symbol]) => (
    <button key={value} type="button" aria-pressed={board.tool === value} aria-label={label}
      title={label + ' (Alt+Shift+' + key + ')'} onClick={() => board.setTool(value)}>
      <span aria-hidden="true" className="slide-dock-icon">{symbol}</span><span className="slide-dock-label">{label}</span>
    </button>
  );
  const tools = <div className="slide-annotation-dock" data-dock={leftDock ? 'left' : 'bottom'} role="toolbar"
    aria-label="Slide annotation tools" onKeyDown={event => {
      if (event.key === 'Escape' && moreOpen) {
        event.preventDefault();
        setMoreOpen(false);
        moreButton.current?.focus();
        return;
      }
      const previous = leftDock ? 'ArrowUp' : 'ArrowLeft';
      const next = leftDock ? 'ArrowDown' : 'ArrowRight';
      if (![previous, next].includes(event.key) || event.target.parentElement !== event.currentTarget) return;
      const buttons = [...event.currentTarget.querySelectorAll(':scope > button:not(:disabled)')];
      const index = buttons.indexOf(event.target);
      if (index < 0) return;
      event.preventDefault();
      buttons[(index + buttons.length + (event.key === next ? 1 : -1)) % buttons.length]?.focus();
    }}>
    {ANNOTATION_TOOLS.filter(([value]) => QUICK_ANNOTATION_TOOLS.has(value)).map(toolButton)}
    <button type="button" aria-label="Undo" title="Undo" disabled={!board.canUndo} onClick={board.undo}>
      <span aria-hidden="true" className="slide-dock-icon">↶</span><span className="slide-dock-label">Undo</span>
    </button>
    <button type="button" ref={moreButton} aria-expanded={moreOpen} title="More annotation tools"
      onClick={() => setMoreOpen(value => !value)}>More</button>
    {moreOpen && <div className="slide-dock-options" role="group" aria-label="More annotation tools">
      <button type="button" onClick={changeDock}>{leftDock ? 'Dock at bottom' : 'Dock on left'}</button>
      {ANNOTATION_TOOLS.filter(([value]) => !QUICK_ANNOTATION_TOOLS.has(value)).map(toolButton)}
      <label>Ink <select aria-label="Annotation color" value={board.color} onChange={event => board.setColor(event.target.value)}>
        {ANNOTATION_COLORS.map(([label, value]) => <option key={value} value={value}>{label}</option>)}
      </select></label>
      <label>Fade after <select aria-label="Vanishing pen duration" value={board.vanishMs} onChange={event => board.setVanishMs(Number(event.target.value))}>
        {[3000, 5000, 10000].map(ms => <option key={ms} value={ms}>{ms / 1000} s</option>)}
      </select></label>
      <button type="button" disabled={!board.items.length && !board.temporaryItems.length} onClick={board.clear}>
        {board.whiteboard ? 'Clear whiteboard' : 'Clear slide'}
      </button>
    </div>}
  </div>;
  return <><span hidden ref={anchor} />{leftDock ? createPortal(tools, stage) : tools}</>;
}

function FloatingAnnotationToolbar({ board }) {
  const toolbarRef = useRef(null);
  const drag = useRef(null);
  const [collapsed, setCollapsed] = useState(false);
  const [offset, setOffset] = useState(() => {
    const saved = readAnnotationPrefs().offset;
    return Number.isFinite(saved?.x) && Number.isFinite(saved?.y) ? saved : { x: 0, y: 0 };
  });
  const offsetRef = useRef(offset);
  function moveTo(next) {
    const node = toolbarRef.current;
    const rect = node?.getBoundingClientRect();
    if (rect?.width && rect?.height) {
      const scaleX = rect.width / (node.offsetWidth || rect.width);
      const scaleY = rect.height / (node.offsetHeight || rect.height);
      const rendered = node.style.transform.match(/translate\(([-.\d]+)px, ([-.\d]+)px\)/);
      const baseX = rect.left - Number(rendered?.[1] || 0) * scaleX;
      const baseY = rect.top - Number(rendered?.[2] || 0) * scaleY;
      next = {
        x: Math.max((8 - baseX) / scaleX, Math.min(next.x, (window.innerWidth - 8 - baseX - rect.width) / scaleX)),
        y: Math.max((8 - baseY) / scaleY, Math.min(next.y, (window.innerHeight - 8 - baseY - rect.height) / scaleY)),
      };
    }
    offsetRef.current = next;
    setOffset(next);
    saveAnnotationPrefs({ offset: next });
  }
  useLayoutEffect(() => {
    if (!board.open) return;
    function fit() { moveTo(offsetRef.current); }
    fit();
    window.addEventListener('resize', fit);
    document.addEventListener('fullscreenchange', fit);
    return () => { window.removeEventListener('resize', fit); document.removeEventListener('fullscreenchange', fit); };
  }, [board.open, collapsed, board.tool]);
  function dragStart(event) {
    if (event.button !== 0) return;
    const node = toolbarRef.current;
    const rect = node.getBoundingClientRect();
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, offset: offsetRef.current,
      sx: rect.width / (node.offsetWidth || rect.width) || 1, sy: rect.height / (node.offsetHeight || rect.height) || 1 };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }
  function dragMove(event) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    moveTo({ x: start.offset.x + (event.clientX - start.x) / start.sx, y: start.offset.y + (event.clientY - start.y) / start.sy });
  }
  function dragEnd() { drag.current = null; }
  function moveWithKeys(event) {
    const delta = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[event.key];
    if (!delta) return;
    event.preventDefault();
    moveTo({ x: offsetRef.current.x + delta[0], y: offsetRef.current.y + delta[1] });
  }
  return <>
    <button type="button" aria-expanded={board.open} onClick={board.toggle}>
      {board.open ? 'Done annotating' : 'Annotate'}
    </button>
    <button type="button" aria-pressed={board.whiteboard} onClick={board.toggleWhiteboard}>{board.whiteboard ? 'Back to slide' : 'Whiteboard'}</button>
    {board.open && <div ref={toolbarRef} className="slide-annotation-toolbar" role="group" aria-label="Slide annotation tools" data-collapsed={collapsed}
      style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}>
      <div className="slide-toolbar-header">
        <button type="button" className="slide-toolbar-grip" aria-label="Move annotation toolbar" title="Drag or use arrow keys to move"
          onPointerDown={dragStart} onPointerMove={dragMove} onPointerUp={dragEnd} onPointerCancel={dragEnd} onLostPointerCapture={dragEnd} onKeyDown={moveWithKeys}>⠿ Move</button>
        <button type="button" onClick={() => moveTo({ x: 0, y: 0 })}>Reset position</button>
        <button type="button" aria-expanded={!collapsed} onClick={() => setCollapsed(value => !value)}>{collapsed ? 'Show tools' : 'Collapse tools'}</button>
      </div>
      {!collapsed && <>
      {ANNOTATION_TOOLS.map(([value, label, key, symbol]) => <button key={value} type="button" aria-pressed={board.tool === value}
        aria-label={label} title={`${label} (Alt+Shift+${key})`} onClick={() => board.setTool(value)}><span aria-hidden="true" className="slide-tool-symbol">{symbol}</span>{label}</button>)}
      <label>Ink <select aria-label="Annotation color" value={board.color} onChange={event => board.setColor(event.target.value)}>
        {ANNOTATION_COLORS.map(([label, value]) => <option key={value} value={value}>{label}</option>)}
      </select></label>
      {board.tool === 'vanish' && <label>Disappear after <select aria-label="Vanishing pen duration" value={board.vanishMs} onChange={event => board.setVanishMs(Number(event.target.value))}>
        {[3000, 5000, 10000].map(ms => <option key={ms} value={ms}>{ms / 1000} s</option>)}
      </select></label>}
      <button type="button" disabled={!board.canUndo} onClick={board.undo}>Undo</button>
      <button type="button" disabled={!board.items.length && !board.temporaryItems.length} onClick={board.clear}>{board.whiteboard ? 'Clear whiteboard' : 'Clear slide'}</button>
      </>}
    </div>}
  </>;
}

export function SlideAnnotationLayer({ board }) {
  const layerRef = useRef(null);
  const gesture = useRef(null);
  const [draft, setDraft] = useState(null);
  const [focusPoint, setFocusPoint] = useState(null);
  const focusTool = board.tool === 'spotlight' || board.tool === 'laser';
  useEffect(() => { setFocusPoint(null); }, [board.tool]);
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
    if (board.tool === 'erase' || focusTool) return;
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
    gesture.current = { pointerId: event.pointerId, item, anchor: [x, y], shape: board.tool };
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setDraft(item);
  }
  function shapePoints(current, point) {
    const [x, y] = current.anchor;
    const [ex, ey] = point;
    if (current.shape === 'rectangle') return [[x, y], [ex, y], [ex, ey], [x, ey], [x, y]];
    if (current.shape === 'ellipse') return Array.from({ length: 49 }, (_, i) => {
      const angle = i * Math.PI / 24;
      return [(x + ex) / 2 + (ex - x) / 2 * Math.cos(angle), (y + ey) / 2 + (ey - y) / 2 * Math.sin(angle)];
    });
    return [...current.item.points, point];
  }
  function move(event) {
    if (focusTool) { setFocusPoint(position(event)); return; }
    const current = gesture.current;
    if (!current || current.pointerId !== event.pointerId || current.item.points.length >= 2000) return;
    current.item = { ...current.item, points: shapePoints(current, position(event)) };
    setDraft(current.item);
  }
  function end(event, commit) {
    const current = gesture.current;
    if (!current || current.pointerId !== event.pointerId) return;
    gesture.current = null;
    setDraft(null);
    if (commit) board.add(['rectangle', 'ellipse'].includes(current.shape) ? { ...current.item, points: shapePoints(current, position(event)) } : current.item);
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
      onPointerLeave={() => setFocusPoint(null)} onPointerCancel={event => { setFocusPoint(null); end(event, false); }} onLostPointerCapture={event => end(event, false)}>
      {board.items.filter(item => item.kind === 'stroke').map(item => drawStroke(item, item.id))}
      {board.temporaryItems.map(item => drawStroke(item, item.id))}
      {draft && drawStroke(draft, 'draft')}
      {focusTool && focusPoint && board.tool === 'spotlight' && <path className="slide-spotlight" pointerEvents="none" fill="rgba(15,23,42,.65)" fillRule="evenodd" d={`M${originX},${originY}h${viewport.w}v${viewport.h}h${-viewport.w}Z M${focusPoint[0]-85},${focusPoint[1]}a85,85 0 1,0 170,0a85,85 0 1,0 -170,0Z`} />}
      {focusTool && focusPoint && board.tool === 'laser' && <circle className="slide-laser" pointerEvents="none" cx={focusPoint[0]} cy={focusPoint[1]} r="7" fill="#ef233c" stroke="white" strokeWidth="2" />}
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
