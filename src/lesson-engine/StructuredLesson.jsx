import { useEffect, useMemo, useRef, useState } from "react";
import { useProgress, setComplete } from "../lib/progress.js";
import { LessonContext } from "./context.js";
import { Blocks, normalizeBlocks, optionalMinutes } from "./SectionRenderer.jsx";
import { KeyTakeaways, References } from "./blocks/Closing.jsx";
import { ContextPanel } from "./blocks/ContextPanel.jsx";
import { LearningObjectives, LessonHero, LessonProgressTracker } from "./blocks/LessonHero.jsx";
import { SectionNav } from "./blocks/SectionNav.jsx";
import { lessonActions, useLessonState } from "./lessonState.js";
import { outlineActions, scrollToSection } from "./nav.js";
import "./engine.css";

function SectionFooter({ section, index, sections, state, day }) {
  const done = state.done.includes(section.sectionId);
  const marked = state.bookmarks.includes(section.sectionId);
  const prev = sections[index - 1];
  const next = sections[index + 1];
  return (
    <footer className="eng-sec-foot">
      <div className="eng-sec-actions">
        <button type="button" className={`eng-btn${done ? " is-done" : ""}`} aria-pressed={done} onClick={() => lessonActions.toggleSection(day, section.sectionId)}>
          {done ? "✓ Section completed" : "Mark section as completed"}
        </button>
        <button type="button" className={`eng-btn is-ghost${marked ? " is-on" : ""}`} aria-pressed={marked} onClick={() => lessonActions.toggleBookmark(day, section.sectionId)}>
          {marked ? "★ Bookmarked" : "☆ Bookmark"}
        </button>
      </div>
      <div className="eng-sec-nav">
        {prev ? <button type="button" onClick={() => scrollToSection(prev.sectionId)}>‹ {prev.short || prev.title}</button> : <span />}
        {next ? <button type="button" onClick={() => scrollToSection(next.sectionId)}>{next.short || next.title} ›</button> : <span />}
      </div>
    </footer>
  );
}

// ArchitectureLessonLayout: renders any structured lesson (eight sections, right-hand context panel).
export default function StructuredLesson({ lesson }) {
  const day = lesson.stateKey ?? lesson.dayNumber;
  const state = useLessonState(day);
  const progress = useProgress(lesson.courseSlug);
  const [active, setActive] = useState(lesson.sections[0].sectionId);
  const rootRef = useRef(null);
  const reading = useRef(0);
  const [readingValue, setReadingValue] = useState(0);

  const sections = useMemo(
    () => lesson.sections.map((s) => ({ ...s, blocks: normalizeBlocks(s) })),
    [lesson],
  );
  const optional = useMemo(() => sections.reduce((sum, s) => sum + optionalMinutes(s.blocks), 0), [sections]);
  const activeIndex = Math.max(0, sections.findIndex((s) => s.sectionId === active));
  const value = useMemo(() => ({ lesson, day }), [lesson, day]);

  // Publish the outline to the sidebar.
  useEffect(() => {
    outlineActions.open(day, lesson.title, sections.map((s) => ({ id: s.sectionId, title: s.title, short: s.short || s.title, minutes: s.minutes })));
    return () => outlineActions.close();
  }, [day, lesson.title, sections]);

  useEffect(() => {
    outlineActions.setActive(active);
  }, [active]);

  // Scroll spy: the section nearest the top of the viewport is the current one.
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

  // Reading progress through the lesson.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = rootRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight * 0.6;
      const fraction = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      reading.current = fraction;
      setReadingValue(fraction);
      outlineActions.setReading(fraction);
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
  }, []);

  // Submitting the assessment completes its section; finishing every section completes the day.
  useEffect(() => {
    if (state.quiz.submitted) lessonActions.setSectionDone(day, "assessment", true);
  }, [state.quiz.submitted, day]);

  const allDone = lesson.sections.every((s) => state.done.includes(s.sectionId));
  useEffect(() => {
    if (allDone && !progress.completed.has(String(lesson.lessonId))) setComplete(lesson.courseSlug, lesson.lessonId, true);
  }, [allDone, lesson.courseSlug, lesson.lessonId, progress.completed]);

  return (
    <LessonContext.Provider value={value}>
      <div className="eng" ref={rootRef}>
        <LessonHero
          lesson={lesson}
          optionalMinutes={optional}
          tracker={<LessonProgressTracker sections={sections} done={state.done} active={active} onJump={scrollToSection} reading={readingValue} />}
        />
        <div className="eng-chipnav">
          <SectionNav variant="chips" sections={sections} active={active} done={state.done} bookmarks={state.bookmarks} onJump={scrollToSection} />
        </div>
        <div className="eng-layout">
          <div className="eng-main">
            {sections.map((section, index) => (
              <section key={section.sectionId} id={`sec-${section.sectionId}`} tabIndex={-1} className={`eng-section${state.done.includes(section.sectionId) ? " is-done" : ""}`} aria-labelledby={`h-${section.sectionId}`}>
                <header className="eng-sec-head">
                  <span className="eng-sec-num">{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    {section.minutes ? <span className="eng-sec-min">{section.minutes} min</span> : null}
                    <h2 id={`h-${section.sectionId}`}>{section.title}</h2>
                    {section.description ? <p>{section.description}</p> : null}
                  </div>
                </header>
                {section.sectionId === "introduction" ? <LearningObjectives items={lesson.learningObjectives} outcomes={lesson.outcomes} /> : null}
                <Blocks blocks={section.blocks} />
                {section.sectionId !== "assessment" && section.keyTakeaways?.length ? (
                  <details className="eng-refs">
                    <summary>Section takeaways</summary>
                    <KeyTakeaways items={section.keyTakeaways} title="" compact />
                  </details>
                ) : null}
                <References items={section.references} />
                <SectionFooter section={section} index={index} sections={sections} state={state} day={day} />
              </section>
            ))}
          </div>
          <div className="eng-side">
            <ContextPanel
              section={sections[activeIndex]}
              index={activeIndex}
              nav={<SectionNav sections={sections} active={active} done={state.done} bookmarks={state.bookmarks} onJump={scrollToSection} />}
            />
          </div>
        </div>
      </div>
    </LessonContext.Provider>
  );
}
