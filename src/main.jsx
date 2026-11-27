import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Link,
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
  {
    number: "02",
    category: "System design",
    title: "System Design Foundations",
    description:
      "Build a practical toolkit for designing reliable systems that can grow with their users.",
    tags: ["Scalability", "Reliability", "Free"],
    status: "upcoming",
    statusLabel: "Coming soon",
    detail: "Course in development",
    art: "systems-art",
  },
  {
    number: "03",
    category: "Cloud",
    title: "Cloud-Native Engineering",
    description:
      "Understand the building blocks behind modern cloud applications and how to operate them well.",
    tags: ["Containers", "Operations", "Free"],
    status: "upcoming",
    statusLabel: "Coming soon",
    detail: "Course in development",
    art: "cloud-art",
  },
  {
    number: "04",
    category: "AI engineering",
    title: "Practical AI Engineering",
    description:
      "Learn how to build useful AI-powered features and fit them into real software products.",
    tags: ["Applied AI", "Patterns", "Free"],
    status: "upcoming",
    statusLabel: "Coming soon",
    detail: "Course in development",
    art: "ai-art",
  },
];

function Header() {
  return (
    <header className="topbar">
      <div className="wrap">
        <Link className="brand" to="/">
          <img
            src="/brand/learn-with-palla-wordmark.png"
            alt="Learn With Palla"
            width="2000"
            height="700"
          />
        </Link>
        <nav className="navlinks" aria-label="Main navigation">
          <Link to="/#courses">Courses</Link>
          <Link to="/#about">About</Link>
          <a href={newsletterUrl} target="_blank" rel="noopener noreferrer">
            Newsletter
          </a>
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <p>By Nagendra Palla. Practical software engineering, one idea at a time.</p>
        <p>
          Also on Instagram: @learn.with.palla, and YouTube: Learn With Palla.
        </p>
      </div>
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
              <a className="text-link" href="#days">
                Browse all lessons
              </a>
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
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;
    requestAnimationFrame(() => {
      document
        .getElementById(location.hash.slice(1))
        ?.scrollIntoView({ behavior: "smooth" });
    });
  }, [location.hash]);

  const visibleCourses = courses.filter((course) => {
    const matchesStatus = filter === "all" || course.status === filter;
    const searchableText = [
      course.title,
      course.category,
      course.description,
      ...course.tags,
    ]
      .join(" ")
      .toLowerCase();
    return matchesStatus && searchableText.includes(query.trim().toLowerCase());
  });

  return (
    <main>
      <div className="wrap">
        <section className="hero portal-hero">
          <span className="mono">
            Learn With Palla <span aria-hidden="true">&middot;</span> practical
            learning for engineers
          </span>
          <h1>
            Build systems that <em>last.</em>
          </h1>
          <p>
            Clear, practical courses for software engineers. Learn one idea at
            a time through real stories, useful examples, and interactive
            walkthroughs.
          </p>
          <a className="btn" href="#courses">
            Explore courses <span aria-hidden="true">&darr;</span>
          </a>
        </section>

        <section
          className="course-catalog"
          id="courses"
          aria-labelledby="courses-heading"
        >
          <div className="catalog-heading">
            <div>
              <span className="mono">Learn at your pace</span>
              <h2 id="courses-heading">Explore courses</h2>
            </div>
            <p>Start with a course that's available today, or see what's coming next.</p>
          </div>
          <div className="catalog-tools">
            <label className="course-search">
              <span className="sr-only">Search courses</span>
              <input
                type="search"
                placeholder="Search courses or topics"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            <div className="course-filters" role="group" aria-label="Filter courses">
              {[
                ["all", "All courses"],
                ["available", "Available now"],
                ["upcoming", "Coming soon"],
              ].map(([value, label]) => (
                <button
                  type="button"
                  className={`filter${filter === value ? " active" : ""}`}
                  aria-pressed={filter === value}
                  key={value}
                  onClick={() => setFilter(value)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="course-grid">
            {visibleCourses.map((course) => (
              <CourseCard
                course={course}
                featured={course.number === "01"}
                key={course.number}
              />
            ))}
          </div>
          {visibleCourses.length === 0 ? (
            <p className="course-empty" role="status">
              No courses match that search. Try another title or topic.
            </p>
          ) : null}
        </section>

        <section className="about-strip" id="about">
          <span className="mono">About Learn With Palla</span>
          <p>
            Practical software engineering lessons, explained with simple
            stories and examples you can use at work.
          </p>
          <a href={newsletterUrl} target="_blank" rel="noopener noreferrer">
            Get the weekly Architect's Notebook <span aria-hidden="true">&rarr;</span>
          </a>
        </section>

        <section className="curriculum" aria-labelledby="days-heading">
          <div className="catalog-heading">
            <div>
              <span className="mono">60 Days of Software Architecture</span>
              <h2 id="days-heading">Course curriculum</h2>
            </div>
            <Link className="text-link" to="/day-01.html">
              Start at lesson 1 <span aria-hidden="true">&rarr;</span>
            </Link>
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
      </div>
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
      if (!link || link.target === "_blank") return;
      const url = new URL(link.href, window.location.href);
      if (
        url.origin === window.location.origin &&
        (url.pathname === "/" || /^\/day-\d+\.html$/.test(url.pathname))
      ) {
        event.preventDefault();
        navigate(`${url.pathname}${url.search}${url.hash}`);
      }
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
          <Link className="btn" to="/#days">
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
          <Link className="btn" to="/#days">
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
    if (location.pathname === "/") {
      document.title = "Learn With Palla — Free courses for software engineers";
      document
        .querySelector('meta[name="description"]')
        ?.setAttribute(
          "content",
          "Practical, story-led courses for software engineers. Learn software architecture one idea at a time.",
        );
    }
    if (!location.hash) window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);

  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="*" element={<RouteFallback />} />
      </Routes>
      <Footer />
    </>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
