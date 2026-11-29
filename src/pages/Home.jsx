import { Link } from "react-router-dom";
import { Icon } from "../components/Icons.jsx";
import { CourseArt } from "../components/CourseArt.jsx";
import { CourseTile } from "../components/CourseTile.jsx";
import { ProgressBar } from "../components/Course.jsx";
import { CATALOGUE, LIVE_COURSES, getCourseMeta, lessonPath, newsletterUrl, upcomingCourses } from "../lib/curriculum.js";
import { TOPICS, coursesIn } from "../lib/topics.js";
import { useProgress } from "../lib/progress.js";
import { homeSeo } from "../lib/seo.js";
import { useSeo } from "../lib/useSeo.js";

// The home page shows the first few upcoming courses. The Courses page lists them all.
const HOME_SOON = 8;

// The AI path, in the order a learner takes it, grouped by what each group is for.
const AI_PATH = [
  ["Understand models", ["generative-ai-fundamentals", "large-language-models"]],
  ["Work with models", ["prompt-engineering", "context-engineering", "memory-engineering"]],
  ["Build with models", ["rag-knowledge-engineering", "tool-engineering-mcp", "llm-application-engineering", "multimodal-ai"]],
  ["Agents and workflows", ["ai-agents", "harness-engineering", "ai-workflow-orchestration"]],
  ["Trust and operate", ["evaluation-engineering", "ai-security-governance", "llmops-observability", "model-selection-cost"]],
  ["Design the whole system", ["architecting-ai-systems"]],
];
const ROLES = [
  ["ai-for-backend-engineers", "Backend and full stack"],
  ["ai-for-data-analysts", "Data analyst"],
  ["ai-for-data-engineers", "Data engineer"],
  ["ai-for-data-scientists", "Data scientist"],
];

const steps = [
  { icon: "book", title: "Learn in short lessons", text: "Each lesson covers one idea, with a clear explanation, a diagram where it helps, and a small example. You can finish one in a sitting." },
  { icon: "play", title: "Practise for real", text: "Run the code on your own computer, fix broken examples and answer questions. The exercises come with hints and worked solutions." },
  { icon: "target", title: "Build and check yourself", text: "Every module ends with a review and a project. Interview questions at the end of each module help you explain what you learned." },
];

const faqs = [
  { q: "Is everything really free?", a: "Yes. Every lesson, exercise and project is free. There is nothing to buy and nothing to unlock." },
  { q: "Do I need an account?", a: "No. Your progress is saved in this browser on your own device, so clearing your browser data resets it." },
  { q: "Where should I start?", a: "New to programming: start with Python. Already code and want to move into AI: follow the AI path, beginning with Generative AI and LLM Fundamentals. Want to design better systems: take the Software Architecture course." },
  { q: "How do you make sure the examples work?", a: "Code in the Python, Java and JavaScript courses is run automatically, and the output shown in a lesson comes from a real run. A lesson never shows output that was not produced." },
  { q: "What does Coming soon mean?", a: "The full roadmap of the course is public, so you can see where it is going. Lessons open one level at a time, after they are written and checked." },
  { q: "Who is this for?", a: "Students, working engineers, analysts and anyone who wants to build with software and AI. Each course says what it assumes, so you can find your starting point." },
];

