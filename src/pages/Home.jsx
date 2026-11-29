import { Link } from "react-router-dom";
import { Icon } from "../components/Icons.jsx";
import { CourseCard, ProgressBar, UpcomingCard } from "../components/Course.jsx";
import { DEFAULT_COURSE, LIVE_COURSES, lessonPath, newsletterUrl, upcomingCourses } from "../lib/curriculum.js";
import { useCourse } from "../lib/useCourse.js";
import { useProgress } from "../lib/progress.js";
import { homeSeo } from "../lib/seo.js";
import { useSeo } from "../lib/useSeo.js";

// The home page shows the first few upcoming courses. The Courses page lists them all.
const HOME_SOON = 6;

const steps = [
  {
    icon: "book",
    title: "Read a short story",
    text: "Every lesson starts with a small, relatable situation, so the idea has something to hold on to.",
  },
  {
    icon: "play",
    title: "Watch it play out",
    text: "An animated walkthrough shows what breaks, why it breaks and how the fix works.",
  },
  {
    icon: "target",
    title: "Lock in the takeaway",
    text: "Finish with one clear takeaway and the common mistakes to avoid in your own team and systems.",
  },
];

const faqs = [
  {
    q: "Is Learn With Palla really free?",
    a: "Yes. Every lesson is free to read and watch. There is nothing to buy or unlock.",
  },
  {
    q: "Do I need to create an account?",
    a: "No. There is no sign-up. Your progress is saved in this browser on your device, so clearing your browser data resets it.",
  },
  {
    q: "Where should I start?",
    a: "Start with Day 1 and go in order. The lessons build on each other. If you already know the basics, jump to any week from the curriculum.",
  },
  {
    q: "How do new lessons arrive?",
    a: "New lessons are published on LinkedIn first and then added here. Subscribe to the newsletter to hear about them.",
  },
  {
    q: "Who is this for?",
    a: "Software engineers at any level who want to understand the why behind design decisions, not just the terminology.",
  },
];

