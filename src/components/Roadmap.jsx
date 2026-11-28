import { useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "./Icons.jsx";
import { ProgressBar } from "./Course.jsx";
import { lessonPath } from "../lib/curriculum.js";
import { useProgress } from "../lib/progress.js";

function Ring({ done, total }) {
  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const complete = total > 0 && done === total;
  return (
    <span
      className={`ring${complete ? " is-complete" : ""}`}
      role="img"
      aria-label={`${done} of ${total} lessons complete`}
    >
      <svg viewBox="0 0 44 44" aria-hidden="true">
        <circle cx="22" cy="22" r={radius} className="ring-track" />
        <circle
          cx="22"
          cy="22"
          r={radius}
          className="ring-value"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - (total ? done / total : 0))}
        />
      </svg>
      <b>{done}/{total}</b>
    </span>
  );
}

function LessonTile({ course, lesson, done }) {
  return (
    <Link className={`tile${done ? " is-done" : ""}`} to={lessonPath(lesson)}>
      <span className="tile-top">
        <span className="tile-day">{course.unit} {String(lesson.number).padStart(2, "0")}</span>
        <span className={`tile-status${done ? " is-done" : ""}`}>
          {done ? <Icon name="check" /> : <Icon name="arrow" />}
        </span>
      </span>
      <strong>{lesson.title}</strong>
      <small>{lesson.topic}</small>
    </Link>
  );
}

