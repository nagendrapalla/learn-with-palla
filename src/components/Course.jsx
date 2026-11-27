import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "./Icons.jsx";
import { COURSE, TOTAL_DAYS, lessonPath, newsletterUrl, publishedCount, weeks } from "../lib/curriculum.js";
import { useProgress } from "../lib/progress.js";

export function ProgressBar({ percent, label }) {
  return (
    <div
      className="progress"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
    >
      <i style={{ width: `${percent}%` }} />
    </div>
  );
}

export function CourseArt({ course }) {
  const soon = Boolean(course);
  return (
    <div className={`course-art${soon ? " is-soon" : ""}`} aria-hidden="true">
      <span className="art-label">
        Course {soon ? course.number : "01"} · {soon ? course.category : COURSE.category}
      </span>
      {soon ? (
        <span className="art-word">{course.title}</span>
      ) : (
        <div className="art-diagram">
          <i /><i /><i /><b />
        </div>
      )}
    </div>
  );
}

export function CourseCard() {
  const progress = useProgress();
  return (
    <article className="course-card">
      <Link className="course-card-art" to="/learning-path" tabIndex={-1} aria-hidden="true">
        <CourseArt />
      </Link>
      <div className="course-card-body">
        <div className="course-card-main">
          <div className="course-card-meta">
            <span className="badge badge-free">Free</span>
            <span>{COURSE.category}</span>
            <span className="live-status"><i aria-hidden="true" /> Available now</span>
          </div>
          <h3>
            <Link to="/learning-path">{COURSE.title}</Link>
          </h3>
          <p className="course-card-by">By {COURSE.author}</p>
          <p className="course-card-desc">{COURSE.description}</p>
        </div>
        <div className="course-card-side">
          <ul className="fact-list">
            <li><Icon name="book" /> {publishedCount} lessons published</li>
            <li><Icon name="layers" /> {TOTAL_DAYS}-day roadmap</li>
            <li><Icon name="target" /> Self-paced</li>
          </ul>
          {progress.started ? (
            <div className="card-progress">
              <ProgressBar
                percent={progress.percent}
                label={`${progress.done} of ${progress.total} lessons complete`}
              />
              <small>{progress.done} of {progress.total} lessons complete</small>
            </div>
          ) : null}
          <div className="card-actions">
            <Link className="btn btn-primary" to={lessonPath(progress.resume)}>
              {progress.started ? "Continue learning" : "Start learning free"} <Icon name="arrow" />
            </Link>
            <Link className="text-link" to="/learning-path">View curriculum</Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export function UpcomingCard({ course }) {
  return (
    <article className="upcoming-card">
      <CourseArt course={course} />
      <div className="upcoming-body">
        <div className="course-card-meta">
          <span className="badge badge-soon">Coming soon</span>
          <span>{course.category}</span>
        </div>
        <h3>{course.title}</h3>
        <p>{course.description}</p>
        <a className="btn btn-outline" href={newsletterUrl} target="_blank" rel="noopener noreferrer">
          Get notified <Icon name="external" />
        </a>
      </div>
    </article>
  );
}

function StatusIcon({ done, current }) {
  if (done) return <span className="status-icon done"><Icon name="check" /></span>;
  if (current) return <span className="status-icon current"><Icon name="play" /></span>;
  return <span className="status-icon" />;
}

function LessonRow({ lesson, current, done }) {
  return (
    <Link
      className={`lesson-row${current ? " is-current" : ""}${done ? " is-done" : ""}`}
      to={lessonPath(lesson.day)}
      aria-current={current ? "page" : undefined}
    >
      <StatusIcon done={done} current={current} />
      <span className="lesson-row-text">
        <small>Day {String(lesson.day).padStart(2, "0")}{lesson.date ? <span className="row-date"> · {lesson.date}</span> : null}</small>
        <span>{lesson.title}</span>
      </span>
    </Link>
  );
}

function WeekPanel({ week, open, onToggle, currentDay, completed }) {
  const doneCount = week.published.filter((lesson) => completed.has(lesson.day)).length;
  const panelId = `week-${week.name.replace(/\s+/g, "-").toLowerCase()}`;
  return (
    <section className={`week-panel${open ? " open" : ""}`}>
      <h3>
        <button type="button" aria-expanded={open} aria-controls={panelId} onClick={onToggle}>
          <span className="week-panel-title">
            <small>{week.name} · {week.range}</small>
            <span>{week.title}</span>
          </span>
          <span className="week-panel-meta">
            {doneCount}/{week.published.length}
            <Icon name="chevron" />
          </span>
        </button>
      </h3>
      <div className="week-panel-body" id={panelId} hidden={!open}>
        {week.published.map((lesson) => (
          <LessonRow
            key={lesson.day}
            lesson={lesson}
            current={lesson.day === currentDay}
            done={completed.has(lesson.day)}
          />
        ))}
        {week.upcoming.map((lesson) => (
          <div className="lesson-row is-soon" key={`${week.name}-next`}>
            <span className="status-icon" />
            <span className="lesson-row-text">
              <small>Day {lesson.day} · Coming next</small>
              <span>{lesson.topic}</span>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

// Accordion of every week. `currentDay` highlights the open lesson and keeps its week expanded.
export function CourseOutline({ currentDay = null, defaultOpenDay = null }) {
  const progress = useProgress();
  const focusDay = currentDay ?? defaultOpenDay;
  const focusWeek = weeks.find((week) =>
    week.published.some((lesson) => lesson.day === focusDay),
  );
  const [openWeeks, setOpenWeeks] = useState(
    () => new Set([(focusWeek || weeks[0]).name]),
  );

  useEffect(() => {
    if (focusWeek) setOpenWeeks((open) => new Set(open).add(focusWeek.name));
  }, [focusWeek]);

  const allOpen = openWeeks.size === weeks.length;
  function toggle(name) {
    setOpenWeeks((open) => {
      const next = new Set(open);
      next.has(name) ? next.delete(name) : next.add(name);
      return next;
    });
  }

  return (
    <div className="outline">
      <div className="outline-tools">
        <span>{weeks.length} weeks · {publishedCount} lessons</span>
        <button
          type="button"
          onClick={() =>
            setOpenWeeks(allOpen ? new Set() : new Set(weeks.map((week) => week.name)))
          }
        >
          {allOpen ? "Collapse all" : "Expand all"}
        </button>
      </div>
      <div className="outline-weeks">
        {weeks.map((week) => (
          <WeekPanel
            key={week.name}
            week={week}
            open={openWeeks.has(week.name)}
            onToggle={() => toggle(week.name)}
            currentDay={currentDay}
            completed={progress.completed}
          />
        ))}
      </div>
    </div>
  );
}

export function LessonLink({ lesson, done }) {
  return (
    <Link className="search-result" to={lessonPath(lesson.day)}>
      <StatusIcon done={done} current={false} />
      <span className="lesson-row-text">
        <small>Day {String(lesson.day).padStart(2, "0")} · {lesson.week} · {lesson.weekTitle}</small>
        <strong>{lesson.title}</strong>
        <span>{lesson.topic}</span>
      </span>
      <Icon name="arrow" />
    </Link>
  );
}
