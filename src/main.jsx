import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Link,
  NavLink,
  Route,
  Routes,
  useNavigate,
  useLocation,
} from "react-router-dom";
import curriculum from "./data/curriculum.json";
import { getLesson } from "./lessons.js";
import { initializeLessonQuiz, initializeStory } from "../app.js";
import "../styles.css";

const newsletterUrl =
  "https://www.linkedin.com/build-relation/newsletter-follow?entityUrn=7518317508362272768";

const courses = [
  {
    number: "01",
    category: "Architecture",
    title: "60 Days of Software Architecture",
    description:
      "Learn to make better decisions about the systems you build, from architecture fundamentals to distributed systems.",
    tags: ["Beginner friendly", "Story-led lessons", "Free"],
    status: "available",
    statusLabel: "Available now",
    detail: "37 lessons published",
    art: "architecture-art",
  },
];

const navigation = [
  { to: "/", label: "Overview", icon: "grid" },
  { to: "/courses", label: "Explore courses", icon: "compass" },
  { to: "/learning-path", label: "Learning path", icon: "book" },
  { to: "/about", label: "About", icon: "spark" },
];

function NavigationIcon({ name }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    compass: <><circle cx="12" cy="12" r="9" /><path d="m15.8 8.2-2.4 5.2-5.2 2.4 2.4-5.2 5.2-2.4Z" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z" /><path d="M4 17a2.5 2.5 0 0 1 2.5-2.5H20M8 7h8" /></>,
    spark: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="m19 16 .9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16Z" /></>,
  };
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}

