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
      title={lesson.title}
    >
      <StatusIcon done={done} current={current} />
      <span className="lesson-row-text">
        <small>{label(course, lesson)}</small>
        <span>{lesson.title}</span>
      </span>
    </Link>
  );
}

function GroupPanel({ course, group, currentId, completed }) {
  const countable = group.published.filter((lesson) => course.lessons.includes(lesson));
  const doneCount = countable.filter((lesson) => completed.has(lesson.id)).length;
  const planned = group.plannedLessons || group.projectCount || 0;
  return (
    <section className="week-panel open">
      <h3 className="week-head">
        <span className="week-panel-title">
          <small>{group.name} · {group.range}</small>
          <span>{group.title}</span>
        </span>
        <span className="week-panel-meta">
          {group.published.length ? (countable.length ? `${doneCount}/${countable.length}` : "") : "Soon"}
        </span>
      </h3>
      <div className="week-panel-body">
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

// Every group (a week or a module) of a course, all open. `currentId` highlights the open lesson.
export function CourseOutline({ course, currentId = null }) {
  const progress = useProgress(course.slug);
  return (
    <div className="outline">
      <div className="outline-weeks">
        {course.groups.map((group) => (
          <GroupPanel key={group.id} course={course} group={group} currentId={currentId} completed={progress.completed} />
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
