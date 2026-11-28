// Small, static line drawings for article-style lessons. They are plain inline SVG that use the
// portal's colour tokens, so they follow the light and dark themes and never show a broken image.
// Each figure takes an `alt` text; lesson data refers to them by name (see FIGURES at the bottom).

import { useId, useMemo } from "react";
import { layoutDiagram, viewOf } from "../diagrams/layout.js";

function Svg({ viewBox, alt, children }) {
  return (
    <svg viewBox={viewBox} role="img" aria-label={alt} className="af">
      {children}
    </svg>
  );
}

function Arrow({ id }) {
  return (
    <defs>
      <marker id={id} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M1.5 1.5 8.5 5 1.5 8.5Z" className="af-head" />
      </marker>
    </defs>
  );
}

// Three layers of a system, from the easiest to change to the hardest.
export function Layers({ alt }) {
  const rows = [
    ["UI details", "easy to change", "af-box"],
    ["Features and code", "changeable", "af-soft"],
    ["Architecture decisions", "hard to undo", "af-hot"],
  ];
  return (
    <Svg viewBox="0 0 420 158" alt={alt}>
      {rows.map(([name, note, cls], i) => (
        <g key={name}>
          <rect className={cls} x="8" y={8 + i * 50} width="404" height="40" rx="8" />
          <text className="af-t is-strong" x="24" y={33 + i * 50}>{name}</text>
          <text className="af-s" x="396" y={32 + i * 50} textAnchor="end">{note}</text>
        </g>
      ))}
    </Svg>
  );
}

// The two-question test: who else is affected, and how hard is it to undo?
export function TwoQuestions({ alt }) {
  return (
    <Svg viewBox="0 0 420 206" alt={alt}>
      <rect className="af-box" x="62" y="10" width="348" height="152" rx="8" />
      <rect className="af-hot" x="236" y="10" width="174" height="76" rx="8" />
      <path className="af-ln af-dash" d="M236 10v152M62 86h348" />
      <text className="af-s" x="402" y="78" textAnchor="end">ARCHITECTURE</text>
      <circle className="af-dot" cx="84" cy="136" r="4.5" />
      <text className="af-t" x="96" y="140">Button colour</text>
      <circle className="af-dot" cx="84" cy="108" r="4.5" />
      <text className="af-t" x="96" y="112">Private field</text>
      <circle className="af-dot is-hot" cx="258" cy="34" r="4.5" />
      <text className="af-t" x="270" y="38">Public API contract</text>
      <circle className="af-dot is-hot" cx="258" cy="58" r="4.5" />
      <text className="af-t" x="270" y="62">Database structure</text>
      <text className="af-s" x="62" y="180">few</text>
      <text className="af-s" x="236" y="182" textAnchor="middle">Who else is affected?</text>
      <text className="af-s" x="410" y="180" textAnchor="end">many</text>
      <text className="af-s" x="54" y="26" textAnchor="end">hard</text>
      <text className="af-s" x="54" y="160" textAnchor="end">easy</text>
      <text className="af-s" x="14" y="86" textAnchor="middle" transform="rotate(-90 14 86)">To undo?</text>
    </Svg>
  );
}

// Elements, relationships and public interfaces.
export function Parts({ alt }) {
  return (
    <Svg viewBox="0 0 420 148" alt={alt}>
      <Arrow id="af-parts" />
      <rect className="af-box" x="10" y="30" width="80" height="52" rx="8" />
      <text className="af-t is-strong" x="50" y="60" textAnchor="middle">UI</text>
      <rect className="af-box" x="170" y="30" width="108" height="52" rx="8" />
      <text className="af-t is-strong" x="230" y="60" textAnchor="middle">Order Service</text>
      <rect className="af-box" x="330" y="30" width="80" height="52" rx="8" />
      <text className="af-t is-strong" x="370" y="60" textAnchor="middle">Postgres</text>
      <rect className="af-hot" x="162" y="44" width="14" height="24" rx="3" />
      <path className="af-ln" d="M90 56h68" markerEnd="url(#af-parts)" />
      <path className="af-ln" d="M278 56h48" markerEnd="url(#af-parts)" />
      <path className="af-ln af-dash" d="M50 86v28M169 72v42M302 60v54" />
      <text className="af-s" x="50" y="130" textAnchor="middle">elements</text>
      <text className="af-s" x="169" y="130" textAnchor="middle">public interface</text>
      <text className="af-s" x="302" y="130" textAnchor="middle">relationships</text>
    </Svg>
  );
}

