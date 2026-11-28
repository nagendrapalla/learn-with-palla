import { useState } from "react";

// Topic-specific SVG illustrations, referenced from lesson data by name.
// Nothing here is a bitmap, so there are no broken-image cases in any theme.

export function BuildingToSystem() {
  const [run, setRun] = useState(0);
  return (
    <div className="ill-hero">
      <svg key={run} className="ill-svg b2s" viewBox="0 0 520 220" role="img" aria-label="A building on the left transitions into a software architecture diagram of UI, Service and Database on the right">
        <g className="b2s-building" fill="none" stroke="#BBD3EE" strokeWidth="2" strokeLinejoin="round">
          <path d="M26 82 78 40l52 42" />
          <rect x="30" y="82" width="96" height="124" />
          {[0, 1, 2].map((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={48 + c * 38} y={100 + r * 34} width="22" height="22" />))}
          <path d="M66 206v-26h24v26" />
        </g>
        <g className="b2s-arrow">
          <path d="M156 128h58" stroke="#F8A108" strokeWidth="2.5" strokeDasharray="6 6" fill="none" />
          <path d="m212 119 14 9-14 9Z" fill="#F8A108" />
        </g>
        <g className="b2s-system" fill="none" stroke="#BBD3EE" strokeWidth="2">
          <rect x="246" y="104" width="68" height="48" rx="3" />
          <rect x="338" y="104" width="86" height="48" rx="3" />
          <rect x="448" y="104" width="62" height="48" rx="3" />
          <path d="M314 128h24M424 128h24" />
          <path d="M280 104V70m0 0h-8m8 0h8M381 104V70m0 0h-8m8 0h8" stroke="#6F8DB3" strokeDasharray="3 4" />
        </g>
        <g fill="#E8F1FC" fontFamily="IBM Plex Mono, monospace" fontSize="14" textAnchor="middle">
          <text x="280" y="133">UI</text><text x="381" y="133">Service</text><text x="479" y="133">DB</text>
        </g>
        <g fill="#8FB0D8" fontFamily="IBM Plex Mono, monospace" fontSize="11" textAnchor="middle">
          <text x="78" y="22">foundations</text><text x="380" y="190">elements · relationships · interfaces</text>
        </g>
      </svg>
      <button type="button" className="ill-replay" onClick={() => setRun((n) => n + 1)}>↻ Replay</button>
    </div>
  );
}

