import { Link } from "react-router-dom";
import { Icon } from "../components/Icons.jsx";
import { BRANDS } from "../lib/brandIcons.js";
import { ProjectArt } from "../components/ProjectArt.jsx";
import { ProgressBar } from "../components/Course.jsx";
import { ShareMenu } from "../components/Share.jsx";
import { faqSets, lessonPath } from "../lib/curriculum.js";
import { ANALYST_COURSES_PATH, COURSES_PATH } from "../lib/roles.js";
import { useProgress } from "../lib/progress.js";
import { courseSeo } from "../lib/seo.js";
import { useSeo } from "../lib/useSeo.js";

// The page of a course that is organised in levels and modules (Python for AI and the other analyst courses).
// Weeks-of-daily-lessons courses use CoursePage in Browse.jsx.

const HOW = [
  ["book", "Read the idea", "About three minutes. One clear explanation and one worked example, nothing more."],
  ["device", "Run it yourself", "Nothing runs on this site. You use your own tools, as you will at work."],
  ["target", "Practise", "Five questions in a pop-up, one tab each: predict, fix, complete, build, challenge."],
  ["check", "Build and check", "Each module ends with a review and a mini project, and the course ends with projects and interview practice."],
];

const makeHow = (course) => {
  const set = faqSets[course.faqSet];
  if (set) return set.how.map(([icon, title, text]) => [icon, title, text.replace("{runDetail}", course.runtimeCopy?.runDetail || "You use your own tools, as you will at work.")]);
  return HOW.map(([icon, title, text]) => [icon, title, title === "Run it yourself" && course.runtimeCopy?.runDetail ? course.runtimeCopy.runDetail : text]);
};

const makeFaq = (course, allOpen) => {
  const set = faqSets[course.faqSet];
  const version = course.runtimeCopy?.versionQuestion ? [{ q: course.runtimeCopy.versionQuestion, a: course.runtimeCopy.versionAnswer }] : [];
  const extra = course.faqExtra || [];
  if (set) return [...set.faq.slice(0, 2), ...version, ...extra, ...set.faq.slice(2)];
  const name = course.shortTitle || course.title;
  return [
    { q: "Do I need to know programming already?", a: `No. The setup page starts from installing ${name}, and Module 1 assumes nothing. If you already program in another language, you can move through the early modules quickly.` },
    { q: "What do I need?", a: `A computer running Windows, macOS or Linux, an internet connection for the install, and a text editor. ${name} and every tool the course uses are free.` },
    ...version,
    ...extra,
    ...(!allOpen ? [{ q: "Why are some modules not open yet?", a: "Each lesson is written, and every example in it is run and verified, before it is published. So modules open in order." }] : []),
    { q: "Is it free? How is my progress saved?", a: "It is free for life. For now your progress is saved in your own browser." },
  ];
};

const sum = (list, pick) => list.reduce((total, item) => total + pick(item), 0);
// "Project 3: clean a messy CSV" becomes "Clean a messy CSV".
const projectName = (title) => {
  const text = title.replace(/^(Project \d+|Interview questions):\s*/, "");
  return text.charAt(0).toUpperCase() + text.slice(1);
};

function Snapshot({ items }) {
  return (
    <ul className="pc-snap" aria-label="The course in numbers">
      {items.map(([value, label], index) => (
        <li key={label} data-tone={index}>
          <b>{value}</b>
          <span>{label}</span>
        </li>
      ))}
    </ul>
  );
}

// A small animated terminal for the Python course: a script types itself, runs, and a chart grows beside it.
const CODE = [
  [<><b className="k">import</b> csv</>, 10],
  [<><b className="k">from</b> statistics <b className="k">import</b> mean</>, 31],
  [<>rows = <b className="f">list</b>(csv.DictReader(<b className="f">open</b>(<i className="s">"sales.csv"</i>)))</>, 54],
  [<>prices = [<b className="f">float</b>(r[<i className="s">"price"</i>]) <b className="k">for</b> r <b className="k">in</b> rows]</>, 50],
  [<><b className="f">print</b>(<i className="s">"Rows:"</i>, <b className="f">len</b>(rows))</>, 27],
  [<><b className="f">print</b>(<i className="s">"Average:"</i>, <b className="f">round</b>(mean(prices), <u>2</u>))</>, 44],
];

