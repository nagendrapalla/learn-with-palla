import { useState } from "react";

// A small interactive decision flowchart: answer yes/no and follow the path to a recommendation.
export function DecisionTree({ block }) {
  const [path, setPath] = useState([block.start]);
  const current = block.nodes[path[path.length - 1]];
  const answered = path.length - 1;
  return (
    <section className="eng-tree" aria-label={block.title}>
      <header>
        <h4 className="eng-h4">{block.title}</h4>
        {block.intro ? <p className="eng-note">{block.intro}</p> : null}
      </header>
      <ol className="eng-tree-trail">
        {path.slice(0, -1).map((id, i) => (
          <li key={id + i}>
            <span>{block.nodes[id].question}</span>
            <b>{path[i + 1] === block.nodes[id].yes ? "Yes" : "No"}</b>
          </li>
        ))}
      </ol>
      {current.result ? (
        <div className={`eng-tree-result is-${current.result.tone || "idea"}`} role="status">
          <span className="eng-callout-title">Recommendation</span>
          <h5>{current.result.title}</h5>
          <p>{current.result.text}</p>
        </div>
      ) : (
        <div className="eng-tree-q" role="group" aria-label="Question">
          <p>{current.question}</p>
          <div>
            <button type="button" className="eng-btn" onClick={() => setPath([...path, current.yes])}>Yes</button>
            <button type="button" className="eng-btn is-ghost" onClick={() => setPath([...path, current.no])}>No</button>
          </div>
        </div>
      )}
      {answered ? (
        <div className="eng-row-actions">
          <button type="button" className="eng-link" onClick={() => setPath(path.slice(0, -1))}>‹ Back</button>
          <button type="button" className="eng-link" onClick={() => setPath([block.start])}>Start over</button>
        </div>
      ) : null}
    </section>
  );
}
