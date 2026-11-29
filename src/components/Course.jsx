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

function CourseIllustration({ slug }) {
  if (slug === "software-architecture") {
    return (
      <svg className="art-svg" viewBox="0 0 280 180" fill="none" aria-hidden="true">
        <path d="M72 64 L140 42 L208 64 M72 64 L106 126 M208 64 L174 126 M106 126 L174 126" stroke="rgba(248,161,8,0.65)" strokeWidth="1.75" strokeDasharray="4 4" />
        <circle cx="140" cy="42" r="5" fill="#F8A108" />
        <rect x="44" y="46" width="56" height="36" rx="8" fill="rgba(248,161,8,0.12)" stroke="#F8A108" strokeWidth="1.5" />
        <text x="72" y="68" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="600" fontFamily="monospace">API</text>
        <rect x="180" y="46" width="56" height="36" rx="8" fill="rgba(248,161,8,0.12)" stroke="#F8A108" strokeWidth="1.5" />
        <text x="208" y="68" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="600" fontFamily="monospace">Queue</text>
        <rect x="78" y="108" width="56" height="36" rx="8" fill="rgba(196,214,232,0.1)" stroke="rgba(196,214,232,0.75)" strokeWidth="1.5" />
        <text x="106" y="130" textAnchor="middle" fill="#C4D6E8" fontSize="11" fontWeight="600" fontFamily="monospace">Cache</text>
        <rect x="146" y="108" width="56" height="36" rx="8" fill="rgba(196,214,232,0.1)" stroke="rgba(196,214,232,0.75)" strokeWidth="1.5" />
        <text x="174" y="130" textAnchor="middle" fill="#C4D6E8" fontSize="11" fontWeight="600" fontFamily="monospace">DB</text>
      </svg>
    );
  }
  if (slug === "python") {
    return (
      <svg className="art-svg" viewBox="0 0 280 180" fill="none" aria-hidden="true">
        <rect x="34" y="40" width="212" height="114" rx="10" fill="rgba(255,255,255,0.04)" stroke="rgba(248,161,8,0.55)" strokeWidth="1.5" />
        <circle cx="52" cy="56" r="3.5" fill="#F8A108" />
        <circle cx="64" cy="56" r="3.5" fill="rgba(196,214,232,0.5)" />
        <circle cx="76" cy="56" r="3.5" fill="rgba(196,214,232,0.3)" />
        <text x="50" y="84" fill="#F8A108" fontSize="12" fontWeight="700" fontFamily="monospace">def solve(items):</text>
        <rect x="66" y="94" width="110" height="8" rx="4" fill="rgba(196,214,232,0.28)" />
        <rect x="66" y="110" width="142" height="8" rx="4" fill="rgba(248,161,8,0.35)" />
        <text x="50" y="138" fill="#C4D6E8" fontSize="11" fontFamily="monospace">&gt;&gt;&gt; [x * 2 for x in data]</text>
      </svg>
    );
  }
  if (slug === "java") {
    return (
      <svg className="art-svg" viewBox="0 0 280 180" fill="none" aria-hidden="true">
        <rect x="40" y="44" width="200" height="34" rx="8" fill="rgba(248,161,8,0.14)" stroke="#F8A108" strokeWidth="1.5" />
        <text x="140" y="65" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700" fontFamily="monospace">class CoreJava</text>
        <rect x="40" y="88" width="94" height="30" rx="7" fill="rgba(196,214,232,0.1)" stroke="rgba(196,214,232,0.7)" strokeWidth="1.5" />
        <text x="87" y="107" textAnchor="middle" fill="#C4D6E8" fontSize="11" fontFamily="monospace">Streams</text>
        <rect x="146" y="88" width="94" height="30" rx="7" fill="rgba(196,214,232,0.1)" stroke="rgba(196,214,232,0.7)" strokeWidth="1.5" />
        <text x="193" y="107" textAnchor="middle" fill="#C4D6E8" fontSize="11" fontFamily="monospace">Threads</text>
        <rect x="40" y="128" width="200" height="26" rx="7" fill="rgba(248,161,8,0.08)" stroke="rgba(248,161,8,0.55)" strokeWidth="1.25" strokeDasharray="4 3" />
        <text x="140" y="145" textAnchor="middle" fill="#F8A108" fontSize="11" fontWeight="600" fontFamily="monospace">JVM · Bytecode · GC</text>
      </svg>
    );
  }
  if (slug === "javascript") {
    return (
      <svg className="art-svg" viewBox="0 0 280 180" fill="none" aria-hidden="true">
        <circle cx="96" cy="98" r="36" stroke="#F8A108" strokeWidth="2" strokeDasharray="8 5" />
        <path d="M122 72 L128 84 L115 84 Z" fill="#F8A108" />
        <text x="96" y="95" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700" fontFamily="monospace">Event</text>
        <text x="96" y="110" textAnchor="middle" fill="#F8A108" fontSize="11" fontWeight="700" fontFamily="monospace">Loop</text>
        <rect x="156" y="54" width="88" height="28" rx="7" fill="rgba(248,161,8,0.14)" stroke="#F8A108" strokeWidth="1.5" />
        <text x="200" y="72" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontFamily="monospace">async/await</text>
        <rect x="156" y="92" width="88" height="26" rx="7" fill="rgba(196,214,232,0.1)" stroke="rgba(196,214,232,0.7)" strokeWidth="1.5" />
        <text x="200" y="109" textAnchor="middle" fill="#C4D6E8" fontSize="11" fontFamily="monospace">Microtasks</text>
        <rect x="156" y="128" width="88" height="26" rx="7" fill="rgba(196,214,232,0.08)" stroke="rgba(196,214,232,0.5)" strokeWidth="1.25" />
        <text x="200" y="145" textAnchor="middle" fill="#C4D6E8" fontSize="11" fontFamily="monospace">{"{ ES2025 }"}</text>
      </svg>
    );
  }
  return (
    <div className="art-diagram">
      <i /><i /><i /><b />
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
        <CourseIllustration slug={course.slug} />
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
            <li><Icon name="book" /> {course.publishedCount} lessons published</li>
            <li><Icon name="layers" /> {course.totalPlanned}-{course.unit.toLowerCase()} roadmap</li>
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
