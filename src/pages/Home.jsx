import { Link } from "react-router-dom";
import { Icon } from "../components/Icons.jsx";
import { LIVE_COURSES, PATHS } from "../lib/curriculum.js";
import { BRANDS } from "../lib/brandIcons.js";
import { homeSeo } from "../lib/seo.js";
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

// Shown as a strip under the numbers, in place of an empty band. Tools carry their own logo in the logo's own colours.
const tools = [
  { label: "Excel", logos: ["Excel"] },
  { label: "Google Sheets", logos: ["Google Sheets"] },
  { label: "SQL", logos: ["SQL"] },
  { label: "Python", logos: ["Python"] },
  { label: "NumPy", logos: ["NumPy"] },
  { label: "Pandas", logos: ["Pandas"] },
  { label: "Jupyter", logos: ["Jupyter"] },
  { label: "scikit-learn", logos: ["scikit-learn"] },
  { label: "Power BI", logos: ["Power BI"] },
  { label: "dbt", logos: ["dbt"] },
  { label: "Git", logos: ["Git"] },
  { label: "GitHub", logos: ["GitHub"] },
];

// Skills have no logo, so each gets a simple drawing, in a colour of its own (picked once, not at random on every visit).
const SKILL_COLORS = { Statistics: "#2563EB", "A/B testing": "#DB2777", Forecasting: "#059669", "Causal inference": "#7C3AED", Prompting: "#D97706", Validation: "#0891B2", "AI agents": "#E11D48", Storytelling: "#65A30D" };
const SKILL_ICONS = {
  Statistics: <><rect x="3" y="12" width="4.5" height="8" rx="1" /><rect x="9.8" y="4" width="4.5" height="16" rx="1" /><rect x="16.5" y="9" width="4.5" height="11" rx="1" /></>,
  "A/B testing": <><rect x="2.5" y="5" width="8.5" height="14" rx="2" /><rect x="13" y="5" width="8.5" height="14" rx="2" /><path d="M5 15l1.7-6 1.7 6M5.6 13.2h2.2M15.6 9v6M15.6 9h1.6a1.4 1.4 0 0 1 0 2.8h-1.6M15.6 11.8h1.9a1.5 1.5 0 0 1 0 3h-1.9" /></>,
  Forecasting: <><path d="M3 17l5-5 4 3 8-9" /><path d="M15 6h5v5" /></>,
  "Causal inference": <><circle cx="5" cy="7" r="2.5" /><circle cx="19" cy="7" r="2.5" /><circle cx="12" cy="18" r="2.5" /><path d="M7.5 7h9M6.4 9.3l4.2 6.4M17.6 9.3l-4.2 6.4" /></>,
  Prompting: <><rect x="3" y="4" width="18" height="13" rx="3" /><path d="M8 20l3-3M8 8.5l3 2-3 2M13 12.5h4" /></>,
  Validation: <><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z" /><path d="M9 12l2 2 4-4" /></>,
  "AI agents": <><rect x="5" y="8" width="14" height="10" rx="3" /><circle cx="9.5" cy="13" r="1.2" /><circle cx="14.5" cy="13" r="1.2" /><path d="M12 8V5M10 5h4M5 13H3M21 13h-2" /></>,
  Storytelling: <><path d="M12 6c-2-2-5-2-8-1v13c3-1 6-1 8 1 2-2 5-2 8-1V5c-3-1-6-1-8 1zM12 6v13" /></>,
};
const skills = Object.keys(SKILL_ICONS);

const faqs = [
  { q: "Is everything really free?", a: "Yes. Every lesson, exercise and project is free. There is nothing to buy and nothing to unlock." },
  { q: "How is my progress saved?", a: "For now it is saved in this browser, on your own device, so clearing your browser data resets it." },
  { q: "Where should I start?", a: "Start with Analytics Foundations, then SQL and Python for AI, and follow the route in order. Already know some of it? Open the course for the part you need." },
  { q: "How much is practice and how much is theory?", a: "About 80% practice and 20% theory. A lesson never has more than a few minutes of explanation before a task." },
  { q: "What does Coming soon mean?", a: "The roadmap of the course is public, so you can see where it is going. Lessons open one level at a time, after they are written and checked." },
  { q: "Is there anything for other roles?", a: "Not yet. The whole site is focused on the data analyst role for now." },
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
              <Link className="btn btn-outline-light btn-lg" to="/courses">See all courses</Link>
            </div>
          </div>

          <aside className="lp-route-card" aria-label="The route at a glance">
            <p className="lp-route-title">Your route</p>
            <ol>
              {stages.map((stage, index) => {
                const open = stage.steps.some((course) => course.status === "live");
                return (
                  <li key={stage.title}>
                    <Link to="/courses">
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

      <section className="lp-section lp-tools-section lp-geo lp-geo-dots" aria-label="Tools and skills">
        <div className="container">
          <div className="lp-tools">
            <div>
              <p>Tools you will use</p>
              <ul className="lp-tools-brand">
                {tools.map((tool) => (
                  <li key={tool.label}>
                    {tool.logos.map((logo) => (
                      <svg className="lp-logo" viewBox="0 0 24 24" aria-hidden="true" key={logo}><path fill={BRANDS[logo].hex} d={BRANDS[logo].d} /></svg>
                    ))}
                    {tool.label}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p>Skills you finish with</p>
              <ul>
                {skills.map((skill) => (
                  <li key={skill}>
                    <svg className="lp-skill-icon" viewBox="0 0 24 24" aria-hidden="true" style={{ stroke: SKILL_COLORS[skill] }}>{SKILL_ICONS[skill]}</svg>
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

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
              [tools.length, "", "tools you will use"],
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
    </main>
  );
}