// One shop, two views.
export function Views({ alt }) {
  const panel = (x, title, names, note) => (
    <g>
      <text className="af-t is-strong" x={x + 106} y="14" textAnchor="middle">{title}</text>
      <rect className="af-soft" x={x} y="24" width="212" height="88" rx="10" />
      {names.map((name, i) => (
        <g key={name}>
          <rect className="af-box" x={x + 10 + i * 70} y="44" width="58" height="34" rx="6" />
          <text x={x + 39 + i * 70} y="65" textAnchor="middle" className="af-t is-small">{name}</text>
          {i < 2 ? <path className="af-ln" d={`M${x + 68 + i * 70} 61h12`} markerEnd="url(#af-views)" /> : null}
        </g>
      ))}
      <text className="af-s" x={x + 106} y="100" textAnchor="middle">{note}</text>
    </g>
  );
  return (
    <Svg viewBox="0 0 440 118" alt={alt}>
      <Arrow id="af-views" />
      {panel(0, "Module view", ["UI", "Order", "Payment"], "Developers: who calls whom")}
      {panel(228, "Deployment view", ["Balancer", "Servers", "Database"], "Operations: where it runs")}
    </Svg>
  );
}

// A public contract on the edge, private internals inside.
export function Contract({ alt }) {
  return (
    <Svg viewBox="0 0 440 196" alt={alt}>
      <Arrow id="af-contract" />
      <rect className="af-box" x="6" y="58" width="84" height="52" rx="8" />
      <text className="af-t is-strong" x="48" y="88" textAnchor="middle">Consumers</text>
      <rect className="af-soft af-dash-box" x="186" y="10" width="248" height="156" rx="12" />
      <text className="af-s" x="226" y="29">Order Service</text>
      {["Validation", "Pricing rules", "Storage"].map((name, i) => (
        <g key={name}>
          <rect className="af-box" x="252" y={40 + i * 40} width="166" height="30" rx="6" />
          <text className="af-t" x="335" y={60 + i * 40} textAnchor="middle">{name}</text>
        </g>
      ))}
      <rect className="af-hot" x="168" y="50" width="48" height="80" rx="8" />
      <text className="af-t is-strong" x="192" y="87" textAnchor="middle">Public</text>
      <text className="af-t is-strong" x="192" y="103" textAnchor="middle">API</text>
      <path className="af-ln is-hot" d="M90 84h74" markerEnd="url(#af-contract)" />
      <path className="af-ln is-bad af-dash" d="M48 110C60 190 270 190 322 158" markerEnd="url(#af-contract)" />
      <circle className="af-x" cx="170" cy="176" r="9" />
      <text className="af-t is-bad" x="170" y="180" textAnchor="middle">✕</text>
    </Svg>
  );
}

// Who depends on the architecture.
export function Stakeholders({ alt }) {
  const tag = (x, y, w, label, hot) => (
    <g key={label}>
      <rect className={hot ? "af-hot" : "af-box"} x={x - w / 2} y={y - 13} width={w} height="26" rx="13" />
      <text className="af-t is-small" x={x} y={y + 4} textAnchor="middle">{label}</text>
    </g>
  );
  return (
    <Svg viewBox="0 0 440 226" alt={alt}>
      <ellipse className="af-ln af-dash" cx="220" cy="113" rx="210" ry="104" />
      <ellipse className="af-ln af-dash" cx="220" cy="113" rx="130" ry="62" />
      <rect className="af-hot" x="168" y="95" width="104" height="36" rx="18" />
      <text className="af-t is-strong" x="220" y="118" textAnchor="middle">Architecture</text>
      {tag(220, 51, 92, "Developers")}
      {tag(350, 113, 92, "Operations")}
      {tag(220, 175, 44, "QA")}
      {tag(90, 113, 112, "Integrating teams")}
      {tag(72, 40, 84, "Managers")}
      {tag(368, 40, 104, "Domain experts")}
      {tag(368, 186, 84, "End users", true)}
      {tag(72, 186, 116, "Business analysts")}
    </Svg>
  );
}

