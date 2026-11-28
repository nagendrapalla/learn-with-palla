import { useState } from "react";
import { useLesson } from "../context.js";
import { lessonActions, useLessonState } from "../lessonState.js";
import { ArchitectureDiagram } from "../diagrams/ArchitectureDiagram.jsx";
import { ArchitectureCanvas } from "./ArchitectureCanvas.jsx";

const TYPE_LABEL = {
  design: "Architecture design challenge",
  analysis: "Trade-off analysis",
  challenge: "Daily design challenge",
};

// Hands-on exercise: brief, own work (notes + optional canvas), progressive hints,
// self-evaluation, and a suggested solution that stays locked until the learner has tried.
export function ArchitectureExercise({ block }) {
  const { lesson, day } = useLesson();
  const ex = lesson.handsOnExercises.find((x) => x.id === block.ref);
  const state = useLessonState(day);
  const mine = state.exercises[block.ref] || {};
  const [tab, setTab] = useState("brief");
  if (!ex) return null;
  const patch = (change) => lessonActions.patchExercise(day, ex.id, change);
  const notes = mine.notes || "";
  const attempted = mine.attempted || notes.trim().length >= 40 || (mine.canvas?.nodes?.length || 0) >= 3;
  const hints = mine.hints || 0;
  const checks = mine.checks || [];
  const tabs = [["brief", "Brief"], ["work", "Your work"], ["hints", `Hints${hints ? ` (${hints}/${ex.hints.length})` : ""}`], ["evaluate", "Self-check"], ["solution", "Suggested solution"]];

  return (
    <section className="eng-exercise" aria-label={ex.title}>
      <header>
        <span className="eng-callout-title">{TYPE_LABEL[ex.type] || "Exercise"}</span>
        <h4>{ex.title}</h4>
        <p>{ex.scenario}</p>
      </header>
      <div className="eng-tabs" role="tablist" aria-label="Exercise steps">
        {tabs.map(([id, label]) => <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>{label}</button>)}
      </div>
      <div className="eng-tabpanel" role="tabpanel">
        {tab === "brief" ? (
          <>
            <div className="eng-listwrap"><h5 className="eng-h4">Problem statement</h5><p className="eng-p">{ex.problem}</p></div>
            <div className="eng-cols is-three">
              <div className="eng-col"><h5>Business requirements</h5><ul className="eng-list">{ex.requirements.map((x) => <li key={x}>{x}</li>)}</ul></div>
              <div className="eng-col"><h5>Constraints</h5><ul className="eng-list">{ex.constraints.map((x) => <li key={x}>{x}</li>)}</ul></div>
              <div className="eng-col is-hot"><h5>Expected deliverables</h5><ul className="eng-list is-numbered">{ex.deliverables.map((x) => <li key={x}>{x}</li>)}</ul></div>
            </div>
            <button type="button" className="eng-btn" onClick={() => setTab("work")}>Start my attempt</button>
          </>
        ) : null}

        {tab === "work" ? (
          <>
            {ex.canvas ? (
              <div className="eng-listwrap">
                <h5 className="eng-h4">Sketch your architecture</h5>
                <ArchitectureCanvas value={mine.canvas} onChange={(canvas) => patch({ canvas })} />
              </div>
            ) : null}
            <label className="eng-field">
              <span>{ex.workLabel || "Your answer, decisions and reasoning"}</span>
              <textarea rows={ex.canvas ? 6 : 9} value={notes} placeholder={ex.placeholder} onChange={(e) => patch({ notes: e.target.value })} />
            </label>
            <p className="eng-note">Saved in this browser as you type. {attempted ? "You have made an attempt, so the suggested solution is unlocked." : "Write a few lines (or place three elements) to unlock the suggested solution."}</p>
          </>
        ) : null}

        {tab === "hints" ? (
          <>
            <p className="eng-note">Reveal hints one at a time. Try for a few minutes before opening the next one.</p>
            <ol className="eng-hints">
              {ex.hints.slice(0, hints).map((h) => <li key={h}>{h}</li>)}
            </ol>
            {hints < ex.hints.length ? (
              <button type="button" className="eng-btn is-ghost" onClick={() => patch({ hints: hints + 1 })}>{hints === 0 ? "Show the first hint" : "Show the next hint"}</button>
            ) : <p className="eng-note">That was the last hint.</p>}
          </>
        ) : null}

        {tab === "evaluate" ? (
          <>
            <p className="eng-note">Be honest: tick only what your own answer already does.</p>
            <ul className="eng-checks">
              {ex.criteria.map((c, i) => (
                <li key={c}>
                  <label>
                    <input type="checkbox" checked={checks.includes(i)} onChange={() => patch({ checks: checks.includes(i) ? checks.filter((x) => x !== i) : [...checks, i] })} />
                    <span>{c}</span>
                  </label>
                </li>
              ))}
            </ul>
            <p className="eng-sim-score">{checks.length} of {ex.criteria.length} criteria met.</p>
          </>
        ) : null}

        {tab === "solution" ? (
          attempted || mine.revealed ? (
            <>
              <div className="eng-listwrap"><h5 className="eng-h4">One reasonable solution</h5><p className="eng-p">{ex.solution.summary}</p></div>
              {ex.solution.diagram ? <ArchitectureDiagram spec={ex.solution.diagram} /> : null}
              {ex.solution.decisions ? (
                <div className="eng-listwrap"><h5 className="eng-h4">Key decisions and why</h5><ul className="eng-list is-numbered">{ex.solution.decisions.map((d) => <li key={d.title}><b>{d.title}.</b> {d.text}</li>)}</ul></div>
              ) : null}
              <div className="eng-listwrap"><h5 className="eng-h4">Alternative solutions</h5><ul className="eng-list">{ex.alternatives.map((a) => <li key={a.title}><b>{a.title}.</b> {a.text}</li>)}</ul></div>
              <p className="eng-note">Yours can differ and still be right. Compare the <i>reasoning</i>, not the boxes: which requirement drove each decision, and what did it cost?</p>
            </>
          ) : (
            <div className="eng-locked">
              <p><b>Try it first.</b> Seeing the answer before thinking removes most of the learning.</p>
              <button type="button" className="eng-btn" onClick={() => setTab("work")}>Go to my attempt</button>
              <button type="button" className="eng-link" onClick={() => patch({ revealed: true })}>Reveal anyway</button>
            </div>
          )
        ) : null}
      </div>
    </section>
  );
}
