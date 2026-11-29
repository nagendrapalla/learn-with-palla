import { Link } from "react-router-dom";
import { Icon } from "../components/Icons.jsx";
import { CourseArt } from "../components/CourseArt.jsx";
import { CourseTile } from "../components/CourseTile.jsx";
import { ProgressBar } from "../components/Course.jsx";
import { CATALOGUE, LIVE_COURSES, PATHS, lessonPath } from "../lib/curriculum.js";
import { useProgress } from "../lib/progress.js";
import { homeSeo } from "../lib/seo.js";
import { useSeo } from "../lib/useSeo.js";

const steps = [
  { icon: "book", title: "A little theory", text: "About 20% of each lesson: one idea, in plain words, with a picture where it helps. Just enough to know why the next task matters." },
  { icon: "play", title: "A lot of practice", text: "About 80%: you write the query, run the code and clean the data on your own computer. Exercises come with hints and worked solutions." },
  { icon: "target", title: "Build something you keep", text: "Every module ends with a project on realistic data, the kind of work you will show in an analyst interview." },
];

const faqs = [
  { q: "Is everything really free?", a: "Yes. Every lesson, exercise and project is free. There is nothing to buy and nothing to unlock." },
  { q: "Do I need an account?", a: "No. Your progress is saved in this browser on your own device, so clearing your browser data resets it." },
  { q: "Where should I start?", a: "Start with Analytics Foundations, then SQL and Python for AI, and follow the route in order. Already know some of it? Open the course for the part you need." },
  { q: "How much is practice and how much is theory?", a: "Every course aims for about 80% hands-on practice and 20% theory. A lesson never has more than a few minutes of explanation before a task." },
  { q: "What does Coming soon mean?", a: "The full roadmap of the course is public, so you can see where it is going. Lessons open one level at a time, after they are written and checked." },
  { q: "What about other roles?", a: "The whole site is focused on the data analyst role for now. The Roles page lists the roles that may follow." },
];

export default function Home() {
  useSeo(homeSeo());
  const progress = useProgress();
  const resume = progress.resume;
  const openLessons = LIVE_COURSES.reduce((sum, course) => sum + course.publishedCount, 0);
  const route = CATALOGUE;
  const heroArt = route.slice(0, 3);
  const analyst = PATHS.find((path) => path.id === "data-analyst");

  return (
    <main>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="pill">
              <i aria-hidden="true" /> Free · Hands-on · No sign-up
            </span>
            <h1>
              Become a data analyst, <em>by doing the work.</em>
            </h1>
            <p>
              Free, hands-on courses for the data analyst role: Excel, SQL, Python, Power BI and AI-assisted analytics.
              About 80% practice and 20% theory, on your own computer, with projects you keep.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-primary btn-lg" to="/courses">
                See the courses <Icon name="arrow" />
              </Link>
              <Link className="btn btn-outline-light btn-lg" to="/roles">
                Roles on the roadmap
              </Link>
            </div>
          </div>

          <div className="hero-stack" aria-hidden="true">
            {heroArt.map((course, index) => (
              <div className={`hero-art hero-art-${index + 1}`} key={course.slug}>
                <CourseArt course={course} label={false} />
              </div>
            ))}
          </div>
        </div>
        <div className="container">
          <ul className="hero-stats">
            <li><b>{LIVE_COURSES.length}</b><span>course open now</span></li>
            <li><b>{openLessons}</b><span>lessons and projects</span></li>
            <li><b>80%</b><span>hands-on practice</span></li>
            <li><b>0</b><span>accounts or fees</span></li>
          </ul>
        </div>
      </section>

      {progress.started && resume ? (
        <section className="resume-wrap" aria-label="Continue learning">
          <div className="container">
            <div className="resume-strip">
              <div className="resume-copy">
                <span className="kicker">Pick up where you left off · {progress.course.title}</span>
                <strong>{resume.title}</strong>
              </div>
              <div className="resume-progress">
                <ProgressBar percent={progress.percent} label={`${progress.done} of ${progress.total} lessons complete`} />
                <small>{progress.done} of {progress.total} complete</small>
              </div>
              <Link className="btn btn-primary" to={lessonPath(resume)}>
                Resume <Icon name="arrow" />
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      <section className="band" aria-labelledby="open-heading">
        <div className="container">
          <div className="band-head">
            <div>
              <span className="kicker">The data analyst route</span>
              <h2 id="open-heading">{(analyst?.steps || route).length} courses, in order</h2>
            </div>
            <Link className="section-link" to="/courses">
              Course details <Icon name="arrow" />
            </Link>
          </div>
          <div className="tile-grid">
            {(analyst?.steps || route).map((course) => (
              <CourseTile course={course} key={course.slug} />
            ))}
          </div>
        </div>
      </section>

      <section className="band band-soft" aria-labelledby="roles-heading">
        <div className="container">
          <div className="band-head">
            <div>
              <span className="kicker">What comes next</span>
              <h2 id="roles-heading">Other roles are only a plan for now</h2>
              <p className="band-lede">
                Everything here is built for the data analyst role first. The Roles page says which roles may follow, and nothing else is open until the analyst route is complete.
              </p>
            </div>
            <Link className="section-link" to="/roles">
              See the roles <Icon name="arrow" />
            </Link>
          </div>
        </div>
      </section>

      <section className="band" aria-labelledby="how-heading">
        <div className="container">
          <div className="band-head">
            <div>
              <span className="kicker">How it works</span>
              <h2 id="how-heading">80% doing, 20% reading</h2>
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

      <section className="band" aria-labelledby="creator-heading">
        <div className="container creator">
          <div className="creator-card">
            <span className="creator-avatar" aria-hidden="true">NP</span>
            <div>
              <span className="kicker">Your instructor</span>
              <h2 id="creator-heading">Nagendra Palla</h2>
              <p>
                I write every course on this site, with one aim: get you job-ready as a data analyst,
                in plain words, with practice you can run yourself. Questions or ideas? Come and say hello.
              </p>
              <div className="card-actions">
                <Link className="btn btn-primary" to="/about">About me <Icon name="arrow" /></Link>
                <Link className="text-link" to="/about#contact">Chat on WhatsApp</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="band band-soft" aria-labelledby="faq-heading">
        <div className="container faq">
          <div>
            <span className="kicker">Questions</span>
            <h2 id="faq-heading">Good to know before you start</h2>
            <div className="faq-cta">
              <p>Ready to begin? Open the first course and start practising.</p>
              <Link className="btn btn-primary" to="/courses">
                See the courses <Icon name="arrow" />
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
