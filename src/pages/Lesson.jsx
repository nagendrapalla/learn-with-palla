import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { initializeLessonQuiz, initializeStory } from "../../app.js";
import { Icon } from "../components/Icons.jsx";
import { COURSE, lessonByDay, lessonPath, neighbours } from "../lib/curriculum.js";
import { markVisited, toggleComplete, useProgress } from "../lib/progress.js";
import { getLesson } from "../lessons.js";

function CompleteButton({ day, done }) {
  return (
    <button
      type="button"
      className={`btn ${done ? "btn-done" : "btn-outline"}`}
      aria-pressed={done}
      onClick={() => toggleComplete(day)}
    >
      <Icon name="check" /> {done ? "Completed" : "Mark as complete"}
    </button>
  );
}

export default function LessonPage({ day }) {
  const dayNumber = Number(day);
  const meta = lessonByDay.get(dayNumber);
  const navigate = useNavigate();
  const progress = useProgress();
  const [lesson, setLesson] = useState(null);
  const [status, setStatus] = useState("loading");
  const contentRef = useRef(null);
  const done = progress.completed.has(dayNumber);
  const { prev, next } = neighbours(dayNumber);

  useEffect(() => {
    let active = true;
    setLesson(null);
    setStatus("loading");
    getLesson(dayNumber)
      .then((result) => {
        if (!active) return;
        setLesson(result);
        setStatus(result ? "ready" : "missing");
      })
      .catch((error) => {
        console.error("Could not load lesson:", error);
        if (active) setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [dayNumber]);

  useEffect(() => {
    if (!lesson) return;
    markVisited(dayNumber);
    const content = contentRef.current;
    const cleanupStory = initializeStory(content, lesson.story);
    const cleanupQuiz = initializeLessonQuiz(content);
    document.title = `${lesson.title} — Learn With Palla`;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", lesson.description);
    return () => {
      cleanupStory?.();
      cleanupQuiz?.();
    };
  }, [lesson, dayNumber]);

  // Keep links inside lesson HTML on the client router.
  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;
    function handleLessonNavigation(event) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const link = event.target.closest("a");
      if (
        !link ||
        (link.target && link.target !== "_self") ||
        link.hasAttribute("download")
      ) {
        return;
      }
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      event.preventDefault();
      navigate(`${url.pathname}${url.search}${url.hash}`);
    }
    content.addEventListener("click", handleLessonNavigation);
    return () => content.removeEventListener("click", handleLessonNavigation);
  }, [lesson, navigate]);

  return (
    <main className="lesson-page">
      <div className="container lesson-layout">
        <div className="lesson-main">
          <div className="lesson-toolbar">
            <nav className="crumbs" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span aria-hidden="true">/</span>
              <Link to="/learning-path">{COURSE.title}</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{meta ? `Day ${meta.day}` : `Day ${dayNumber}`}</span>
            </nav>
            {status === "ready" ? <CompleteButton day={dayNumber} done={done} /> : null}
          </div>

          {status === "loading" ? (
            <section className="lesson-state" aria-live="polite">
              <span className="kicker">Loading lesson</span>
              <h1>Getting your lesson ready...</h1>
            </section>
          ) : null}

          {status === "error" ? (
            <section className="lesson-state" role="alert">
              <span className="kicker">Unable to load lesson</span>
              <h1>We couldn't load that lesson.</h1>
              <button className="btn btn-primary" type="button" onClick={() => navigate(0)}>
                Try again
              </button>
            </section>
          ) : null}

          {status === "missing" ? (
            <section className="lesson-state">
              <span className="kicker">Lesson not found</span>
              <h1>That lesson isn't available yet.</h1>
              <p>New lessons are published on LinkedIn first, then added here.</p>
              <Link className="btn btn-primary" to="/learning-path">Browse the course</Link>
            </section>
          ) : null}

          {status === "ready" ? (
            <>
              <div className="lesson-body">
                <article
                  className="lesson-content"
                  ref={contentRef}
                  dangerouslySetInnerHTML={{ __html: lesson.html }}
                />
              </div>
              <nav className="lesson-pager" aria-label="Lesson navigation">
                {prev ? (
                  <Link className="pager-link prev" to={lessonPath(prev.day)}>
                    <Icon name="arrowLeft" />
                    <span><small>Previous · Day {prev.day}</small>{prev.title}</span>
                  </Link>
                ) : <span />}
                {next ? (
                  <Link className="pager-link next" to={lessonPath(next.day)}>
                    <span><small>Next · Day {next.day}</small>{next.title}</span>
                    <Icon name="arrow" />
                  </Link>
                ) : (
                  <Link className="pager-link next" to="/learning-path">
                    <span><small>You're up to date</small>Back to the curriculum</span>
                    <Icon name="arrow" />
                  </Link>
                )}
              </nav>
            </>
          ) : null}
        </div>

      </div>
    </main>
  );
}
