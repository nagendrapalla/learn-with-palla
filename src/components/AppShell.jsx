import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Brand, ThemeToggle } from "./Chrome.jsx";
import { signOut, useAuth } from "../lib/auth.js";
import { CourseOutline, ProgressBar } from "./Course.jsx";
import { Icon } from "./Icons.jsx";
import { getCourse } from "../lib/curriculum.js";
import { useProgress } from "../lib/progress.js";

function LessonSidebar({ lesson }) {
  const course = getCourse(lesson.courseSlug);
  const progress = useProgress(course.slug);
  return (
    <>
      <Link className="sidebar-back" to={course.path}>
        <Icon name="arrowLeft" /> Course overview
      </Link>
      <div className="outline-head">
        <span className="kicker">Course content</span>
        <h2>{course.title}</h2>
        {progress.total ? (
          <>
            <ProgressBar
              percent={progress.percent}
              label={`${progress.done} of ${progress.total} lessons complete`}
            />
            <small>{progress.done} of {progress.total} lessons complete</small>
          </>
        ) : (
          <small>Lessons are published module by module.</small>
        )}
      </div>
      <CourseOutline course={course} currentId={lesson.id} openAll={course.groups.length <= 8} />
    </>
  );
}

// Sidebar (course outline) + content window, used on lesson pages.
export function AppShell({ lesson: lessonMatch, children }) {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const auth = useAuth();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => event.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="app-frame">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <aside className={`sidebar${open ? " open" : ""}`} id="app-sidebar" aria-label="Course sidebar">
        <div className="sidebar-top">
          <Brand />
          <button className="sidebar-close" type="button" aria-label="Close menu" onClick={() => setOpen(false)}>
            <Icon name="close" />
          </button>
        </div>
        <div className="sidebar-scroll">
          {lessonMatch ? <LessonSidebar lesson={lessonMatch} /> : null}
        </div>
        <div className="sidebar-foot">
          <Link className="sidebar-home" to="/">Home</Link>
          <ThemeToggle />
        </div>
        <div className="sidebar-legal">
          <Link to="/privacy">Privacy</Link>
          {auth.user ? <button className="link-button" type="button" onClick={signOut}>Log out</button> : null}
        </div>
      </aside>
      {open ? <div className="sidebar-backdrop" onClick={() => setOpen(false)} aria-hidden="true" /> : null}

      <div className="content-window">
        <div className="mobile-bar">
          <button
            className="menu-toggle"
            type="button"
            aria-expanded={open}
            aria-controls="app-sidebar"
            aria-label="Open course menu"
            onClick={() => setOpen(true)}
          >
            <Icon name="menu" />
          </button>
          <Brand />
        </div>
        <div id="main-content" className="app-content">{children}</div>
      </div>
    </div>
  );
}
