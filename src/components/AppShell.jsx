import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Brand, ThemeToggle } from "./Chrome.jsx";
import { CourseOutline, ProgressBar } from "./Course.jsx";
import { CookieSettingsLink } from "./Consent.jsx";
import { Icon } from "./Icons.jsx";
import { COURSE, COURSE_PATH, lessonFromPath } from "../lib/curriculum.js";
import { useProgress } from "../lib/progress.js";

function LessonSidebar({ day }) {
  const progress = useProgress();
  return (
    <>
      <Link className="sidebar-back" to={COURSE_PATH}>
        <Icon name="arrowLeft" /> Course overview
      </Link>
      <div className="outline-head">
        <span className="kicker">Course content</span>
        <h2>{COURSE.title}</h2>
        <ProgressBar
          percent={progress.percent}
          label={`${progress.done} of ${progress.total} lessons complete`}
        />
        <small>{progress.done} of {progress.total} lessons complete</small>
      </div>
      <CourseOutline currentDay={day} openAll />
    </>
  );
}

// Sidebar (course outline) + content window, used on lesson pages.
export function AppShell({ children }) {
  const { pathname } = useLocation();
  const lessonMatch = lessonFromPath(pathname);
  const [open, setOpen] = useState(false);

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
          {lessonMatch ? <LessonSidebar day={lessonMatch.day} /> : null}
        </div>
        <div className="sidebar-foot">
          <Link className="sidebar-home" to="/">Home</Link>
          <ThemeToggle />
        </div>
        <div className="sidebar-legal">
          <Link to="/privacy">Privacy</Link>
          <CookieSettingsLink className="link-button" />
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
