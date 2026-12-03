import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { initializeStory } from "../../app.js";
import { Icon } from "../components/Icons.jsx";
import { ShareMenu } from "../components/Share.jsx";
import { getCourse } from "../lib/curriculum.js";
import { markVisited, toggleComplete, useProgress } from "../lib/progress.js";
import { getLesson } from "../lessons.js";
import { lessonSeo } from "../lib/seo.js";
import { useSeo } from "../lib/useSeo.js";
import { ArticleLesson, StructuredLesson, hasStructuredLesson, loadStructuredLesson, useLessonState, useOutline } from "../lesson-engine/index.js";

function CompleteButton({ courseSlug, id, done }) {
  return (
    <button
      type="button"
      className={`btn ${done ? "btn-done" : "btn-outline"}`}
      aria-pressed={done}
      onClick={() => toggleComplete(courseSlug, id)}
    >
      <Icon name="check" /> {done ? "Completed" : "Mark as complete"}
    </button>
  );
}

export default function LessonPage({ courseSlug, id }) {
  const course = getCourse(courseSlug);
  const meta = course.byId.get(String(id));
  const dayNumber = meta.number;
  const navigate = useNavigate();
  const progress = useProgress(courseSlug);
  const [lesson, setLesson] = useState(null);
  const [status, setStatus] = useState("loading");
  const [structured, setStructured] = useState(null);
  const contentRef = useRef(null);
  const done = progress.completed.has(meta.id);
  const outline = useOutline();
  const lessonState = useLessonState(course.stateKey(meta));
  const isStructured = hasStructuredLesson(course, meta);

  // Title, description, canonical URL and structured data for this lesson.
  const intro = structured?.introduction || lesson?.description || "";
  useSeo(lessonSeo(meta, { introduction: intro, minutes: structured?.estimatedMinutes, objectives: structured?.learningObjectives?.map((o) => o.text) }));

  // Structured lessons are rendered by the lesson engine; older lessons keep using their HTML.
  useEffect(() => {
    if (!isStructured) {
      setStructured(null);
      return undefined;
    }
    let active = true;
    setLesson(null);
    setStructured(null);
    setStatus("loading");
    loadStructuredLesson(course, meta)
      .then((result) => {
        if (!active) return;
        setStructured(result);
        setStatus(result ? "structured" : "missing");
        if (result) {
          markVisited(courseSlug, meta.id);
        }
      })
      .catch((error) => {
        console.error("Could not load lesson:", error);
        if (active) setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [courseSlug, meta, course, isStructured]);

  useEffect(() => {
    if (isStructured) return undefined;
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
  }, [dayNumber, isStructured]);

  useEffect(() => {
    if (!lesson) return;
    markVisited(courseSlug, meta.id);
    const content = contentRef.current;
    const cleanupStory = initializeStory(content, lesson.story);
    return () => {
      cleanupStory?.();
    };
  }, [lesson, courseSlug, meta.id]);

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
              <Link to="/analyst/courses">Analyst</Link>
              <span aria-hidden="true">/</span>
              <Link to={course.path}>{course.title}</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{course.unit === "Day" ? `Day ${meta.number}` : meta.title}</span>
            </nav>
            {status === "ready" || status === "structured" ? (
              <div className="toolbar-actions">
                {status === "structured" && structured ? (
                  <span className="toolbar-sections" aria-label="Sections completed">
                    {lessonState.done.length} / {structured.sections.length} sections
                  </span>
                ) : null}
                {meta ? <ShareMenu title={`${meta.title} — ${course.title}`} /> : null}
                <CompleteButton courseSlug={courseSlug} id={meta.id} done={done} />
              </div>
            ) : null}
            {status === "structured" ? (
              <span className="toolbar-read" aria-hidden="true"><i style={{ width: `${Math.round(outline.reading * 100)}%` }} /></span>
            ) : null}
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
              <Link className="btn btn-primary" to={course.path}>Browse the course</Link>
            </section>
          ) : null}

          {status === "structured" && structured ? (structured.layout === "article" ? <ArticleLesson lesson={structured} /> : <StructuredLesson lesson={structured} />) : null}

          {status === "ready" ? (
            <div className="lesson-body">
              <article
                className="lesson-content"
                ref={contentRef}
                dangerouslySetInnerHTML={{ __html: lesson.html }}
              />
            </div>
          ) : null}
        </div>

      </div>
    </main>
  );
}