function PythonArt() {
  const python = BRANDS.Python;
  return (
    <div className="pc-art" aria-hidden="true">
      <div className="pc-term">
        <div className="pc-term-bar"><i /><i /><i /><span>analyst.py</span></div>
        <pre>
          {CODE.map(([line, width], index) => (
            <span className="pc-line" style={{ "--i": index, "--n": width }} key={index}>{line}</span>
          ))}
          <span className="pc-out" style={{ "--i": CODE.length }}><em>$ python analyst.py</em></span>
          <span className="pc-out" style={{ "--i": CODE.length + 1 }}>Rows: 128</span>
          <span className="pc-out" style={{ "--i": CODE.length + 2 }}>Average: 24.5<i className="pc-cursor" /></span>
        </pre>
      </div>
      <div className="pc-logo">
        <svg viewBox="0 0 24 24" role="img" aria-label="Python"><path d={python.d} fill={python.hex} /></svg>
      </div>
      <div className="pc-bars">
        {[46, 78, 58, 92, 66].map((height, index) => <span key={index} data-tone={index} style={{ "--h": `${height}%`, "--d": `${index * 0.18}s` }} />)}
      </div>
    </div>
  );
}

const SQL_CODE = [
  [<><b className="k">SELECT</b> p.category,</>, 18],
  [<>       <b className="f">COUNT</b>(<b className="k">DISTINCT</b> o.order_id) <b className="k">AS</b> orders,</>, 42],
  [<>       <b className="f">ROUND</b>(<b className="f">SUM</b>(oi.line_total), <u>2</u>) <b className="k">AS</b> rev</>, 40],
  [<><b className="k">FROM</b> orders o</>, 13],
  [<><b className="k">JOIN</b> order_items oi <b className="k">ON</b> oi.order_id = o.order_id</>, 48],
  [<><b className="k">GROUP BY</b> p.category <b className="k">ORDER BY</b> rev <b className="k">DESC</b>;</>, 41],
];

function SqlArt() {
  return (
    <div className="pc-art" aria-hidden="true">
      <div className="pc-term">
        <div className="pc-term-bar"><i /><i /><i /><span>analyst.sql</span></div>
        <pre>
          {SQL_CODE.map(([line, width], index) => (
            <span className="pc-line" style={{ "--i": index, "--n": width }} key={index}>{line}</span>
          ))}
          <span className="pc-out" style={{ "--i": SQL_CODE.length }}><em>sql&gt; \i analyst.sql</em></span>
          <span className="pc-out" style={{ "--i": SQL_CODE.length + 1 }}>Electronics  | 412 | 48200.50</span>
          <span className="pc-out" style={{ "--i": SQL_CODE.length + 2 }}>Home         | 295 | 31940.00<i className="pc-cursor" /></span>
        </pre>
      </div>
      <div className="pc-logo">
        <svg viewBox="0 0 24 24" role="img" aria-label="SQL" fill="none" stroke="#38BDF8" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="12" cy="5.5" rx="8" ry="3" />
          <path d="M4 5.5v6.5c0 1.66 3.58 3 8 3s8-1.34 8-3V5.5" />
          <path d="M4 12v6.5c0 1.66 3.58 3 8 3s8-1.34 8-3V12" />
        </svg>
      </div>
      <div className="pc-bars">
        {[54, 86, 68, 94, 72].map((height, index) => <span key={index} data-tone={index} style={{ "--h": `${height}%`, "--d": `${index * 0.18}s` }} />)}
      </div>
    </div>
  );
}

const AF_SHEET = [
  [<><b className="k">Metric</b>{"     "}<b className="k">This week</b>{"  "}<b className="k">WoW</b></>, 28],
  [<>Revenue{"      "}<u>48,200</u>{"     "}<i className="s">+6.2%</i></>, 30],
  [<>Orders{"       "}<u>412</u>{"        "}<i className="s">+3.1%</i></>, 28],
  [<>AOV{"          "}<u>117.0</u>{"      "}<i className="s">+2.9%</i></>, 28],
  [<><b className="f">=XLOOKUP</b>(<i className="s">"Revenue"</i>, Metric, ThisWeek)</>, 42],
];

