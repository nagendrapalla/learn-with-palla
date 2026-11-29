import { Link } from "react-router-dom";
import { Icon } from "../components/Icons.jsx";
import { LIVE_COURSES, PATHS } from "../lib/curriculum.js";
import { homeSeo } from "../lib/seo.js";
import { useSeo } from "../lib/useSeo.js";

// One drawing for each stage of the route: navy lines with amber fills.
const STAGE_ICONS = [
  <svg viewBox="0 0 64 64" key="1"><path d="M12 52V12M12 52h42" /><rect x="20" y="34" width="9" height="18" className="fill" /><rect x="34" y="24" width="9" height="28" /><rect x="48" y="14" width="9" height="38" className="fill" /></svg>,
  <svg viewBox="0 0 64 64" key="2"><ellipse cx="32" cy="16" rx="20" ry="8" className="fill" /><path d="M12 16v16c0 4.4 9 8 20 8s20-3.6 20-8V16M12 32v16c0 4.4 9 8 20 8s20-3.6 20-8V32" /></svg>,
  <svg viewBox="0 0 64 64" key="3"><circle cx="32" cy="32" r="22" /><circle cx="32" cy="32" r="13" /><circle cx="32" cy="32" r="4" className="fill" /><path d="M32 6v10M32 48v10M6 32h10M48 32h10" /></svg>,
  <svg viewBox="0 0 64 64" key="4"><path d="M30 8l6 18 18 6-18 6-6 18-6-18-18-6 18-6z" className="fill" /><path d="M52 8v10M47 13h10M12 46v8M8 50h8" /></svg>,
  <svg viewBox="0 0 64 64" key="5"><rect x="8" y="22" width="48" height="32" rx="5" /><path d="M23 22v-7a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v7M8 37h48" /><rect x="27" y="33" width="10" height="9" rx="2" className="fill" /></svg>,
];

// The rhythm of a one-hour lesson (docs/data-analyst-2027/README.md, section 3). Ten minutes of reading, fifty of doing.
const lessonSteps = [
  ["Understand", 5, "theory", "One idea, one picture, and why an analyst needs it."],
  ["See it", 5, "theory", "One worked example on a business dataset."],
  ["Do it", 25, "practice", "Guided exercises on the same dataset."],
  ["Check with AI", 10, "practice", "Ask an AI assistant to review your own solution, then decide what to keep."],
  ["Challenge", 15, "practice", "An independent task with checks you can run yourself."],
];
const lessonMinutes = lessonSteps.reduce((sum, step) => sum + step[1], 0);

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
  { q: "How is my progress saved?", a: "For now it is saved in this browser, on your own device, so clearing your browser data resets it." },
  { q: "Where should I start?", a: "Start with Analytics Foundations, then SQL and Python for AI, and follow the route in order. Already know some of it? Open the course for the part you need." },
  { q: "How much is practice and how much is theory?", a: "About 80% practice and 20% theory. A lesson never has more than a few minutes of explanation before a task." },
  { q: "What does Coming soon mean?", a: "The roadmap of the course is public, so you can see where it is going. Lessons open one level at a time, after they are written and checked." },
  { q: "What about other roles?", a: "The whole site is focused on the data analyst role for now. The Roles page lists the roles that may follow." },
];

export default function Home() {
  useSeo(homeSeo());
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
            <span className="lp-pill"><i aria-hidden="true" /> Free for life · Hands-on</span>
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

      <section className="lp-section" id="route" aria-labelledby="route-heading">
        <div className="container">
          <div className="lp-banner-wrap">
            <h2 className="lp-banner" id="route-heading">Data Analyst Roadmap: Learn It in Five Stages</h2>
          </div>
          <p className="lp-flow-lede">{totals.courses} courses, in the order to take them. Each one builds on the last, and nothing is taught twice.</p>

          <ol className="lp-flow">
            {stages.map((stage, index) => {
              const open = stage.steps.some((course) => course.status === "live");
              return (
                <li className="lp-flow-item" data-side={index % 2 === 0 ? "top" : "bottom"} key={stage.title}>
                  <div className="lp-flow-label">
                    <h3><span>{index + 1}.</span> {stage.title}{open ? <em>Open now</em> : null}</h3>
                    <ul>
                      {stage.steps.map((course) => <li key={course.slug}>{course.shortTitle || course.title}</li>)}
                    </ul>
                  </div>
                  <span className="lp-flow-stem" aria-hidden="true" />
                  <span className="lp-flow-bubble" aria-hidden="true">{STAGE_ICONS[index]}</span>
                </li>
              );
            })}
          </ol>

          <p className="lp-more lp-more-center">
            <Link className="btn btn-primary btn-lg" to="/courses">See course details <Icon name="arrow" /></Link>
          </p>
        </div>
      </section>

      <section className="lp-section lp-soft" aria-labelledby="learn-heading">
        <div className="container lp-learn-grid">
          <div className="lp-learn-intro">
            <span className="kicker">How you learn</span>
            <h2 id="learn-heading">80% doing, <em>20% reading.</em></h2>
            <p>
              Every lesson follows the same one-hour rhythm: a few minutes of explanation, then the rest of the time you
              work on real data. Each module ends in a project you keep.
            </p>
            <div className="lp-donut" role="img" aria-label="Eighty percent practice, twenty percent theory">
              <div><b>80%</b><span>practice</span></div>
            </div>
            <ul className="lp-keys" aria-hidden="true">
              <li><i className="is-practice" /> Practice: writing, running, checking</li>
              <li><i className="is-theory" /> Theory: short and to the point</li>
            </ul>
          </div>

          <div className="lp-lesson">
            <p className="lp-lesson-title">A one-hour lesson</p>
            <div className="lp-lessonbar" aria-hidden="true">
              {lessonSteps.map(([name, minutes, kind]) => (
                <span className={kind === "practice" ? "is-practice" : "is-theory"} style={{ flexGrow: minutes }} key={name}>{minutes}</span>
              ))}
            </div>
            <ol className="lp-lesson-steps">
              {lessonSteps.map(([name, minutes, kind, text]) => (
                <li key={name}>
                  <i className={kind === "practice" ? "is-practice" : "is-theory"} aria-hidden="true" />
                  <div>
                    <b>{name} <small>{minutes} min · {kind}</small></b>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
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
