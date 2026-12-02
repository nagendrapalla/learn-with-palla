import { useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CourseArt } from "../components/CourseArt.jsx";
import { Icon } from "../components/Icons.jsx";
import { RoleArt } from "../components/RoleArt.jsx";
import { ToolsAndSkills } from "../components/ToolsAndSkills.jsx";
import { ShareMenu } from "../components/Share.jsx";
import { LessonLink, ProgressBar } from "../components/Course.jsx";
import { CourseTile } from "../components/CourseTile.jsx";
import { Roadmap } from "../components/Roadmap.jsx";
import { PATHS, searchCourses, searchLessons } from "../lib/curriculum.js";
import { ANALYST_COURSES_PATH, ANALYST_ROLE, COURSES_PATH, ROLES, roleCoursesPath } from "../lib/roles.js";
import { useProgress } from "../lib/progress.js";
import { useAllCourses } from "../lib/useCourse.js";
import { analystCoursesSeo, courseSeo, coursesSeo, notFoundSeo, searchSeo } from "../lib/seo.js";
import { useSeo } from "../lib/useSeo.js";

const ROLE_ICONS = {
  analyst: "trend",
  "software-engineer": "device",
  "software-architect": "layers",
  "data-scientist": "spark",
  "data-engineer": "target",
};

function rolePathMeta(role) {
  return PATHS.find((item) => item.id === role.pathId) || null;
}

function pathCourses(path) {
  if (!path?.steps) return [];
  return path.steps.flatMap((step) => step.choose || [step]);
}

function PageHero({ kicker, title, children }) {
  return (
    <section className="page-hero">
      <div className="container">
        <span className="kicker kicker-light">{kicker}</span>
        <h1>{title}</h1>
        {children}
      </div>
    </section>
  );
}

const ROLE_LANDING = {
  analyst: {
    outcomes: [
      {
        icon: "trend",
        title: "Analyse with confidence",
        text: "Move from raw tables to clear metrics, trusted queries, and charts stakeholders can act on.",
      },
      {
        icon: "target",
        title: "Ship portfolio work",
        text: "Finish projects you can show — cleaned datasets, dashboards, forecasts, and written insights.",
      },
      {
        icon: "spark",
        title: "Use AI the analyst way",
        text: "Draft faster with models, then validate every result before it reaches a decision.",
      },
      {
        icon: "book",
        title: "Get interview-ready",
        text: "Practise the questions hiring managers ask and package your work into a public portfolio.",
      },
    ],
    audience: {
      for: [
        "Career changers who want a structured analyst route",
        "Beginners who prefer practice over long theory",
        "Analysts who need SQL, Python, BI and AI in one path",
      ],
      not: [
        "People looking for a short tip list instead of a full route",
        "Learners who only want pure machine learning research",
      ],
    },
    process: [
      { title: "Start with foundations", text: "Metrics, Excel and clear insights before heavy tooling." },
      { title: "Build the core stack", text: "SQL, Python and Pandas become your daily toolkit." },
      { title: "Specialise and apply AI", text: "Domain work, forecasting and AI-assisted analysis." },
      { title: "Prove you are ready", text: "Portfolio, interviews and a capstone you can show." },
    ],
  },
};

