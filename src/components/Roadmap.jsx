import { useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "./Icons.jsx";
import { ProgressBar } from "./Course.jsx";
import { lessonPath, publishedCount, weeks } from "../lib/curriculum.js";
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

function LessonTile({ lesson, done }) {
  return (
    <Link className={`tile${done ? " is-done" : ""}`} to={lessonPath(lesson.day)}>
      <span className="tile-top">
        <span className="tile-day">Day {String(lesson.day).padStart(2, "0")}</span>
        <span className={`tile-status${done ? " is-done" : ""}`}>
          {done ? <Icon name="check" /> : <Icon name="arrow" />}
        </span>
      </span>
      <strong>{lesson.title}</strong>
      <small>{lesson.topic}</small>
    </Link>
  );
}

function WeekCard({ week, index, isLast, completed }) {
  const doneCount = week.published.filter((lesson) => completed.has(lesson.day)).length;
  const total = week.published.length;
  const complete = total > 0 && doneCount === total;
  const target =
    week.published.find((lesson) => !completed.has(lesson.day)) || week.published[0];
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
              <Link className="btn btn-outline" to={lessonPath(target.day)}>
                {action} <Icon name="arrow" />
              </Link>
            ) : null}
          </div>
        </header>
        <div className="tile-grid">
          {week.published.map((lesson) => (
            <LessonTile key={lesson.day} lesson={lesson} done={completed.has(lesson.day)} />
          ))}
          {week.upcoming.map((lesson) => (
            <div className="tile is-soon" key={`${week.name}-next`}>
              <span className="tile-top">
                <span className="tile-day">Day {lesson.day}</span>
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

// Modern curriculum: overall progress, a sticky week filter and a timeline of week cards.
export function Roadmap() {
  const progress = useProgress();
  const [filter, setFilter] = useState("all");
  const shown = filter === "all" ? weeks : weeks.filter((week) => week.name === filter);

  return (
    <div className="roadmap">
      <div className="roadmap-summary">
        <div>
          <span className="kicker">Your progress</span>
          <strong>
            {progress.done} of {publishedCount} lessons complete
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
            week.published.every((lesson) => progress.completed.has(lesson.day));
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
