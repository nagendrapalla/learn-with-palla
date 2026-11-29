import { Link } from "react-router-dom";
import { Icon } from "../components/Icons.jsx";
import { CourseArt } from "../components/CourseArt.jsx";
import { ProgressBar } from "../components/Course.jsx";
import { LIVE_COURSES, PATHS, lessonPath } from "../lib/curriculum.js";
import { useProgress } from "../lib/progress.js";
import { homeSeo } from "../lib/seo.js";
import { useSeo } from "../lib/useSeo.js";

// What each stage of the route is for.
const STAGE_NOTES = {
  Foundations: "Think like an analyst, query data with SQL and write the Python you need.",
  "Core tools": "Clean and explore data with Pandas, then build dashboards and tell the story.",
  Specialise: "Answer causal and forecasting questions, and speak the language of a business function.",
  "With AI": "Prompt well, validate every result, and automate the routine work with AI you can trust.",
  "Get hired": "Turn what you built into a portfolio, a position and an offer.",
};

const learn = [
  ["A little theory", "About 20% of each lesson: one idea in plain words, then straight to the task."],
  ["A lot of practice", "About 80%: you write the query, run the code and clean the data on your own computer."],
  ["Proof you keep", "Every module ends with a project on realistic data, ready for your portfolio."],
];

const projects = [
  ["KPI tree and measurement plan", "Analytics Foundations"],
  ["Sales performance workbook with a dashboard", "Analytics Foundations"],
  ["Cohort and retention analysis", "SQL for Data Analysts"],
  ["A/B test report", "Analytics Foundations"],
  ["Executive dashboard with row-level security", "Power BI and Storytelling"],
  ["A churn prediction model and a retention playbook", "Advanced Analytics"],
  ["A safe text-to-SQL assistant", "AI-Powered Analytics"],
  ["An end-to-end analytics capstone", "Portfolio and Job Prep"],
];

const skills = ["Excel", "SQL", "Python", "Pandas", "Power BI", "Statistics", "A/B testing", "Forecasting", "Causal inference", "scikit-learn", "dbt", "Prompting", "Validation", "AI agents", "Git and GitHub", "Storytelling"];

const faqs = [
  { q: "Is everything really free?", a: "Yes. Every lesson, exercise and project is free. There is nothing to buy and nothing to unlock." },
  { q: "Do I need an account?", a: "No. Your progress is saved in this browser on your own device, so clearing your browser data resets it." },
  { q: "Where should I start?", a: "Start with Analytics Foundations, then SQL and Python for AI, and follow the route in order. Already know some of it? Open the course for the part you need." },
  { q: "How much is practice and how much is theory?", a: "About 80% practice and 20% theory. A lesson never has more than a few minutes of explanation before a task." },
  { q: "What does Coming soon mean?", a: "The roadmap of the course is public, so you can see where it is going. Lessons open one level at a time, after they are written and checked." },
  { q: "What about other roles?", a: "The whole site is focused on the data analyst role for now. The Roles page lists the roles that may follow." },
];

function CourseCard({ course }) {
  const live = course.status === "live";
  const progress = useProgress(course.slug);
  const to = live && progress.started ? progress.resumePath : course.path;
  return (
    <Link className={`lp-course${live ? " is-open" : ""}`} to={to}>
      <span className="lp-course-art" aria-hidden="true"><CourseArt course={course} label={false} /></span>
      <span className="lp-course-body">
        <span className={`lp-tag ${live ? "is-open" : ""}`}>{live ? (progress.started ? `${progress.percent}% done` : "Open now") : "Coming soon"}</span>
        <b>{course.title}</b>
        <span>{course.lede || course.description}</span>
        <small>{[course.totalLessons ? `${course.totalLessons} lessons` : null, course.totalProjects ? `${course.totalProjects} ${course.totalProjects === 1 ? "project" : "projects"}` : null].filter(Boolean).join(" · ")}</small>
      </span>
    </Link>
  );
}

