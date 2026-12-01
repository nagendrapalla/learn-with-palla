import { useContext, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Link } from "react-router-dom";
import { getCourse, lessonPath } from "../../lib/curriculum.js";
import { copyableText, highlight } from "../../lib/highlight.js";
import { LessonContext } from "../context.js";
import { lessonActions, useLessonState } from "../lessonState.js";
import { Rich } from "./rich.jsx";
import "./python.css";

// Blocks for hands-on, code-heavy lessons (the Python course). They plug into the article layout:
// ArticleLesson passes its own block renderer in, so these can hold other blocks (OS tabs, projects).
//
//   code       { code, lang, filename, output, caption, since, note }       a snippet with a Copy button
//   exercise   { id, kind, title, prompt, code, expected, hints, solution }  practice with hints and a solution
//   os         { tabs: [{ os: "windows" | "macos" | "linux", blocks }] }     steps that differ per system
//   internals  { title, blocks }                                              a collapsed "Under the hood"
//   qa         { items: [{ q, a, level, code }] }                             interview questions and answers
//   project    { title, goal, requirements, steps, starter, stretch, solution }
//   pack       { slug, title, text }                                          the practice pack download
//   trace      { code, steps: [{ line, vars, out }], caption }                step through real execution

// ---------- Code ----------

function Tokens({ code, lang }) {
  return highlight(code, lang).map((token, i) => (token.type === "plain" || token.type === "space" ? token.text : <span key={i} className={`tok-${token.type}`}>{token.text}</span>));
}

export function CopyButton({ text, label = "Copy" }) {
  const [state, setState] = useState("idle");
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      // Clipboard access can be blocked; fall back to selecting a hidden field.
      try {
        const field = document.createElement("textarea");
        field.value = text;
        field.setAttribute("readonly", "");
        field.style.cssText = "position:fixed;opacity:0";
        document.body.appendChild(field);
        field.select();
        ok = document.execCommand("copy");
        field.remove();
      } catch {
        ok = false;
      }
    }
    setState(ok ? "copied" : "failed");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 1800);
  }
  return (
    <button type="button" className="py-copy" onClick={copy} aria-live="polite">
      {state === "copied" ? "Copied" : state === "failed" ? "Press Ctrl+C" : label}
    </button>
  );
}

function defaultLangFor(format) {
  if (format === "java" || format === "javascript" || format === "sql") return format;
  if (format === "analytics") return "text";
  return "python";
}

export function CodeBlock({ block: given }) {
  const ctx = useContext(LessonContext);
  const fmt = ctx?.lesson?.format;
  const defaultLang = defaultLangFor(fmt);
  // A block is { code, lang, ... }. A plain string is accepted as the code alone.
  const block = typeof given === "string" ? { code: given } : given;
  const lang = block.lang || defaultLang;
  const runtime = lang === "java" || lang === "jshell" || fmt === "java" ? "Java" : lang === "javascript" || fmt === "javascript" ? "ES" : lang === "sql" || fmt === "sql" ? "SQL" : "Python";
  const label = block.filename || (lang === "bash" ? "Terminal" : lang === "repl" ? "Python prompt" : lang === "jshell" ? "JShell prompt" : lang === "text" ? "" : "");
  return (
    <figure className="py-code">
      {label || block.since ? (
        <figcaption className="py-code-bar">
          <span className="py-code-name">{label}</span>
          {block.since ? <span className="py-badge" title={`Needs ${runtime} ${block.since} or newer`}>{runtime} {block.since}+</span> : null}
          <CopyButton text={copyableText(block.code, lang)} />
        </figcaption>
      ) : (
        <CopyButton text={copyableText(block.code, lang)} />
      )}
      <pre tabIndex={0}><code><Tokens code={block.code} lang={lang} /></code></pre>
      {block.output !== undefined ? (
        <div className="py-output">
          <span>{block.outputLabel || "Expected output"}</span>
          <pre tabIndex={0}>{block.output}</pre>
        </div>
      ) : null}
      {block.note ? <p className="py-code-note"><Rich text={block.note} /></p> : null}
    </figure>
  );
}

// ---------- Exercises ----------

const KINDS = {
  predict: "Predict the output",
  fix: "Fix the bug",
  complete: "Complete the code",
  build: "Build it",
  challenge: "Challenge",
};

