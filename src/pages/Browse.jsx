import { Link, useSearchParams } from "react-router-dom";
import { CourseArt } from "../components/CourseArt.jsx";
import { Icon } from "../components/Icons.jsx";
import { ShareMenu } from "../components/Share.jsx";
import { LessonLink, ProgressBar } from "../components/Course.jsx";
import { CourseTile } from "../components/CourseTile.jsx";
import { Roadmap } from "../components/Roadmap.jsx";
import { PATHS, searchCourses, searchLessons } from "../lib/curriculum.js";
import { coursesIn, topicByKey } from "../lib/topics.js";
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

const ROLE_PATHS = PATHS.filter((path) => path.role);
const sizeOf = (path) => ({ courses: path.steps.length, lessons: path.steps.reduce((sum, step) => sum + ((step.choose?.[0] || step).totalLessons || 0), 0) });

// One role as a card: a picture from its first course, the goal, and the size of the route.
function RoleCard({ path }) {
  const size = sizeOf(path);
  const first = path.coverCourse || path.steps[0].choose?.[0] || path.steps[0];
  return (
    <Link className="role-card" to={`/courses?role=${path.id}`}>
      <span className="role-card-art" aria-hidden="true"><CourseArt course={first} /></span>
      <span className="role-card-body">
        <b>{path.role}</b>
        <span>{path.goal}</span>
        <em>{size.courses} courses · ~{size.lessons} lessons <Icon name="arrow" /></em>
      </span>
    </Link>
  );
}

// One course of a route as a card, in the same style as the role cards.
function StepCard({ course, step, pick }) {
  const live = course.status === "live";
  const progress = useProgress(course.slug);
  const state = live ? (progress.started ? `${progress.percent}% done` : "Open now") : "Coming soon";
  return (
    <Link className="role-card" to={live && progress.started ? progress.resumePath : course.path}>
      <span className="role-card-art" aria-hidden="true"><CourseArt course={course} /></span>
      <span className="role-card-body">
        <b>{course.title}</b>
        <span>{course.description}</span>
        <em>{step ? `Step ${step}${pick ? ", pick one" : ""} · ` : ""}{state} <Icon name="arrow" /></em>
      </span>
    </Link>
  );
}

export function Courses() {
  useSeo(coursesSeo());
  const [params] = useSearchParams();
  const path = PATHS.find((item) => item.id === params.get("role")) || null;
  const topic = path ? null : topicByKey(params.get("topic"));
  const list = topic ? coursesIn(topic) : [];
  const size = path ? sizeOf(path) : null;
  const open = path ? path.steps.filter((step) => (step.choose ? step.choose.some((c) => c.status === "live") : step.status === "live")).length : 0;

  return (
    <main>
      <section className="page-hero mini-hero">
        <div className="container">
          {path || topic ? <Link className="back-link light" to="/courses">← All roles</Link> : <span className="kicker kicker-light">Free, with a clear route</span>}
          <h1>{path ? path.role || path.title : topic ? topic.label : "What do you want to become?"}</h1>
          <p>{path ? path.goal : topic ? topic.blurb : "Pick a role and follow the courses in order, from the first step to job-ready."}</p>
          {path ? <ul className="chip-row"><li>{size.courses} courses</li><li>~{size.lessons} lessons</li><li>{open ? `${open} open now` : "Opens soon"}</li><li>Free</li></ul> : null}
        </div>
      </section>
      <section className="band">
        <div className="container">
          {path ? (
            <div className="role-cards">
              {path.steps.flatMap((step, index) => (step.choose || [step]).map((course) => <StepCard course={course} step={index + 1} pick={Boolean(step.choose)} key={course.slug} />))}
            </div>
          ) : topic ? (
            <div className="role-cards">{list.map((course) => <StepCard course={course} key={course.slug} />)}</div>
          ) : (
            <div className="role-cards">{ROLE_PATHS.map((item) => <RoleCard path={item} key={item.id} />)}</div>
          )}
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
            <p className="byline">Created by <b>{course.author}</b></p>
            <div className="hero-share"><ShareMenu title={course.title} className="btn btn-outline-light" align="start" /></div>
          </div>

          <aside className="enroll-card" aria-label="Course summary">
            <div className="enroll-price">Free <small>No account needed</small></div>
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
