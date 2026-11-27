import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Icon } from "../components/Icons.jsx";
import { CourseCard, LessonLink, ProgressBar, UpcomingCard } from "../components/Course.jsx";
import { Roadmap } from "../components/Roadmap.jsx";
import {
  COURSE,
  TOTAL_DAYS,
  lessonPath,
  matchesCourse,
  newsletterUrl,
  publishedCount,
  searchLessons,
  searchUpcoming,
} from "../lib/curriculum.js";
import { useProgress } from "../lib/progress.js";
import { usePageMeta } from "../lib/usePageMeta.js";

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

export function Courses() {
  usePageMeta("Courses — Learn With Palla");
  const [query, setQuery] = useState("");
  const showMain = !query.trim() || matchesCourse(query);
  const soon = searchUpcoming(query);
  const total = (showMain ? 1 : 0) + soon.length;

  return (
    <main>
      <PageHero kicker="Free for everyone" title="Explore courses">
        <p>Practical, story-led learning for building better software. No account, no cost.</p>
        <label className="page-search">
          <Icon name="search" />
          <span className="sr-only">Search courses</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search courses, for example “java”"
          />
        </label>
      </PageHero>
      <section className="band">
        <div className="container">
          <p className="result-count" aria-live="polite">
            {total === 0 ? "No courses match your search" : `Showing ${total} ${total === 1 ? "course" : "courses"}`}
          </p>
          {showMain ? (
            <>
              <h2 className="result-heading">Available now</h2>
              <CourseCard />
            </>
          ) : null}
          {soon.length ? (
            <>
              <h2 className="result-heading">Coming soon</h2>
              <div className="upcoming-grid">
                {soon.map((course) => (
                  <UpcomingCard course={course} key={course.slug} />
                ))}
              </div>
            </>
          ) : null}
          {total === 0 ? (
            <div className="empty-state">
              <h2>No courses match “{query.trim()}”</h2>
              <p>Try a different word, or browse every lesson from the curriculum.</p>
              <button className="btn btn-outline" type="button" onClick={() => setQuery("")}>
                Clear search
              </button>
            </div>
          ) : null}
        </div>
      </section>
    </main>
  );
}

const includes = [
  ["book", "Story-led lessons, one idea at a time"],
  ["play", "Animated step-by-step walkthroughs"],
  ["target", "A clear takeaway to remember in every lesson"],
  ["trend", "Progress saved in your browser"],
  ["infinity", "Self-paced, learn on your schedule"],
  ["device", "Works on desktop, tablet and phone"],
];

export function CoursePage() {
  usePageMeta(
    `${COURSE.title} — Learn With Palla`,
    "A free, practical path from the foundations to the decisions behind resilient, distributed systems.",
  );
  const progress = useProgress();
  const resumeDay = progress.resume;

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
              <span aria-current="page">{COURSE.category}</span>
            </nav>
            <h1>{COURSE.title}</h1>
            <p className="hero-lede">
              A practical path from the foundations to the decisions behind resilient,
              distributed systems.
            </p>
            <ul className="chip-row">
              <li><b>Free</b></li>
              <li>Beginner friendly</li>
              <li>Self-paced</li>
              <li>{publishedCount} of {TOTAL_DAYS} lessons published</li>
            </ul>
            <p className="byline">Created by <b>{COURSE.author}</b></p>
          </div>

          <aside className="enroll-card" aria-label="Course summary">
            <div className="enroll-price">Free <small>No account needed</small></div>
            {progress.started ? (
              <div className="card-progress">
                <ProgressBar
                  percent={progress.percent}
                  label={`${progress.done} of ${progress.total} lessons complete`}
                />
                <small>{progress.done} of {progress.total} lessons complete</small>
              </div>
            ) : null}
            <Link className="btn btn-primary btn-block" to={lessonPath(resumeDay)}>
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
          <Roadmap />
        </div>
      </section>
    </main>
  );
}

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const query = (params.get("q") || "").trim();
  usePageMeta(query ? `Search: ${query} — Learn With Palla` : "Search — Learn With Palla");
  const progress = useProgress();
  const results = searchLessons(query);
  const courseMatch = query ? matchesCourse(query) : false;
  const soonMatches = query ? searchUpcoming(query) : [];
  const courseCount = (courseMatch ? 1 : 0) + soonMatches.length;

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
                {results.length + courseCount === 1 ? "1 result" : `${results.length + courseCount} results`}
              </p>
              {courseMatch ? (
                <>
                  <h2 className="result-heading">Courses</h2>
                  <CourseCard />
                </>
              ) : null}
              {soonMatches.length ? (
                <>
                  {!courseMatch ? <h2 className="result-heading">Courses</h2> : null}
                  <div className="upcoming-grid">
                    {soonMatches.map((course) => (
                      <UpcomingCard course={course} key={course.slug} />
                    ))}
                  </div>
                </>
              ) : null}
              {results.length ? (
                <>
                  <h2 className="result-heading">Lessons ({results.length})</h2>
                  <div className="result-list">
                    {results.map((lesson) => (
                      <LessonLink
                        key={lesson.day}
                        lesson={lesson}
                        done={progress.completed.has(lesson.day)}
                      />
                    ))}
                  </div>
                </>
              ) : null}
              {!results.length && !courseCount ? (
                <div className="empty-state">
                  <h2>Nothing matched “{query}”</h2>
                  <p>Try a broader word such as “testing”, “events” or “database”.</p>
                  <Link className="btn btn-outline" to="/learning-path">Browse the curriculum</Link>
                </div>
              ) : null}
            </>
          ) : (
            <div className="empty-state">
              <h2>Try “caching”, “saga” or “microservices”</h2>
              <p>Or browse every lesson in the curriculum.</p>
              <Link className="btn btn-primary" to="/learning-path">Browse the curriculum</Link>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export function About() {
  usePageMeta("About — Learn With Palla");
  return (
    <main>
      <PageHero kicker="About Learn With Palla" title="Software engineering, made more human.">
        <p>
          Learn With Palla turns hard-won engineering lessons into clear, practical learning
          you can carry into your next design conversation.
        </p>
      </PageHero>
      <section className="band">
        <div className="container about-grid">
          <div className="about-copy">
            <span className="kicker">The idea behind every lesson</span>
            <h2>Understand the trade-off, not just the terminology.</h2>
            <p>
              Good engineering is full of decisions with no one-size-fits-all answer. These
              courses use relatable stories, practical examples and interactive walkthroughs
              to help you reason through the choices.
            </p>
            <p>
              It is free, it needs no account, and you can learn at whatever pace suits you.
            </p>
            <div className="card-actions">
              <Link className="btn btn-primary" to="/day-01.html">
                Start learning free <Icon name="arrow" />
              </Link>
              <a className="btn btn-outline" href={newsletterUrl} target="_blank" rel="noopener noreferrer">
                Get the Architect's Notebook <Icon name="external" />
              </a>
            </div>
          </div>
          <ul className="principles">
            <li><Icon name="gift" /><div><h3>Free for everyone</h3><p>Anyone can come and learn. Nothing to buy and nothing to unlock.</p></div></li>
            <li><Icon name="book" /><div><h3>Stories first</h3><p>Every idea starts with a situation you will recognise from real teams.</p></div></li>
            <li><Icon name="play" /><div><h3>See it move</h3><p>Animated walkthroughs show what breaks and how the fix works.</p></div></li>
          </ul>
        </div>
      </section>
    </main>
  );
}

export function NotFound() {
  usePageMeta("Page not found — Learn With Palla");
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
