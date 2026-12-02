import { Link } from "react-router-dom";
import { Icon } from "../components/Icons.jsx";
import { ToolsAndSkills, TOOLS_COUNT } from "../components/ToolsAndSkills.jsx";
import { LIVE_COURSES, PATHS } from "../lib/curriculum.js";
import { ANALYST_COURSES_PATH } from "../lib/roles.js";
import { analystHomeSeo } from "../lib/seo.js";
import { useSeo } from "../lib/useSeo.js";

// The rhythm of a one-hour lesson (docs/data-analyst-2027/README.md, section 3). Ten minutes of reading, fifty of doing.
const lessonSteps = [
  ["Understand", 5, "theory", "book", "One idea, one picture, and why an analyst needs it."],
  ["See it", 5, "theory", "play", "One worked example on a business dataset."],
  ["Do it", 25, "practice", "device", "Guided exercises on the same dataset."],
  ["Check with AI", 10, "practice", "spark", "Ask an AI assistant to review your own solution, then decide what to keep."],
  ["Challenge", 15, "practice", "target", "An independent task with checks you can run yourself."],
];
const lessonMinutes = lessonSteps.reduce((sum, step) => sum + step[1], 0);

// What the learner builds. The last one, the capstone, ties the others together.
const projects = [
  ["KPI tree and measurement plan", "Analytics Foundations", "Plan", "layers"],
  ["Sales performance workbook with a dashboard", "Analytics Foundations", "Dashboard", "device"],
  ["Cohort and retention analysis", "SQL for Data Analysts", "Analysis", "trend"],
  ["A/B test report", "Analytics Foundations", "Report", "book"],
  ["Executive dashboard with row-level security", "Power BI and Storytelling", "Dashboard", "device"],
  ["A churn prediction model and a retention playbook", "Advanced Analytics", "Model", "spark"],
  ["A safe text-to-SQL assistant", "AI-Powered Analytics", "AI tool", "link"],
];

const faqs = [
  { q: "Is everything really free?", a: "Yes. Every lesson, exercise and project is free. There is nothing to buy and nothing to unlock." },
  { q: "How is my progress saved?", a: "For now it is saved in this browser, on your own device, so clearing your browser data resets it." },
  { q: "Where should I start?", a: "Start with Analytics Foundations, then SQL and Python for AI, and follow the route in order. Already know some of it? Open the course for the part you need." },
  { q: "How much is practice and how much is theory?", a: "About 80% practice and 20% theory. A lesson never has more than a few minutes of explanation before a task." },
  { q: "What does Coming soon mean?", a: "The roadmap of the course is public, so you can see where it is going. Lessons open one level at a time, after they are written and checked." },
  { q: "Is there anything for other roles?", a: "Yes. The portal home lists every role. This page is the data analyst path; other roles open under their own addresses when ready." },
];