export default function Home() {
  useSeo(homeSeo());
  const progress = useProgress();
  const resume = progress.resume;
  const analyst = PATHS.find((path) => path.id === "data-analyst");
  const route = analyst?.steps || [];
  const stages = analyst?.stages || [];
  const first = LIVE_COURSES[0];
  const totals = {
    courses: route.length,
    lessons: route.reduce((sum, course) => sum + (course.totalLessons || 0), 0),
    projects: route.reduce((sum, course) => sum + (course.totalProjects || 0), 0),
  };

  return (
    <main className="lp">
      <section className="lp-hero">
        <div className="container lp-hero-grid">
          <div className="lp-hero-copy">
            <span className="lp-pill"><i aria-hidden="true" /> Free · Hands-on · No sign-up</span>
            <h1>Become a data analyst, <em>by doing the work.</em></h1>
            <p>
              One route, in the right order: Excel, SQL, Python, Power BI, forecasting and AI-assisted analytics.
              About 80% practice, 20% theory, and a portfolio at the end.
            </p>
            <div className="lp-actions">
              <Link className="btn btn-primary btn-lg" to={first ? first.path : "/courses"}>
                {first ? `Start with ${first.title}` : "See the courses"} <Icon name="arrow" />
              </Link>
              <a className="btn btn-outline-light btn-lg" href="#route">See the full route</a>
            </div>
            <ul className="lp-checks">
              <li><Icon name="check" /> {totals.courses} courses, in the order to learn them</li>
              <li><Icon name="check" /> Projects on realistic data in every module</li>
              <li><Icon name="check" /> AI used the way a careful analyst uses it</li>
            </ul>
          </div>

          <aside className="lp-route-card" aria-label="The route at a glance">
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

      <section className="lp-stats-wrap" aria-label="At a glance">
        <div className="container">
          <ul className="lp-stats">
            <li><b>{totals.courses}</b><span>courses</span></li>
            <li><b>{totals.lessons}</b><span>lessons planned</span></li>
            <li><b>{totals.projects}</b><span>projects to keep</span></li>
            <li><b>80%</b><span>hands-on practice</span></li>
          </ul>
        </div>
      </section>

      {progress.started && resume ? (
        <section className="container lp-resume" aria-label="Continue learning">
          <div>
            <span className="kicker">Pick up where you left off · {progress.course.title}</span>
            <strong>{resume.title}</strong>
          </div>
          <ProgressBar percent={progress.percent} label={`${progress.done} of ${progress.total} lessons complete`} />
          <Link className="btn btn-primary" to={lessonPath(resume)}>Resume <Icon name="arrow" /></Link>
        </section>
      ) : null}

      <section className="lp-section" id="route" aria-labelledby="route-heading">
        <div className="container">
          <div className="lp-head">
            <span className="kicker">The route</span>
            <h2 id="route-heading">{totals.courses} courses, five stages.</h2>
            <p>Take them in order. Each one builds on the last, and nothing is taught twice.</p>
          </div>
          <div className="lp-stages">
            {stages.map((stage, index) => (
              <div className="lp-stage" key={stage.title}>
                <div className="lp-stage-head">
                  <span className="lp-step">{index + 1}</span>
                  <h3>{stage.title}</h3>
                  <p>{STAGE_NOTES[stage.title]}</p>
                </div>
                <div className="lp-stage-cards">
                  {stage.steps.map((course) => <CourseCard course={course} key={course.slug} />)}
                </div>
              </div>
            ))}
          </div>
          <p className="lp-more"><Link className="section-link" to="/courses">Course details <Icon name="arrow" /></Link></p>
        </div>
      </section>

      <section className="lp-section lp-soft" aria-labelledby="learn-heading">
        <div className="container lp-split">
          <div className="lp-head">
            <span className="kicker">How you learn</span>
            <h2 id="learn-heading">80% doing, 20% reading.</h2>
            <div className="lp-bar" role="img" aria-label="80 percent practice, 20 percent theory">
              <span style={{ width: "80%" }}>Practice 80%</span>
              <span style={{ width: "20%" }}>Theory</span>
            </div>
          </div>
          <ol className="lp-learn">
            {learn.map(([title, text], index) => (
              <li key={title}><span>{index + 1}</span><div><b>{title}</b><p>{text}</p></div></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="lp-section" aria-labelledby="build-heading">
        <div className="container">
          <div className="lp-head">
            <span className="kicker">What you will build</span>
            <h2 id="build-heading">Work you can show an employer.</h2>
          </div>
          <ul className="lp-projects">
            {projects.map(([name, course], index) => (
              <li key={name}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <b>{name}</b>
                <small>{course}</small>
              </li>
            ))}
          </ul>
          <ul className="lp-skills" aria-label="Skills you finish with">
            {skills.map((skill) => <li key={skill}>{skill}</li>)}
          </ul>
        </div>
      </section>

      <section className="lp-section lp-soft" aria-labelledby="faq-heading">
        <div className="container lp-split">
          <div className="lp-head">
            <span className="kicker">Questions</span>
            <h2 id="faq-heading">Good to know before you start.</h2>
            <p className="lp-by">Written by <Link to="/about">Nagendra Palla</Link>.</p>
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

      <section className="lp-cta" aria-labelledby="cta-heading">
        <div className="container lp-cta-inner">
          <h2 id="cta-heading">Ready to start?</h2>
          <p>Open the first course and write your first line of Python today.</p>
          <div className="lp-actions">
            <Link className="btn btn-primary btn-lg" to={first ? first.path : "/courses"}>
              {first ? `Start with ${first.title}` : "See the courses"} <Icon name="arrow" />
            </Link>
            <Link className="btn btn-outline-light btn-lg" to="/courses">All courses</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
