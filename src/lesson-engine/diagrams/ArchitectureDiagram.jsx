import { useMemo, useState } from "react";
import { DiagramCanvas } from "./DiagramCanvas.jsx";
import { KINDS, affectedBy, viewOf } from "./layout.js";

function NodeDetails({ view, node, affected }) {
  if (!node) {
    return (
      <div className="dg-details is-empty">
        <p>Select any element to see what it is responsible for, what it exposes, and what else would be affected if it changed.</p>
      </div>
    );
  }
  const names = (ids) => ids.map((id) => view.nodes.find((n) => n.id === id)?.label).filter(Boolean);
  const uses = names((view.edges || []).filter((e) => e.from === node.id).map((e) => e.to));
  const usedBy = names((view.edges || []).filter((e) => e.to === node.id).map((e) => e.from));
  return (
    <div className="dg-details" aria-live="polite">
      <div className="dg-details-head">
        <h4>{node.label}</h4>
        <span className="eng-chip">{KINDS[node.kind || "service"]}</span>
      </div>
      {node.summary ? <p>{node.summary}</p> : null}
      <div className="dg-details-grid">
        {node.responsibilities?.length ? (
          <div><h5>Responsibilities</h5><ul>{node.responsibilities.map((x) => <li key={x}>{x}</li>)}</ul></div>
        ) : null}
        {node.exposes?.length ? (
          <div><h5>Public interface</h5><ul className="is-mono">{node.exposes.map((x) => <li key={x}>{x}</li>)}</ul></div>
        ) : null}
        {node.hides?.length ? (
          <div><h5>Hidden internals</h5><ul>{node.hides.map((x) => <li key={x}>{x}</li>)}</ul></div>
        ) : null}
        <div>
          <h5>Relationships</h5>
          <ul>
            {uses.length ? <li><b>Calls:</b> {uses.join(", ")}</li> : <li><b>Calls:</b> nothing else</li>}
            {usedBy.length ? <li><b>Used by:</b> {usedBy.join(", ")}</li> : <li><b>Used by:</b> nobody else</li>}
          </ul>
        </div>
      </div>
      <p className="dg-impact">
        <b>Blast radius:</b>{" "}
        {affected.length
          ? `a change to ${node.label} can ripple into ${names(affected).join(", ")}.`
          : `nothing else depends on ${node.label}, so a change stays contained.`}
      </p>
    </div>
  );
}

// Click-to-explore architecture diagram. Supports several views of the same system
// (ISO/IEC/IEEE 42010 "views"): each view serves a different stakeholder concern.
export function ArchitectureDiagram({ spec }) {
  const [viewId, setViewId] = useState(spec.views?.[0]?.id);
  const [selected, setSelected] = useState(null);
  const view = viewOf(spec, viewId);
  const node = view.nodes.find((n) => n.id === selected) || null;
  const affected = useMemo(() => (selected ? affectedBy(view, selected) : []), [view, selected]);

  return (
    <figure className="eng-figure dg-figure">
      {spec.title ? <figcaption className="eng-figure-title">{spec.title}</figcaption> : null}
      {spec.views ? (
        <div className="dg-tabs" role="tablist" aria-label="Diagram views">
          {spec.views.map((v) => (
            <button
              key={v.id}
              type="button"
              role="tab"
              aria-selected={v.id === view.id}
              onClick={() => {
                setViewId(v.id);
                setSelected(null);
              }}
            >
              {v.label}
            </button>
          ))}
        </div>
      ) : null}
      {view.concern ? <p className="dg-concern"><b>Concern served:</b> {view.concern}</p> : null}
      <div className="eng-stage">
        <DiagramCanvas view={view} selectedId={selected} affected={affected} onSelect={setSelected} label={spec.alt} />
      </div>
      <NodeDetails view={view} node={node} affected={affected} />
      {spec.explanation ? <p className="eng-caption">{spec.explanation}</p> : null}
    </figure>
  );
}
