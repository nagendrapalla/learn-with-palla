import { Link } from "react-router-dom";
import { Icon } from "../components/Icons.jsx";
import { ROLES, roleCoursesPath, COURSES_PATH } from "../lib/roles.js";
import { portalHomeSeo } from "../lib/seo.js";
import { useSeo } from "../lib/useSeo.js";

const stats = [
  { value: "Open", label: "access — every lesson and project" },
  { value: "Practice", label: "first — short reading, long doing" },
  { value: `${ROLES.length}`, label: "role paths on the map" },
];

const roleIcons = {
  analyst: "trend",
  "software-engineer": "device",
  "software-architect": "layers",
  "data-scientist": "spark",
  "data-engineer": "target",
};

const growthPoints = [
  "Paths ordered for the job you want — not a random video pile.",
  "Lessons end in work you run on your own machine.",
  "Projects, reviews and interview sets sit on the route.",
];

const faqs = [
  {
    q: "Do I need to pay or unlock anything?",
    a: "No. Lessons, exercises and projects are open to every learner. There is nothing to buy and nothing locked behind a plan.",
  },
  {
    q: "How should I start?",
    a: "Pick a role below or open Courses, then follow that role’s route in order. Skip a stage only when you already know it.",
  },
  {
    q: "Where is my progress saved?",
    a: "In this browser by default. Sign in with Google if you want the same progress on another device.",
  },
  {
    q: "Which roles are open today?",
    a: "Data analyst is open now. Other roles are listed as coming soon and unlock as their paths are ready.",
  },
];

function HeroArt() {
  return (
    <div className="portal-hero-art" aria-hidden="true">
      <div className="portal-hero-blob portal-hero-blob-a" />
      <div className="portal-hero-blob portal-hero-blob-b" />
      <div className="portal-hero-card">
        <div className="portal-hero-card-bar">
          <span />
          <span />
          <span />
        </div>
        <p className="portal-hero-card-kicker">Today&apos;s lesson</p>
        <p className="portal-hero-card-title">Turn a question into a metric you trust</p>
        <div className="portal-hero-card-track"><i /></div>
        <ul>
          <li className="is-done">Read the idea</li>
          <li className="is-now">Practice on sample data</li>
          <li>Ship a short insight memo</li>
        </ul>
      </div>
      <div className="portal-float portal-float-check">
        <Icon name="check" />
      </div>
      <div className="portal-float portal-float-spark">
        <Icon name="spark" />
      </div>
      <div className="portal-float portal-float-book">
        <Icon name="book" />
      </div>
    </div>
  );
}

function RoleExplore() {
  return (
    <div className="portal-role-grid">
      {ROLES.map((role) => {
        const live = role.status === "live";
        const body = (
          <>
            <span className={`portal-role-icon${live ? " is-live" : ""}`} aria-hidden="true">
              <Icon name={roleIcons[role.id] || "book"} />
            </span>
            <b>{role.title}</b>
            <span>{role.description}</span>
            <em>{live ? "View path" : "Coming soon"}</em>
          </>
        );
        if (!live) {
          return (
            <div className="portal-role-tile is-soon" key={role.id}>
              {body}
            </div>
          );
        }
        return (
          <Link className="portal-role-tile is-live" to={roleCoursesPath(role)} key={role.id}>
            {body}
          </Link>
        );
      })}
    </div>
  );
}

