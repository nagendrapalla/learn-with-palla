import { Link } from "react-router-dom";
import { Icon } from "../components/Icons.jsx";
import { ProgressBar } from "../components/Course.jsx";
import { ShareMenu } from "../components/Share.jsx";
import { faqSets, lessonPath, newsletterUrl } from "../lib/curriculum.js";
import { useProgress } from "../lib/progress.js";
import { courseSeo } from "../lib/seo.js";
import { useSeo } from "../lib/useSeo.js";

// The page of a course that is organised in levels and modules (Complete Python Programming).
// Weeks-of-daily-lessons courses use CoursePage in Browse.jsx.

const makeHow = (course) => {
  const set = faqSets[course.faqSet];
  if (set) return set.how.map(([icon, title, text]) => [icon, title, text.replace("{runDetail}", course.runtimeCopy?.runDetail || "You use your own tools, as you will at work.")]);
  return defaultHow(course);
};

const defaultHow = (course) => [
  ["book", "Read a short lesson", "Plain explanations with small examples you can copy."],
  ["device", "Run it on your computer", course.runtimeCopy?.runDetail || "Nothing runs on this site. You use your own tools, as you will at work."],
  ["target", "Practise with six exercises", "Predict, fix, complete, build and take on a challenge, with hints and solutions."],
  ["check", "Check and build", "Each module ends with a quiz, a mini project and interview questions."],
];

const makeFaq = (course, allOpen) => {
  const set = faqSets[course.faqSet];
  if (!set) return defaultFaq(course, allOpen);
  const version = course.runtimeCopy?.versionQuestion ? [{ q: course.runtimeCopy.versionQuestion, a: course.runtimeCopy.versionAnswer }] : [];
  return [...set.faq.slice(0, 2), ...version, ...set.faq.slice(2)];
};

const defaultFaq = (course, allOpen) => [
  { q: "Do I need to know programming already?", a: `No. The setup page starts from installing ${course.shortTitle || course.title}, and Module 1 assumes nothing. If you already program in another language, you can move through the early modules quickly.` },
  { q: "What do I need?", a: `A computer running Windows, macOS or Linux, an internet connection for the install, and a text editor. ${course.shortTitle || course.title} and every tool the course uses are free.` },
  ...(course.runtimeCopy?.versionQuestion ? [{ q: course.runtimeCopy.versionQuestion, a: course.runtimeCopy.versionAnswer }] : []),
  ...(!allOpen ? [{ q: "Why are some modules not open yet?", a: "Each lesson is written, and every example in it is run and verified, before it is published. So modules open in order, a level at a time." }] : []),
  { q: "Is it free? Do I need an account?", a: "It is free, and you do not need an account. Your progress is saved in your own browser." },
];

const sum = (list, pick) => list.reduce((total, item) => total + pick(item), 0);

function Stat({ value, label }) {
  return (
    <li>
      <b>{value}</b>
      <span>{label}</span>
    </li>
  );
}

const KIND_LABEL = { overview: "Overview", review: "Review", interview: "Interview", setup: "Setup", project: "Project" };

// The lessons that are planned but not written yet, listed by title so a learner can see the whole module.
function PlannedList({ items }) {
  return items.map((page) => (
    <li key={page.id} className="is-planned">
      <span className="mod-plan">
        <span className="mod-kind">{KIND_LABEL[page.kind] || `Lesson ${page.number}`}</span>
        {page.title}
        <em>Planned</em>
      </span>
    </li>
  ));
}

