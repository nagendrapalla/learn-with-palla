import { useRef, useState } from "react";

const W = 720;
const H = 340;
const NODE_W = 120;
const NODE_H = 46;
const PALETTE = [
  ["ui", "UI"],
  ["service", "Service"],
  ["db", "Database"],
  ["queue", "Queue"],
  ["external", "External"],
];

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function edgePoints(a, b) {
  const ax = a.x + NODE_W / 2;
  const ay = a.y + NODE_H / 2;
  const bx = b.x + NODE_W / 2;
  const by = b.y + NODE_H / 2;
  const dx = bx - ax;
  const dy = by - ay;
  const edge = (cx, cy, sx, sy, gap) => {
    const k = Math.min(dx === 0 ? Infinity : (NODE_W / 2 + gap) / Math.abs(sx), dy === 0 ? Infinity : (NODE_H / 2 + gap) / Math.abs(sy));
    return [cx + sx * k, cy + sy * k];
  };
  return [edge(ax, ay, dx, dy, 2), edge(bx, by, -dx, -dy, 5)];
}

// A small freehand architecture canvas: add elements, drag them, connect them with arrows.
export function ArchitectureCanvas({ value, onChange }) {
  const nodes = value?.nodes || [];
  const edges = value?.edges || [];
  const [selected, setSelected] = useState(null);
  const [mode, setMode] = useState("move");
  const [from, setFrom] = useState(null);
  const svg = useRef(null);
  const drag = useRef(null);

  const commit = (next) => onChange({ nodes, edges, ...next });
  const node = nodes.find((n) => n.id === selected) || null;

  const add = (kind, label) => {
    const count = nodes.length;
    const fresh = { id: `n${Date.now()}${count}`, kind, label: `${label} ${nodes.filter((n) => n.kind === kind).length + 1}`, x: 24 + (count % 5) * 138, y: 24 + Math.floor(count / 5) * 84 };
    commit({ nodes: [...nodes, fresh] });
    setSelected(fresh.id);
  };
  const remove = (id) => {
    commit({ nodes: nodes.filter((n) => n.id !== id), edges: edges.filter((e) => e.from !== id && e.to !== id) });
    setSelected(null);
  };
  const point = (event) => {
    const box = svg.current.getBoundingClientRect();
    return [((event.clientX - box.left) / box.width) * W, ((event.clientY - box.top) / box.height) * H];
  };
  const press = (event, n) => {
    event.stopPropagation();
    if (mode === "connect") {
      if (!from) setFrom(n.id);
      else {
        if (from !== n.id && !edges.some((e) => e.from === from && e.to === n.id)) commit({ edges: [...edges, { from, to: n.id }] });
        setFrom(null);
      }
      setSelected(n.id);
      return;
    }
    const [px, py] = point(event);
    drag.current = { id: n.id, dx: px - n.x, dy: py - n.y };
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setSelected(n.id);
  };
  const move = (event) => {
    if (!drag.current) return;
    const [px, py] = point(event);
    const { id, dx, dy } = drag.current;
    commit({ nodes: nodes.map((n) => (n.id === id ? { ...n, x: clamp(px - dx, 4, W - NODE_W - 4), y: clamp(py - dy, 4, H - NODE_H - 4) } : n)) });
  };
  const keys = (event, n) => {
    const step = event.shiftKey ? 24 : 8;
    const delta = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
    if (delta) {
      event.preventDefault();
      commit({ nodes: nodes.map((m) => (m.id === n.id ? { ...m, x: clamp(m.x + delta[0], 4, W - NODE_W - 4), y: clamp(m.y + delta[1], 4, H - NODE_H - 4) } : m)) });
    } else if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      remove(n.id);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      press({ stopPropagation() {}, currentTarget: {}, clientX: 0, clientY: 0 }, n);
    }
  };

  return (
    <div className="canvas">
      <div className="canvas-bar">
        <div role="group" aria-label="Add an element">
          {PALETTE.map(([kind, label]) => <button key={kind} type="button" onClick={() => add(kind, label)}>+ {label}</button>)}
        </div>
        <div role="group" aria-label="Tool">
          <button type="button" aria-pressed={mode === "move"} onClick={() => { setMode("move"); setFrom(null); }}>Move</button>
          <button type="button" aria-pressed={mode === "connect"} onClick={() => setMode("connect")}>Connect</button>
        </div>
      </div>
      <p className="canvas-hint" aria-live="polite">
        {mode === "connect" ? (from ? "Now select the element it should point to." : "Select the element where the arrow starts.") : "Drag elements to arrange them. Arrow keys also move the selected element."}
      </p>
      <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="canvas-svg" onPointerMove={move} onPointerUp={() => (drag.current = null)} onPointerLeave={() => (drag.current = null)} onPointerDown={() => { setSelected(null); setFrom(null); }} role="group" aria-label="Architecture canvas">
        <defs><marker id="cv-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1.5 9 5 1 8.5Z" className="mk-h" /></marker></defs>
        {nodes.length === 0 ? <text x={W / 2} y={H / 2} textAnchor="middle" className="canvas-empty">Add elements from the toolbar to start your diagram</text> : null}
        {edges.map((e) => {
          const a = nodes.find((n) => n.id === e.from);
          const b = nodes.find((n) => n.id === e.to);
          if (!a || !b) return null;
          const [[x0, y0], [x1, y1]] = edgePoints(a, b);
          return (
            <g key={`${e.from}-${e.to}`} className="canvas-edge">
              <line x1={x0} y1={y0} x2={x1} y2={y1} markerEnd="url(#cv-arrow)" />
              <line className="canvas-edge-hit" x1={x0} y1={y0} x2={x1} y2={y1} onPointerDown={(event) => { event.stopPropagation(); commit({ edges: edges.filter((x) => x !== e) }); }}><title>Click to remove this arrow</title></line>
            </g>
          );
        })}
        {nodes.map((n) => (
          <g key={n.id} className={`canvas-node kind-${n.kind}${selected === n.id ? " is-selected" : ""}${from === n.id ? " is-from" : ""}`} transform={`translate(${n.x} ${n.y})`} tabIndex={0} role="button" aria-label={`${n.label}, ${n.kind}`} aria-pressed={selected === n.id} onPointerDown={(event) => press(event, n)} onKeyDown={(event) => keys(event, n)}>
            <rect width={NODE_W} height={NODE_H} rx="8" />
            <text x={NODE_W / 2} y={NODE_H / 2 + 5} textAnchor="middle">{n.label.length > 15 ? `${n.label.slice(0, 14)}…` : n.label}</text>
          </g>
        ))}
      </svg>
      <div className="canvas-foot">
        {node ? (
          <>
            <label>Name <input type="text" value={node.label} maxLength={28} onChange={(e) => commit({ nodes: nodes.map((n) => (n.id === node.id ? { ...n, label: e.target.value } : n)) })} /></label>
            <button type="button" className="eng-link" onClick={() => remove(node.id)}>Delete element</button>
          </>
        ) : <span>{nodes.length} element{nodes.length === 1 ? "" : "s"}, {edges.length} arrow{edges.length === 1 ? "" : "s"}. Select an element to rename or delete it; click an arrow to remove it.</span>}
        {nodes.length ? <button type="button" className="eng-link" onClick={() => { commit({ nodes: [], edges: [] }); setSelected(null); }}>Clear canvas</button> : null}
      </div>
    </div>
  );
}
