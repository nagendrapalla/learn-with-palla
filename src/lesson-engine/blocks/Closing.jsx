import { useLesson } from "../context.js";
import { lessonActions, useLessonState } from "../lessonState.js";
import { getCourse, lessonPath } from "../../lib/curriculum.js";
import { Icon } from "./ConceptExplanation.jsx";

export function KeyTakeaways({ items, title = "Key takeaways", compact = false }) {
  if (!items?.length) return null;
  return (
    <div className={`eng-takeaways${compact ? " is-compact" : ""}`}>
      {title ? <h4 className="eng-h4">{title}</h4> : null}
      <ol>{items.map((item) => <li key={item}><Icon name="check" className="eng-icon is-tick" /><span>{item}</span></li>)}</ol>
    </div>
  );
}

export function ReflectionPanel({ block }) {
  const { lesson, day } = useLesson();
  const state = useLessonState(day);
  return (
    <div className="eng-reflection">
      <span className="eng-callout-title">{block.title || "Reflect on your own experience"}</span>
      {lesson.reflectionQuestions.map((q) => (
        <label key={q.id} className="eng-field">
          <span>{q.prompt}</span>
          <textarea rows={3} value={state.reflections[q.id] || ""} placeholder="Write a few sentences. Saved only in this browser." onChange={(e) => lessonActions.setReflection(day, q.id, e.target.value)} />
        </label>
      ))}
    </div>
  );
}

export function NextLessonPreview() {
  const { lesson } = useLesson();
  const next = lesson.nextDayPreview;
  const entry = getCourse(lesson.courseSlug)?.byNumber.get(next.day);
  return (
    <aside className="eng-next" aria-label="Next day preview">
      <span className="eng-callout-title">Tomorrow · Day {next.day}</span>
      <h4>{entry?.title || next.title}</h4>
      {entry?.topic ? <small>{entry.topic}</small> : null}
      <p>{next.connection}</p>
    </aside>
  );
}

export function References({ items }) {
  if (!items?.length) return null;
  return (
    <details className="eng-refs">
      <summary>References and further reading</summary>
      <ul>{items.map((r) => <li key={r.title}><b>{r.title}</b> {r.author}{r.year ? `, ${r.year}` : ""}.{r.note ? ` ${r.note}` : ""}</li>)}</ul>
    </details>
  );
}
