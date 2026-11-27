import { useMemo } from "react";
import { layoutDiagram } from "./layout.js";

const GLYPHS = {
  ui: <><rect x="3" y="4" width="18" height="14" rx="2" /><path d="M3 8.5h18" /></>,
  service: <><path d="M12 3 20 7.5v9L12 21l-8-4.5v-9L12 3Z" /><circle cx="12" cy="12" r="2.5" /></>,
  db: <><ellipse cx="12" cy="6" rx="7" ry="2.8" /><path d="M5 6v12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8" /></>,
  queue: <><rect x="3" y="7" width="5" height="10" rx="1" /><rect x="10" y="7" width="5" height="10" rx="1" /><path d="M17.5 12H21m-2-2 2 2-2 2" /></>,
  external: <path d="M7 18a4 4 0 0 1-.6-7.9A5.5 5.5 0 0 1 17 8.6 4.2 4.2 0 0 1 17.5 18H7Z" />,
  actor: <><circle cx="12" cy="8" r="3.6" /><path d="M4.5 20a7.5 7.5 0 0 1 15 0" /></>,
  infra: <><rect x="3" y="4" width="18" height="6.5" rx="1.2" /><rect x="3" y="13.5" width="18" height="6.5" rx="1.2" /><path d="M7 7.2h.01M7 16.7h.01" /></>,
  step: <><circle cx="12" cy="12" r="8" /><path d="m9 12.2 2.2 2.2L15.5 10" /></>,
  doc: <><path d="M7 3h7l4 4v14H7V3Z" /><path d="M14 3v4h4M9.5 12h5M9.5 16h5" /></>,
  team: <><circle cx="9" cy="8" r="3" /><path d="M3 20a6 6 0 0 1 12 0" /><circle cx="17" cy="9" r="2.5" /><path d="M16 14.2A5 5 0 0 1 21 19" /></>,
  event: <path d="M13 3 5 13.5h6L10 21l8-10.5h-6L13 3Z" />,
  command: <><rect x="3" y="4" width="18" height="16" rx="3" /><path d="m8 9.5 3 2.5-3 2.5M13 15h3.5" /></>,
  rule: <path d="M5 6h14M5 12h14M5 18h9" />,
  gear: <><circle cx="12" cy="12" r="3" /><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" /></>,
  chart: <path d="M4 20V11M10 20V4M16 20v-7M2 20h20" />,
  shield: <path d="M12 3 4.5 6v5.5c0 4.5 3.2 8 7.5 9.5 4.3-1.5 7.5-5 7.5-9.5V6L12 3Z" />,
  money: <><circle cx="12" cy="12" r="9" /><path d="M12 7v10M9.5 9.8c0-1 1-1.6 2.5-1.6s2.5.7 2.5 1.7-1 1.4-2.5 1.8-2.5.8-2.5 1.8 1 1.7 2.5 1.7 2.5-.6 2.5-1.6" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
};

