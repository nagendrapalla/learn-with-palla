import { useState } from "react";

const VERDICTS = {
  architecture: { label: "Architectural decision", text: "Affects others and is hard to undo. Make it deliberately and record it." },
  design: { label: "Design decision", text: "Only one of the two. Decide it with the team, and revisit if it starts to spread." },
  implementation: { label: "Implementation detail", text: "Contained and easy to change. Decide it in code review." },
};
const verdictFor = (affects, hard) => (affects && hard ? "architecture" : affects || hard ? "design" : "implementation");

// "Is it architecture?" classifier. The learner answers the two test questions for each
// change, then checks their reasoning against the expected answers.
export function DecisionSimulator({ block }) {
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState({});
  const set = (id, key, value) => setAnswers({ ...answers, [id]: { ...(answers[id] || {}), [key]: value } });
  const done = Object.keys(checked).length;
  const right = block.scenarios.filter((s) => checked[s.id] && checked[s.id].ok).length;

  return (
    <section className="eng-sim" aria-label={block.title}>
      <header>
        <h4 className="eng-h4">{block.title}</h4>
        <p className="eng-note">{block.intro}</p>
        <p className="eng-sim-score" aria-live="polite">{done ? `${right} of ${done} checked answers matched.` : "Answer both questions, then check."}</p>
      </header>
      <ul className="eng-sim-list">
        {block.scenarios.map((s) => {
          const a = answers[s.id] || {};
          const res = checked[s.id];
          const ready = a.affects !== undefined && a.hard !== undefined;
          return (
            <li key={s.id} className={res ? (res.ok ? "is-right" : "is-wrong") : ""}>
              <p className="eng-sim-q">{s.text}</p>
              <div className="eng-sim-qs">
                {[["affects", "Does it affect other teams or components?"], ["hard", "Would it be hard to undo later?"]].map(([key, label]) => (
                  <fieldset key={key} disabled={!!res}>
                    <legend>{label}</legend>
                    {[["Yes", true], ["No", false]].map(([text, value]) => (
                      <label key={text} className={a[key] === value ? "is-on" : ""}>
                        <input type="radio" name={`${s.id}-${key}`} checked={a[key] === value} onChange={() => set(s.id, key, value)} />
                        {text}
                      </label>
                    ))}
                  </fieldset>
                ))}
              </div>
              {res ? (
                <p className="eng-sim-result" role="status">
                  <b>{res.ok ? "Matches." : "Not quite."}</b> You classified it as <b>{VERDICTS[res.verdict].label.toLowerCase()}</b>
                  {res.ok ? "." : `; the expected answer is ${VERDICTS[s.verdict].label.toLowerCase()}.`} {s.explanation}
                </p>
              ) : (
                <button type="button" className="eng-btn" disabled={!ready} onClick={() => setChecked({ ...checked, [s.id]: { verdict: verdictFor(a.affects, a.hard), ok: a.affects === s.affects && a.hard === s.hard } })}>Check my answer</button>
              )}
            </li>
          );
        })}
      </ul>
      {done ? <button type="button" className="eng-link" onClick={() => { setAnswers({}); setChecked({}); }}>Reset</button> : null}
    </section>
  );
}