function AnalyticsArt() {
  return (
    <div className="pc-art" aria-hidden="true">
      <div className="pc-term pc-sheet">
        <div className="pc-term-bar"><i /><i /><i /><span>weekly-kpis.xlsx</span></div>
        <pre>
          {AF_SHEET.map(([line, width], index) => (
            <span className="pc-line" style={{ "--i": index, "--n": width }} key={index}>{line}</span>
          ))}
          <span className="pc-out" style={{ "--i": AF_SHEET.length }}><em>Insight</em> Revenue up on AOV, not volume</span>
          <span className="pc-out" style={{ "--i": AF_SHEET.length + 1 }}>Check: totals reconcile to finance export<i className="pc-cursor" /></span>
        </pre>
      </div>
      <div className="pc-logo">
        <svg viewBox="0 0 24 24" role="img" aria-label="Spreadsheet" fill="none" stroke="#34D399" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3.5" y="3.5" width="17" height="17" rx="2.5" />
          <path d="M3.5 9h17M3.5 14.5h17M9 3.5v17M14.5 3.5v17" />
        </svg>
      </div>
      <div className="pc-bars">
        {[62, 48, 78, 56, 88].map((height, index) => <span key={index} data-tone={index} style={{ "--h": `${height}%`, "--d": `${index * 0.18}s` }} />)}
      </div>
    </div>
  );
}

const KIND_LABEL = { review: "Review", interview: "Interview", setup: "Setup", overview: "Overview" };
const itemLabel = (page, projectNumbers) => {
  if (page.kind === "lesson") return `Lesson ${page.number}`;
  if (page.kind === "project") return `Project ${projectNumbers.get(page.id) ?? page.number}`;
  return KIND_LABEL[page.kind] || "";
};
const HeroArt = ({ slug }) => {
  if (slug === "python") return <PythonArt />;
  if (slug === "sql-for-data-analysts") return <SqlArt />;
  if (slug === "analytics-foundations") return <AnalyticsArt />;
  return null;
};

// A colourful scene of questions and answers: four speech bubbles, a lightbulb and a tick.
function InterviewArt() {
  return (
    <svg className="pc-qa-art" viewBox="0 0 320 200" role="img" aria-hidden="true">
      <defs>
        <linearGradient id="iv-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#C3B5FF" />
          <stop offset="0.55" stopColor="#8F7BFF" />
          <stop offset="1" stopColor="#F2557A" />
        </linearGradient>
      </defs>
      <rect width="320" height="200" rx="22" fill="url(#iv-bg)" />
      <circle cx="288" cy="22" r="50" fill="#FFFFFF" opacity="0.14" />
      <circle cx="26" cy="190" r="56" fill="#FFFFFF" opacity="0.12" />
      <rect x="22" y="24" width="150" height="58" rx="16" fill="#FFFFFF" />
      <path d="M46 82 l-6 18 l22 -18 z" fill="#FFFFFF" />
      <circle cx="46" cy="53" r="14" fill="#7C5CFC" />
      <text x="46" y="60" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontWeight="800" fontFamily="sans-serif">?</text>
      <rect x="70" y="42" width="84" height="8" rx="4" fill="#CFC5FF" />
      <rect x="70" y="58" width="56" height="8" rx="4" fill="#E5DFFF" />
      <rect x="132" y="96" width="166" height="58" rx="16" fill="#FFC857" />
      <path d="M274 154 l6 18 l-22 -18 z" fill="#FFC857" />
      <circle cx="274" cy="125" r="14" fill="#14B8A6" />
      <path d="M267 125 l5 5 l9 -10" stroke="#FFFFFF" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="148" y="114" width="96" height="8" rx="4" fill="#FFFFFF" opacity="0.9" />
      <rect x="148" y="130" width="64" height="8" rx="4" fill="#FFFFFF" opacity="0.65" />
      <rect x="196" y="22" width="102" height="48" rx="14" fill="#2DD4BF" />
      <path d="M276 70 l6 14 l-20 -14 z" fill="#2DD4BF" />
      <rect x="210" y="38" width="62" height="7" rx="3.5" fill="#FFFFFF" opacity="0.95" />
      <rect x="210" y="52" width="40" height="7" rx="3.5" fill="#FFFFFF" opacity="0.7" />
      <rect x="24" y="116" width="86" height="44" rx="14" fill="#1E2A5E" />
      <path d="M44 160 l-6 14 l20 -14 z" fill="#1E2A5E" />
      <rect x="38" y="130" width="58" height="7" rx="3.5" fill="#FF8FB1" />
      <rect x="38" y="143" width="38" height="7" rx="3.5" fill="#7C8CFF" />
      <g transform="translate(168 168)">
        <circle r="17" fill="#FFF3C4" />
        <path d="M-6 4 a8 8 0 1 1 12 0 c-2 2 -2 4 -2 6 h-8 c0 -2 0 -4 -2 -6 z" fill="#FFB020" />
        <rect x="-4" y="12" width="8" height="3" rx="1.5" fill="#B45309" />
      </g>
    </svg>
  );
}

