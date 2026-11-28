import { BuildingToSystem } from "../illustrations/index.jsx";
import { Icon } from "./ConceptExplanation.jsx";

export function LessonProgressTracker({ sections, done, active, onJump, reading }) {
  return (
    <div className="eng-progress" aria-label="Lesson progress">
      <ol style={{ gridTemplateColumns: `repeat(${sections.length}, minmax(0, 1fr))` }}>
        {sections.map((s, i) => (
          <li key={s.sectionId}>
            <button type="button" className={`${done.includes(s.sectionId) ? "is-done" : ""}${active === s.sectionId ? " is-active" : ""}`} onClick={() => onJump(s.sectionId)} aria-label={`Section ${i + 1}: ${s.title}${done.includes(s.sectionId) ? " (completed)" : ""}`} title={s.title} />
          </li>
        ))}
      </ol>
      <p><b>{done.length}</b> of {sections.length} sections complete · {Math.round(reading * 100)}% read</p>
    </div>
  );
}

export function LearningObjectives({ items, outcomes }) {
  return (
    <div className="eng-objectives">
      <h3 className="eng-h3">What you will be able to do</h3>
      <ul>
        {items.map((o) => (
          <li key={o.id}><Icon name="target" className="eng-icon" /><span>{o.text}</span></li>
        ))}
      </ul>
      {outcomes?.length ? (
        <div className="eng-outcomes">
          <h4 className="eng-h4">Expected outcomes</h4>
          <ul>{outcomes.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      ) : null}
    </div>
  );
}

export function LessonHero({ lesson, total = 60, tracker, optionalMinutes = 0 }) {
  return (
    <header className="eng-hero">
      <div className="eng-hero-copy">
        <div className="eng-hero-chips">
          <b>Day {lesson.dayNumber} / {total}</b>
          <span>Chapter {lesson.chapterNumber}</span>
          <span><Icon name="clock" className="eng-icon" /> {lesson.estimatedDuration}</span>
        </div>
        <h1>{lesson.title}</h1>
        <p className="eng-hero-sub">{lesson.subtitle}</p>
        <p className="eng-hero-intro">{lesson.introduction}</p>
        <div className="eng-hero-meta">
          <div><h4>Why this matters</h4><p>{lesson.whyItMatters}</p></div>
          <div>
            <h4>Prerequisites</h4>
            <ul>{lesson.prerequisites.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
        </div>
        {optionalMinutes ? <p className="eng-hero-rel"><b>Short on time?</b> The core path is {lesson.estimatedDuration}. Optional “Go deeper” panels add about {optionalMinutes} more minutes if you want them.</p> : null}
        {tracker}
      </div>
      <div className="eng-hero-art"><BuildingToSystem /></div>
    </header>
  );
}