function WeekCard({ course, week, index, isLast, completed }) {
  const doneCount = week.published.filter((lesson) => completed.has(lesson.id)).length;
  const total = week.published.length;
  const complete = total > 0 && doneCount === total;
  const target =
    week.published.find((lesson) => !completed.has(lesson.id)) || week.published[0];
  const action = complete ? "Review week" : doneCount > 0 ? "Continue week" : "Start week";
  const headingId = `road-${index + 1}`;

  return (
    <section className={`road-week${isLast ? " is-last" : ""}`} aria-labelledby={headingId}>
      <div className="road-rail" aria-hidden="true">
        <span className={`road-node${complete ? " is-complete" : ""}`}>
          {complete ? <Icon name="check" /> : index + 1}
        </span>
      </div>
      <div className="road-card">
        <header className="road-head">
          <div>
            <span className="kicker">{week.name} · {week.range}</span>
            <h3 id={headingId}>{week.title}</h3>
          </div>
          <div className="road-meta">
            <Ring done={doneCount} total={total} />
            {target ? (
              <Link className="btn btn-outline" to={lessonPath(target)}>
                {action} <Icon name="arrow" />
              </Link>
            ) : null}
          </div>
        </header>
        <div className="tile-grid">
          {week.published.map((lesson) => (
            <LessonTile key={lesson.id} course={course} lesson={lesson} done={completed.has(lesson.id)} />
          ))}
          {week.upcoming.map((lesson) => (
            <div className="tile is-soon" key={`${week.name}-${lesson.id}`}>
              <span className="tile-top">
                <span className="tile-day">{course.unit} {lesson.number}</span>
                <span className="badge badge-soon">Coming next</span>
              </span>
              <strong>Next lesson</strong>
              <small>{lesson.topic}</small>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// A course of daily lessons: overall progress, a sticky week filter and a timeline of week cards.
function WeekRoadmap({ course }) {
  const progress = useProgress(course.slug);
  const weeks = course.groups;
  const [filter, setFilter] = useState("all");
  const shown = filter === "all" ? weeks : weeks.filter((week) => week.name === filter);

  return (
    <div className="roadmap">
      <div className="roadmap-summary">
        <div>
          <span className="kicker">Your progress</span>
          <strong>
            {progress.done} of {course.lessons.length} lessons complete
          </strong>
        </div>
        <ProgressBar
          percent={progress.percent}
          label={`${progress.done} of ${progress.total} lessons complete`}
        />
        <span className="roadmap-percent">{progress.percent}%</span>
      </div>

      <div className="roadmap-tabs" role="group" aria-label="Filter by week">
        <button type="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
          All weeks
        </button>
        {weeks.map((week) => {
          const complete =
            week.published.length > 0 &&
            week.published.every((lesson) => progress.completed.has(lesson.id));
          return (
            <button
              type="button"
              key={week.name}
              aria-pressed={filter === week.name}
              onClick={() => setFilter(week.name)}
            >
              {week.name}
              {complete ? <Icon name="check" /> : null}
            </button>
          );
        })}
      </div>

      <div className="road">
        {shown.map((week, index) => (
          <WeekCard
            key={week.name}
            course={course}
            week={week}
            index={weeks.indexOf(week)}
            isLast={index === shown.length - 1}
            completed={progress.completed}
          />
        ))}
      </div>
    </div>
  );
}

// ---------- A course of levels and modules (Python) ----------

function ModuleCard({ course, module, completed }) {
  const lessons = module.published.filter((item) => course.lessons.includes(item));
  const doneCount = lessons.filter((item) => completed.has(item.id)).length;
  const open = module.published.length > 0;
  const facts = [
    module.topicCount ? `${module.topicCount} topics` : null,
    module.projectCount ? `${module.projectCount} projects` : null,
    module.plannedLessons ? `${module.plannedLessons} lessons` : null,
  ].filter(Boolean);
  const first = module.published[0];

  return (
    <article className={`module-card${open ? "" : " is-soon"}`}>
      <header>
        <span className="kicker">{module.name}</span>
        {open ? <Ring done={doneCount} total={lessons.length} /> : <span className="badge badge-soon">Coming soon</span>}
      </header>
      <h4>{module.title}</h4>
      <p>{module.summary}</p>
      <small>{facts.join(" · ")}</small>
      {open ? (
        <ul className="module-pages">
          {module.published.map((item) => (
            <li key={item.id}>
              <Link to={lessonPath(item)}>
                {completed.has(item.id) ? <Icon name="check" /> : null}
                {item.title}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      {first ? (
        <Link className="btn btn-outline" to={lessonPath(first)}>
          {doneCount > 0 ? "Continue module" : "Start module"} <Icon name="arrow" />
        </Link>
      ) : null}
    </article>
  );
}

function LevelRoadmap({ course }) {
  const progress = useProgress(course.slug);
  const [filter, setFilter] = useState("all");
  const levels = course.levels.map((level) => ({
    ...level,
    modules: level.moduleIds.map((id) => course.groups.find((group) => group.id === id)),
  }));
  const shown = filter === "all" ? levels : levels.filter((level) => level.id === filter);
  const start = course.groups.find((group) => group.id === "start");
  const published = course.lessons.length;

  return (
    <div className="roadmap">
      <div className="roadmap-summary">
        <div>
          <span className="kicker">The plan</span>
          <strong>
            {course.totalTopics} topics in {course.groups.length - 1} modules, with {course.totalProjects} projects
          </strong>
        </div>
        {published ? (
          <ProgressBar percent={progress.percent} label={`${progress.done} of ${progress.total} lessons complete`} />
        ) : (
          <span className="badge badge-soon">Coming soon</span>
        )}
        <span className="roadmap-percent">{published ? `${progress.percent}%` : ""}</span>
      </div>

      <div className="roadmap-tabs" role="group" aria-label="Filter by level">
        <button type="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
          All levels
        </button>
        {levels.map((level) => (
          <button type="button" key={level.id} aria-pressed={filter === level.id} onClick={() => setFilter(level.id)}>
            {level.short}
          </button>
        ))}
      </div>

      {filter === "all" && start ? (
        <section className="level-block" aria-label="Start here">
          <header className="level-head">
            <span className="kicker">Start here</span>
            <h3>Set up Python on your computer</h3>
            <p>Install Python, pick an editor and run your first file. Every lesson after this asks you to practise on your own computer.</p>
          </header>
          {start.published.length ? (
            <Link className="btn btn-outline" to={lessonPath(start.published[0])}>
              Open the setup guide <Icon name="arrow" />
            </Link>
          ) : (
            <span className="badge badge-soon">Coming soon</span>
          )}
        </section>
      ) : null}

      {shown.map((level) => (
        <section className="level-block" key={level.id} aria-labelledby={`level-${level.id}`}>
          <header className="level-head">
            <span className="kicker">{level.modules.length} modules</span>
            <h3 id={`level-${level.id}`}>{level.name}</h3>
            <p>{level.objective}</p>
            <details className="level-outcomes">
              <summary>After this level you will be able to</summary>
              <ul>
                {level.completion.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </details>
          </header>
          <div className="module-grid">
            {level.modules.map((module) => (
              <ModuleCard key={module.id} course={course} module={module} completed={progress.completed} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export function Roadmap({ course }) {
  return course.levels ? <LevelRoadmap course={course} /> : <WeekRoadmap course={course} />;
}
