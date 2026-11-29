import { Link } from "react-router-dom";
import { Icon } from "../components/Icons.jsx";
import { CourseList } from "../components/CourseList.jsx";
import { CourseArt } from "../components/CourseArt.jsx";
import { ProgressBar } from "../components/Course.jsx";
import { LIVE_COURSES, PATHS, lessonPath } from "../lib/curriculum.js";
import { useProgress } from "../lib/progress.js";
import { homeSeo } from "../lib/seo.js";
import { useSeo } from "../lib/useSeo.js";

const how = [
  ["Learn a little", "About 20% of every lesson. One idea, in plain words, then straight to the task."],
  ["Practise a lot", "About 80%. You write the query, run the code and clean the data on your own computer."],
  ["Keep the proof", "Every module ends in a project on realistic data, ready for your portfolio."],
];

const finish = [
  ["A portfolio", "Documented projects and an end-to-end capstone you can show an employer."],
  ["A specialism", "Product, marketing, finance or operations: a function you can speak for."],
  ["AI you can defend", "Prompting, validation and agents, with every result checked before you use it."],
];

const faqs = [
  { q: "Is everything really free?", a: "Yes. Every lesson, exercise and project is free. There is nothing to buy and nothing to unlock." },
  { q: "Do I need an account?", a: "No. Your progress is saved in this browser on your own device, so clearing your browser data resets it." },
  { q: "Where should I start?", a: "Start with Analytics Foundations, then SQL and Python for AI, and follow the order. Already know some of it? Open the course for the part you need." },
  { q: "How much is practice and how much is theory?", a: "About 80% practice and 20% theory. A lesson never has more than a few minutes of explanation before a task." },
  { q: "What does Soon mean?", a: "The roadmap of the course is public, so you can see where it is going. Lessons open one level at a time, after they are written and checked." },
];

export default function Home() {
  useSeo(homeSeo());
  const progress = useProgress();
  const resume = progress.resume;
  const route = PATHS.find((path) => path.id === "data-analyst")?.steps || [];
  const first = LIVE_COURSES[0];
  const tiles = ["sql-for-data-analysts", "python", "power-bi-and-storytelling", "ai-powered-analytics"].map((slug) => route.find((course) => course.slug === slug)).filter(Boolean);

  return (
    <main>
      <section className="intro">
        <div className="container intro-grid">
          <div className="intro-inner">
            <p className="eyebrow">Learn With Palla · for data analysts</p>
            <h1>Become a data analyst, <em>by doing the work.</em></h1>
            <p className="lede">
              {route.length} free courses, in order: Excel, SQL, Python, Power BI, forecasting and AI-assisted analytics.
              About 80% practice, 20% theory.
            </p>
            <div className="intro-actions">
              <Link className="btn btn-primary btn-lg" to={first ? first.path : "/courses"}>
                {first ? `Start with ${first.title}` : "See the courses"} <Icon name="arrow" />
              </Link>
              <Link className="text-link" to="/courses">See all courses</Link>
            </div>
            <p className="facts">{route.length} courses · 80% hands-on · Free · No sign-up</p>
          </div>
          <div className="intro-tiles" aria-hidden="true">
            {tiles.map((course) => (
              <Link className="intro-tile" to={course.path} tabIndex={-1} key={course.slug}>
                <CourseArt course={course} label={false} />
                <span>{course.shortTitle || course.title}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {progress.started && resume ? (
        <section className="container resume">
          <div>
            <span className="eyebrow">Continue · {progress.course.title}</span>
            <strong>{resume.title}</strong>
          </div>
          <ProgressBar percent={progress.percent} label={`${progress.done} of ${progress.total} lessons complete`} />
          <Link className="btn btn-outline" to={lessonPath(resume)}>Resume <Icon name="arrow" /></Link>
        </section>
      ) : null}

      <section className="section" aria-labelledby="route-heading">
        <div className="container">
          <div className="section-head">
            <h2 id="route-heading">The route</h2>
            <Link className="text-link" to="/courses">Course details</Link>
          </div>
          <CourseList courses={route} />
        </div>
      </section>

      <section className="section section-line" aria-labelledby="how-heading">
        <div className="container split">
          <h2 id="how-heading">80% doing,<br />20% reading.</h2>
          <ol className="plain-list">
            {how.map(([title, text]) => (
              <li key={title}><b>{title}</b><span>{text}</span></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section-line" aria-labelledby="finish-heading">
        <div className="container split">
          <h2 id="finish-heading">What you finish with.</h2>
          <ul className="finish-list">
            {finish.map(([title, text]) => (
              <li key={title}><b>{title}</b><span>{text}</span></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section-line" aria-labelledby="faq-heading">
        <div className="container split">
          <h2 id="faq-heading">Questions.</h2>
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

      <section className="section section-line">
        <div className="container byline-row">
          <p>Written by <Link to="/about">Nagendra Palla</Link>.</p>
          <Link className="btn btn-primary" to="/courses">See the courses <Icon name="arrow" /></Link>
        </div>
      </section>
    </main>
  );
}