// The 20/80 rhythm as a picture: a ring, a lesson card and a terminal.
function HowArt() {
  return (
    <svg className="pc-how-art" viewBox="0 0 320 200" role="img" aria-hidden="true">
      <defs>
        <linearGradient id="how-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8BE3F5" />
          <stop offset="0.5" stopColor="#4FB6F0" />
          <stop offset="1" stopColor="#3B82F6" />
        </linearGradient>
      </defs>
      <rect width="320" height="200" rx="22" fill="url(#how-bg)" />
      <circle cx="292" cy="20" r="50" fill="#FFFFFF" opacity="0.15" />
      <circle cx="24" cy="196" r="58" fill="#FFFFFF" opacity="0.12" />
      <circle cx="104" cy="100" r="62" fill="#FFFFFF" />
      <circle cx="104" cy="100" r="46" fill="none" stroke="#14B8A6" strokeWidth="22" strokeDasharray="58 232" transform="rotate(-90 104 100)" />
      <circle cx="104" cy="100" r="46" fill="none" stroke="#FFB020" strokeWidth="22" strokeDasharray="231 232" strokeDashoffset="-58" transform="rotate(-90 104 100)" />
      <text x="104" y="106" textAnchor="middle" fill="#0F2748" fontSize="26" fontWeight="800" fontFamily="sans-serif">80%</text>
      <text x="104" y="124" textAnchor="middle" fill="#5B6B85" fontSize="10" fontWeight="700" fontFamily="monospace">PRACTICE</text>
      <rect x="196" y="20" width="108" height="64" rx="14" fill="#FFFFFF" />
      <rect x="208" y="32" width="26" height="26" rx="8" fill="#14B8A6" />
      <path d="M215 40 h12 M215 46 h12 M215 52 h7" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
      <rect x="242" y="34" width="50" height="7" rx="3.5" fill="#BFEFE9" />
      <rect x="242" y="48" width="34" height="7" rx="3.5" fill="#DDF6F3" />
      <rect x="208" y="68" width="84" height="6" rx="3" fill="#E4ECF7" />
      <rect x="196" y="98" width="108" height="82" rx="14" fill="#0F2748" />
      <circle cx="210" cy="110" r="3.5" fill="#F2557A" /><circle cx="221" cy="110" r="3.5" fill="#FFB020" /><circle cx="232" cy="110" r="3.5" fill="#22A06B" />
      <rect x="208" y="124" width="46" height="6" rx="3" fill="#C792EA" />
      <rect x="208" y="137" width="74" height="6" rx="3" fill="#82AAFF" />
      <rect x="208" y="150" width="56" height="6" rx="3" fill="#F7C46C" />
      <rect x="208" y="163" width="30" height="6" rx="3" fill="#7EE7C0" />
    </svg>
  );
}

