import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "./Icons.jsx";
import { courseOf, lessonPath, newsletterUrl } from "../lib/curriculum.js";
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
  const soon = course.status !== "live";
  return (
    <div className={`course-art${soon ? " is-soon" : ""}`} aria-hidden="true">
      <span className="art-label">
        Course {course.number} · {course.category}
      </span>
      {soon ? (
        <span className="art-word">{course.shortTitle || course.title}</span>
      ) : (
        <div className="art-diagram">
          <i /><i /><i /><b />
        </div>
      )}
    </div>
  );
}

export function CourseCard({ course }) {
  const progress = useProgress(course.slug);
  return (
    <article className="course-card">
      <Link className="course-card-art" to={course.path} tabIndex={-1} aria-hidden="true">
        <CourseArt course={course} />
      </Link>
      <div className="course-card-body">
        <div className="course-card-main">
          <div className="course-card-meta">
            <span className="badge badge-free">Free</span>
            <span>{course.category}</span>
            <span className="live-status"><i aria-hidden="true" /> Available now</span>
          </div>
          <h3>
            <Link to={course.path}>{course.title}</Link>
          </h3>
          <p className="course-card-by">By {course.author}</p>
          <p className="course-card-desc">{course.description}</p>
        </div>
        <div className="course-card-side">
          <ul className="fact-list">
            <li><Icon name="book" /> {course.lessons.length} lessons published</li>
            <li><Icon name="layers" /> {course.totalLessons}-{course.unit.toLowerCase()} roadmap</li>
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
            <Link className="btn btn-primary" to={progress.resumePath}>
              {progress.started ? "Continue learning" : "Start learning free"} <Icon name="arrow" />
            </Link>
            <Link className="text-link" to={course.path}>View curriculum</Link>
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
        {course.href ? (
          <Link className="btn btn-outline" to={course.href}>
            See the roadmap <Icon name="arrow" />
          </Link>
        ) : (
          <a className="btn btn-outline" href={newsletterUrl} target="_blank" rel="noopener noreferrer">
            Get notified <Icon name="external" />
          </a>
        )}
      </div>
    </article>
  );
}

function StatusIcon({ done, current }) {
  if (done) return <span className="status-icon done"><Icon name="check" /></span>;
  if (current) return <span className="status-icon current"><Icon name="play" /></span>;
  return <span className="status-icon" />;
}

const KIND_LABELS = { setup: "Start here", overview: "Overview", review: "Review", interview: "Interview questions" };
const label = (course, lesson) => KIND_LABELS[lesson.kind] || `${course.unit} ${String(lesson.number).padStart(2, "0")}`;

function LessonRow({ course, lesson, current, done }) {
  return (
    <Link
      className={`lesson-row${current ? " is-current" : ""}${done ? " is-done" : ""}`}
      to={lessonPath(lesson)}
      aria-current={current ? "page" : undefined}
    >
      <StatusIcon done={done} current={current} />
      <span className="lesson-row-text">
        <small>{label(course, lesson)}</small>
        <span>{lesson.title}</span>
      </span>
    </Link>
  );
}

function GroupPanel({ course, group, open, onToggle, currentId, completed }) {
  const countable = group.published.filter((lesson) => course.lessons.includes(lesson));
  const doneCount = countable.filter((lesson) => completed.has(lesson.id)).length;
  const panelId = `group-${group.id}`;
  const planned = group.plannedLessons || group.projectCount || 0;
  return (
    <section className={`week-panel${open ? " open" : ""}`}>
      <h3>
        <button type="button" aria-expanded={open} aria-controls={panelId} onClick={onToggle}>
          <span className="week-panel-title">
            <small>{group.name} · {group.range}</small>
            <span>{group.title}</span>
          </span>
          <span className="week-panel-meta">
            {group.published.length ? (countable.length ? `${doneCount}/${countable.length}` : "") : "Soon"}
            <Icon name="chevron" />
          </span>
        </button>
      </h3>
      <div className="week-panel-body" id={panelId} hidden={!open}>
        {group.published.map((lesson) => (
          <LessonRow key={lesson.id} course={course} lesson={lesson} current={lesson.id === currentId} done={completed.has(lesson.id)} />
        ))}
        {group.upcoming.map((lesson) => (
          <div className="lesson-row is-soon" key={`${group.id}-${lesson.id}`}>
            <span className="status-icon" />
            <span className="lesson-row-text">
              <small>{course.unit === "Day" ? `Day ${lesson.number} · Coming next` : "Coming soon"}</small>
              <span>{lesson.title || lesson.topic}</span>
            </span>
          </div>
        ))}
        {!group.items.length && planned ? (
          <div className="lesson-row is-soon">
            <span className="status-icon" />
            <span className="lesson-row-text">
              <small>Coming soon</small>
              <span>{group.summary}</span>
            </span>
          </div>
        ) : null}
      </div>
    </section>
  );
}

// Accordion of every group (a week or a module) of a course. `currentId` highlights the open lesson and
// keeps its group expanded.
export function CourseOutline({ course, currentId = null, defaultOpenId = null, openAll = false }) {
  const progress = useProgress(course.slug);
  const focusId = currentId ?? defaultOpenId;
  const groups = course.groups;
  const focusGroup = groups.find((group) => group.published.some((lesson) => lesson.id === focusId));
  const [openGroups, setOpenGroups] = useState(
    () => new Set(openAll ? groups.map((group) => group.id) : [(focusGroup || groups[0]).id]),
  );

  useEffect(() => {
    if (focusGroup) setOpenGroups((open) => new Set(open).add(focusGroup.id));
  }, [focusGroup]);

  const allOpen = openGroups.size === groups.length;
  function toggle(id) {
    setOpenGroups((open) => {
      const next = new Set(open);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  return (
    <div className="outline">
      <div className="outline-tools">
        <span>{groups.filter((group) => group.id !== "start").length || groups.length} {course.groupWord}s{course.lessons.length ? ` · ${course.lessons.length} lessons` : ""}</span>
        <button type="button" onClick={() => setOpenGroups(allOpen ? new Set() : new Set(groups.map((group) => group.id)))}>
          {allOpen ? "Collapse all" : "Expand all"}
        </button>
      </div>
      <div className="outline-weeks">
        {groups.map((group) => (
          <GroupPanel
            key={group.id}
            course={course}
            group={group}
            open={openGroups.has(group.id)}
            onToggle={() => toggle(group.id)}
            currentId={currentId}
            completed={progress.completed}
          />
        ))}
      </div>
    </div>
  );
}

export function LessonLink({ lesson, done }) {
  const course = courseOf(lesson);
  return (
    <Link className="search-result" to={lessonPath(lesson)}>
      <StatusIcon done={done} current={false} />
      <span className="lesson-row-text">
        <small>{label(course, lesson)} · {lesson.group} · {lesson.groupTitle}</small>
        <strong>{lesson.title}</strong>
        <span>{lesson.topic}</span>
      </span>
      <Icon name="arrow" />
    </Link>
  );
}