// Depth and breadth.
export function TShape({ alt }) {
  return (
    <Svg viewBox="0 0 300 132" alt={alt}>
      <rect className="af-hot" x="63" y="8" width="24" height="84" rx="3" />
      <text className="af-t is-strong" x="75" y="110" textAnchor="middle">Senior developer</text>
      <text className="af-s" x="75" y="125" textAnchor="middle">depth</text>
      <rect className="af-soft" x="185" y="8" width="80" height="22" rx="3" />
      <rect className="af-hot" x="213" y="30" width="24" height="62" rx="3" />
      <text className="af-t is-strong" x="225" y="110" textAnchor="middle">Architect</text>
      <text className="af-s" x="225" y="125" textAnchor="middle">depth and breadth</text>
    </Svg>
  );
}

// A team asks who decides and gets two different answers.
export function Unclear({ alt }) {
  return (
    <Svg viewBox="0 0 420 150" alt={alt}>
      <Arrow id="af-unclear" />
      <rect className="af-box" x="8" y="52" width="112" height="46" rx="8" />
      <text className="af-t is-strong" x="64" y="80" textAnchor="middle">Payment team</text>
      {[["Architect A", "“Use the gateway”", 12], ["Architect B", "“Build it in-house”", 94]].map(([name, answer, y]) => (
        <g key={name}>
          <rect className="af-box" x="246" y={y} width="166" height="46" rx="8" />
          <text className="af-t is-strong" x="329" y={y + 20} textAnchor="middle">{name}</text>
          <text className="af-s" x="329" y={y + 36} textAnchor="middle">{answer}</text>
        </g>
      ))}
      <path className="af-ln" d="M120 66 150 42h92" markerEnd="url(#af-unclear)" />
      <path className="af-ln" d="M120 84 150 108h92" markerEnd="url(#af-unclear)" />
      <circle className="af-hot" cx="170" cy="75" r="15" />
      <text className="af-t is-strong" x="170" y="80" textAnchor="middle">?</text>
      <text className="af-s" x="170" y="132" textAnchor="middle">who decides?</text>
    </Svg>
  );
}

// Enterprise, solution and application: three zoom levels.
export function Scopes({ alt }) {
  return (
    <Svg viewBox="0 0 420 190" alt={alt}>
      <rect className="af-soft" x="8" y="8" width="404" height="176" rx="14" />
      <text className="af-t is-strong" x="26" y="32">Enterprise</text>
      <text className="af-s" x="396" y="32" textAnchor="end">the whole company</text>
      <rect className="af-box" x="52" y="46" width="316" height="128" rx="12" />
      <text className="af-t is-strong" x="70" y="70">Solution</text>
      <text className="af-s" x="352" y="70" textAnchor="end">one project</text>
      <rect className="af-hot" x="100" y="86" width="220" height="74" rx="10" />
      <text className="af-t is-strong" x="210" y="119" textAnchor="middle">Application</text>
      <text className="af-s" x="210" y="138" textAnchor="middle">one application</text>
    </Svg>
  );
}