// A module is a card. The lessons open underneath it, so the page stays short.
function ModuleCard({ course, module, completed, open, projectNumbers }) {
  const pages = module.published;
  const roadmap = [...pages, ...module.upcoming];
  const lessons = pages.filter((page) => page.kind === "lesson" || page.kind === "project");
  const done = pages.filter((page) => course.lessons.includes(page) && completed.has(page.id)).length;
  const countable = pages.filter((page) => course.lessons.includes(page)).length;
  const number = module.name.replace("Module ", "");
  const planned = !pages.length;
  const target = pages.find((page) => course.lessons.includes(page) && !completed.has(page.id)) || pages[0];
  const meta = [
    module.projectCount ? `${module.projectCount} projects` : null,
    lessons.length && !module.projectCount ? `${lessons.length} lessons` : null,
    module.plannedLessons && planned ? `${module.plannedLessons} lessons planned` : null,
    !module.projectCount && !module.plannedLessons && roadmap.length ? `${roadmap.length} ${roadmap.length === 1 ? "page" : "pages"}` : null,
  ].filter(Boolean).join(" · ");
  return (
    <li className={`pc-mod${planned ? " is-planned" : ""}`}>
      <details open={open}>
        <summary>
          <span className="pc-mod-no" aria-hidden="true">{number.padStart(2, "0")}</span>
          <strong className="pc-mod-title">{module.title}</strong>
          <small className="pc-mod-meta">{meta}{countable && done ? ` · ${done}/${countable} done` : ""}</small>
          <Icon name="chevron" />
        </summary>
        <div className="pc-mod-body">
          <p className="pc-mod-about">{module.summary}</p>
          <ol>
            {pages.map((page) => (
              <li key={page.id} className={completed.has(page.id) ? "is-done" : undefined}>
                <Link to={lessonPath(page)}>
                  <span>{itemLabel(page, projectNumbers)}</span>
                  {projectName(page.title)}
                  {completed.has(page.id) ? <Icon name="check" /> : null}
                </Link>
              </li>
            ))}
            {module.upcoming.map((page) => (
              <li key={page.id} className="is-soon">
                <span className="pc-soon">
                  <span>{itemLabel(page, projectNumbers)}</span>
                  {projectName(page.title)}
                  <em>Coming soon</em>
                </span>
              </li>
            ))}
          </ol>
          {pages.length ? (
            <Link className="pc-go" to={lessonPath(target)}>
              {done > 0 ? "Continue" : "Start"} this module <Icon name="arrow" />
            </Link>
          ) : null}
        </div>
      </details>
    </li>
  );
}

