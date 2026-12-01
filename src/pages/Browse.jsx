import { Link, useSearchParams } from "react-router-dom";
import { CourseArt } from "../components/CourseArt.jsx";
import { Icon } from "../components/Icons.jsx";
import { ShareMenu } from "../components/Share.jsx";
import { LessonLink, ProgressBar } from "../components/Course.jsx";
import { CourseTile } from "../components/CourseTile.jsx";
import { Roadmap } from "../components/Roadmap.jsx";
import { PATHS, searchCourses, searchLessons } from "../lib/curriculum.js";
import { useProgress } from "../lib/progress.js";
import { useAllCourses } from "../lib/useCourse.js";
import { courseSeo, coursesSeo, notFoundSeo, searchSeo } from "../lib/seo.js";
import { useSeo } from "../lib/useSeo.js";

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

// One course of a route as a card, in the same style as the role cards.
function StepCard({ course, step, pick }) {
  const live = course.status === "live";
  const progress = useProgress(course.slug);
  const state = live ? (progress.started ? `${progress.percent}% done` : "Start learning") : "See the roadmap";
  return (
    <Link
      className={`role-card${live ? " is-live" : " is-soon"}`}
      to={live && progress.started ? progress.resumePath : course.path}
    >
      <span className="role-card-art" aria-hidden="true">
        <CourseArt course={course} />
        <span className={`role-card-badge ${live ? "is-open" : "is-soon"}`}>
          {live ? "Available now" : "Coming soon"}
        </span>
      </span>
      <span className="role-card-body">
        <span className="role-card-step">Step {step}{pick ? " · pick one" : ""}</span>
        <b>{course.title}</b>
        <span>{course.description}</span>
        <em>{state} <Icon name="arrow" /></em>
      </span>
    </Link>
  );
}

export function Courses() {
  useSeo(coursesSeo());
  const path = PATHS.find((item) => item.id === "data-analyst");
  const steps = path.steps;
  const openCourses = steps.filter((course) => course.status === "live");
  const soonCourses = steps.filter((course) => course.status !== "live");
  const stepOf = (course) => steps.findIndex((item) => item.slug === course.slug) + 1;

  return (
    <main>
      <section className="page-hero mini-hero">
        <div className="container">
          <span className="kicker kicker-light">Free, with a clear route</span>
          <h1>Become a data analyst</h1>
          <p>{path.goal}</p>
          <ul className="chip-row">
            <li>{steps.length} courses on the route</li>
            <li>{openCourses.length ? `${openCourses.length} available now` : "Opens soon"}</li>
            <li>{soonCourses.length} coming soon</li>
            <li>Free</li>
          </ul>
        </div>
      </section>

      <section className="band" aria-labelledby="available-heading">
        <div className="container">
          <div className="band-head courses-split-head">
            <div>
              <span className="kicker">Start here</span>
              <h2 id="available-heading">Available now</h2>
              <p className="courses-split-lede">Open courses on the data analyst route. Begin with either — both count toward the path.</p>
            </div>
            <span className="courses-split-count is-open">{openCourses.length} open</span>
          </div>
          {openCourses.length ? (
            <div className="role-cards">
              {openCourses.map((course) => (
                <StepCard course={course} step={stepOf(course)} key={course.slug} />
              ))}
            </div>
          ) : (
            <p className="courses-empty">No courses are open on this route yet.</p>
          )}
        </div>
      </section>

      <section className="band band-soft" aria-labelledby="soon-heading">
        <div className="container">
          <div className="band-head courses-split-head">
            <div>
              <span className="kicker">Still on the route</span>
              <h2 id="soon-heading">Coming soon</h2>
              <p className="courses-split-lede">These stay in order on the path and open as they are written and checked.</p>
            </div>
            <span className="courses-split-count is-soon">{soonCourses.length} planned</span>
          </div>
          <div className="role-cards">
            {soonCourses.map((course) => (
              <StepCard course={course} step={stepOf(course)} key={course.slug} />
            ))}
          </div>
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
              <Link to="/courses">Courses</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{course.category}</span>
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
                  <Link className="btn btn-outline" to="/courses">Browse all courses</Link>
                </div>
              ) : null}
            </>
          ) : (
            <div className="empty-state">
              <h2>Try “closure”, “vector” or “microservices”</h2>
              <p>Or browse every course.</p>
              <Link className="btn btn-primary" to="/courses">Browse all courses</Link>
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
