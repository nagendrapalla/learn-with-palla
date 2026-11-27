import { useState } from "react";

const DEFAULT_VERDICTS = {
  architecture: { label: "Architectural decision", text: "Affects others and is hard to undo." },
  design: { label: "Design decision", text: "Only one of the two." },
  implementation: { label: "Implementation detail", text: "Contained and easy to change." },
};
const DEFAULT_QUESTIONS = [
  { key: "affects", label: "Does it affect other teams or components?" },
  { key: "hard", label: "Would it be hard to undo later?" },
];
const defaultVerdict = (a) => (a.affects && a.hard ? "architecture" : a.affects || a.hard ? "design" : "implementation");

// A small classifier: the learner answers yes/no questions for each situation, the verdict is
// computed from a table (or the Day 1 default), then checked against the expected answer.
// Scenarios may give expected answers as { answers: {key: bool} } or as top-level keys (Day 1 style).
export function DecisionSimulator({ block }) {
  const questions = block.questions || DEFAULT_QUESTIONS;
  const verdicts = block.verdicts || DEFAULT_VERDICTS;
  const yesNo = block.yesNo || ["Yes", "No"];
  const verdictOf = (a) => {
    if (!block.table) return defaultVerdict(a);
    return block.table[questions.map((q) => (a[q.key] ? "T" : "F")).join("")];
  };
  const expectedOf = (s) => s.answers || Object.fromEntries(questions.map((q) => [q.key, s[q.key]]));

  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState({});
  const set = (id, key, value) => setAnswers({ ...answers, [id]: { ...(answers[id] || {}), [key]: value } });
  const done = Object.keys(checked).length;
  const right = block.scenarios.filter((s) => checked[s.id] && checked[s.id].ok).length;

  return (
    <section className="eng-sim" aria-label={block.title}>
      <header>
        <h4 className="eng-h4">{block.title}</h4>
        {block.intro ? <p className="eng-note">{block.intro}</p> : null}
        <p className="eng-sim-score" aria-live="polite">{done ? `${right} of ${done} checked answers matched.` : "Answer every question, then check."}</p>
      </header>
      <ul className="eng-sim-list">
        {block.scenarios.map((s) => {
          const a = answers[s.id] || {};
          const res = checked[s.id];
          const ready = questions.every((q) => a[q.key] !== undefined);
          const expected = expectedOf(s);
          return (
            <li key={s.id} className={res ? (res.ok ? "is-right" : "is-wrong") : ""}>
              <p className="eng-sim-q">{s.text}</p>
              <div className="eng-sim-qs">
                {questions.map((q) => (
                  <fieldset key={q.key} disabled={!!res}>
                    <legend>{q.label}</legend>
                    {[[yesNo[0], true], [yesNo[1], false]].map(([text, value]) => (
                      <label key={text} className={a[q.key] === value ? "is-on" : ""}>
                        <input type="radio" name={`${s.id}-${q.key}`} checked={a[q.key] === value} onChange={() => set(s.id, q.key, value)} />
                        {text}
                      </label>
                    ))}
                  </fieldset>
                ))}
              </div>
              {res ? (
                <p className="eng-sim-result" role="status">
                  <b>{res.ok ? "Matches." : "Not quite."}</b> You classified it as <b>{(verdicts[res.verdict]?.label || res.verdict).toLowerCase()}</b>
                  {res.ok ? "." : `; the expected answer is ${(verdicts[s.verdict]?.label || s.verdict).toLowerCase()}.`} {s.explanation}
                </p>
              ) : (
                <button
                  type="button"
                  className="eng-btn"
                  disabled={!ready}
                  onClick={() => setChecked({ ...checked, [s.id]: { verdict: verdictOf(a), ok: questions.every((q) => a[q.key] === expected[q.key]) } })}
                >
                  Check my answer
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {block.legend ? (
        <div className="eng-sim-legend">
          {Object.values(verdicts).map((v) => <p key={v.label}><b>{v.label}.</b> {v.text}</p>)}
        </div>
      ) : null}
      {done ? <button type="button" className="eng-link" onClick={() => { setAnswers({}); setChecked({}); }}>Reset</button> : null}
    </section>
  );
}
