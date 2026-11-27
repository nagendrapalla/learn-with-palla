import { useState } from "react";

// Side-by-side comparison of approaches. Rows are chosen per topic: no irrelevant attributes.
export function ComparisonPanel({ block }) {
  const [focus, setFocus] = useState(null);
  return (
    <section className="eng-compare" aria-label={block.title}>
      <header>
        <h4 className="eng-h4">{block.title}</h4>
        {block.intro ? <p className="eng-note">{block.intro}</p> : null}
        <div className="eng-focus" role="group" aria-label="Highlight an approach">
          {block.columns.map((col) => (
            <button key={col.id} type="button" aria-pressed={focus === col.id} onClick={() => setFocus(focus === col.id ? null : col.id)}>{col.label}</button>
          ))}
        </div>
      </header>
      <div className="eng-table-wrap">
        <table className="eng-table">
          <thead>
            <tr>
              <th scope="col"><span className="sr-only">Attribute</span></th>
              {block.columns.map((col) => (
                <th key={col.id} scope="col" className={focus === col.id ? "is-focus" : focus ? "is-dim" : ""}>{col.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row) => (
              <tr key={row.label}>
                <th scope="row">{row.label}</th>
                {block.columns.map((col) => {
                  const value = row.values[col.id];
                  return (
                    <td key={col.id} className={focus === col.id ? "is-focus" : focus ? "is-dim" : ""}>
                      {Array.isArray(value) ? <ul>{value.map((v) => <li key={v}>{v}</li>)}</ul> : value}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {block.guidance ? (
        <div className="eng-guidance">
          <h5>How to choose</h5>
          <ul>{block.guidance.map((g) => <li key={g.when}><b>{g.when}</b> {g.choose}</li>)}</ul>
        </div>
      ) : null}
      {block.omitted ? <p className="eng-note"><b>Not compared here:</b> {block.omitted}</p> : null}
    </section>
  );
}
