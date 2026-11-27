import { useState } from "react";

// A 2x2 grid (for example impact against likelihood). Cells are given in reading order:
// top-left, top-right, bottom-left, bottom-right. Select a cell to read what to do there.
export function Quadrant({ block }) {
  const [on, setOn] = useState(block.start ?? 1);
  const cell = block.cells[on];
  return (
    <section className="eng-quad" aria-label={block.title}>
      <h4 className="eng-h4">{block.title}</h4>
      {block.intro ? <p className="eng-note">{block.intro}</p> : null}
      <div className="eng-quad-wrap">
        <span className="eng-quad-y">{block.yLabel} →</span>
        <div className="eng-quad-grid" role="group" aria-label={block.title}>
          {block.cells.map((c, i) => (
            <button key={c.label} type="button" className={`${i === on ? "is-on" : ""}${c.hot ? " is-hot" : ""}`} aria-pressed={i === on} onClick={() => setOn(i)}>
              <small>{c.tag}</small>
              <b>{c.label}</b>
            </button>
          ))}
        </div>
        <span className="eng-quad-x">{block.xLabel} →</span>
      </div>
      <div className="eng-quad-detail" aria-live="polite">
        <h5>{cell.label}</h5>
        <p>{cell.text}</p>
        {cell.items ? <ul className="eng-list">{cell.items.map((x) => <li key={x}>{x}</li>)}</ul> : null}
      </div>
    </section>
  );
}
