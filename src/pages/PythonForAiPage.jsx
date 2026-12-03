import { Link } from "react-router-dom";
import { Icon } from "../components/Icons.jsx";
import { ProgressBar } from "../components/Course.jsx";
import { ShareMenu } from "../components/Share.jsx";
import { faqSets, lessonPath } from "../lib/curriculum.js";
import { ANALYST_COURSES_PATH, COURSES_PATH } from "../lib/roles.js";
import { useProgress } from "../lib/progress.js";
import { courseSeo } from "../lib/seo.js";
import { useSeo } from "../lib/useSeo.js";

const projectName = (title) => {
  const text = title.replace(/^(Project \d+|Interview questions):\s*/, "");
  return text.charAt(0).toUpperCase() + text.slice(1);
};

const KIND_LABEL = { review: "Review", interview: "Interview", setup: "Setup", overview: "Overview" };
const itemLabel = (page, projectNumbers) => {
  if (page.kind === "lesson") return `Lesson ${page.number}`;
  if (page.kind === "project") return `Project ${projectNumbers.get(page.id) ?? page.number}`;
  return KIND_LABEL[page.kind] || "";
};

const DIFFICULTY = ["Starter", "Intermediate", "Advanced"];

function PythonArt({ levelCount, projectCount }) {
  return (
    <div className="af-art py-art" aria-hidden="true">
      <div className="py-term">
        <div className="py-term-bar">
          <span className="py-term-dots" />
          <span>analyst.py</span>
        </div>
        <pre className="py-term-code">
          <code>
            <span className="k">import</span> csv
          </code>
          <code>
            <span className="k">from</span> statistics <span className="k">import</span> mean
          </code>
          <code>
            rows = <span className="f">list</span>(csv.DictReader(<span className="f">open</span>(<span className="s">&quot;sales.csv&quot;</span>)))
          </code>
          <code>
            prices = [<span className="f">float</span>(r[<span className="s">&quot;price&quot;</span>]) <span className="k">for</span> r <span className="k">in</span> rows]
          </code>
          <code>
            <span className="f">print</span>(<span className="s">&quot;Rows:&quot;</span>, <span className="f">len</span>(rows))
          </code>
          <code>
            <span className="f">print</span>(<span className="s">&quot;Average:&quot;</span>, <span className="f">round</span>(mean(prices), 2))
          </code>
        </pre>
        <div className="py-term-out">
          <em>$</em> python analyst.py
          <span>Rows: 128</span>
          <span>
            Average: 24.5<i className="py-cursor" />
          </span>
        </div>
      </div>
      <aside className="af-kpi af-kpi-a py-kpi-a">
        <span>Levels</span>
        <b>{levelCount}</b>
        <small>open now</small>
      </aside>
      <aside className="af-kpi af-kpi-b py-kpi-b">
        <span>Projects</span>
        <b>{projectCount}</b>
        <small>portfolio-ready</small>
      </aside>
    </div>
  );
}

const DEFAULT_HOW = [
  ["book", "Read the idea", "About three minutes. One clear explanation and one worked example, nothing more."],
  ["device", "Run it yourself", "Nothing runs on this site. You use your own Python, as you will at work."],
  ["target", "Practise", "Five questions in a pop-up, one tab each: predict, fix, complete, build, challenge."],
  ["check", "Build and check", "Each module ends with a review. Projects and interview pages live in their own sections."],
];

const isLearningModule = (module) =>
  Boolean(module?.plannedLessons) ||
  [...(module?.published || []), ...(module?.upcoming || [])].some((page) => page.kind === "lesson");