export function ExerciseBlock({ block }) {
  const { day, lesson } = useContext(LessonContext);
  const fmt = lesson?.format;
  const defaultLang = defaultLangFor(fmt);
  const state = useLessonState(day);
  const saved = state.exercises[block.id] || {};
  const solved = Boolean(saved.solved);
  const [shown, setShown] = useState(0);
  const hints = block.hints || [];
  // For programming courses, non-predict exercises keep the output as the check; for SQL exercises,
  // learners need the worked query alongside any checked output.
  const solutionOutput = block.expected !== undefined ? block.expected : block.solution?.output;
  const showSqlCode = fmt === "sql" && block.kind !== "predict" && Boolean(block.solution?.code);
  return (
    <section className={`py-ex${solved ? " is-solved" : ""}`} aria-labelledby={`ex-${block.id}`}>
      <header>
        <span className="py-ex-kind">{KINDS[block.kind] || "Exercise"}</span>
        <span className="py-ex-n">Exercise {block.n}{block.total ? ` of ${block.total}` : ""}</span>
      </header>
      <h3 id={`ex-${block.id}`}>{block.title}</h3>
      <p><Rich text={block.prompt} /></p>
      {block.code ? <CodeBlock block={{ code: block.code, lang: block.lang || defaultLang, filename: block.filename }} /> : null}
      {hints.length ? (
        <div className="py-hints">
          {hints.slice(0, shown).map((hint, i) => (
            <p key={hint}><b>Hint {i + 1}.</b> <Rich text={hint} /></p>
          ))}
          {shown < hints.length ? (
            <button type="button" className="py-link" onClick={() => setShown(shown + 1)}>
              {shown === 0 ? "Show a hint" : "Show another hint"} ({shown + 1} of {hints.length})
            </button>
          ) : null}
        </div>
      ) : null}
      {block.solution || block.expected !== undefined ? (
        <details className="py-solution">
          <summary>Show solution</summary>
          <p className="py-solution-warn">Try it yourself first. Looking after a real attempt teaches more than looking first.</p>
          {showSqlCode ? (
            <CodeBlock
              block={{
                code: block.solution.code,
                lang: block.lang || defaultLang,
                filename: block.solution.filename || block.filename,
                ...(solutionOutput !== undefined ? { output: solutionOutput, outputLabel: "Expected result" } : {}),
              }}
            />
          ) : solutionOutput !== undefined ? (
            <figure className="py-code py-code-out">
              <div className="py-output">
                <span>{block.kind === "predict" ? (fmt === "sql" ? "It returns" : fmt === "analytics" ? "A solid answer" : "It prints") : "Output"}</span>
                <pre tabIndex={0}>{solutionOutput}</pre>
              </div>
            </figure>
          ) : block.solution ? (
            <CodeBlock block={{ code: block.solution.code, lang: block.lang || defaultLang, filename: block.solution.filename || block.filename }} />
          ) : null}
          {block.solution?.explanation ? <p><Rich text={block.solution.explanation} /></p> : null}
        </details>
      ) : null}
      <label className="py-solved">
        <input type="checkbox" checked={solved} onChange={(event) => lessonActions.patchExercise(day, block.id, { solved: event.target.checked })} />
        <span>I solved it</span>
      </label>
    </section>
  );
}

// ---------- Steps that depend on the operating system or SQL dialect ----------

const OS_LABELS = { windows: "Windows", macos: "macOS", linux: "Linux" };
const SQL_LABELS = { postgresql: "PostgreSQL", mysql: "MySQL", oracle: "Oracle" };

function detectOs() {
  const text = typeof navigator === "undefined" ? "" : `${navigator.userAgentData?.platform || ""} ${navigator.platform || ""} ${navigator.userAgent || ""}`;
  if (/win/i.test(text) && !/darwin/i.test(text)) return "windows";
  if (/mac|iphone|ipad/i.test(text)) return "macos";
  return "linux";
}

function makeChoiceStore(key, labels, fallback) {
  const listeners = new Set();
  let choice = null;
  const read = () => {
    if (choice) return choice;
    try {
      const saved = localStorage.getItem(key);
      if (saved && labels[saved]) return (choice = saved);
    } catch {
      // Storage may be blocked; the default choice is used for this visit.
    }
    return (choice = fallback());
  };
  const choose = (value) => {
    choice = value;
    try {
      localStorage.setItem(key, value);
    } catch {
      // Not saved: the choice lasts for this visit.
    }
    listeners.forEach((listener) => listener());
  };
  const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  return { labels, read, choose, subscribe };
}

const osStore = makeChoiceStore("lwp-os", OS_LABELS, detectOs);
const sqlStore = makeChoiceStore("lwp-sql-dialect", SQL_LABELS, () => "postgresql");