function stageBadgeClass(stage) {
  const key = String(stage || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return key ? ` is-${key}` : "";
}

function PathStep({ course, step, stage }) {
  const live = course.status === "live";
  const progress = useProgress(course.slug);
  const to = live && progress.started ? progress.resumePath : course.path;
  const percent = live ? progress.percent : 0;
  const lessonsLabel = live
    ? progress.total
      ? `${progress.done}/${progress.total} lessons`
      : "Open now"
    : "Coming soon";

  return (
    <Link className={`role-course-card${live ? " is-live" : " is-soon"}`} to={to}>
      <span className="role-course-card-art" aria-hidden="true">
        <CourseArt course={course} label={false} />
        <em className="role-course-card-step">{String(step).padStart(2, "0")}</em>
      </span>
      <span className="role-course-card-body">
        {stage ? <span className={`role-course-card-badge${stageBadgeClass(stage)}`}>{stage}</span> : null}
        <b>{course.title}</b>
        <em className="role-course-card-meta">{lessonsLabel}</em>
        <span className="role-course-card-progress">
          <span
            className="role-course-card-bar"
            role="progressbar"
            aria-label={`${course.title} progress`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
          >
            <i style={{ width: `${percent}%` }} />
          </span>
          <small>{live ? `${percent}%` : "—"}</small>
        </span>
      </span>
    </Link>
  );
}

// Global Courses page: roles only. Course lists live under each role (for example /analyst/courses).
export function Courses() {
  useSeo(coursesSeo());
  const rolesRef = useRef(null);
  const liveCount = ROLES.filter((role) => role.status === "live").length;
  const soonCount = ROLES.length - liveCount;

  useEffect(() => {
    const root = rolesRef.current;
    if (!root) return;
    const items = [...root.querySelectorAll(".courses-role-reveal")];
    if (!items.length) return;

    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduce) {
      items.forEach((item) => item.classList.add("is-in"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.16, rootMargin: "0px 0px -5% 0px" },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <main className="courses-page">
      <section className="courses-hero">
        <div className="container courses-hero-grid">
          <div className="courses-hero-copy">
            <span className="courses-hero-pill">
              <i /> Role-based paths
            </span>
            <h1>Roles we offer</h1>
            <p>
              Each role is a full learning route — ordered courses for one job. Open a live role
              to see its path; the others stay listed until their courses are ready.
            </p>
            <ul className="courses-hero-stats" aria-label="Role status">
              <li>
                <strong>{liveCount}</strong>
                <span>open now</span>
              </li>
              <li>
                <strong>{soonCount}</strong>
                <span>coming soon</span>
              </li>
              <li>
                <strong>{ROLES.length}</strong>
                <span>roles mapped</span>
              </li>
            </ul>
          </div>
          <div className="courses-hero-art" aria-hidden="true">
            <div className="courses-hero-glow" />
            <div className="courses-hero-stack">
              {ROLES.slice(0, 3).map((role, index) => (
                <div
                  className={`courses-hero-chip${role.status === "live" ? " is-live" : ""}`}
                  style={{ "--i": index }}
                  key={role.id}
                >
                  <span className="courses-hero-chip-icon">
                    <Icon name={ROLE_ICONS[role.id] || "book"} />
                  </span>
                  <span>
                    <b>{role.shortTitle || role.title}</b>
                    <em>{role.status === "live" ? "Open" : "Soon"}</em>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="courses-roles" ref={rolesRef}>
        <div className="container">
          <header className="courses-roles-head">
            <div>
              <span className="kicker">Choose a path</span>
              <h2>Start with the role you want to become</h2>
            </div>
            <p>
              One open route today. More roles unlock as their courses are ready — same practice-first
              model throughout.
            </p>
          </header>

          <div className="courses-role-stack">
            {ROLES.map((role, index) => {
              const live = role.status === "live";
              const courses = pathCourses(rolePathMeta(role));
              const openCount = courses.filter((course) => course.status === "live").length;
              const number = String(index + 1).padStart(2, "0");

              return (
                <article
                  key={role.id}
                  className={`courses-role-feature courses-role-reveal from-left${live ? " is-live" : " is-soon"}`}
                  data-role={role.id}
                  style={{ "--reveal-delay": `${Math.min(index, 3) * 0.04}s` }}
                  aria-labelledby={`role-${role.id}`}
                >
                  <div className="courses-role-feature-visual" aria-hidden="true">
                    <RoleArt roleId={role.id} />
                    <span className={`courses-role-feature-mark${live ? "" : " is-soon"}`}>
                      <Icon name={ROLE_ICONS[role.id] || "book"} />
                    </span>
                  </div>
                  <div className="courses-role-feature-copy">
                    <div className="courses-role-feature-topline">
                      <span className={`courses-role-status${live ? " is-live" : ""}`}>
                        {live ? "Open now" : "Coming soon"}
                      </span>
                      <span className="courses-role-index">
                        {number} / {String(ROLES.length).padStart(2, "0")}
                      </span>
                    </div>
                    <h2 id={`role-${role.id}`}>{role.title}</h2>
                    <p className="courses-role-feature-goal">{role.goal || role.description}</p>
                    <p>{role.description}</p>
                    <ul className="courses-role-feature-facts">
                      <li>
                        <strong>{live ? courses.length || "—" : "Soon"}</strong>
                        <span>{live ? "courses on the route" : "path in progress"}</span>
                      </li>
                      <li>
                        <strong>{live ? openCount || "—" : "—"}</strong>
                        <span>{live ? "available today" : "opens with the route"}</span>
                      </li>
                      <li>
                        <strong>Free</strong>
                        <span>for every learner</span>
                      </li>
                    </ul>
                    {live ? (
                      <Link className="btn btn-primary btn-lg" to={roleCoursesPath(role)}>
                        Open {role.shortTitle || role.title} courses <Icon name="arrow" />
                      </Link>
                    ) : (
                      <span className="courses-role-wait">Courses open when this path is ready</span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </main>
  );
}

// Courses for one role (data analyst today).
export function RoleCourses() {
  useSeo(analystCoursesSeo());
  const role = ANALYST_ROLE;
  const path = rolePathMeta(role) || PATHS.find((item) => item.id === "data-analyst");
  const courses = pathCourses(path);
  const openCourses = courses.filter((course) => course.status === "live");
  const soonCount = courses.length - openCourses.length;
  const startCourse = openCourses[0] || null;
  const stageBySlug = new Map();
  if (path?.stages?.length) {
    for (const stage of path.stages) {
      for (const course of stage.steps) stageBySlug.set(course.slug, stage.title);
    }
  }
  const stepOf = (course) => courses.findIndex((item) => item.slug === course.slug) + 1;
  const landing = ROLE_LANDING[role?.id] || ROLE_LANDING.analyst;
  const stages = path?.stages?.length ? path.stages : [];

  return (
    <main className="role-landing" data-role={role?.id || "analyst"}>
      <section className="role-landing-hero">
        <div className="container role-landing-hero-grid">
          <div className="role-landing-hero-copy">
            <nav className="crumbs" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span aria-hidden="true">/</span>
              <Link to={COURSES_PATH}>Courses</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{role?.title || "Data analyst"}</span>
            </nav>
            <span className="role-landing-pill">
              <i /> {role?.shortTitle || "Analyst"} path · free
            </span>
            <h1>{role?.title || "Data analyst"}</h1>
            <p className="role-landing-goal">{role?.goal || "Become a data analyst with a portfolio that stands out."}</p>
            <p className="role-landing-lede">
              Excel, SQL, Python, Power BI, forecasting and AI-assisted analytics — learned about 80% by doing.
              Follow one ordered route from foundations to a portfolio you can show in interviews.
            </p>
            <ul className="role-landing-stats" aria-label="Path status">
              <li>
                <strong>{courses.length}</strong>
                <span>courses</span>
              </li>
              <li>
                <strong>{openCourses.length}</strong>
                <span>open</span>
              </li>
              <li>
                <strong>{soonCount}</strong>
                <span>soon</span>
              </li>
              <li>
                <strong>Free</strong>
                <span>forever</span>
              </li>
            </ul>
            <div className="role-landing-actions">
              {startCourse ? (
                <Link className="btn btn-primary" to={startCourse.path}>
                  Start the path <Icon name="arrow" />
                </Link>
              ) : null}
              <a className="btn btn-outline-light" href="#route">
                View the route
              </a>
            </div>
          </div>
          <aside className="lp-route-card role-landing-route-card" aria-label="The route at a glance">
            <p className="lp-route-title">Your route</p>
            <ol>
              {stages.map((stage, index) => {
                const open = stage.steps.some((course) => course.status === "live");
                return (
                  <li key={stage.title}>
                    <a href="#route">
                      <span className={`lp-step${open ? " is-open" : ""}`}>{index + 1}</span>
                      <span className="lp-route-text">
                        <b>{stage.title}</b>
                        <span>{stage.steps.map((course) => course.shortTitle || course.title).join(" · ")}</span>
                      </span>
                      {open ? <em>Open</em> : null}
                    </a>
                  </li>
                );
              })}
            </ol>
          </aside>
        </div>
      </section>

      <ToolsAndSkills highlight />

      <section className="role-landing-path" id="route" aria-labelledby="route-heading">
        <div className="container">
          <header className="role-landing-path-head">
            <span className="kicker">The route</span>
            <h2 id="route-heading">Learn in this order</h2>
            <p>
              {courses.length} courses from foundations to portfolio. Open ones are ready today; the rest stay
              in place until they ship.
            </p>
          </header>

          <ol className="role-landing-course-grid">
            {courses.map((course) => (
              <li key={course.slug}>
                <PathStep
                  course={course}
                  step={stepOf(course)}
                  stage={stageBySlug.get(course.slug)}
                />
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="role-landing-outcomes" aria-labelledby="outcomes-heading">
        <div className="container">
          <header className="role-landing-section-head">
            <span className="kicker">Outcomes</span>
            <h2 id="outcomes-heading">What you walk away with</h2>
            <p>Not just course completion — practical work you can reuse on the job and in interviews.</p>
          </header>
          <div className="role-landing-outcome-grid">
            {landing.outcomes.map((item) => (
              <article key={item.title}>
                <span className="role-landing-outcome-icon" aria-hidden="true">
                  <Icon name={item.icon} />
                </span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="role-landing-audience" aria-labelledby="audience-heading">
        <div className="container">
          <header className="role-landing-section-head">
            <span className="kicker">Fit</span>
            <h2 id="audience-heading">Is this the right path?</h2>
          </header>
          <div className="role-landing-audience-grid">
            <article>
              <h3>Built for</h3>
              <ul>
                {landing.audience.for.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
            <article>
              <h3>Not ideal if</h3>
              <ul>
                {landing.audience.not.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          </div>
        </div>
      </section>

      <section className="role-landing-process" aria-labelledby="process-heading">
        <div className="container">
          <header className="role-landing-section-head">
            <span className="kicker">How it works</span>
            <h2 id="process-heading">Four stages to job-ready</h2>
            <p>Follow the route in order. Each stage unlocks the next set of skills.</p>
          </header>
          <ol className="role-landing-process-list">
            {landing.process.map((item, index) => (
              <li key={item.title}>
                <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

    </main>
  );
}

const includes = [
  ["book", "Short lessons, one idea at a time"],
  ["play", "Animated step-by-step walkthroughs"],
  ["target", "A clear takeaway to remember in every lesson"],
  ["trend", "Progress saved in your browser"],
  ["infinity", "Self-paced, learn on your schedule"],
  ["device", "Works on desktop, tablet and phone"],
];

export function CoursePage({ course }) {
  useSeo(courseSeo(course));
  const progress = useProgress(course.slug);

  return (
    <main>
      <section className="page-hero course-hero">
        <div className="container course-hero-grid">
          <div>
            <nav className="crumbs" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span aria-hidden="true">/</span>
              <Link to={COURSES_PATH}>Courses</Link>
              <span aria-hidden="true">/</span>
              <Link to={ANALYST_COURSES_PATH}>Data analyst</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{course.title}</span>
            </nav>
            <h1>{course.title}</h1>
            <p className="hero-lede">{course.lede}</p>
            <ul className="chip-row">
              <li><b>Free</b></li>
              <li>Beginner friendly</li>
              <li>Self-paced</li>
              <li>{course.publishedCount} of {course.totalLessons} lessons published</li>
            </ul>
            <div className="hero-share"><ShareMenu title={course.title} className="btn btn-outline-light" align="start" /></div>
          </div>

          <aside className="enroll-card" aria-label="Course summary">
            <div className="enroll-price">Free <small>For life</small></div>
            {progress.started && progress.total ? (
              <div className="card-progress">
                <ProgressBar
                  percent={progress.percent}
                  label={`${progress.done} of ${progress.total} lessons complete`}
                />
                <small>{progress.done} of {progress.total} lessons complete</small>
              </div>
            ) : null}
            <Link className="btn btn-primary btn-block" to={progress.resumePath}>
              {progress.started ? "Continue learning" : "Start learning free"} <Icon name="arrow" />
            </Link>
          </aside>
        </div>
      </section>

      <section className="includes-strip" aria-label="This course includes">
        <div className="container">
          <ul className="include-grid">
            {includes.map(([icon, text]) => (
              <li key={text}><Icon name={icon} /> {text}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band" aria-labelledby="syllabus-heading">
        <div className="container">
          <div className="band-head">
            <div>
              <span className="kicker">The complete roadmap</span>
              <h2 id="syllabus-heading">Course curriculum</h2>
            </div>
          </div>
          <Roadmap course={course} />
        </div>
      </section>
    </main>
  );
}

function SearchResult({ lesson }) {
  const progress = useProgress(lesson.courseSlug);
  return <LessonLink lesson={lesson} done={progress.completed.has(lesson.id)} />;
}

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const query = (params.get("q") || "").trim();
  useSeo(searchSeo(query));
  // Searching lessons needs every course's outline, which loads when someone first searches.
  const allCourses = useAllCourses(Boolean(query));
  const results = allCourses ? searchLessons(query, allCourses) : [];
  const courseMatches = query ? searchCourses(query) : [];
  const courseCount = courseMatches.length;

  return (
    <main>
      <PageHero kicker="Search" title={query ? `Results for “${query}”` : "Search courses and lessons"}>
        <label className="page-search">
          <Icon name="search" />
          <span className="sr-only">Search courses and lessons</span>
          <input
            type="search"
            value={params.get("q") || ""}
            onChange={(event) =>
              setParams(event.target.value ? { q: event.target.value } : {}, { replace: true })
            }
            placeholder="Search by title, topic or day number"
            autoFocus
          />
        </label>
      </PageHero>
      <section className="band">
        <div className="container search-results">
          {query ? (
            <>
              <p className="result-count" aria-live="polite">
                {!allCourses ? "Searching…" : results.length + courseCount === 1 ? "1 result" : `${results.length + courseCount} results`}
              </p>
              {courseCount ? (
                <>
                  <h2 className="result-heading">Courses</h2>
                  <div className="tile-grid">
                    {courseMatches.map((course) => (
                      <CourseTile course={course} key={course.slug} />
                    ))}
                  </div>
                </>
              ) : null}
              {results.length ? (
                <>
                  <h2 className="result-heading">Lessons ({results.length})</h2>
                  <div className="result-list">
                    {results.map((lesson) => (
                      <SearchResult key={`${lesson.courseSlug}/${lesson.id}`} lesson={lesson} />
                    ))}
                  </div>
                </>
              ) : null}
              {allCourses && !results.length && !courseCount ? (
                <div className="empty-state">
                  <h2>Nothing matched “{query}”</h2>
                  <p>Try a broader word such as “testing”, “agents” or “database”.</p>
                  <Link className="btn btn-outline" to={COURSES_PATH}>Browse by role</Link>
                </div>
              ) : null}
            </>
          ) : (
            <div className="empty-state">
              <h2>Try “closure”, “vector” or “microservices”</h2>
              <p>Or browse every course.</p>
              <Link className="btn btn-primary" to={COURSES_PATH}>Browse by role</Link>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export function NotFound() {
  useSeo(notFoundSeo());
  return (
    <main className="band">
      <div className="container">
        <div className="empty-state">
          <span className="kicker">Page not found</span>
          <h1>We couldn't find that page.</h1>
          <p>The link may be old, or the lesson may not be published yet.</p>
          <Link className="btn btn-primary" to="/">Back to home</Link>
        </div>
      </div>
    </main>
  );
}