export default function LevelCoursePage({ course }) {
  useSeo(courseSeo(course));
  const progress = useProgress(course.slug);
  const unit = course.lessons.some((page) => page.kind === "project") ? "lessons and projects" : "lessons";
  const byId = new Map(course.groups.map((group) => [group.id, group]));
  const levels = course.levels.map((level) => {
    const modules = level.moduleIds.map((id) => byId.get(id));
    return { ...level, modules, openModules: modules.filter((m) => m.published.length).length };
  });
  const modules = course.groups.filter((group) => group.id !== "start");
  const setup = byId.get("start")?.published[0];
  const firstModule = modules.find((group) => group.published.length);
  const firstPage = firstModule?.published[0];
  const continuing = progress.done > 0;
  const startPath = continuing ? progress.resumePath : firstPage ? lessonPath(firstPage) : setup ? lessonPath(setup) : `${course.path}#curriculum`;
  const startLabel = continuing ? "Continue learning" : firstPage ? "Start Module 1" : setup ? (course.setupCta || "Start setup") : "See the curriculum";
  const openModules = modules.filter((m) => m.published.length).length;
  const allOpen = openModules === modules.length;

  // What the course holds, counted from the outline (live pages when open, planned counts when not).
  const lessonPages = course.pages.filter((page) => page.kind === "lesson");
  const projectNumbers = new Map(
    course.items.filter((item) => item.kind === "project").map((item, idx) => [item.id, idx + 1]),
  );
  const projectItems = course.items.filter((item) => item.kind === "project");
  const projectPages = projectItems.filter((page) => page.published);
  const interviewItems = course.items.filter((item) => item.kind === "interview");
  const interviewPages = interviewItems.filter((page) => page.published);
  const interviewModule = modules.find((m) => {
    const items = [...m.published, ...m.upcoming];
    return items.length && items.every((page) => page.kind === "interview");
  });
  const interviewRoadmap = interviewModule ? [...interviewModule.published, ...interviewModule.upcoming] : interviewItems;
  const questionCount = sum(interviewRoadmap, (page) => page.questions || 0);
  const snapshot = [
    [modules.length, "modules"],
    [lessonPages.length || course.totalLessons, "lessons"],
    [projectItems.length || course.totalProjects, (projectItems.length || course.totalProjects) === 1 ? "project" : "projects"],
    interviewRoadmap.length ? [interviewRoadmap.length, "interview sets"] : [levels.length, levels.length === 1 ? "path" : "levels"],
  ];
  const heroArt = <HeroArt slug={course.slug} />;

  const how = makeHow(course);
  const faq = makeFaq(course, allOpen);

  return (
    <main className="pc">
      <section className="pc-hero">
        <div className="container pc-hero-grid">
          <div>
            <nav className="crumbs" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span aria-hidden="true">/</span>
              <Link to={COURSES_PATH}>Courses</Link>
              <span aria-hidden="true">/</span>
              <Link to={ANALYST_COURSES_PATH}>Data analyst</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{course.title}</span>
            </nav>
            <p className="pc-free"><i aria-hidden="true" /> Free for life · 80% hands-on</p>
            <h1>{course.title}</h1>
            <p className="pc-lede">{course.lede}</p>
            <div className="pc-actions">
              <Link className="btn btn-primary btn-lg" to={startPath}>
                {startLabel} <Icon name="arrow" />
              </Link>
              {setup ? <Link className="btn btn-outline-light btn-lg" to={lessonPath(setup)}>{course.setupCta || `Set up ${course.shortTitle || course.title} first`}</Link> : null}
              <ShareMenu title={course.title} className="btn btn-outline-light" align="start" />
            </div>
            {progress.total && progress.started ? (
              <div className="pc-progress">
                <ProgressBar percent={progress.percent} label={`${progress.done} of ${progress.total} ${unit} complete`} />
                <small>{progress.done} of {progress.total} {unit} complete</small>
              </div>
            ) : null}
            <p className="pc-facts">{snapshot.map(([value, label]) => `${value} ${label}`).join(" · ")}</p>
          </div>
          {heroArt || <Snapshot items={snapshot} />}
        </div>
      </section>

      <section className="pc-sec" aria-labelledby="how-heading">
        <div className="container pc-how-wrap">
          <div>
            <span className="kicker">How you learn</span>
            <h2 id="how-heading">20% reading, <em>80% doing</em></h2>
            <p className="pc-sub">Every lesson follows the same rhythm: a short idea first, then most of the time working on real data.</p>
            <HowArt />
          </div>
          <ol className="pc-how">
            {how.map(([icon, title, text], index) => (
              <li key={title} data-tone={index + 1}>
                <span className="pc-how-icon"><Icon name={icon} /></span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="pc-sec pc-soft" id="curriculum" aria-labelledby="curriculum-heading">
        <div className="container">
          <span className="kicker">The curriculum</span>
          <h2 id="curriculum-heading">{modules.length} modules, <em>in the right order</em></h2>
          {setup ? (
            <Link className="pc-start" to={lessonPath(setup)}>
              <span>Start here</span>
              <strong>{setup.title}</strong>
              <small>15 min</small>
              <Icon name="arrow" />
            </Link>
          ) : null}
          {levels.map((level, levelIndex) => (
            <section className="pc-level" id={`level-${level.id}`} key={level.id} aria-labelledby={`h-${level.id}`}>
              <header>
                <h3 id={`h-${level.id}`}><span>{level.badge || `Level ${levelIndex + 1}`}</span> {level.name.replace(/^(Level \d+|Practice):\s*/, "")}</h3>
                <p>{level.objective}</p>
              </header>
              <ol className="pc-mods">
                {level.modules.map((module) => (
                  <ModuleCard key={module.id} course={course} module={module} completed={progress.completed} open={module === firstModule && !continuing} projectNumbers={projectNumbers} />
                ))}
              </ol>
            </section>
          ))}
        </div>
      </section>

      {projectItems.length ? (
        <section className="pc-build" aria-labelledby="build-heading">
          <div className="container">
            <div className="pc-build-head">
              <div>
                <span className="kicker">What you will build</span>
                <h2 id="build-heading">{projectItems.length} projects, <em>small to demanding</em></h2>
                <p>{course.runtimeCopy?.projectsNote || "Each one starts from data that looks like the real thing and ends with work you can show."}</p>
              </div>
              <ul className="pc-legend" aria-label="Difficulty">
                {["Starter", "Intermediate", "Advanced"].map((name, index) => (
                  <li key={name}><span className="pc-dots" data-level={index + 1} aria-hidden="true"><i /><i /><i /></span>{name}</li>
                ))}
              </ul>
            </div>
            <ol className="pc-proj">
              {projectItems.map((page, index) => {
                const body = (
                  <>
                    <span className="pc-proj-art">
                      <ProjectArt id={page.id} />
                      <b>{String(index + 1).padStart(2, "0")}</b>
                    </span>
                    <span className="pc-proj-body">
                      <span className="pc-dots" data-level={page.difficulty || 2} aria-label={["Starter", "Intermediate", "Advanced"][(page.difficulty || 2) - 1]}><i /><i /><i /></span>
                      <strong>{projectName(page.title)}</strong>
                      {page.tags?.length ? <span className="pc-tags">{page.tags.map((tag) => <em key={tag}>{tag}</em>)}</span> : null}
                      <span className="pc-proj-foot">
                        <span>{page.minutes ? `${page.minutes} min` : "Project"}</span>
                        <span>{page.published ? <>Open <Icon name="arrow" /></> : "Coming soon"}</span>
                      </span>
                    </span>
                  </>
                );
                return (
                  <li key={page.id} className={page.published ? undefined : "is-soon"}>
                    {page.published ? <Link to={lessonPath(page)}>{body}</Link> : <div className="pc-proj-card">{body}</div>}
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      ) : null}

      {interviewRoadmap.length ? (
        <section className="pc-sec pc-soft" aria-labelledby="interview-heading">
          <div className="container pc-iv">
            <div className="pc-iv-intro">
              <span className="kicker">Interview practice</span>
              <h2 id="interview-heading">Questions, <em>module by module</em></h2>
              <p>One page of questions for each learning module, with every answer open so you can read straight down.</p>
              <InterviewArt />
              <ul className="pc-iv-facts">
                <li><b>{questionCount || "—"}</b> questions</li>
                <li><b>{interviewRoadmap.length}</b> pages</li>
                <li><b>{levels.length}</b> {levels.length === 1 ? "path" : "levels"}</li>
              </ul>
              {interviewPages[0] ? (
                <Link className="btn btn-primary" to={lessonPath(interviewPages[0])}>Start with the first page <Icon name="arrow" /></Link>
              ) : (
                <p className="pc-iv-soon">Interview pages open with the course.</p>
              )}
            </div>
            <ol className="pc-iv-list">
              {interviewRoadmap.map((page, index) => {
                const row = (
                  <>
                    <span className="pc-iv-no">{String(index + 1).padStart(2, "0")}</span>
                    <span className="pc-iv-text">
                      <strong>{projectName(page.title)}</strong>
                      <small>{page.questions ? `${page.questions} questions` : page.published ? "Questions and answers" : "Coming soon"}</small>
                    </span>
                    {page.published ? <Icon name="arrow" /> : <em>Soon</em>}
                  </>
                );
                return (
                  <li key={page.id}>
                    {page.published ? <Link to={lessonPath(page)}>{row}</Link> : <span className="pc-iv-soon-row">{row}</span>}
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      ) : null}

      <section className="pc-sec" aria-labelledby="faq-heading">
        <div className="container faq">
          <div>
            <span className="kicker">Questions</span>
            <h2 id="faq-heading">Good to know <em>before you start</em></h2>
            <div className="faq-cta">
              <p>{course.runtimeCopy?.readyNote || "Ready? Module 1 takes about an afternoon."}</p>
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