// A new app and the four specialists that look at it.
export function Specialists({ alt }) {
  const spec = [
    ["Data", "data and information", 10, 10],
    ["Infrastructure", "servers and network", 264, 10],
    ["Security", "protect it", 10, 136],
    ["Cloud", "where it runs", 264, 136],
  ];
  return (
    <Svg viewBox="0 0 420 190" alt={alt}>
      <rect className="af-hot" x="165" y="70" width="90" height="50" rx="10" />
      <text className="af-t is-strong" x="210" y="100" textAnchor="middle">New app</text>
      <path className="af-ln af-dash" d="M156 46 176 72M264 46 244 72M156 144 176 118M264 144 244 118" />
      {spec.map(([name, note, x, y]) => (
        <g key={name}>
          <rect className="af-box" x={x} y={y} width="146" height="44" rx="8" />
          <text className="af-t is-strong" x={x + 73} y={y + 19} textAnchor="middle">{name}</text>
          <text className="af-s" x={x + 73} y={y + 35} textAnchor="middle">{note}</text>
        </g>
      ))}
    </Svg>
  );
}

// A lesson's own diagram (nodes and arrows on a grid) drawn as a small static figure.
export function SceneFigure({ spec, alt }) {
  const view = viewOf(spec);
  const { nodes, edges, groups, width, height } = useMemo(() => layoutDiagram(view), [view]);
  const marker = `af-sc-${useId().replace(/[^a-z0-9]/gi, "")}`;
  // The node everything connects to (three or more arrows) is the one the diagram is about.
  const degree = {};
  edges.forEach((e) => {
    degree[e.from] = (degree[e.from] || 0) + 1;
    degree[e.to] = (degree[e.to] || 0) + 1;
  });
  const top = Math.max(0, ...Object.values(degree));
  const hubs = top >= 3 ? Object.keys(degree).filter((id) => degree[id] === top) : [];
  const hub = hubs.length === 1 ? hubs[0] : null;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={alt || view.label} className="af" style={{ maxWidth: Math.min(width, 680) }}>
      <Arrow id={marker} />
      {groups.map((group) => (
        <g key={group.id}>
          <rect className="af-soft af-dash-box" x={group.x} y={group.y} width={group.w} height={group.h} rx="12" />
          <text className="af-s" x={group.x + 12} y={group.y + 15}>{group.label}</text>
        </g>
      ))}
      {edges.map((edge) => (
        <path key={edge.id} className="af-ln" d={`M${edge.p0[0]} ${edge.p0[1]}L${edge.p1[0]} ${edge.p1[1]}`} markerEnd={`url(#${marker})`} />
      ))}
      {Object.values(nodes).map((node) => {
        const lines = node.sublabel ? [...node.lines, null] : node.lines;
        const first = node.cy - ((lines.length - 1) * 7.5) - (node.sublabel ? 1 : 0);
        return (
          <g key={node.id}>
            <rect className={node.id === hub ? "af-hot" : "af-box"} x={node.x} y={node.y} width={node.w} height={node.h} rx="9" />
            {node.lines.map((line, i) => (
              <text key={line} className={`af-t is-strong${line.length > 13 ? " is-small" : ""}`} x={node.cx} y={first + 4 + i * 15} textAnchor="middle">{line}</text>
            ))}
            {node.sublabel ? <text className="af-s" x={node.cx} y={first + 4 + node.lines.length * 15} textAnchor="middle">{node.sublabel}</text> : null}
          </g>
        );
      })}
      {edges.filter((edge) => edge.label).map((edge) => {
        const vertical = Math.abs(edge.p1[1] - edge.p0[1]) > Math.abs(edge.p1[0] - edge.p0[0]) * 1.5;
        return vertical
          ? <text key={edge.id} className="af-s af-halo" x={edge.mid[0] + 8} y={edge.mid[1] + 4}>{edge.label}</text>
          : <text key={edge.id} className="af-s af-halo" x={edge.mid[0]} y={edge.mid[1] - 6} textAnchor="middle">{edge.label}</text>;
      })}
    </svg>
  );
}

export const FIGURES = {
  layers: Layers,
  test: TwoQuestions,
  parts: Parts,
  views: Views,
  contract: Contract,
  stakeholders: Stakeholders,
  tshape: TShape,
  unclear: Unclear,
  scopes: Scopes,
  specialists: Specialists,
};