function ModuleRow({ course, module, completed, open }) {
  const pages = module.published;
  const countable = pages.filter((page) => course.lessons.includes(page));
  const done = countable.filter((page) => completed.has(page.id)).length;
  const meta = [
    module.topicCount ? `${module.topicCount} topics` : null,
    module.projectCount ? `${module.projectCount} projects` : null,
    module.plannedLessons ? `${module.plannedLessons} lessons` : null,
  ].filter(Boolean);
  const number = module.name.replace("Module ", "");
  const head = (
    <>
      <span className="mod-no" aria-hidden="true">{number.padStart(2, "0")}</span>
      <span className="mod-text">
        <strong>{module.title}</strong>
        <span>{module.summary}</span>
        <small>{meta.join(" · ")}</small>
      </span>
      <span className="mod-state">
        {pages.length ? (
          <>
            <span className="mod-open">Open</span>
            {countable.length ? <span className="mod-count">{done}/{countable.length}</span> : null}
          </>
        ) : (
          <span className="mod-soon">Soon</span>
        )}
      </span>
    </>
  );
  if (!pages.length) {
    return (
      <li className="mod is-open is-planned-module">
        <details open>
          <summary>
            {head}
            <Icon name="chevron" />
          </summary>
          <div className="mod-body">
            <ol>
              <PlannedList items={module.upcoming} />
            </ol>
          </div>
        </details>
      </li>
    );
  }
  const target = pages.find((page) => course.lessons.includes(page) && !completed.has(page.id)) || pages[0];
  return (
    <li className="mod is-open">
      <details open={open}>
        <summary>
          {head}
          <Icon name="chevron" />
        </summary>
        <div className="mod-body">
          <ol>
            {pages.map((page) => (
              <li key={page.id} className={completed.has(page.id) ? "is-done" : undefined}>
                <Link to={lessonPath(page)}>
                  <span className="mod-kind">{{ overview: "Overview", review: "Review", interview: "Interview", setup: "Setup" }[page.kind] || `Lesson ${page.number}`}</span>
                  {page.title}
                  {completed.has(page.id) ? <Icon name="check" /> : null}
                </Link>
              </li>
            ))}
                      <PlannedList items={module.upcoming} />
          </ol>
          <Link className="btn btn-outline" to={lessonPath(target)}>
            {done > 0 ? "Continue this module" : "Start this module"} <Icon name="arrow" />
          </Link>
        </div>
      </details>
    </li>
  );
}