function Sidebar() {
  return (
    <aside className="portal-sidebar">
      <Link className="brand" to="/" aria-label="Learn With Palla home">
          <img
            src="/brand/learn-with-palla-wordmark.png"
            alt="Learn With Palla"
            width="2000"
            height="700"
          />
      </Link>
      <span className="sidebar-label">YOUR LEARNING SPACE</span>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {navigation.map((item) => (
          <NavLink
            className={({ isActive }) => `side-link${isActive ? " active" : ""}`}
            end={item.to === "/"}
            key={item.to}
            to={item.to}
          >
            <NavigationIcon name={item.icon} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-note">
        <span className="note-icon" aria-hidden="true">✦</span>
        <p>Thoughtful engineering, delivered one idea at a time.</p>
        <a href={newsletterUrl} target="_blank" rel="noopener noreferrer">
          Get the newsletter <span aria-hidden="true">↗</span>
        </a>
      </div>
    </aside>
  );
}

function Header() {
  const location = useLocation();
  const lessonRoute = location.pathname.match(/^\/day-(\d+)\.html$/);
  const lesson = lessonRoute
    ? curriculum
        .flatMap((week) => week.lessons)
        .find((item) => item.day === Number(lessonRoute[1]))
    : null;
  const activePage =
    navigation.find((item) => item.to === location.pathname)?.label ||
    (lesson
      ? lesson.title
      : lessonRoute
        ? `Day ${lessonRoute[1]} / 60`
        : "Learn With Palla");
  return (
    <header className="portal-topbar">
      <nav className="topbar-context" aria-label="Breadcrumb">
        <ol>
          <li>
            <Link to="/" aria-current={location.pathname === "/" ? "page" : undefined}>
              Home
            </Link>
          </li>
          {lessonRoute ? (
            <>
              <li className="breadcrumb-separator" aria-hidden="true">/</li>
              <li>
                <Link to="/learning-path">60 Days of Software Architecture</Link>
              </li>
              <li className="breadcrumb-separator" aria-hidden="true">/</li>
            </>
          ) : location.pathname !== "/" ? (
            <li className="breadcrumb-separator" aria-hidden="true">/</li>
          ) : null}
          {location.pathname !== "/" ? (
            <li className="breadcrumb-current" aria-current="page" title={activePage}>
              {activePage}
            </li>
          ) : null}
        </ol>
      </nav>
      <a className="topbar-link" href={newsletterUrl} target="_blank" rel="noopener noreferrer">
        <span className="topbar-spark" aria-hidden="true">✦</span>
        <span>Weekly ideas for better systems</span>
        <span aria-hidden="true">↗</span>
      </a>
    </header>
  );
}

function Footer() {
  return (
    <footer className="portal-footer">
      <p>Made for curious engineers <span aria-hidden="true">·</span> By Nagendra Palla</p>
      <a href={newsletterUrl} target="_blank" rel="noopener noreferrer">Keep learning <span aria-hidden="true">↗</span></a>
    </footer>
  );
}

function CourseArtwork({ course }) {
  const markName =
    course.number === "01"
      ? "architecture"
      : course.number === "02"
        ? "system"
        : course.number === "03"
          ? "cloud"
          : "ai";
  return (
    <div className={`course-art ${course.art}`} aria-hidden="true">
      <span className="art-label mono">
        Course {course.number} <span>&middot;</span> {course.category}
      </span>
      <div className={`${markName}-mark`}>
        <i />
        <i />
        <i />
        <b />
      </div>
    </div>
  );
}

function CourseCard({ course, featured }) {
  return (
    <article
      className={`course-card${featured ? " featured" : ""}${course.status === "upcoming" ? " upcoming" : ""}`}
      data-status={course.status}
    >
      <CourseArtwork course={course} />
      <div className="course-content">
        <div className="course-meta">
          <span
            className={`status${course.status === "upcoming" ? " soon-status" : ""}`}
          >
            {course.statusLabel}
          </span>
          <span className="mono">{course.detail}</span>
        </div>
        <h3>{course.title}</h3>
        <p>{course.description}</p>
        <div className="course-tags">
          {course.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
        {featured ? (
          <>
            <div
              className="course-progress"
              aria-label="37 of 60 lessons published"
            >
              <span>
                <i />
              </span>
              <small>37 of 60 lessons published</small>
            </div>
            <div className="course-actions">
              <Link className="btn" to="/day-01.html">
                Start learning <span aria-hidden="true">&rarr;</span>
              </Link>
              <Link className="text-link" to="/learning-path">
                View learning path
              </Link>
            </div>
          </>
        ) : (
          <span className="upcoming-note">This course is not available yet.</span>
        )}
      </div>
    </article>
  );
}

function LessonCard({ lesson }) {
  const content = (
    <>
      <div className="row mono">
        <span className="num">
          {lesson.day ? `Day ${String(lesson.day).padStart(2, "0")}` : "Next up"}
        </span>
        <span>{lesson.date || "Coming next"}</span>
      </div>
      {lesson.title ? <h3>{lesson.title}</h3> : null}
      <p>{lesson.topic}</p>
    </>
  );

  if (!lesson.published) {
    return <div className="card soon">{content}</div>;
  }
  return (
    <Link className="card" to={`/${lesson.href}`}>
      {content}
    </Link>
  );
}

function HomePage() {
  const availableCourses = courses.filter((course) => course.status === "available");
  return (
    <main className="portal-page dashboard-page">
      <section className="welcome-panel">
        <div className="welcome-copy">
          <span className="eyebrow"><span className="eyebrow-dot" /> A calmer way to grow your skills</span>
          <h1>Build a stronger foundation. <em>One idea at a time.</em></h1>
          <p>Practical, story-led learning for engineers who want to understand the why behind great software.</p>
          <div className="welcome-actions">
            <Link className="btn" to="/courses">Explore courses <span aria-hidden="true">→</span></Link>
            <Link className="welcome-secondary" to="/learning-path">See the learning path</Link>
          </div>
        </div>
        <div className="welcome-visual" aria-hidden="true">
          <span className="visual-orbit orbit-one" />
          <span className="visual-orbit orbit-two" />
          <span className="visual-center"><span>✦</span></span>
          <span className="visual-node node-one">Ideas</span>
          <span className="visual-node node-two">Practice</span>
          <span className="visual-node node-three">Systems</span>
          <span className="visual-caption">Curiosity → clarity</span>
        </div>
        <span className="welcome-index mono">LEARN / BUILD / REPEAT</span>
      </section>

      <section className="learning-section" aria-labelledby="paths-heading">
        <div className="section-heading">
          <div>
            <span className="section-kicker">A good place to begin</span>
            <h2 id="paths-heading">Learning paths</h2>
          </div>
          <Link className="section-link" to="/courses">Browse all courses <span aria-hidden="true">→</span></Link>
        </div>
        <div className="course-grid dashboard-course-grid">
          {availableCourses.map((course) => (
            <CourseCard course={course} featured key={course.number} />
          ))}
        </div>
      </section>

      <section className="method-panel" aria-label="How the courses work">
        <div><span className="method-number">01</span><p>Short lessons made for real life</p></div>
        <div><span className="method-number">02</span><p>Stories that make complex ideas stick</p></div>
        <div><span className="method-number">03</span><p>Interactive walkthroughs, not just slides</p></div>
      </section>
    </main>
  );
}

function CourseCatalogPage() {
  return (
    <main className="portal-page catalog-page">
      <section className="page-intro">
        <span className="section-kicker">Learn at your own pace</span>
        <h1>Courses</h1>
        <p>Practical learning for building better software.</p>
      </section>
      <section className="course-list" aria-label="Available courses">
        {courses
          .filter((course) => course.status === "available")
          .map((course) => (
            <article className="course-list-item" key={course.number}>
              <div className="course-list-heading">
                <span className="course-list-number">{course.number}</span>
                <span className="course-list-category">{course.category}</span>
                <span className="course-list-status">
                  <i aria-hidden="true" />
                  Available
                </span>
              </div>
              <h2>{course.title}</h2>
              <p>{course.description}</p>
              <div className="course-list-bottom">
                <span>{course.detail}</span>
                <span>Self-paced</span>
                <span>Free</span>
              </div>
              <div className="course-list-actions">
                <Link className="course-list-primary" to="/day-01.html">
                  Start learning <span aria-hidden="true">→</span>
                </Link>
                <Link className="course-list-secondary" to="/learning-path">
                  View curriculum
                </Link>
              </div>
            </article>
          ))}
      </section>
    </main>
  );
}

function LearningPathPage() {
  return (
    <main className="portal-page path-page">
      <section className="page-intro path-intro">
        <span className="section-kicker">Your course roadmap</span>
        <h1>60 days of software architecture</h1>
        <p>A practical path from the foundations to the decisions behind resilient, distributed systems.</p>
        <div className="path-summary">
          <span><b>37</b> lessons published</span>
          <span><b>60</b> days of learning</span>
          <span><b>Free</b> and self-paced</span>
        </div>
      </section>
      <section className="curriculum" aria-labelledby="days-heading">
        <div className="catalog-heading">
          <div>
            <span className="section-kicker">The complete roadmap</span>
            <h2 id="days-heading">Course curriculum</h2>
          </div>
          <Link className="btn" to="/day-01.html">Start with lesson 1 <span aria-hidden="true">→</span></Link>
        </div>
        <div id="days">
          {curriculum.map((week) => (
            <section className="week" key={week.label}>
              <div className="week-head">
                <span className="mono">{week.label}</span>
                <h2>{week.title}</h2>
              </div>
              <div className="cards">
                {week.lessons.map((lesson) => (
                  <LessonCard
                    lesson={lesson}
                    key={lesson.day || `${week.label}-next`}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>
    </main>
  );
}

function AboutPage() {
  return (
    <main className="portal-page about-page">
      <section className="page-intro">
        <span className="section-kicker">About the learning space</span>
        <h1>Software engineering, made more human.</h1>
        <p>Learn With Palla turns hard-won engineering lessons into clear, practical learning you can carry into your next design conversation.</p>
      </section>
      <section className="about-feature">
        <span className="about-symbol" aria-hidden="true">✦</span>
        <div>
          <span className="section-kicker">The idea behind every lesson</span>
          <h2>Understand the trade-off, not just the terminology.</h2>
          <p>Good engineering is full of decisions with no one-size-fits-all answer. These courses use relatable stories, practical examples, and interactive walkthroughs to help you reason through the choices.</p>
          <a className="btn" href={newsletterUrl} target="_blank" rel="noopener noreferrer">Get the Architect's Notebook <span aria-hidden="true">↗</span></a>
        </div>
      </section>
    </main>
  );
}

function LessonPage({ day }) {
  const navigate = useNavigate();
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const contentRef = useRef(null);

  useEffect(() => {
    let active = true;
    setLesson(null);
    setLoading(true);
    setLoadError(false);
    getLesson(Number(day))
      .then((result) => {
        if (active) {
          setLesson(result);
          setLoading(false);
        }
      })
      .catch((error) => {
        console.error("Could not load lesson:", error);
        if (active) {
          setLoadError(true);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [day]);

  useEffect(() => {
    if (!lesson) return;
    const content = contentRef.current;
    const cleanupStory = initializeStory(content, lesson.story);
    const cleanupQuiz = initializeLessonQuiz(content);
    document.title = lesson.title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", lesson.description);
    return () => {
      cleanupStory?.();
      cleanupQuiz?.();
    };
  }, [lesson]);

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

  if (loading) {
    return (
      <main className="wrap narrow">
        <section className="dayhead" aria-live="polite">
          <span className="mono">Loading lesson</span>
          <h1>Getting your lesson ready...</h1>
        </section>
      </main>
    );
  }

  if (loadError) {
    return (
      <main className="wrap narrow">
        <section className="dayhead" role="alert">
          <span className="mono">Unable to load lesson</span>
          <h1>We couldn't load that lesson.</h1>
          <Link className="btn" to="/learning-path#days">
            Browse the course
          </Link>
        </section>
      </main>
    );
  }

  if (!lesson) {
    return (
      <main className="wrap narrow">
        <section className="dayhead">
          <span className="mono">Lesson not found</span>
          <h1>That lesson isn't available yet.</h1>
          <Link className="btn" to="/learning-path#days">
            Browse the course
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main>
      <div className="wrap narrow lesson-shell">
        <div
          className="lesson-content"
          ref={contentRef}
          dangerouslySetInnerHTML={{ __html: lesson.html }}
        />
      </div>
    </main>
  );
}

function RouteFallback() {
  const { pathname } = useLocation();
  const lessonRoute = pathname.match(/^\/day-(\d+)\.html$/);
  if (lessonRoute) return <LessonPage day={lessonRoute[1]} />;
  return (
    <main className="wrap narrow">
      <section className="dayhead">
        <span className="mono">Page not found</span>
        <h1>We couldn't find that page.</h1>
        <Link className="btn" to="/">
          Back to courses
        </Link>
      </section>
    </main>
  );
}

function App() {
  const location = useLocation();
  useEffect(() => {
    const pageTitles = {
      "/": "Overview",
      "/courses": "Explore courses",
      "/learning-path": "Learning path",
      "/about": "About",
    };
    const title = pageTitles[location.pathname];
    if (title) {
      document.title = `${title} — Learn With Palla`;
      document
        .querySelector('meta[name="description"]')
        ?.setAttribute(
          "content",
          "Practical, story-led courses for software engineers. Learn one idea at a time through real stories and interactive walkthroughs.",
        );
    }
    if (location.hash) {
      requestAnimationFrame(() => {
        document
          .getElementById(location.hash.slice(1))
          ?.scrollIntoView({ behavior: "smooth" });
      });
    } else {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, location.hash]);

  return (
    <div className="portal-shell">
      <Sidebar />
      <div className="portal-main">
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/courses" element={<CourseCatalogPage />} />
        <Route path="/learning-path" element={<LearningPathPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={<RouteFallback />} />
      </Routes>
      <Footer />
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