export default function PortalHome() {
  useSeo(portalHomeSeo());

  return (
    <main className="portal">
      <section className="portal-hero">
        <div className="container portal-hero-grid">
          <div className="portal-hero-copy">
            <span className="portal-tag">Practice-led learning</span>
            <h1>
              Become the professional in your chosen role
              <em> for free.</em>
            </h1>
            <p>
              Role-based paths with short lessons and serious practice — so you leave with skills you can run,
              not notes you forget.
            </p>
            <div className="portal-hero-actions">
              <Link className="btn btn-primary btn-lg" to={COURSES_PATH}>
                Start learning
              </Link>
              <a className="btn btn-lg portal-hero-secondary" href="#how-it-works">
                See how a lesson works <Icon name="arrow" />
              </a>
            </div>
          </div>
          <HeroArt />
        </div>
      </section>

      <section className="portal-about" aria-labelledby="about-heading">
        <div className="container">
          <h2 id="about-heading">
            We build a quiet, serious school for people who learn by doing — worldwide, and open on purpose.
          </h2>
          <ul className="portal-stats">
            {stats.map((item) => (
              <li key={item.label}>
                <strong>{item.value}</strong>
                <span>{item.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="portal-explore" aria-labelledby="explore-heading">
        <div className="container">
          <div className="portal-explore-head">
            <div>
              <span className="kicker">Explore paths</span>
              <h2 id="explore-heading">Choose the role you are becoming</h2>
              <p>No flat course catalogue. Open a live role to see its courses in order.</p>
            </div>
            <Link className="btn btn-outline" to={COURSES_PATH}>
              All roles <Icon name="arrow" />
            </Link>
          </div>
          <RoleExplore />
        </div>
      </section>

      <section className="portal-growth" id="how-it-works" aria-labelledby="growth-heading">
        <div className="container portal-growth-grid">
          <ol className="portal-lesson-flow" aria-hidden="true">
            <li>
              <span className="portal-lesson-num">1</span>
              <b>Read</b>
              <span>One idea, one example</span>
            </li>
            <li>
              <span className="portal-lesson-num">2</span>
              <b>Practise</b>
              <span>On your own machine</span>
            </li>
            <li>
              <span className="portal-lesson-num">3</span>
              <b>Keep</b>
              <span>A project you can show</span>
            </li>
          </ol>
          <div className="portal-growth-copy">
            <span className="kicker">How a lesson works</span>
            <h2 id="growth-heading">Written lessons. Real practice. No video pile.</h2>
            <p>
              Everything is text and guided work you run yourself — short reading, then exercises and projects
              on the same tools you will use on the job.
            </p>
            <ul>
              {growthPoints.map((point) => (
                <li key={point}>
                  <Icon name="check" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <Link className="btn btn-primary" to={COURSES_PATH}>
              Browse by role
            </Link>
          </div>
        </div>
      </section>

      <section className="portal-trust" aria-labelledby="trust-heading">
        <div className="container portal-trust-grid">
          <div>
            <span className="kicker">Why learners stay</span>
            <h2 id="trust-heading">Built to be useful. Kept open so it stays useful.</h2>
          </div>
          <blockquote>
            <p>
              “I did not need another watch-list. I needed a path I could finish — with practice I could run
              on my own laptop.”
            </p>
            <footer>
              <span className="portal-trust-avatar" aria-hidden="true">
                <Icon name="user" />
              </span>
              <div>
                <strong>A working learner</strong>
                <span>Data analyst path</span>
              </div>
            </footer>
          </blockquote>
        </div>
      </section>

      <section className="portal-faq" aria-labelledby="faq-heading">
        <div className="container portal-faq-grid">
          <div>
            <span className="kicker">FAQ</span>
            <h2 id="faq-heading">Questions, answered plainly</h2>
          </div>
          <div className="faq-list">
            {faqs.map((item) => (
              <details key={item.q}>
                <summary>
                  {item.q}
                  <Icon name="chevron" />
                </summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="portal-dual" aria-label="Next steps">
        <div className="container portal-dual-grid">
          <div className="portal-dual-card is-navy">
            <h3>Want to support the school?</h3>
            <p>Hosting and writing take work. Support is optional — every path stays open either way.</p>
            <Link className="btn btn-primary" to="/about#support">
              Support the site
            </Link>
          </div>
          <div className="portal-dual-card is-amber">
            <h3>Ready to learn here?</h3>
            <p>Pick a role, open the first course on that path, and finish something today.</p>
            <Link className="btn btn-navy" to={COURSES_PATH}>
              Begin your path <Icon name="arrow" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