export default function LevelCoursePage({ course }) {
  useSeo(courseSeo(course));
  const progress = useProgress(course.slug);
  const byId = new Map(course.groups.map((group) => [group.id, group]));
  const levels = course.levels.map((level) => {
    const modules = level.moduleIds.map((id) => byId.get(id));
    return {
      ...level,
      modules,
      topics: sum(modules, (m) => m.topicCount),
      lessons: sum(modules, (m) => m.plannedLessons),
      projects: sum(modules, (m) => m.projectCount),
      openModules: modules.filter((m) => m.published.length).length,
      projectLists: modules.filter((m) => m.projects?.length),
    };
  });
  const setup = byId.get("start").published[0];
  const firstModule = course.groups.find((group) => group.id !== "start" && group.published.length);
  const firstPage = firstModule?.published[0];
  const continuing = progress.done > 0;
  const hasOpenContent = Boolean(firstPage || setup);
  const startPath = continuing ? progress.resumePath : firstPage ? lessonPath(firstPage) : setup ? lessonPath(setup) : `${course.path}#curriculum-heading`;
  const startLabel = continuing ? "Continue learning" : firstPage ? "Start Module 1" : setup ? (course.setupCta || "Start setup") : "See the curriculum";
  const openModules = levels.reduce((total, level) => total + level.openModules, 0);
  const allOpen = openModules === course.groups.length - 1;
  const how = makeHow(course);
  const faq = makeFaq(course, allOpen);
  const openLevelNames = levels.filter((level) => level.openModules === level.modules.length).map((level) => level.short);
  const joinNames = (names) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names[0]);
  const readyLine = course.runtimeCopy?.readyNote || (
    !openLevelNames.length
      ? "Ready? Module 1 takes about an afternoon."
      : openLevelNames.length === levels.length
        ? "Ready? Every level is open, and Module 1 takes about an afternoon."
        : `Ready? The ${joinNames(openLevelNames)} ${openLevelNames.length > 1 ? "levels are" : "level is"} open, and Module 1 takes about an afternoon.`
  );

  return (
    <main className="lvl">
      <section className="page-hero course-hero">
        <div className="container course-hero-grid">
          <div>
            <nav className="crumbs" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span aria-hidden="true">/</span>
              <Link to="/courses">Courses</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{course.category}</span>
            </nav>
            <h1>{course.title}</h1>
            <p className="hero-lede">{course.lede}</p>
            <ul className="chip-row">
              <li><b>Free</b></li>
              <li>{course.levels.length} {course.levels.length === 1 ? "level" : "levels"}</li>
              <li>{course.groups.length - 1} modules</li>
              <li>About {course.totalLessons} lessons</li>
              <li>{course.totalProjects} {course.totalProjects === 1 ? "project" : "projects"}</li>
            </ul>
            <div className="lvl-actions">
              <Link className="btn btn-primary btn-lg" to={startPath}>
                {startLabel} <Icon name="arrow" />
              </Link>
              {setup ? (
                <Link className="btn btn-outline-light btn-lg" to={lessonPath(setup)}>{course.setupCta || `Set up ${course.shortTitle || course.title} first`}</Link>
              ) : null}
              <ShareMenu title={course.title} className="btn btn-outline-light" align="start" />
            </div>
            <p className="byline">Created by <b>{course.author}</b></p>
          </div>

          <aside className="enroll-card" aria-label="Course status">
            {openModules || setup ? (
              <>
                <div className="enroll-price">Open now <small>{openModules} of {course.groups.length - 1} modules</small></div>
                <ul className="lvl-open">
                  {setup ? <li><Icon name="check" /> Setup guide</li> : null}
                  {levels.map((level, index) =>
                    level.openModules === level.modules.length ? (
                      <li key={level.id}><Icon name="check" /> Level {index + 1}, {level.short}: all {level.modules.length} modules</li>
                    ) : level.openModules ? (
                      <li key={level.id}><Icon name="check" /> Level {index + 1}, {level.short}: {level.openModules} of {level.modules.length} modules</li>
                    ) : null,
                  )}
                </ul>
              </>
            ) : (
              <div className="enroll-price">Coming soon <small>{course.groups.length - 1} modules planned</small></div>
            )}
            {progress.total && progress.started ? (
              <div className="card-progress">
                <ProgressBar percent={progress.percent} label={`${progress.done} of ${progress.total} lessons complete`} />
                <small>{progress.done} of {progress.total} open lessons complete</small>
              </div>
            ) : null}
            <p className="lvl-note">{allOpen ? "Every module is open—start from setup or pick any module below." : hasOpenContent ? "More modules open one at a time, in order." : "Modules open one at a time, starting with setup and Module 1."}</p>
            <a className="text-link" href={newsletterUrl} target="_blank" rel="noopener noreferrer">
              {allOpen ? "Follow for new courses" : "Hear when the next one opens"} <Icon name="external" />
            </a>
          </aside>
        </div>
      </section>

      <section className="band" aria-labelledby="how-heading">
        <div className="container">
          <div className="band-head">
            <div>
              <span className="kicker">How it works</span>
              <h2 id="how-heading">{faqSets[course.faqSet]?.howTitle || "Learn by running real code"}</h2>
            </div>
          </div>
          <ol className="lvl-how">
            {how.map(([icon, title, text], index) => (
              <li key={title}>
                <span className="lvl-how-icon"><Icon name={icon} /></span>
                <span className="lvl-how-n">Step {index + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="band band-soft" aria-labelledby="path-heading">
        <div className="container">
          <div className="band-head">
            <div>
              <span className="kicker">Your path</span>
              <h2 id="path-heading">{({ 2: "Two", 3: "Three", 4: "Four", 5: "Five" }[levels.length] || levels.length)} {levels.length === 1 ? "level" : "levels"}, {faqSets[course.faqSet]?.levelsTail || "from first program to internals"}</h2>
            </div>
          </div>
          <ol className="lvl-path">
            {levels.map((level, index) => (
              <li key={level.id}>
                <span className="lvl-path-n">{index + 1}</span>
                <h3>{level.short}</h3>
                <p>{level.objective}</p>
                <ul className="lvl-stats">
                  <Stat value={level.modules.length} label="modules" />
                  <Stat value={level.topics} label="topics" />
                  <Stat value={level.lessons} label="lessons" />
                  <Stat value={level.projects} label="projects" />
                </ul>
                <p className="lvl-path-status">
                  {level.openModules ? <><i aria-hidden="true" /> {level.openModules} of {level.modules.length} modules open</> : "Opens after the level before it"}
                </p>
                <Link className="text-link" to={`${course.path}#level-${level.id}`}>See the modules <Icon name="arrow" /></Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="band" aria-labelledby="build-heading">
        <div className="container">
          <div className="band-head">
            <div>
              <span className="kicker">What you will build</span>
              <h2 id="build-heading">{course.totalProjects} {course.totalProjects === 1 ? "project" : "projects, small to demanding"}</h2>
            </div>
          </div>
          <div className="lvl-build">
            {levels.map((level) =>
              level.projectLists.map((module) => (
                <section key={module.id} aria-label={`${level.short} projects`}>
                  <span className="kicker">{level.short} · {module.name}</span>
                  <h3>{module.title}</h3>
                  <ul>
                    {module.projects.map((project) => <li key={project}>{project}</li>)}
                  </ul>
                </section>
              )),
            )}
          </div>
          {course.capstone?.length ? (
            <p className="lvl-capstone">
              <b>Course completion projects.</b> {course.capstone.join(", ")}.
            </p>
          ) : null}
        </div>
      </section>

      <section className="band band-soft" aria-labelledby="curriculum-heading">
        <div className="container">
          <div className="band-head">
            <div>
              <span className="kicker">The curriculum</span>
              <h2 id="curriculum-heading">{course.totalTopics} topics in {course.groups.length - 1} modules</h2>
            </div>
          </div>
          {setup ? (
            <div className="lvl-setup">
              <span className="mod-no" aria-hidden="true"><Icon name="play" /></span>
              <div>
                <strong>Start here: {setup.title}</strong>
                <span>{setup.topic}. About 15 minutes.</span>
              </div>
              <Link className="btn btn-outline" to={lessonPath(setup)}>Open the setup guide <Icon name="arrow" /></Link>
            </div>
          ) : null}
          {levels.map((level) => (
            <section className="lvl-level" id={`level-${level.id}`} key={level.id} aria-labelledby={`h-${level.id}`}>
              <header>
                <span className="kicker">{level.modules.length} modules · {level.topics} topics</span>
                <h3 id={`h-${level.id}`}>{level.name}</h3>
                <p>{level.objective}</p>
                <h4>After this level you will be able to</h4>
                <ul className="lvl-outcomes">
                  {level.completion.map((item) => <li key={item}><Icon name="check" />{item}</li>)}
                </ul>
              </header>
              <ol className="lvl-mods">
                {level.modules.map((module) => (
                  <ModuleRow key={module.id} course={course} module={module} completed={progress.completed} open={module === firstModule && !continuing} />
                ))}
              </ol>
            </section>
          ))}
        </div>
      </section>

          <section className="band" aria-labelledby="faq-heading">
        <div className="container faq">
          <div>
            <span className="kicker">Questions</span>
            <h2 id="faq-heading">Good to know before you start</h2>
            <div className="faq-cta">
              <p>{readyLine}</p>
              <Link className="btn btn-primary" to={startPath}>
                {startLabel} <Icon name="arrow" />
              </Link>
            </div>
          </div>
          <div className="faq-list">
            {faq.map((item) => (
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
