import { useLesson } from "../context.js";
import { trackEvent } from "../../lib/analytics.js";
import { lessonActions, useLessonState } from "../lessonState.js";

const GROUPS = [
  ["concept", "A. Concept questions", "Quick checks on the ideas of this lesson."],
  ["scenario", "B. Scenario questions", "Practical situations. Choose the best answer for that context."],
  ["advanced", "C. Advanced question", "Senior-engineer and architect-level reasoning."],
];

function Question({ q, number, state, day }) {
  const chosen = state.quiz.answers[q.id];
  const submitted = state.quiz.submitted;
  return (
    <fieldset className={`eng-q${submitted ? (chosen === q.correct ? " is-right" : " is-wrong") : ""}`} disabled={submitted}>
      <legend><span>{number}</span>{q.prompt}</legend>
      {q.scenario ? <p className="eng-q-scenario">{q.scenario}</p> : null}
      <div className="eng-q-opts">
        {q.options.map((option, i) => (
          <label key={option} className={`${chosen === i ? "is-on" : ""}${submitted && i === q.correct ? " is-correct" : ""}`}>
            <input type="radio" name={q.id} checked={chosen === i} onChange={() => lessonActions.answer(day, q.id, i)} />
            <span>{option}</span>
          </label>
        ))}
      </div>
      {submitted ? (
        <p className="eng-q-explain" role="status">
          <b>{chosen === q.correct ? "Correct." : `Not quite. The best answer: ${q.options[q.correct]}.`}</b> {q.explanation}
        </p>
      ) : null}
    </fieldset>
  );
}

export function KnowledgeAssessment() {
  const { lesson, day } = useLesson();
  const state = useLessonState(day);
  const all = lesson.quizQuestions;
  const answered = all.filter((q) => state.quiz.answers[q.id] !== undefined).length;
  const correct = all.filter((q) => state.quiz.answers[q.id] === q.correct).length;
  const submitted = state.quiz.submitted;
  let counter = 0;

  return (
    <section className="eng-assess" aria-label="Knowledge assessment">
      <header>
        <span className="eng-callout-title">Knowledge assessment</span>
        <p className="eng-note">{answered} of {all.length} answered. Answers are checked when you submit; you can retake as often as you like.</p>
      </header>
      {GROUPS.map(([level, title, blurb]) => (
        <div key={level} className="eng-assess-group">
          <h4 className="eng-h4">{title}</h4>
          <p className="eng-note">{blurb}</p>
          {all.filter((q) => q.level === level).map((q) => { counter += 1; return <Question key={q.id} q={q} number={counter} state={state} day={day} />; })}
        </div>
      ))}
      {submitted ? (
        <div className="eng-score-card" role="status">
          <span className="eng-callout-title">Assessment complete</span>
          <p className="eng-score-big">{correct} <small>/ {all.length}</small></p>
          <ul>
            {GROUPS.map(([level, title]) => {
              const set = all.filter((q) => q.level === level);
              return <li key={level}><span>{title.slice(3)}</span><b>{set.filter((q) => state.quiz.answers[q.id] === q.correct).length} / {set.length}</b></li>;
            })}
          </ul>
          <p className="eng-note">{correct === all.length ? "A perfect score. Now apply it in the design challenge." : correct >= 7 ? "A solid understanding. Re-read the explanations for the ones you missed." : "Revisit the sections linked in the sidebar, then try again."}</p>
          <button type="button" className="eng-btn is-ghost" onClick={() => lessonActions.resetQuiz(day)}>Retake the assessment</button>
        </div>
      ) : (
        <div className="eng-row-actions">
          <button type="button" className="eng-btn" disabled={answered < all.length} onClick={() => { trackEvent("quiz_submit", { lesson_day: day, score: correct, total: all.length }); lessonActions.submitQuiz(day); }}>Submit answers</button>
          {answered < all.length ? <span className="eng-note">Answer every question to submit.</span> : null}
        </div>
      )}
    </section>
  );
}

export function InterviewQuestions({ block }) {
  const { lesson } = useLesson();
  return (
    <div className="eng-listwrap">
      <h4 className="eng-h4">{block.title || "Interview questions"}</h4>
      {lesson.interviewQuestions.map((q) => (
        <details key={q.question} className="eng-myth">
          <summary><span>{q.question}</span></summary>
          <p><b>A strong answer covers:</b></p>
          <ul className="eng-list is-check">{q.lookFor.map((x) => <li key={x}>{x}</li>)}</ul>
        </details>
      ))}
    </div>
  );
}
