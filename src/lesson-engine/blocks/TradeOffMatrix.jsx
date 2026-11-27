import { useMemo, useState } from "react";

const SCORE = { better: 1, mixed: 0, worse: -1, neutral: 0 };
const LABEL = { better: "Stronger", mixed: "Mixed", worse: "Weaker", neutral: "Neutral" };
const WEIGHTS = [["Not a priority", 0], ["Matters", 1], ["Critical", 2]];

// Options against quality attributes. Learners set what matters in *their* context; the
// totals move accordingly, which shows why no option wins everywhere.
export function TradeOffMatrix({ block }) {
  const [weights, setWeights] = useState(() => Object.fromEntries(block.qualities.map((q) => [q.id, 1])));
  const [picked, setPicked] = useState(null);
  const [all, setAll] = useState(!block.initialRows);
  const rows = all ? block.qualities : block.qualities.slice(0, block.initialRows);

  const totals = useMemo(
    () =>
      block.options.map((option) =>
        rows.reduce((sum, q) => sum + weights[q.id] * SCORE[q.scores[option.id].score], 0),
      ),
    [block, rows, weights],
  );
  const max = Math.max(1, ...totals.map(Math.abs));
  const best = Math.max(...totals);
  const tie = totals.filter((t) => t === best).length > 1;
  const detail = picked ? block.qualities.find((q) => q.id === picked.q)?.scores[picked.o] : null;

  return (
    <section className="eng-matrix" aria-label={block.title}>
      <header>
        <h4 className="eng-h4">{block.title}</h4>
        {block.intro ? <p className="eng-note">{block.intro}</p> : null}
      </header>
      <div className="eng-table-wrap">
        <table className="eng-table is-matrix">
          <thead>
            <tr>
              <th scope="col">Quality</th>
              <th scope="col">What matters here?</th>
              {block.options.map((o) => <th key={o.id} scope="col">{o.label}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((q) => (
              <tr key={q.id}>
                <th scope="row"><span>{q.label}</span><small>{q.meaning}</small></th>
                <td>
                  <select value={weights[q.id]} onChange={(e) => setWeights({ ...weights, [q.id]: Number(e.target.value) })} aria-label={`Priority of ${q.label}`}>
                    {WEIGHTS.map(([text, value]) => <option key={value} value={value}>{text}</option>)}
                  </select>
                </td>
                {block.options.map((o) => {
                  const cell = q.scores[o.id];
                  const active = picked && picked.q === q.id && picked.o === o.id;
                  return (
                    <td key={o.id}>
                      <button type="button" className={`eng-score is-${cell.score}${active ? " is-picked" : ""}`} aria-pressed={!!active} onClick={() => setPicked(active ? null : { q: q.id, o: o.id })}>
                        {LABEL[cell.score]}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!all ? (
        <button type="button" className="eng-link" onClick={() => setAll(true)}>Show all {block.qualities.length} qualities</button>
      ) : null}
      <p className="eng-matrix-detail" aria-live="polite">
        {detail ? <><b>{block.options.find((o) => o.id === picked.o).label}:</b> {detail.note}</> : "Select any rating to see why it is rated that way."}
      </p>
      <div className="eng-totals" aria-live="polite">
        <h5>Weighted by what matters to you</h5>
        {block.options.map((o, i) => (
          <div key={o.id} className="eng-total">
            <span>{o.label}</span>
            <span className="eng-bar"><i className={totals[i] < 0 ? "is-neg" : ""} style={{ width: `${(Math.abs(totals[i]) / max) * 100}%` }} /></span>
            <b>{totals[i] > 0 ? "+" : ""}{totals[i]}</b>
          </div>
        ))}
        <p className="eng-note">
          {tie ? "A tie: the decision depends on context the matrix cannot see." : `With these priorities, ${block.options[totals.indexOf(best)].label.toLowerCase()} scores higher.`} Change the priorities and watch it move:
          architecture decisions depend on business context and constraints.
        </p>
      </div>
    </section>
  );
}