// Pure SVG drawing of one diagram view. Interaction state is owned by the caller.
export function DiagramCanvas({
  view,
  selectedId = null,
  affected = [],
  activeNodes = [],
  activeEdges = [],
  failNodes = [],
  packet = null,
  onSelect,
  compact = false,
  label,
}) {
  const geometry = useMemo(() => layoutDiagram(view), [view]);
  const { nodes, edges, groups, width, height } = geometry;
  const interactive = !!onSelect;

  let packetAt = null;
  if (packet && edges.length) {
    const edge = edges.find((item) => item.id === packet.edge);
    if (edge) {
      const t = packet.dir === "reverse" ? 1 - packet.t : packet.t;
      packetAt = [edge.p0[0] + (edge.p1[0] - edge.p0[0]) * t, edge.p0[1] + (edge.p1[1] - edge.p0[1]) * t, packet.fail];
    }
  }

  return (
    <div className={`dg-wrap${compact ? " is-compact" : ""}`}>
      <svg
        className="dg"
        viewBox={`0 0 ${width} ${height}`}
        style={{ minWidth: compact ? Math.min(width, 380) : Math.min(width, 600) }}
        role="group"
        aria-label={label || view.label || "Architecture diagram"}
      >
        <defs>
          {["a", "h", "f"].map((id) => (
            <marker key={id} id={`dg-arrow-${id}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M1 1.5 9 5 1 8.5Z" className={`mk-${id}`} />
            </marker>
          ))}
        </defs>

        {groups.map((group) => (
          <g key={group.id} className="dg-group">
            <rect x={group.x} y={group.y} width={group.w} height={group.h} rx="12" />
            <text x={group.x + 12} y={group.y + 16}>{group.label}</text>
          </g>
        ))}

        {edges.map((edge) => {
          const active = activeEdges.includes(edge.id);
          const highlighted = selectedId && (edge.from === selectedId || edge.to === selectedId);
          const failed = active && failNodes.includes(edge.to);
          const marker = failed ? "f" : active || highlighted ? "h" : "a";
          return (
            <g key={edge.id} className={`dg-edge${active ? " is-active" : ""}${highlighted ? " is-hl" : ""}${failed ? " is-fail" : ""}`}>
              <line
                x1={edge.p0[0]} y1={edge.p0[1]} x2={edge.p1[0]} y2={edge.p1[1]}
                strokeDasharray={edge.dashed ? "5 5" : undefined}
                markerEnd={`url(#dg-arrow-${marker})`}
              />
              {edge.label ? <title>{edge.label}</title> : null}
            </g>
          );
        })}

        {Object.values(nodes).map((node) => {
          const selected = selectedId === node.id;
          const classes = [
            "dg-node",
            `kind-${node.kind || "service"}`,
            selected && "is-selected",
            affected.includes(node.id) && "is-affected",
            activeNodes.includes(node.id) && "is-active",
            failNodes.includes(node.id) && "is-fail",
            interactive && "is-interactive",
          ].filter(Boolean).join(" ");
          const lines = node.lines;
          const hasSub = node.sublabel && !compact;
          const textY = node.h / 2 + (lines.length === 2 ? -3 : 5) - (hasSub ? 4 : 0);
          return (
            <g
              key={node.id}
              className={classes}
              transform={`translate(${node.x} ${node.y})`}
              {...(interactive
                ? {
                    role: "button",
                    tabIndex: 0,
                    "aria-pressed": selected,
                    "aria-label": `${node.label}${node.sublabel ? `, ${node.sublabel}` : ""}`,
                    onClick: () => onSelect(selected ? null : node.id),
                    onKeyDown: (event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        onSelect(selected ? null : node.id);
                      }
                    },
                  }
                : {})}
            >
              <rect width={node.w} height={node.h} rx="9" />
              <g className="dg-glyph" transform={`translate(9 ${node.h / 2 - 9}) scale(.75)`}>{GLYPHS[node.kind || "service"]}</g>
              <text x={node.w / 2 + 12} y={textY} textAnchor="middle" className="dg-label">
                {lines.map((line, i) => (
                  <tspan key={line} x={node.w / 2 + 12} dy={i === 0 ? 0 : 15}>{line}</tspan>
                ))}
              </text>
              {hasSub ? <text x={node.w / 2 + 12} y={node.h - 9} textAnchor="middle" className="dg-sub">{node.sublabel}</text> : null}
            </g>
          );
        })}

        {!compact
          ? edges.map((edge) => {
              if (!edge.label) return null;
              const dx = edge.p1[0] - edge.p0[0];
              const dy = edge.p1[1] - edge.p0[1];
              if (Math.hypot(dx, dy) < 54) return null;
              const vertical = Math.abs(dy) > Math.abs(dx) * 1.4;
              const active = activeEdges.includes(edge.id) || (selectedId && (edge.from === selectedId || edge.to === selectedId));
              return (
                <text
                  key={`label-${edge.id}`}
                  className={`dg-edge-label${active ? " is-hl" : ""}`}
                  x={vertical ? edge.mid[0] + 8 : edge.mid[0]}
                  y={vertical ? edge.mid[1] + 4 : edge.mid[1] - 7}
                  textAnchor={vertical ? "start" : "middle"}
                >
                  {edge.label}
                </text>
              );
            })
          : null}

        {packetAt ? <circle className={`dg-packet${packetAt[2] ? " is-fail" : ""}`} cx={packetAt[0]} cy={packetAt[1]} r="7" /> : null}
      </svg>
      {!compact ? <p className="dg-hint" aria-hidden="true">Scroll sideways to see the whole diagram</p> : null}
    </div>
  );
}