export function LayersOfChange() {
  const [on, setOn] = useState(2);
  const layers = [
    { id: 0, name: "UI details", note: "Colours, wording, layout. You can change them today and nobody else is affected.", ease: "easy to change" },
    { id: 1, name: "Features and code", note: "Business rules and modules. They change with tests and a review.", ease: "changeable" },
    { id: 2, name: "Architecture decisions", note: "Where data lives, how parts talk, what each part promises. Everything above is built on these, so they are the hardest to undo.", ease: "hard to undo" },
  ];
  return (
    <div className="ill-layers">
      <ol aria-label="Layers of a system, from easiest to hardest to change">
        {layers.map((layer) => (
          <li key={layer.id}>
            <button type="button" className={on === layer.id ? "is-on" : ""} aria-pressed={on === layer.id} onClick={() => setOn(layer.id)}>
              <b>{layer.name}</b>
              <span>{layer.ease}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="ill-layers-note" aria-live="polite">{layers[on].note}</p>
    </div>
  );
}

export function ContractBoundary() {
  const [log, setLog] = useState(null);
  const actions = [
    { id: "call", label: "Consumer calls the public API", tone: "ok", text: "POST /orders works. The consumer only needs the contract: the request and response shape." },
    { id: "reach", label: "Consumer reaches into internals", tone: "bad", text: "Blocked. PricingRules is private. If consumers could touch it, every internal change would become a breaking change for them." },
    { id: "internal", label: "Team rewrites PricingRules", tone: "ok", text: "No consumer notices. Internals changed, the contract did not. This is why hiding internals keeps change small." },
    { id: "contract", label: "Team renames a field in the API", tone: "bad", text: "Every consumer breaks. A public contract is the most expensive thing to change, so it deserves the most care." },
  ];
  const state = log || { id: "idle", tone: "idle", text: "Try an action. Watch what survives and what breaks." };
  return (
    <div className="ill-boundary">
      <svg viewBox="0 0 520 210" role="img" aria-label="An Order Service with a public API on its edge and hidden internals inside; consumers can only reach the API">
        <rect className="cb-consumer" x="8" y="70" width="100" height="70" rx="8" />
        <text x="58" y="110" textAnchor="middle" className="dg-label">Consumers</text>
        <rect className={`cb-service${state.id === "internal" ? " is-flash" : ""}`} x="190" y="14" width="320" height="182" rx="14" />
        <text x="206" y="36" className="dg-sub">Order Service</text>
        <rect className={`cb-api${state.id === "contract" || state.id === "call" ? " is-flash" : ""}${state.id === "contract" ? " is-bad" : ""}`} x="180" y="62" width="64" height="86" rx="8" />
        <text x="212" y="100" textAnchor="middle" className="dg-label" fontSize="12">Public</text>
        <text x="212" y="116" textAnchor="middle" className="dg-label" fontSize="12">API</text>
        {["Validation", "PricingRules", "OrderRepository"].map((name, i) => (
          <g key={name} className={`cb-internal${state.id === "internal" && name === "PricingRules" ? " is-flash" : ""}`}>
            <rect x="290" y={52 + i * 44} width="190" height="32" rx="6" />
            <text x="385" y={73 + i * 44} textAnchor="middle" className="dg-label" fontSize="13">{name}</text>
          </g>
        ))}
        <path className={`cb-link${state.tone === "ok" || state.id === "contract" ? " is-on" : ""}`} d="M108 105h72" markerEnd="url(#cb-arrow)" />
        <path className={`cb-link is-bad${state.id === "reach" ? " is-on" : ""}`} d="M108 128C150 190 250 190 288 90" markerEnd="url(#cb-arrow)" />
        {state.id === "reach" ? <text x="196" y="186" className="cb-x">✕ blocked</text> : null}
        <defs><marker id="cb-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1.5 9 5 1 8.5Z" className="mk-h" /></marker></defs>
      </svg>
      <div className="ill-actions" role="group" aria-label="Try an action">
        {actions.map((a) => (
          <button key={a.id} type="button" className={state.id === a.id ? "is-on" : ""} onClick={() => setLog(a)}>{a.label}</button>
        ))}
      </div>
      <p className={`ill-result is-${state.tone}`} aria-live="polite">{state.text}</p>
    </div>
  );
}

export function ChangeBuckets() {
  const buckets = [
    { id: "one", label: "One element", hit: [4], text: "The change stays inside one element. Cheap: one owner, one test suite, one deployment." },
    { id: "few", label: "A few elements", hit: [3, 4, 5], text: "A few elements change, but the structure is the same. Moderate: coordination, but no redesign." },
    { id: "arch", label: "Architectural change", hit: [0, 1, 2, 3, 4, 5, 6, 7, 8], text: "The structure itself changes: boundaries, data ownership or communication style. Costly: many people, a migration, and risk." },
  ];
  const [id, setId] = useState("one");
  const bucket = buckets.find((b) => b.id === id);
  return (
    <div className="ill-buckets">
      <div className="ill-actions" role="tablist" aria-label="Kinds of change">
        {buckets.map((b) => (
          <button key={b.id} type="button" role="tab" aria-selected={id === b.id} className={id === b.id ? "is-on" : ""} onClick={() => setId(b.id)}>{b.label}</button>
        ))}
      </div>
      <svg viewBox="0 0 330 170" role="img" aria-label={`${bucket.label}: ${bucket.hit.length} of 9 elements affected`}>
        {Array.from({ length: 9 }).map((_, i) => {
          const x = (i % 3) * 108 + 8;
          const y = Math.floor(i / 3) * 54 + 6;
          return <rect key={i} className={`cbk${bucket.hit.includes(i) ? " is-hit" : ""}`} x={x} y={y} width="96" height="42" rx="6" />;
        })}
      </svg>
      <p className="ill-result is-idle" aria-live="polite"><b>{bucket.hit.length} of 9 elements.</b> {bucket.text}</p>
      <p className="ill-foot">A good design keeps most changes in the first two kinds.</p>
    </div>
  );
}

export function StakeholderMap() {
  const direct = [["Developers", 260, 80], ["Operations", 380, 150], ["QA", 260, 220], ["Teams that integrate", 140, 150]];
  const indirect = [["End users", 426, 245], ["Business analysts", 94, 245], ["Domain experts", 94, 55], ["Managers", 426, 55]];
  return (
    <svg className="ill-svg" viewBox="0 0 520 312" role="img" aria-label="Architecture at the centre, with developers, operations, QA and integrating teams as direct readers in the inner ring, and end users, business analysts, domain experts and managers as indirectly affected in the outer ring">
      <ellipse cx="260" cy="150" rx="236" ry="132" className="sm-ring" />
      <ellipse cx="260" cy="150" rx="120" ry="70" className="sm-ring" />
      <circle cx="260" cy="150" r="44" className="sm-core" />
      <text x="260" y="154" textAnchor="middle" className="sm-core-text">Architecture</text>
      {direct.map(([name, x, y]) => (
        <g key={name}><rect x={x - 68} y={y - 15} width="136" height="30" rx="7" className="sm-direct" /><text x={x} y={y + 5} textAnchor="middle" className="dg-label" fontSize="12.5">{name}</text></g>
      ))}
      {indirect.map(([name, x, y]) => (
        <g key={name}><rect x={x - 68} y={y - 15} width="136" height="30" rx="7" className="sm-indirect" /><text x={x} y={y + 5} textAnchor="middle" className="dg-label" fontSize="12.5">{name}</text></g>
      ))}
      <text x="260" y="306" textAnchor="middle" className="dg-sub">inner ring: direct readers · outer ring: indirectly affected</text>
    </svg>
  );
}

export function TShape() {
  return (
    <div className="ill-tshape">
      <figure>
        <svg viewBox="0 0 150 120" role="img" aria-label="A tall thin bar: depth only"><rect className="lx-amber" x="60" y="8" width="30" height="104" /></svg>
        <figcaption><small>Senior developer</small><b>Depth</b></figcaption>
      </figure>
      <figure>
        <svg viewBox="0 0 150 120" role="img" aria-label="A T shape: depth and breadth"><rect className="lx-sky" x="10" y="8" width="130" height="26" /><rect className="lx-amber" x="60" y="34" width="30" height="78" /></svg>
        <figcaption><small>Architect</small><b>Depth + breadth</b></figcaption>
      </figure>
    </div>
  );
}

export const ILLUSTRATIONS = {
  "building-to-system": BuildingToSystem,
  "layers-of-change": LayersOfChange,
  "contract-boundary": ContractBoundary,
  "change-buckets": ChangeBuckets,
  "stakeholder-map": StakeholderMap,
  "t-shape": TShape,
};
