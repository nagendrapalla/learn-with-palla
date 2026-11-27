// Grid-based diagram layout. Authors place nodes by column/row; the engine computes geometry.
export const KINDS = {
  ui: "UI",
  service: "Service",
  db: "Database",
  queue: "Message broker",
  external: "External system",
  actor: "Person",
  infra: "Infrastructure",
  step: "Step",
  doc: "Document",
  team: "Team",
  event: "Event",
  command: "Command",
  rule: "Rule",
  gear: "Process",
  chart: "Measure",
  shield: "Control",
  money: "Money",
  clock: "Time",
};

export function viewOf(spec, viewId) {
  if (!spec.views) return spec;
  return spec.views.find((view) => view.id === viewId) || spec.views[0];
}

function splitLabel(label) {
  if (label.length <= 13 || !label.includes(" ")) return [label];
  const words = label.split(" ");
  let best = 1;
  let gap = Infinity;
  for (let i = 1; i < words.length; i += 1) {
    const diff = Math.abs(words.slice(0, i).join(" ").length - words.slice(i).join(" ").length);
    if (diff < gap) {
      gap = diff;
      best = i;
    }
  }
  return [words.slice(0, best).join(" "), words.slice(best).join(" ")];
}

export function borderPoint(node, toX, toY, gap = 3) {
  const dx = toX - node.cx;
  const dy = toY - node.cy;
  if (dx === 0 && dy === 0) return [node.cx, node.cy];
  const sx = dx === 0 ? Infinity : (node.w / 2 + gap) / Math.abs(dx);
  const sy = dy === 0 ? Infinity : (node.h / 2 + gap) / Math.abs(dy);
  const s = Math.min(sx, sy);
  return [node.cx + dx * s, node.cy + dy * s];
}

export function layoutDiagram(view) {
  const cellW = view.cell?.w ?? 168;
  const cellH = view.cell?.h ?? 98;
  const pad = 14;
  const nodeW = (view.cell?.nodeW ?? cellW - 24);
  const nodeH = view.cell?.nodeH ?? 56;
  const nodes = {};
  let cols = view.cols ?? 1;
  let rows = view.rows ?? 1;
  view.nodes.forEach((node) => {
    const w = nodeW + (node.colSpan ? (node.colSpan - 1) * cellW : 0);
    const x = pad + node.col * cellW + (cellW - nodeW) / 2;
    const y = pad + node.row * cellH + (cellH - nodeH) / 2;
    cols = Math.max(cols, node.col + (node.colSpan || 1));
    rows = Math.max(rows, node.row + 1);
    nodes[node.id] = { ...node, x, y, w, h: nodeH, cx: x + w / 2, cy: y + nodeH / 2, lines: splitLabel(node.label) };
  });
  const edges = (view.edges || []).map((edge) => {
    const id = edge.id || `${edge.from}>${edge.to}`;
    const a = nodes[edge.from];
    const b = nodes[edge.to];
    const reverse = (view.edges || []).some((other) => other.from === edge.to && other.to === edge.from);
    const length = Math.hypot(b.cx - a.cx, b.cy - a.cy) || 1;
    const offset = reverse ? 7 : 0;
    const ox = (-(b.cy - a.cy) / length) * offset;
    const oy = ((b.cx - a.cx) / length) * offset;
    const [x0, y0] = borderPoint(a, b.cx + ox, b.cy + oy);
    const [x1, y1] = borderPoint(b, a.cx + ox, a.cy + oy, 5);
    return { ...edge, id, p0: [x0 + ox, y0 + oy], p1: [x1 + ox, y1 + oy], mid: [(x0 + x1) / 2 + ox, (y0 + y1) / 2 + oy] };
  });
  const groups = (view.groups || []).map((group) => {
    const members = group.nodes.map((id) => nodes[id]).filter(Boolean);
    const x0 = Math.min(...members.map((n) => n.x)) - 14;
    const y0 = Math.min(...members.map((n) => n.y)) - 24;
    const x1 = Math.max(...members.map((n) => n.x + n.w)) + 14;
    const y1 = Math.max(...members.map((n) => n.y + n.h)) + 12;
    return { ...group, x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  });
  return { nodes, edges, groups, width: pad * 2 + cols * cellW, height: pad * 2 + rows * cellH };
}

// Every element that (directly or indirectly) depends on `id`: what can be affected when it changes.
export function affectedBy(view, id) {
  const found = new Set();
  const queue = [id];
  while (queue.length) {
    const current = queue.shift();
    (view.edges || []).forEach((edge) => {
      if (edge.to === current && !found.has(edge.from) && edge.from !== id) {
        found.add(edge.from);
        queue.push(edge.from);
      }
    });
  }
  return [...found];
}