export function OsBlock({ block, Blocks }) {
  const tabs = block.tabs;
  const isSqlDialect = tabs.some((tab) => Boolean(SQL_LABELS[tab.os]));
  const store = isSqlDialect ? sqlStore : osStore;
  const serverDefault = isSqlDialect ? "postgresql" : "windows";
  const current = useSyncExternalStore(store.subscribe, store.read, () => serverDefault);
  const active = tabs.find((tab) => tab.os === current) || tabs[0];
  const id = useRef(`os-${Math.random().toString(36).slice(2, 8)}`).current;
  function onKey(event, index) {
    const move = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!move) return;
    event.preventDefault();
    const next = tabs[(index + move + tabs.length) % tabs.length];
    store.choose(next.os);
    document.getElementById(`${id}-${next.os}`)?.focus();
  }
  return (
    <div className="py-os">
      <div className="py-os-tabs" role="tablist" aria-label={isSqlDialect ? "SQL dialect" : "Your operating system"}>
        {tabs.map((tab, index) => (
          <button
            key={tab.os}
            id={`${id}-${tab.os}`}
            type="button"
            role="tab"
            aria-selected={tab.os === active.os}
            aria-controls={`${id}-panel`}
            tabIndex={tab.os === active.os ? 0 : -1}
            onClick={() => store.choose(tab.os)}
            onKeyDown={(event) => onKey(event, index)}
          >
            {tab.label || store.labels[tab.os] || tab.os}
          </button>
        ))}
      </div>
      <div className="py-os-panel" id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${active.os}`}>
        <Blocks blocks={active.blocks} />
      </div>
    </div>
  );
}

// ---------- Under the hood ----------

export function InternalsBlock({ block, Blocks }) {
  return (
    <details className="py-internals">
      <summary>
        <span className="py-internals-label">Under the hood</span>
        <span>{block.title}</span>
        <small>optional</small>
      </summary>
      <div className="py-internals-body"><Blocks blocks={block.blocks} /></div>
    </details>
  );
}

// ---------- Interview questions ----------

const LEVELS = { basic: "Basic", intermediate: "Intermediate", advanced: "Advanced" };

export function QaBlock({ block, Blocks }) {
  // Every answer stays open: there is nothing to expand or collapse.
  return (
    <div className="py-qa">
      {block.items.map((item, i) => (
        <article key={item.q} className="py-qa-item">
          <h4 className="py-qa-q">
            <span className="py-qa-n">{i + 1}</span>
            <span>{item.q}</span>
            {item.level ? <small>{LEVELS[item.level] || item.level}</small> : null}
          </h4>
          <div className="py-qa-body">
            {(Array.isArray(item.a) ? item.a : [item.a]).map((text) => <p key={text}><Rich text={text} /></p>)}
            {item.code ? <CodeBlock block={item.code} /> : null}
            {item.blocks ? <Blocks blocks={item.blocks} /> : null}
          </div>
        </article>
      ))}
    </div>
  );
}

// ---------- A project ----------

export function ProjectBlock({ block, Blocks }) {
  return (
    <section className="py-project" aria-label={block.title}>
      <span className="py-project-label">Project</span>
      <h3>{block.title}</h3>
      <p><Rich text={block.goal} /></p>
      {block.requirements?.length ? (
        <>
          <h4>What it should do</h4>
          <ul className="art-list is-check">{block.requirements.map((r) => <li key={r}><Rich text={r} /></li>)}</ul>
        </>
      ) : null}
      {block.steps?.length ? (
        <>
          <h4>Build it in steps</h4>
          <ol className="art-list is-numbered">{block.steps.map((s) => <li key={s}><Rich text={s} /></li>)}</ol>
        </>
      ) : null}
      {block.starter ? (block.starter.tabs ? <OsBlock block={block.starter} Blocks={Blocks} /> : <CodeBlock block={block.starter} />) : null}
      {block.stretch?.length ? (
        <>
          <h4>Stretch goals</h4>
          <ul className="art-list is-bullets">{block.stretch.map((s) => <li key={s}><Rich text={s} /></li>)}</ul>
        </>
      ) : null}
      {block.solution ? (
        <details className="py-solution">
          <summary>Show a sample solution</summary>
          <p className="py-solution-warn">Build your own version first. There is more than one good answer.</p>
          {block.solution.tabs ? <OsBlock block={block.solution} Blocks={Blocks} /> : <CodeBlock block={block.solution} />}
          {block.solutionNote ? <p><Rich text={block.solutionNote} /></p> : null}
        </details>
      ) : null}
    </section>
  );
}

// ---------- Links to other pages of the course ----------

export function PagesBlock({ block }) {
  const { lesson } = useContext(LessonContext);
  const course = getCourse(lesson.courseSlug);
  // A page that is hidden from the course is not listed, with its note.
  const rows = block.ids.map((id, index) => ({ id, page: course?.byId.get(id), note: block.notes?.[index] })).filter((row) => row.page);
  return (
    <ol className="py-pages">
      {rows.map(({ id, page, note }) => (
        <li key={id}>
          <Link to={lessonPath(page)}>{page.title}</Link>
          {note || page.topic ? <small>{note || page.topic}</small> : null}
        </li>
      ))}
    </ol>
  );
}

// ---------- Practice pack ----------

export function PackBlock({ block }) {
  const ctx = useContext(LessonContext);
  const courseSlug = block.course || ctx?.lesson?.courseSlug;
  const href = courseSlug && courseSlug !== "python" ? `/practice/${courseSlug}/${block.slug}.zip` : `/practice/${block.slug}.zip`;
  return (
    <aside className="py-pack">
      <div>
        <b>{block.title}</b>
        <p><Rich text={block.text} /></p>
      </div>
      <a className="eng-btn" href={href} download>Download the practice pack</a>
    </aside>
  );
}

// ---------- Step through real execution ----------

export function TraceBlock({ block }) {
  const ctx = useContext(LessonContext);
  const lang = block.lang || defaultLangFor(ctx?.lesson?.format);
  const { steps } = block;
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const step = steps[index];
  const lines = block.code.split("\n");

  useEffect(() => {
    if (!playing) return undefined;
    if (index >= steps.length - 1) {
      setPlaying(false);
      return undefined;
    }
    const timer = setTimeout(() => setIndex((i) => i + 1), 1100);
    return () => clearTimeout(timer);
  }, [playing, index, steps.length]);

  const vars = Object.entries(step.vars || {});
  return (
    <figure className="py-trace">
      <figcaption>{block.caption || "Step through the program"}</figcaption>
      <div className="py-trace-grid">
        <pre aria-label="Program" tabIndex={0}>
          <code>
            {lines.map((line, i) => {
              const here = i + 1 === step.line;
              return (
                <span key={i} className={`py-trace-line${here ? " is-here" : ""}`} aria-current={here ? "step" : undefined}>
                  <span className="py-trace-no">{i + 1}</span>
                  <span><Tokens code={line || " "} lang={lang} /></span>
                </span>
              );
            })}
          </code>
        </pre>
        <div className="py-trace-state" aria-live="polite">
          <h4>Variables</h4>
          {vars.length ? (
            <dl>
              {vars.map(([name, value]) => (
                <div key={name}><dt>{name}</dt><dd>{value}</dd></div>
              ))}
            </dl>
          ) : (
            <p className="py-trace-empty">Nothing yet</p>
          )}
          <h4>Printed so far</h4>
          <pre className="py-trace-out">{step.out || " "}</pre>
        </div>
      </div>
      <div className="py-trace-controls">
        <button type="button" onClick={() => { setPlaying(false); setIndex(0); }} disabled={index === 0}>Start over</button>
        <button type="button" onClick={() => { setPlaying(false); setIndex(index - 1); }} disabled={index === 0}>Back</button>
        <button type="button" onClick={() => { setPlaying(false); setIndex(index + 1); }} disabled={index >= steps.length - 1}>Next</button>
        <button type="button" onClick={() => { if (index >= steps.length - 1) setIndex(0); setPlaying(!playing); }}>{playing ? "Pause" : "Play"}</button>
        <span>Step {index + 1} of {steps.length}</span>
      </div>
    </figure>
  );
}

export const pythonBlocks = (Blocks) => ({
  code: ({ block }) => <CodeBlock block={block} />,
  exercise: ({ block }) => <ExerciseBlock block={block} />,
  os: ({ block }) => <OsBlock block={block} Blocks={Blocks} />,
  internals: ({ block }) => <InternalsBlock block={block} Blocks={Blocks} />,
  qa: ({ block }) => <QaBlock block={block} Blocks={Blocks} />,
  project: ({ block }) => <ProjectBlock block={block} Blocks={Blocks} />,
  pack: ({ block }) => <PackBlock block={block} />,
  pages: ({ block }) => <PagesBlock block={block} />,
  trace: ({ block }) => <TraceBlock block={block} />,
});