export default function Home() {
  useSeo(homeSeo());
  const progress = useProgress();
  const resume = progress.resume;
  const openLessons = LIVE_COURSES.reduce((sum, course) => sum + course.publishedCount, 0);
  const soon = upcomingCourses.length;
  const topics = TOPICS.map((topic) => ({ ...topic, count: coursesIn(topic).length, live: coursesIn(topic).filter((c) => c.status === "live").length }));
  const heroArt = ["python", "ai-agents", "software-architecture"].map((slug) => getCourseMeta(slug)).filter(Boolean);
  const upcoming = CATALOGUE.filter((course) => course.status === "soon").slice(0, HOME_SOON);
  const byId = (slug) => getCourseMeta(slug);

  return (
    <main>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="pill">
              <i aria-hidden="true" /> Free · Hands-on · No sign-up
            </span>
            <h1>
              Learn software and AI, <em>from first principles to production.</em>
            </h1>
            <p>
              Free courses in programming, software architecture and AI engineering. Short lessons,
              code you run on your own computer, and projects you keep. Start anywhere, go as deep as you like.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-primary btn-lg" to="/courses">
                Browse all courses <Icon name="arrow" />
              </Link>
              <a className="btn btn-outline-light btn-lg" href="#ai-path">
                Explore the AI path
              </a>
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
            <li><b>{LIVE_COURSES.length}</b><span>courses open now</span></li>
            <li><b>{openLessons}</b><span>lessons and projects</span></li>
            <li><b>{soon}</b><span>more on the roadmap</span></li>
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
              <span className="kicker">Open now</span>
              <h2 id="open-heading">Start learning today</h2>
            </div>
            <Link className="section-link" to="/courses">
              All courses and learning paths <Icon name="arrow" />
            </Link>
          </div>
          <div className="tile-grid">
            {LIVE_COURSES.map((course) => (
              <CourseTile course={course} key={course.slug} />
            ))}
          </div>
        </div>
      </section>

      <section className="band band-soft" aria-labelledby="topics-heading">
        <div className="container">
          <div className="band-head">
            <div>
              <span className="kicker">Explore by topic</span>
              <h2 id="topics-heading">Pick the path that fits your goal</h2>
            </div>
          </div>
          <div className="topic-tiles">
            {topics.map((topic) => (
              <Link className={`topic-tile topic-${topic.key}`} to={`/courses?topic=${topic.key}`} key={topic.key}>
                <span className="topic-tile-count">{topic.live} open · {topic.count} courses</span>
                <h3>{topic.label}</h3>
                <p>{topic.blurb}</p>
                <span className="topic-tile-go">See courses <Icon name="arrow" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="band ai-band" id="ai-path" aria-labelledby="ai-heading">
        <div className="container">
          <div className="band-head">
            <div>
              <span className="kicker">Learn AI in 2027</span>
              <h2 id="ai-heading">A complete path into AI engineering</h2>
              <p className="band-lede">
                Seventeen courses take you from how models work to designing production AI systems.
                Then choose the track for your role. Every course has a public roadmap, and they open one at a time.
              </p>
            </div>
          </div>
          <ol className="ai-path">
            {AI_PATH.map(([title, slugs], index) => (
              <li className="ai-step" key={title}>
                <span className="ai-step-no">{String(index + 1).padStart(2, "0")}</span>
                <h3>{title}</h3>
                <ul>
                  {slugs.map((slug) => byId(slug) && (
                    <li key={slug}>
                      <Link to={byId(slug).path}>{byId(slug).shortTitle || byId(slug).title}</Link>
                      {byId(slug).status === "live" ? <span className="mini-badge live">Open</span> : <span className="mini-badge">Soon</span>}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          <h3 className="roles-title">Then choose your role</h3>
          <div className="role-grid">
            {ROLES.map(([slug, label]) => {
              const course = byId(slug);
              return course ? (
                <Link className="role-card" to={course.path} key={slug}>
                  <div className="role-art"><CourseArt course={course} label={false} /></div>
                  <div className="role-body">
                    <span className="kicker">{label}</span>
                    <strong>{course.title}</strong>
                    <span className="tile-link">See the roadmap <Icon name="arrow" /></span>
                  </div>
                </Link>
              ) : null;
            })}
          </div>
        </div>
      </section>

      <section className="band" aria-labelledby="soon-heading">
        <div className="container">
          <div className="band-head">
            <div>
              <span className="kicker">On the roadmap</span>
              <h2 id="soon-heading">Coming soon</h2>
            </div>
            <Link className="section-link" to="/courses">
              See all {soon} <Icon name="arrow" />
            </Link>
          </div>
          <div className="tile-grid">
            {upcoming.map((course) => (
              <CourseTile course={course} key={course.slug} />
            ))}
          </div>
        </div>
      </section>

      <section className="band band-soft" aria-labelledby="how-heading">
        <div className="container">
          <div className="band-head">
            <div>
              <span className="kicker">How it works</span>
              <h2 id="how-heading">Short lessons, real practice</h2>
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
                I write every course on this site, with one aim: teach software and AI in order,
                in plain words, with practice you can run yourself. Questions or ideas for a new topic? Come and say hello.
              </p>
              <div className="card-actions">
                <Link className="btn btn-primary" to="/about">About me <Icon name="arrow" /></Link>
                <Link className="text-link" to="/about#contact">Chat on WhatsApp</Link>
              </div>
            </div>
          </div>
          <div className="newsletter-card">
            <Icon name="mail" />
            <h3>Architect's Notebook</h3>
            <p>A weekly newsletter on software architecture, from the Software Architecture course.</p>
            <a className="btn btn-primary" href={newsletterUrl} target="_blank" rel="noopener noreferrer">
              Subscribe on LinkedIn <Icon name="external" />
            </a>
          </div>
        </div>
      </section>

      <section className="band band-soft" aria-labelledby="faq-heading">
        <div className="container faq">
          <div>
            <span className="kicker">Questions</span>
            <h2 id="faq-heading">Good to know before you start</h2>
            <div className="faq-cta">
              <p>Ready to begin? Pick a course and open the first lesson.</p>
              <Link className="btn btn-primary" to="/courses">
                Browse all courses <Icon name="arrow" />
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