export default function Home() {
  useSeo(homeSeo());
  // The headline numbers come from the catalogue. The lesson list loads with the course outline.
  const COURSE = DEFAULT_COURSE;
  const outline = useCourse(COURSE.slug);
  const { publishedCount, totalLessons: TOTAL_DAYS } = COURSE;
  const weeks = outline?.groups || [];
  const progress = useProgress(COURSE.slug);
  const latest = outline?.lessons[outline.lessons.length - 1];
  const resumeLesson = progress.resume;

  return (
    <main>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="pill">
              <i aria-hidden="true" /> 100% free · No sign-up
            </span>
            <h1>
              Learn software architecture, <em>one story at a time.</em>
            </h1>
            <p>
              Short, story-led lessons with animated walkthroughs that explain the why
              behind great software. Free for anyone, at your own pace.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-primary btn-lg" to={progress.resumePath}>
                {progress.started ? "Continue learning" : "Start learning free"} <Icon name="arrow" />
              </Link>
              <Link className="btn btn-outline-light btn-lg" to={COURSE.path}>
                View curriculum
              </Link>
            </div>
          </div>

          <aside className="hero-card" aria-label="Latest lesson">
            <div className="hero-card-visual" aria-hidden="true">
              <span className="node n1">Orders</span>
              <span className="node n2">Payment</span>
              <span className="node n3">Stock</span>
              <span className="wire" />
              <span className="packet" />
            </div>
            <div className="hero-card-body">
              {latest ? (
                <>
                  <span className="card-kicker">Latest lesson · Day {latest.number}</span>
                  <h2>{latest.title}</h2>
                  <p>{latest.topic}</p>
                  <Link className="text-link-light" to={lessonPath(latest)}>
                    Open this lesson <Icon name="arrow" />
                  </Link>
                </>
              ) : null}
            </div>
          </aside>
        </div>
        <div className="container">
          <ul className="hero-stats">
            <li><b>{publishedCount}</b><span>lessons published</span></li>
            <li><b>{TOTAL_DAYS}</b><span>day roadmap</span></li>
            <li><b>Free</b><span>for everyone</span></li>
            <li><b>0</b><span>accounts needed</span></li>
          </ul>
        </div>
      </section>

      {progress.started && resumeLesson ? (
        <section className="resume-wrap" aria-label="Continue learning">
          <div className="container">
            <div className="resume-strip">
              <div className="resume-copy">
                <span className="kicker">Pick up where you left off</span>
                <strong>Day {resumeLesson.number}: {resumeLesson.title}</strong>
              </div>
              <div className="resume-progress">
                <ProgressBar
                  percent={progress.percent}
                  label={`${progress.done} of ${progress.total} lessons complete`}
                />
                <small>{progress.done} of {progress.total} complete</small>
              </div>
              <Link className="btn btn-primary" to={lessonPath(resumeLesson)}>
                Resume <Icon name="arrow" />
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      <section className="band" aria-labelledby="featured-heading">
        <div className="container">
          <div className="band-head">
            <div>
              <span className="kicker">Start here</span>
              <h2 id="featured-heading">Start learning today</h2>
            </div>
            <Link className="section-link" to="/courses">
              Browse all courses <Icon name="arrow" />
            </Link>
          </div>
          {LIVE_COURSES.map((course) => (
            <CourseCard course={course} key={course.slug} />
          ))}
          <div className="band-head band-head-sub">
            <div>
              <span className="kicker">More on the way</span>
              <h2>Coming soon</h2>
            </div>
          </div>
          <div className="upcoming-grid">
            {upcomingCourses.slice(0, HOME_SOON).map((course) => (
              <UpcomingCard course={course} key={course.slug} />
            ))}
          </div>
          {upcomingCourses.length > HOME_SOON ? (
            <p className="section-more">
              <Link className="section-link" to="/courses">
                See all {upcomingCourses.length} courses coming soon <Icon name="arrow" />
              </Link>
            </p>
          ) : null}
        </div>
      </section>

      <section className="band band-soft" aria-labelledby="learn-heading">
        <div className="container">
          <div className="band-head">
            <div>
              <span className="kicker">What you'll learn</span>
              <h2 id="learn-heading">Six weeks, from fundamentals to distributed systems</h2>
            </div>
          </div>
          <div className="topic-grid">
            {weeks.map((week, index) => (
              <article className="topic-card" key={week.name}>
                <span className="topic-number">{String(index + 1).padStart(2, "0")}</span>
                <h3>{week.title}</h3>
                <p className="topic-range">{week.range} · {week.published.length} lessons</p>
                <ul>
                  {week.published.slice(0, 3).map((lesson) => (
                    <li key={lesson.id}>{lesson.topic}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band" aria-labelledby="how-heading">
        <div className="container">
          <div className="band-head">
            <div>
              <span className="kicker">How lessons work</span>
              <h2 id="how-heading">Short, visual and built for real life</h2>
            </div>
          </div>
          <ol className="step-grid">
            {steps.map((step, index) => (
              <li className="step-card" key={step.title}>
                <span className="step-icon"><Icon name={step.icon} /></span>
                <span className="step-index">Step {index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="band band-soft" aria-labelledby="creator-heading">
        <div className="container creator">
          <div className="creator-card">
            <span className="creator-avatar" aria-hidden="true">NP</span>
            <div>
              <span className="kicker">Your instructor</span>
              <h2 id="creator-heading">{COURSE.author}</h2>
              <p>
                One architecture decision a day, explained with one small story. Learn With
                Palla turns hard-won engineering lessons into clear, practical learning you
                can carry into your next design conversation.
              </p>
            </div>
          </div>
          <div className="newsletter-card">
            <Icon name="mail" />
            <h3>Architect's Notebook</h3>
            <p>Every Sunday, one note that ties the week's lessons into a story you can use at work.</p>
            <a className="btn btn-primary" href={newsletterUrl} target="_blank" rel="noopener noreferrer">
              Subscribe on LinkedIn <Icon name="external" />
            </a>
          </div>
        </div>
      </section>

      <section className="band" aria-labelledby="faq-heading">
        <div className="container faq">
          <div>
            <span className="kicker">Questions</span>
            <h2 id="faq-heading">Good to know before you start</h2>
            <div className="faq-cta">
              <p>Ready to begin? Day 1 is the best place to start.</p>
              <Link className="btn btn-primary" to={progress.resumePath}>
                {progress.started ? "Continue learning" : "Start learning free"} <Icon name="arrow" />
              </Link>
            </div>
          </div>
          <div className="faq-list">
            {faqs.map((item) => (
              <details key={item.q}>
                <summary>{item.q}<Icon name="chevron" /></summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
