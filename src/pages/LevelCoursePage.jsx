import { Link } from "react-router-dom";
import { CourseArt } from "../components/CourseArt.jsx";
import { Icon } from "../components/Icons.jsx";
import { ProgressBar } from "../components/Course.jsx";
import { faqSets, lessonPath } from "../lib/curriculum.js";
import { useProgress } from "../lib/progress.js";
import { courseSeo } from "../lib/seo.js";
import { useSeo } from "../lib/useSeo.js";

// The page of a course that is organised in levels and modules (Complete Python Programming).
// Weeks-of-daily-lessons courses use CoursePage in Browse.jsx.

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

function ModuleRow({ course, module, completed, open }) {
  const pages = module.published;
  const countable = pages.filter((page) => course.lessons.includes(page));
  const done = countable.filter((page) => completed.has(page.id)).length;
  const meta = [
    module.topicCount && module.topicCount !== module.plannedLessons ? `${module.topicCount} topics` : null,
    module.plannedLessons ? `${module.plannedLessons} ${module.plannedLessons === 1 ? "lesson" : "lessons"}` : null,
    module.projectCount ? `${module.projectCount} ${module.projectCount === 1 ? "project" : "projects"}` : null,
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
  if (!pages.length) return <li className="mod is-soon">{head}</li>;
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
  const faq = makeFaq(course, allOpen);
  const open = openModules > 0;
  const stats = [`${course.groups.length - 1} modules`, `${course.totalLessons} lessons`, `${course.totalProjects} ${course.totalProjects === 1 ? "project" : "projects"}`, "Free"];

  return (
    <main className="lvl">
      <section className="page-head page-head-course">
        <div className="container head-grid">
          <div>
            <nav className="crumbs" aria-label="Breadcrumb">
              <Link to="/courses">Courses</Link>
            </nav>
            <h1>{course.title}</h1>
            <p className="lede">{course.lede}</p>
            <p className="facts">{stats.join(" · ")} · {open ? "Open now" : "Coming soon"}</p>
            <div className="intro-actions">
              <Link className="btn btn-primary btn-lg" to={startPath}>
                {startLabel} <Icon name="arrow" />
              </Link>
              {setup ? <Link className="text-link" to={lessonPath(setup)}>{course.setupCta || "Set up first"}</Link> : null}
            </div>
            {progress.total && progress.started ? (
              <div className="course-progress">
                <ProgressBar percent={progress.percent} label={`${progress.done} of ${progress.total} lessons complete`} />
                <small>{progress.done} of {progress.total} open lessons complete</small>
              </div>
            ) : null}
          </div>
          <div className="head-art" aria-hidden="true"><CourseArt course={course} /></div>
        </div>
      </section>

      <section className="section" aria-labelledby="curriculum-heading">
        <div className="container">
          <div className="section-head">
            <h2 id="curriculum-heading">Curriculum</h2>
            <p className="muted">{allOpen ? "Every module is open." : hasOpenContent ? "More modules open one at a time, in order." : "Modules open one at a time, in order."}</p>
          </div>
          {levels.map((level) => (
            <section className="lvl-level" id={`level-${level.id}`} key={level.id} aria-labelledby={`h-${level.id}`}>
              <header>
                <h3 id={`h-${level.id}`}>{level.name}</h3>
                <p>{level.objective}</p>
                <ul className="outcomes">
                  {level.completion.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </header>
              <ol className="lvl-mods">
                {level.modules.map((module) => (
                  <ModuleRow key={module.id} course={course} module={module} completed={progress.completed} open={module === firstModule && !continuing} />
                ))}
              </ol>
            </section>
          ))}
          {course.capstone?.length ? (
            <p className="muted capstone">Course completion projects: {course.capstone.join(", ")}.</p>
          ) : null}
        </div>
      </section>

      <section className="section section-line" aria-labelledby="faq-heading">
        <div className="container split">
          <h2 id="faq-heading">Questions.</h2>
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
