import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { getCourse, lessonPath } from "../lib/curriculum.js";
import { setComplete, useProgress } from "../lib/progress.js";
import { KnowledgeAssessment } from "./blocks/KnowledgeAssessment.jsx";
import { ReflectionPanel } from "./blocks/Closing.jsx";
import { ShareLinks } from "../components/Share.jsx";
import { LessonContext } from "./context.js";
import { FIGURES, SceneFigure } from "./article/figures.jsx";
import { ExerciseBlock, pythonBlocks } from "./article/pyblocks.jsx";
import { ExternalLink, Rich } from "./article/rich.jsx";
import { lessonActions, useLessonState } from "./lessonState.js";
import { outlineActions, scrollToSection, useOutline } from "./nav.js";
import "./engine.css";
import "./article.css";

// An article-style lesson: one narrow column, a minimal header and small figures between paragraphs.
// A lesson opts in with `layout: "article"`. It keeps the same sections, sidebar outline, quiz and
// progress tracking as every other lesson; only the presentation and the set of blocks differ.

const endsSentence = (text) => /[.?!”"')]$/.test(text);
const Entry = ({ item }) => (typeof item === "string" ? <Rich text={item} /> : <><b>{endsSentence(item.title) ? item.title : `${item.title}.`}</b> <Rich text={item.text} /></>);

const BLOCKS = {
  p: ({ block }) => <p className={block.lead ? "is-lead" : undefined}><Rich text={block.text} /></p>,
  h3: ({ block }) => <h3>{block.text}</h3>,
  list: ({ block }) => {
    const Tag = block.style === "numbered" ? "ol" : "ul";
    return (
      <Tag className={`art-list is-${block.style || "bullets"}`}>
        {block.items.map((item) => <li key={typeof item === "string" ? item : item.title}><Entry item={item} /></li>)}
      </Tag>
    );
  },
  quote: ({ block }) => (
    <blockquote className="art-quote">
      <p><b>{block.term}.</b> <Rich text={block.text} /></p>
      {block.note ? <small>{block.note}</small> : null}
    </blockquote>
  ),
  aside: ({ block }) => (
    <aside className={`art-aside${block.tone ? ` is-${block.tone}` : ""}`}>
      <p>{block.title ? <b>{block.title}. </b> : null}<Rich text={block.text} /></p>
    </aside>
  ),
  figure: ({ block }) => {
    const Art = block.scene ? null : FIGURES[block.ref];
    if (!block.scene && !Art) return null; // an unknown figure is skipped, never shown as a placeholder
    return (
      <figure className={`art-fig${block.scene ? " is-scene" : ""}${block.size ? ` is-${block.size}` : ""}`}>
        {block.scene ? <SceneFigure spec={block.scene} alt={block.alt} /> : <Art alt={block.alt} />}
        {block.caption ? <figcaption>{block.caption}</figcaption> : null}
      </figure>
    );
  },
  pair: ({ block }) => (
    <div className="art-pair">
      {block.columns.map((column) => (
        <div key={column.title}>
          <h4>{column.title}</h4>
          <ul className={`art-list is-${column.style}`}>{column.items.map((item) => <li key={item}><Rich text={item} /></li>)}</ul>
        </div>
      ))}
    </div>
  ),
  verdicts: ({ block }) => (
    <div className="art-verdicts">
      {block.title ? <h4>{block.title}</h4> : null}
      <ul>
        {block.items.map((item) => (
          <li key={item.text}>
            <span className={`art-tag${item.architecture || item.tag ? " is-hot" : ""}`}>{item.tag || (item.architecture ? "Architecture" : "Implementation")}</span>
            <span><b>{item.text}</b>{item.why ? <> {item.why}</> : null}</span>
          </li>
        ))}
      </ul>
    </div>
  ),
  case: ({ block }) => (
    <section className="art-case" aria-label={block.label}>
      <span className="art-case-label">{block.label}</span>
      <h3>{block.title}</h3>
      {(Array.isArray(block.text) ? block.text : [block.text]).map((text) => <p key={text}><Rich text={text} /></p>)}
      <p className="art-case-take"><b>What to take from it.</b> {block.takeaway}</p>
    </section>
  ),
  table: ({ block }) => (
    <div className="art-table">
      <table>
        <thead>
          <tr>
            <td />
            {block.columns.map((column) => <th key={column} scope="col">{column}</th>)}
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row, rowIndex) => (
            <tr key={`${row.label}-${rowIndex}`}>
              <th scope="row">{row.label}</th>
              {row.cells.map((cell, i) => (
                <td key={i}>{typeof cell === "string" ? <Rich text={cell} /> : <><b>{cell.tag}.</b> <Rich text={cell.text} /></>}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ),
  more: ({ block }) => (
    <details className="art-more">
      <summary>
        <span>{block.title}</span>
        {block.minutes ? <small>+{block.minutes} min, optional</small> : null}
      </summary>
      <div className="art-more-body"><Blocks blocks={block.blocks} /></div>
    </details>
  ),
};

export function Blocks({ blocks }) {
  return blocks.map((block, i) => {
    const Component = BLOCKS[block.type];
    return Component ? <Component key={`${block.type}-${i}`} block={block} /> : null;
  });
}

// Blocks for hands-on lessons (code, exercises, OS tabs and so on).
Object.assign(BLOCKS, pythonBlocks(Blocks));

function Recap({ items }) {
  return (
    <ol className="art-list is-numbered art-recap">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ol>
  );
}

const KIND_NAMES = { setup: "Start here", overview: "Module overview", review: "Module review", interview: "Interview questions" };

function Next({ preview, lesson }) {
  const course = getCourse(lesson.courseSlug);
  // "Day 5", "Lesson 3", or a page type such as "Module review".
  const nameOf = (item) => KIND_NAMES[item.kind] || `${course?.unit || "Lesson"} ${item.number}`;
  const index = course ? course.pages.findIndex((item) => item.id === lesson.lessonId) : -1;
  const previous = index > 0 ? course.pages[index - 1] : null;
  const previousLink = previous ? (
    <Link className="art-prev" to={lessonPath(previous)}>← Previous: {KIND_NAMES[previous.kind] ? "" : `${nameOf(previous)}, `}{previous.title}</Link>
  ) : null;

  // The last page published so far has nothing after it: only a way back.
  if (!preview) return previousLink ? <aside className="art-next" aria-label="Previous lesson">{previousLink}</aside> : null;

  const entry = preview.id ? course?.byId.get(preview.id) : course?.byNumber.get(preview.day);
  const title = entry?.title || preview.title;
  const label = preview.label || (entry ? nameOf(entry) : `${course?.unit || "Lesson"} ${preview.day}`);
  return (
    <aside className="art-next" aria-label="Next lesson">
      <span className="art-eyebrow">Next · {label}</span>
      {entry ? <Link to={lessonPath(entry)}>{title}</Link> : <strong>{title}</strong>}
      <p>{preview.connection}</p>
      {previousLink}
    </aside>
  );
}

function Sources({ sections }) {
  const seen = new Set();
  const items = sections.flatMap((section) => section.references || []).filter((r) => !seen.has(r.title) && seen.add(r.title));
  if (!items.length) return null;
  return (
    <div className="art-sources">
      <h4>Further reading</h4>
      <ul>
        {items.map((r) => (
          <li key={r.title}>{r.url ? <ExternalLink href={r.url}>{r.title}</ExternalLink> : r.title}, {r.author}{r.year ? `, ${r.year}` : ""}.{r.note ? ` ${r.note}` : ""}</li>
        ))}
      </ul>
    </div>
  );
}

// Floating section list on the right: where you are, what you have read, and a way to jump.
function SectionPanel({ sections, active, done, reading }) {
  return (
    <aside className="art-panel" aria-label="Sections in this lesson">
      <p className="art-panel-title">On this page</p>
      <ol>
        {sections.map((s) => {
          const isDone = done.includes(s.sectionId);
          return (
            <li key={s.sectionId}>
              <button type="button" className={`${active === s.sectionId ? "is-active" : ""}${isDone ? " is-done" : ""}`} aria-current={active === s.sectionId ? "true" : undefined} onClick={() => scrollToSection(s.sectionId)}>
                <span className="art-panel-mark" aria-hidden="true">{isDone ? "✓" : ""}</span>
                <span>{s.short || s.title}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <div className="art-panel-bar" role="progressbar" aria-label="Lesson read" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(reading * 100)}><i style={{ width: `${Math.round(reading * 100)}%` }} /></div>
      <p className="art-panel-note">{Math.round(reading * 100)}% read</p>
    </aside>
  );
}

// Practice opens in a popup with one tab per question (five at most), so the lesson itself stays short.
const MAX_QUESTIONS = 5;

function PracticeDialog({ open, onClose, exercises, day }) {
  const ref = useRef(null);
  const [tab, setTab] = useState(0);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return undefined;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);
  const state = useLessonState(day);
  const onKeyDown = (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (tab + step + exercises.length) % exercises.length;
    setTab(next);
    document.getElementById(`practice-tab-${next}`)?.focus();
  };
  return (
    <dialog ref={ref} className="art-dialog is-practice" aria-labelledby="art-practice-title" onClose={onClose} onClick={(event) => event.target === ref.current && onClose()}>
      <div className="art-dialog-head">
        <h2 id="art-practice-title">Practice</h2>
        <button type="button" className="art-dialog-x" onClick={onClose} aria-label="Close practice">✕</button>
      </div>
      <div className="art-tabs" role="tablist" aria-label="Practice questions" onKeyDown={onKeyDown}>
        {exercises.map((exercise, i) => {
          const solved = Boolean(state.exercises[exercise.id]?.solved);
          return (
            <button key={exercise.id} id={`practice-tab-${i}`} type="button" role="tab" aria-selected={tab === i} aria-controls={`practice-panel-${i}`} tabIndex={tab === i ? 0 : -1} className={`art-tab${solved ? " is-solved" : ""}`} onClick={() => setTab(i)}>
              Question {i + 1}{solved ? <span aria-label="solved"> ✓</span> : null}
            </button>
          );
        })}
      </div>
      <div className="art-dialog-body">
        {open
          ? exercises.map((exercise, i) => (
              <div key={exercise.id} id={`practice-panel-${i}`} role="tabpanel" aria-labelledby={`practice-tab-${i}`} hidden={tab !== i}>
                <ExerciseBlock block={{ ...exercise, n: i + 1, total: exercises.length }} />
              </div>
            ))
          : null}
      </div>
    </dialog>
  );
}

function PracticeLauncher({ exercises, day }) {
  const [open, setOpen] = useState(false);
  const state = useLessonState(day);
  const solved = exercises.filter((exercise) => state.exercises[exercise.id]?.solved).length;
  return (
    <div className="art-quiz art-practice">
      <p>
        {exercises.length} {exercises.length === 1 ? "question" : "questions"}, one tab each, with hints and the expected output when you want to check. {solved ? <><b>{solved} of {exercises.length}</b> marked solved.</> : "Your progress is saved in this browser."}
      </p>
      <button type="button" className="eng-btn" onClick={() => setOpen(true)}>{solved ? "Continue practice" : "Start practice"}</button>
      <PracticeDialog open={open} onClose={() => setOpen(false)} exercises={exercises} day={day} />
    </div>
  );
}

// A section's own blocks, with its exercises gathered into one popup launcher where the first exercise stood.
function SectionBlocks({ blocks, day }) {
  const exercises = blocks.filter((block) => block.type === "exercise").slice(0, MAX_QUESTIONS);
  if (!exercises.length) return <Blocks blocks={blocks} />;
  const firstAt = blocks.findIndex((block) => block.type === "exercise");
  const before = blocks.slice(0, firstAt);
  const after = blocks.slice(firstAt).filter((block) => block.type !== "exercise");
  return (
    <>
      <Blocks blocks={before} />
      <PracticeLauncher exercises={exercises} day={day} />
      <Blocks blocks={after} />
    </>
  );
}

// The assessment opens in a popup, so the article stays short.
function QuizDialog({ open, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return undefined;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);
  return (
    <dialog ref={ref} className="art-dialog" aria-labelledby="art-quiz-title" onClose={onClose} onClick={(event) => event.target === ref.current && onClose()}>
      <div className="art-dialog-head">
        <h2 id="art-quiz-title">Check yourself</h2>
        <button type="button" className="art-dialog-x" onClick={onClose} aria-label="Close assessment">✕</button>
      </div>
      <div className="art-dialog-body">{open ? <KnowledgeAssessment /> : null}</div>
    </dialog>
  );
}

function QuizLauncher({ lesson, state }) {
  const [open, setOpen] = useState(false);
  const all = lesson.quizQuestions;
  const answered = all.filter((q) => state.quiz.answers[q.id] !== undefined).length;
  const correct = all.filter((q) => state.quiz.answers[q.id] === q.correct).length;
  const label = state.quiz.submitted ? "Review your answers" : answered ? `Continue the quiz (${answered}/${all.length})` : `Take the quiz (${all.length} questions)`;
  return (
    <div className="art-quiz">
      <p>{state.quiz.submitted ? <>You scored <b>{correct} / {all.length}</b>. Review the explanations or try again.</> : (lesson.format === "python" || lesson.format === "java" || lesson.format === "javascript" ? `${all.length} short questions on concepts, scenarios and a few harder cases. Your answers are saved in this browser.` : "Ten short questions on concepts, scenarios and one advanced case. Your answers are saved in this browser.")}</p>
      <button type="button" className="eng-btn" onClick={() => setOpen(true)}>{label}</button>
      <QuizDialog open={open} onClose={() => setOpen(false)} />
    </div>
  );
}

export default function ArticleLesson({ lesson }) {
  const day = lesson.stateKey ?? lesson.dayNumber;
  const course = getCourse(lesson.courseSlug);
  const state = useLessonState(day);
  const progress = useProgress(lesson.courseSlug);
  const { reading } = useOutline();
  const [active, setActive] = useState(lesson.sections[0].sectionId);
  const rootRef = useRef(null);
  const doneRef = useRef(state.done);
  doneRef.current = state.done;
  const value = useMemo(() => ({ lesson, day }), [lesson, day]);
  const sections = lesson.sections;
  // A lesson with a quiz closes in its "assessment" section. One without (the hands-on lessons) closes
  // in its last section, and counts as read once the reader reaches the end of the page.
  const hasQuiz = sections.some((s) => s.sectionId === "assessment");
  const closingId = hasQuiz ? "assessment" : sections[sections.length - 1].sectionId;

  // Publish the outline to the sidebar and keep the current section in step with scrolling.
  useEffect(() => {
    outlineActions.open(day, lesson.title, sections.map((s) => ({ id: s.sectionId, title: s.title, short: s.short || s.title, minutes: s.minutes })));
    return () => outlineActions.close();
  }, [day, lesson.title, sections]);

  useEffect(() => {
    outlineActions.setActive(active);
  }, [active]);

  useEffect(() => {
    const els = sections.map((s) => document.getElementById(`sec-${s.sectionId}`)).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id.replace("sec-", ""));
      },
      { rootMargin: "-120px 0px -55% 0px", threshold: 0 },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections]);

  // Reading progress, and sections count as read once they have scrolled past.
  // The assessment section is completed by submitting the quiz instead.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = rootRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight * 0.6;
      outlineActions.setReading(total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0);
      sections.forEach((s) => {
        if (s.sectionId === "assessment" || doneRef.current.includes(s.sectionId)) return;
        const node = document.getElementById(`sec-${s.sectionId}`);
        const limit = !hasQuiz && s.sectionId === closingId ? window.innerHeight : window.innerHeight * 0.4;
        if (node && node.getBoundingClientRect().bottom < limit) lessonActions.setSectionDone(day, s.sectionId, true);
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [day, sections, hasQuiz, closingId]);

  useEffect(() => {
    if (state.quiz.submitted) lessonActions.setSectionDone(day, "assessment", true);
  }, [state.quiz.submitted, day]);

  const allDone = sections.every((s) => state.done.includes(s.sectionId));
  useEffect(() => {
    if (allDone && !progress.completed.has(String(lesson.lessonId))) setComplete(lesson.courseSlug, lesson.lessonId, true);
  }, [allDone, lesson.courseSlug, lesson.lessonId, progress.completed]);

  return (
    <LessonContext.Provider value={value}>
      <div className="art-layout">
      <div className="art-cols">
      <article className="art" ref={rootRef}>
        <header className="art-head">
          <p className="art-eyebrow">{lesson.eyebrow || `${course?.unit || "Lesson"} ${lesson.dayNumber} · ${course?.groupLabel || "Chapter"} ${lesson.chapterNumber}`} · {lesson.estimatedMinutes || parseInt(lesson.estimatedDuration, 10)} min{lesson.format === "python" || lesson.format === "java" || lesson.format === "javascript" ? "" : " read"}</p>
          <h1 style={{ "--chars": lesson.title.length }}>{lesson.title}</h1>
          <p className="art-dek">{lesson.dek || lesson.introduction}</p>
        </header>

        {sections.map((section) => (
          <section key={section.sectionId} id={`sec-${section.sectionId}`} tabIndex={-1} className="art-sec" aria-labelledby={`h-${section.sectionId}`}>
            <h2 id={`h-${section.sectionId}`} className={section.sectionId === "introduction" ? "sr-only" : undefined}>{section.title}</h2>
            <SectionBlocks day={day} blocks={section.blocks.filter((b) => !["assessment", "takeaways", "reflection", "nextDay"].includes(b.type))} />

            {section.sectionId === "introduction" ? (
              <>
                <h3>What you will learn</h3>
                <ul className="art-list is-bullets">{lesson.learningObjectives.map((o) => <li key={o.id}>{o.text}</li>)}</ul>
              </>
            ) : null}

            {section.sectionId === closingId ? (
              <>
                {section.blocks.filter((b) => b.type === "takeaways").map((b) => (
                  <div key="recap">
                    <h3>{b.title || "Key takeaways"}</h3>
                    <Recap items={b.items} />
                  </div>
                ))}
                {lesson.quizQuestions?.length ? (
                  <>
                    <h3>Check yourself</h3>
                    <QuizLauncher lesson={lesson} state={state} />
                  </>
                ) : null}
                {section.blocks.some((b) => b.type === "reflection") ? <ReflectionPanel block={{ title: "Reflect" }} /> : null}
                <div className="art-share">
                  <h3>Share this lesson</h3>
                  <ShareLinks title={`${lesson.title} — Learn With Palla`} />
                </div>
                <Next preview={lesson.nextDayPreview} lesson={lesson} />
                <Sources sections={sections} />
              </>
            ) : null}
          </section>
        ))}
      </article>
      <SectionPanel sections={sections} active={active} done={state.done} reading={reading} />
      </div>
      </div>
    </LessonContext.Provider>
  );
}