function ModuleRow({ course, module, completed, open, projectNumbers }) {
  const pages = module.published;
  const upcoming = module.upcoming;
  const countablePages = pages.filter((page) => course.lessons.includes(page));
  const done = countablePages.filter((page) => completed.has(page.id)).length;
  const countable = countablePages.length;
  const percent = countable ? Math.round((done / countable) * 100) : 0;
  const planned = !pages.length;
  const number = module.name.replace("Module ", "");
  const target = pages.find((page) => course.lessons.includes(page) && !completed.has(page.id)) || pages[0];
  const scopeLabel = [
    module.projectCount ? `${module.projectCount} projects` : null,
    module.plannedLessons ? `${module.plannedLessons} lessons` : null,
    !module.projectCount && !module.plannedLessons && pages.length + upcoming.length
      ? `${pages.length + upcoming.length} pages`
      : null,
    planned ? "Roadmap" : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <li className={`af-mod${planned ? " is-planned" : ""}`}>
      <details open={open}>
        <summary>
          <span className="af-mod-no">{number.padStart(2, "0")}</span>
          <span className="af-mod-main">
            <strong>{module.title}</strong>
            <small>{module.summary}</small>
          </span>
          <span className="af-mod-progress">
            {countable ? (
              <>
                <span
                  className="af-mod-bar"
                  role="progressbar"
                  aria-label={`${module.title} progress`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={percent}
                >
                  <i style={{ width: `${percent}%` }} />
                </span>
                <em>
                  {done}/{countable} · {percent}%
                </em>
              </>
            ) : (
              <em>{scopeLabel || "—"}</em>
            )}
          </span>
          <Icon name="chevron" />
        </summary>
        <div className="af-mod-body">
          {countable ? (
            <p className="af-mod-agg">
              Module progress: <strong>{done} of {countable}</strong> complete ({percent}%)
              {scopeLabel ? <span> · {scopeLabel}</span> : null}
            </p>
          ) : scopeLabel ? (
            <p className="af-mod-agg">{scopeLabel}</p>
          ) : null}
          <ol>
            {pages.map((page) => {
              const isDone = completed.has(page.id);
              const trackable = course.lessons.includes(page);
              return (
                <li key={page.id} className={isDone ? "is-done" : undefined}>
                  <Link to={lessonPath(page)}>
                    <span>{itemLabel(page, projectNumbers)}</span>
                    <b>{projectName(page.title)}</b>
                    {trackable ? (
                      <span className={`af-lesson-status${isDone ? " is-done" : ""}`}>
                        {isDone ? (
                          <>
                            <Icon name="check" /> Done
                          </>
                        ) : (
                          "Not started"
                        )}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
            {upcoming.map((page) => (
              <li key={page.id} className="is-soon">
                <span>
                  <span>{itemLabel(page, projectNumbers)}</span>
                  <b>{projectName(page.title)}</b>
                  <em>Soon</em>
                </span>
              </li>
            ))}
          </ol>
          {target ? (
            <Link className="af-mod-go" to={lessonPath(target)}>
              {done > 0 ? "Continue module" : "Start module"} <Icon name="arrow" />
            </Link>
          ) : null}
        </div>
      </details>
    </li>
  );
}

export default function PythonForAiPage({ course }) {
  useSeo(courseSeo(course));
  const progress = useProgress(course.slug);
  const byId = new Map(course.groups.map((group) => [group.id, group]));
  const levels = course.levels.map((level) => ({
    ...level,
    modules: level.moduleIds.map((id) => byId.get(id)),
  }));
  // Project and interview modules have their own sections — keep them out of the curriculum list.
  const learningLevels = levels
    .map((level) => ({
      ...level,
      modules: level.modules.filter(isLearningModule),
    }))
    .filter((level) => level.modules.length);
  const modules = learningLevels.flatMap((level) => level.modules);
  const setup = byId.get("start")?.items?.[0] || byId.get("start")?.published?.[0] || byId.get("start")?.upcoming?.[0];
  const setupLive = byId.get("start")?.published?.[0];
  const firstModule = modules.find((group) => group.published.length);
  const firstPage = firstModule?.published[0];
  const continuing = progress.done > 0;
  const startPath = continuing
    ? progress.resumePath
    : firstPage
      ? lessonPath(firstPage)
      : setupLive
        ? lessonPath(setupLive)
        : `${course.path}#curriculum`;
  const startLabel = continuing
    ? "Continue learning"
    : firstPage
      ? "Start Module 1"
      : setupLive
        ? course.setupCta || "Set up Python first"
        : "See the curriculum";
  const showCurriculumJump = !startPath.includes("#curriculum");

  const projectNumbers = new Map(
    course.items.filter((item) => item.kind === "project").map((item, idx) => [item.id, idx + 1]),
  );
  const projectItems = course.items.filter((item) => item.kind === "project");
  const interviewItems = course.items.filter((item) => item.kind === "interview");
  const interviewLive = interviewItems.filter((item) => item.published);
  const lessonCount = course.pages.filter((p) => p.kind === "lesson").length || course.totalLessons;
  const questionCount = interviewItems.reduce((n, page) => n + (page.questions || 0), 0);

  const howSource = faqSets[course.faqSet]?.how || DEFAULT_HOW;
  const how = howSource.map(([icon, title, text]) => [
    icon,
    title,
    text.replace("{runDetail}", course.runtimeCopy?.runDetail || "You use your own Python, as you will at work."),
  ]);
  const version = course.runtimeCopy?.versionQuestion
    ? [{ q: course.runtimeCopy.versionQuestion, a: course.runtimeCopy.versionAnswer }]
    : [];
  const set = faqSets[course.faqSet];
  const name = course.shortTitle || course.title;
  const defaultFaq = [
    {
      q: "Do I need to know programming already?",
      a: `No. The setup page starts from installing ${name}, and Module 1 assumes nothing. If you already program in another language, you can move through the early modules quickly.`,
    },
    {
      q: "What do I need?",
      a: `A computer running Windows, macOS or Linux, an internet connection for the install, and a text editor. ${name} and every tool the course uses are free.`,
    },
    { q: "Is it free? How is my progress saved?", a: "It is free for life. For now your progress is saved in your own browser." },
  ];
  const faq = set
    ? [...set.faq.slice(0, 2), ...version, ...(course.faqExtra || []), ...set.faq.slice(2)]
    : [...defaultFaq.slice(0, 2), ...version, ...(course.faqExtra || []), ...defaultFaq.slice(2)];

  const outcomes = learningLevels.map((level) => level.completion?.[0]).filter(Boolean);
  const unit = course.lessons.some((page) => page.kind === "project") ? "lessons and projects" : "lessons";
  const projectsDone = projectItems.filter((page) => page.published && progress.completed.has(page.id)).length;
  const projectsCountable = projectItems.filter((page) => page.published).length;
  const projectsPercent = projectsCountable ? Math.round((projectsDone / projectsCountable) * 100) : 0;

  return (
    <main className="af py">
      <section className="af-hero">
        <div className="container af-hero-grid">
          <div className="af-hero-copy">
            <nav className="af-crumbs" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span aria-hidden="true">/</span>
              <Link to={COURSES_PATH}>Courses</Link>
              <span aria-hidden="true">/</span>
              <Link to={ANALYST_COURSES_PATH}>Data analyst</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{course.shortTitle || course.title}</span>
            </nav>

            <span className="af-pill">
              <i /> Beginner friendly · Free · 80% hands-on
            </span>
            <p className="af-brand">{course.shortTitle || "Python for AI"}</p>
            <h1>
              Only the Python an <em>analyst</em> needs
            </h1>
            <p className="af-lede">{course.lede}</p>

            <div className="af-actions">
              <Link className="af-btn af-btn-primary" to={startPath}>
                {startLabel} <Icon name="arrow" />
              </Link>
              {setupLive && startPath !== lessonPath(setupLive) ? (
                <Link className="af-btn af-btn-ghost" to={lessonPath(setupLive)}>
                  {course.setupCta || "Set up Python first"}
                </Link>
              ) : showCurriculumJump ? (
                <a className="af-btn af-btn-ghost" href="#curriculum">
                  View curriculum
                </a>
              ) : null}
              <ShareMenu title={course.title} className="af-btn af-btn-ghost" align="start" />
            </div>

            {progress.total && progress.started ? (
              <div className="af-progress">
                <ProgressBar
                  percent={progress.percent}
                  label={`${progress.done} of ${progress.total} ${unit} complete`}
                />
                <small>
                  {progress.done} of {progress.total} {unit} complete
                </small>
              </div>
            ) : (
              <ul className="af-hero-meta" aria-label="Course at a glance">
                <li>
                  <strong>{modules.length}</strong>
                  <span>modules</span>
                </li>
                <li>
                  <strong>{lessonCount}</strong>
                  <span>lessons</span>
                </li>
                <li>
                  <strong>{projectItems.length}</strong>
                  <span>projects</span>
                </li>
                <li>
                  <strong>{learningLevels.length}</strong>
                  <span>levels</span>
                </li>
              </ul>
            )}
          </div>
          <PythonArt levelCount={learningLevels.length} projectCount={projectItems.length} />
        </div>
      </section>

      <section className="af-strip" aria-label="Course snapshot">
        <div className="container">
          <ul className="af-strip-grid">
            <li>
              <b>{modules.length}</b>
              <span>modules in order</span>
            </li>
            <li>
              <b>{lessonCount}</b>
              <span>lessons planned</span>
            </li>
            <li>
              <b>{projectItems.length}</b>
              <span>portfolio projects</span>
            </li>
            <li>
              <b>{questionCount || "—"}</b>
              <span>interview questions</span>
            </li>
          </ul>
        </div>
      </section>

      {outcomes.length ? (
        <section className="af-sec af-outcomes" aria-labelledby="outcomes-heading">
          <div className="container">
            <header className="af-sec-head">
              <span className="af-kicker">What you leave with</span>
              <h2 id="outcomes-heading">Python habits you reuse on real data work</h2>
            </header>
            <ol className="af-outcome-list">
              {outcomes.map((text, index) => (
                <li key={text}>
                  <span className="af-outcome-num" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      <section className="af-sec af-method lp-geo lp-geo-arcs" aria-labelledby="how-heading">
        <div className="container">
          <header className="af-sec-head">
            <span className="af-kicker">How you learn</span>
            <h2 id="how-heading">Short read. Long practice. Your own Python.</h2>
            <p>Every lesson keeps the same rhythm so you build coding judgement, not slideshow memory.</p>
          </header>
          <ol className="af-how">
            {how.map(([icon, title, text], index) => (
              <li key={title} style={{ "--af-how-i": index }}>
                <span className="af-how-mark" aria-hidden="true">
                  <Icon name={icon} />
                </span>
                <div className="af-how-copy">
                  <span className="af-how-meta">{String(index + 1).padStart(2, "0")}</span>
                  <b>{title}</b>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="af-sec af-curriculum" id="curriculum" aria-labelledby="curriculum-heading">
        <div className="container">
          <header className="af-sec-head af-sec-head-row">
            <div>
              <span className="af-kicker">Curriculum</span>
              <h2 id="curriculum-heading">
                {modules.length} modules across {learningLevels.length} levels
              </h2>
              <p>
                Beginner, Intermediate, and Advanced — from your first script to analyst-ready code. Projects and
                interview sets live in their own sections below.
              </p>
            </div>
          </header>

          {setup ? (
            setupLive ? (
              <Link className="af-setup" to={lessonPath(setupLive)}>
                <span>Start here</span>
                <strong>{setup.title}</strong>
                <small>15 min</small>
                <Icon name="arrow" />
              </Link>
            ) : (
              <div className="af-setup is-soon" aria-label="Setup coming soon">
                <span>Start here</span>
                <strong>{setup.title}</strong>
                <small>Coming soon</small>
              </div>
            )
          ) : null}

          {learningLevels.map((level, levelIndex) => (
            <section className="af-level" id={`level-${level.id}`} key={level.id} aria-labelledby={`h-${level.id}`}>
              <header className="af-level-head">
                <span className="af-level-badge">{level.badge || level.short || `Level ${levelIndex + 1}`}</span>
                <h3 id={`h-${level.id}`}>{level.name.replace(/^(Level \d+|Practice):\s*/, "")}</h3>
                <p>{level.objective}</p>
              </header>
              <div className="af-mod-table" role="table" aria-label={`${level.name} modules`}>
                <div className="af-mod-table-head" role="row">
                  <span role="columnheader">#</span>
                  <span role="columnheader">Module</span>
                  <span role="columnheader">Progress</span>
                  <span role="columnheader">
                    <span className="sr-only">Expand</span>
                  </span>
                </div>
                <ol className="af-mods">
                  {level.modules.map((module) => (
                    <ModuleRow
                      key={module.id}
                      course={course}
                      module={module}
                      completed={progress.completed}
                      open={module === firstModule && !continuing}
                      projectNumbers={projectNumbers}
                    />
                  ))}
                </ol>
              </div>
            </section>
          ))}
        </div>
      </section>

      {projectItems.length ? (
        <section className="af-sec af-projects lp-geo lp-geo-arcs" aria-labelledby="build-heading">
          <div className="container">
            <header className="af-sec-head af-sec-head-row">
              <div>
                <span className="af-kicker">What you will build</span>
                <h2 id="build-heading">{projectItems.length} projects you can put in a portfolio</h2>
                <p>
                  {course.runtimeCopy?.projectsNote ||
                    "Each one starts from a realistic data problem and ends with working Python you can show."}
                </p>
              </div>
              {projectsCountable ? (
                <div className="af-proj-agg">
                  <span
                    className="af-mod-bar"
                    role="progressbar"
                    aria-label="Projects progress"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={projectsPercent}
                  >
                    <i style={{ width: `${projectsPercent}%` }} />
                  </span>
                  <em>
                    {projectsDone}/{projectsCountable} · {projectsPercent}%
                  </em>
                </div>
              ) : null}
            </header>

            <div className="af-proj-table" role="table" aria-label="Course projects">
              <div className="af-proj-table-head" role="row">
                <span role="columnheader">#</span>
                <span role="columnheader">Project</span>
                <span role="columnheader">Level</span>
                <span role="columnheader">Time</span>
                <span role="columnheader">Progress</span>
              </div>
              <ol className="af-proj">
                {projectItems.map((page, index) => {
                  const level = DIFFICULTY[(page.difficulty || 2) - 1];
                  const isDone = page.published && progress.completed.has(page.id);
                  const percent = isDone ? 100 : 0;
                  const inner = (
                    <>
                      <span className="af-proj-no">{String(index + 1).padStart(2, "0")}</span>
                      <span className="af-proj-title">
                        <b>{projectName(page.title)}</b>
                        {page.tags?.length ? <small>{page.tags.join(" · ")}</small> : <small>&nbsp;</small>}
                      </span>
                      <span className="af-proj-level">{level}</span>
                      <span className="af-proj-time">{page.minutes ? `${page.minutes} min` : "—"}</span>
                      <span className={`af-proj-progress${isDone ? " is-done" : ""}${page.published ? "" : " is-soon"}`}>
                        {page.published ? (
                          <>
                            <span
                              className="af-mod-bar"
                              role="progressbar"
                              aria-label={`${projectName(page.title)} progress`}
                              aria-valuemin={0}
                              aria-valuemax={100}
                              aria-valuenow={percent}
                            >
                              <i style={{ width: `${percent}%` }} />
                            </span>
                            <em>{isDone ? "Done" : "Not started"}</em>
                          </>
                        ) : (
                          <em>Soon</em>
                        )}
                      </span>
                    </>
                  );
                  return (
                    <li key={page.id} className={page.published ? undefined : "is-soon"} role="row">
                      {page.published ? (
                        <Link className="af-proj-row" to={lessonPath(page)}>
                          {inner}
                        </Link>
                      ) : (
                        <div className="af-proj-row">{inner}</div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </section>
      ) : null}

      {interviewItems.length ? (
        <section className="af-sec af-interview" aria-labelledby="interview-heading">
          <div className="container">
            <header className="af-sec-head af-sec-head-row">
              <div>
                <span className="af-kicker">Interview prep</span>
                <h2 id="interview-heading">Questions grouped by module</h2>
                <p>
                  Open answers with worked Python — data structures, functions, files, the standard library, testing
                  and the habits interviewers probe for analyst roles.
                </p>
              </div>
              {interviewLive[0] ? (
                <Link className="af-btn af-btn-primary" to={lessonPath(interviewLive[0])}>
                  Start interview practice <Icon name="arrow" />
                </Link>
              ) : null}
            </header>

            <ul className="af-iv-stats" aria-label="Interview prep at a glance">
              <li>
                <b>{questionCount}</b>
                <span>questions</span>
              </li>
              <li>
                <b>{interviewItems.length}</b>
                <span>sets</span>
              </li>
              <li>
                <b>{learningLevels.length}</b>
                <span>levels</span>
              </li>
            </ul>

            <ol className="af-iv-list">
              {interviewItems.map((page, index) => {
                const row = (
                  <>
                    <span className="af-iv-no">{String(index + 1).padStart(2, "0")}</span>
                    <strong>{projectName(page.title)}</strong>
                    <small>{page.questions ? `${page.questions} questions` : "Coming soon"}</small>
                    {page.published ? <Icon name="arrow" /> : <em>Soon</em>}
                  </>
                );
                return (
                  <li key={page.id}>
                    {page.published ? <Link to={lessonPath(page)}>{row}</Link> : <span>{row}</span>}
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      ) : null}

      <section className="af-sec af-faq-sec lp-geo lp-geo-arcs" aria-labelledby="faq-heading">
        <div className="container af-faq">
          <div className="af-faq-cta">
            <span className="af-kicker">Before you start</span>
            <h2 id="faq-heading">Straight answers</h2>
            <p>{course.runtimeCopy?.readyNote}</p>
            <Link className="af-btn af-btn-primary" to={startPath}>
              {startLabel} <Icon name="arrow" />
            </Link>
          </div>
          <div className="af-faq-list">
            {faq.map((item) => (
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
    </main>
  );
}
