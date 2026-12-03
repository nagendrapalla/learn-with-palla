import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AccountControl } from "./Account.jsx";
import { Brand, ThemeToggle } from "./Chrome.jsx";
import { CookieSettingsLink } from "./Consent.jsx";
import { CourseOutline, ProgressBar } from "./Course.jsx";
import { Icon } from "./Icons.jsx";
import { getCourse } from "../lib/curriculum.js";
import { useProgress } from "../lib/progress.js";

function LessonSidebar({ lesson }) {
  const course = getCourse(lesson.courseSlug);
  const progress = useProgress(course.slug);
  // Projects count towards progress too, so say so: "62 lessons and projects", not "62 lessons".
  const unit = course.lessons.some((page) => page.kind === "project") ? "lessons and projects" : "lessons";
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
              label={`${progress.done} of ${progress.total} ${unit} complete`}
            />
            <small>{progress.done} of {progress.total} {unit} complete</small>
          </>
        ) : (
          <small>Lessons are published module by module.</small>
        )}
      </div>
      <CourseOutline course={course} currentId={lesson.id} />
    </>
  );
}

// Sidebar (course outline) + content window, used on lesson pages.
export function AppShell({ lesson: lessonMatch, children }) {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Keep the open lesson in view: when a page opens, or the menu is opened on a phone, the sidebar scrolls so that
  // the current lesson sits in the middle instead of staying where the last page left it.
  useEffect(() => {
    const box = scrollRef.current;
    const row = box?.querySelector(".lesson-row.is-current");
    if (!box || !row) return;
    const offset = row.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
    box.scrollTop = Math.max(0, offset - box.clientHeight / 2 + row.offsetHeight / 2);
  }, [pathname, open, lessonMatch?.id, lessonMatch?.courseSlug]);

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
        <div className="sidebar-scroll" ref={scrollRef}>
          {lessonMatch ? <LessonSidebar lesson={lessonMatch} /> : null}
        </div>
        <div className="sidebar-foot">
          <div className="sidebar-meta">
            <nav className="sidebar-legal" aria-label="Sidebar links">
              <Link to="/analyst/courses">Analyst</Link>
              <Link to="/privacy">Privacy</Link>
              <CookieSettingsLink className="link-button" />
            </nav>
            <div className="sidebar-meta-actions">
              <AccountControl className="sidebar-account" />
              <ThemeToggle />
            </div>
          </div>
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
