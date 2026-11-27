import { useLesson } from "../context.js";
import { lessonActions, useLessonState } from "../lessonState.js";

// A tick-list the learner can work through. Ticks are remembered in this browser.
export function Checklist({ block }) {
  const { day } = useLesson();
  const state = useLessonState(day);
  const key = `check-${block.id}`;
  const ticked = state.exercises[key]?.checks || [];
  const toggle = (i) =>
    lessonActions.patchExercise(day, key, { checks: ticked.includes(i) ? ticked.filter((x) => x !== i) : [...ticked, i] });
  return (
    <section className="eng-checklist" aria-label={block.title}>
      <h4 className="eng-h4">{block.title}</h4>
      {block.intro ? <p className="eng-note">{block.intro}</p> : null}
      <ul className="eng-checks">
        {block.items.map((item, i) => (
          <li key={item}>
            <label>
              <input type="checkbox" checked={ticked.includes(i)} onChange={() => toggle(i)} />
              <span>{item}</span>
            </label>
          </li>
        ))}
      </ul>
      <p className="eng-sim-score">{ticked.length} of {block.items.length} ticked</p>
    </section>
  );
}