export default function Home() {
  useSeo(analystHomeSeo());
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
            <span className="lp-pill"><i aria-hidden="true" /> Free for life · Hands-on · Data analyst</span>
            <h1>Become a data analyst, <em>by doing the work.</em></h1>
            <p>
              One route, in the right order: Excel, SQL, Python, Power BI, forecasting and AI-assisted analytics.
              About 80% practice, 20% theory, and a portfolio at the end.
            </p>
            <div className="lp-actions">
              <Link className="btn btn-primary btn-lg" to={first ? first.path : ANALYST_COURSES_PATH}>
                {first ? `Start with ${first.title}` : "See the courses"} <Icon name="arrow" />
              </Link>
              <Link className="btn btn-outline-light btn-lg" to={ANALYST_COURSES_PATH}>See all courses</Link>
            </div>
          </div>

          <aside className="lp-route-card" aria-label="The route at a glance">
            <p className="lp-route-title">Your route</p>
            <ol>
              {stages.map((stage, index) => {
                const open = stage.steps.some((course) => course.status === "live");
                return (
                  <li key={stage.title}>
                    <Link to={ANALYST_COURSES_PATH}>
                      <span className={`lp-step${open ? " is-open" : ""}`}>{index + 1}</span>
                      <span className="lp-route-text">
                        <b>{stage.title}</b>
                        <span>{stage.steps.map((course) => course.shortTitle || course.title).join(" · ")}</span>
                      </span>
                      {open ? <em>Open</em> : null}
                    </Link>
                  </li>
                );
              })}
            </ol>
          </aside>
        </div>
      </section>

      <ToolsAndSkills />

      <section className="lp-section lp-white lp-numbers-section lp-geo lp-geo-rings" aria-labelledby="numbers-heading">
        <div className="container">
          <div className="lp-numbers-head">
            <span className="kicker">Our numbers</span>
            <h2 id="numbers-heading">The route <em>in numbers</em></h2>
            <p>Everything on this site is free, planned in order and built around work you do yourself.</p>
          </div>
          <ul className="lp-numbers">
            {[
              [totals.courses, "", "courses"],
              [stages.length, "", "stages in order"],
              [totals.lessons, "", "lessons planned"],
              [totals.projects, "", "projects to keep"],
              [TOOLS_COUNT, "", "tools you will use"],
              [80, "%", "hands-on practice"],
            ].map(([value, unit, label]) => (
              <li key={label}>
                <b>{value}<small>{unit}</small></b>
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="lp-section lp-soft lp-learn lp-geo lp-geo-diamonds" aria-labelledby="learn-heading">
        <div className="container">
          <div className="lp-numbers-head">
            <span className="kicker">How you learn</span>
            <h2 id="learn-heading"><span className="lp-h-theory">20% reading</span>, <span className="lp-h-practice">80% doing</span></h2>
            <p>Every lesson follows the same one-hour rhythm: a few minutes of explanation, then the rest of the time you work on real data.</p>
          </div>

          <div className="lp-hour" aria-hidden="true">
            <div className="lp-hour-labels">
              <span className="is-theory" style={{ flexGrow: 10 }}>20% theory</span>
              <span className="is-practice" style={{ flexGrow: 50 }}>80% practice</span>
            </div>
            <div className="lp-hour-bar">
              {lessonSteps.map(([name, minutes, kind]) => (
                <span className={kind === "practice" ? "is-practice" : "is-theory"} style={{ flexGrow: minutes }} key={name}>{minutes}<small>min</small></span>
              ))}
            </div>
          </div>

          <ol className="lp-steps">
            {lessonSteps.map(([name, minutes, kind, icon, text], index) => (
              <li className={kind === "practice" ? "is-practice" : "is-theory"} key={name}>
                <span className="lp-step-icon" aria-hidden="true"><Icon name={icon} /></span>
                <span className="lp-step-meta">Step {index + 1} · {minutes} min · {kind}</span>
                <b>{name}</b>
                <p>{text}</p>
              </li>
            ))}
          </ol>

          <p className="lp-learn-foot"><Icon name="check" /> Every module ends in a project you keep.</p>
        </div>
      </section>

      <section className="lp-section lp-geo lp-geo-squares" aria-labelledby="build-heading">
        <div className="container">
          <div className="lp-numbers-head">
            <span className="kicker">What you will build</span>
            <h2 id="build-heading">Eight projects. <em>One portfolio that speaks for you.</em></h2>
            <p>Every module ends in a project on realistic data. Seven stand on their own, and the capstone ties them together.</p>
          </div>
          <ol className="lp-htl">
            {[...projects, ["An end-to-end analytics capstone", "Portfolio and Job Prep", "Capstone"]].map(([name, course, kind], index) => (
              <li className={`${index % 2 === 0 ? "is-top" : "is-bottom"}${kind === "Capstone" ? " is-capstone" : ""}`} key={name}>
                <div className="lp-htl-label">
                  <span className="lp-htl-kind">{kind}</span>
                  <b>{name}</b>
                  <small>{course}</small>
                </div>
                <span className="lp-htl-stem" aria-hidden="true" />
                <span className="lp-htl-node" aria-hidden="true">{index + 1}</span>
              </li>
            ))}
          </ol>
          <div className="lp-capstone">
            <span className="lp-capstone-badge"><Icon name="check" /> Project 8 · Capstone</span>
            <h3>An end-to-end analytics capstone</h3>
            <p>A business question, cleaned data, SQL, an analysis, a dashboard, validated AI use and a recommendation. Every earlier project feeds into it.</p>
            <small>Portfolio and Job Prep</small>
          </div>
        </div>
      </section>

      <section className="lp-section lp-soft lp-geo lp-geo-triangles" aria-labelledby="faq-heading">
        <div className="container lp-split">
          <div className="lp-head">
            <span className="kicker">Questions</span>
            <h2 id="faq-heading">Good to know <em>before you start.</em></h2>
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
