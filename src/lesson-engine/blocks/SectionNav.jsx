import { Icon } from "./ConceptExplanation.jsx";

// The lesson's own sections: a list in the right-hand panel on desktop, scrolling chips on narrow screens.
export function SectionNav({ sections, active, done, bookmarks, onJump, variant = "list" }) {
  return (
    <nav className={`snav is-${variant}`} aria-label="Sections of this lesson">
      {variant === "list" ? <span className="eng-callout-title">In this lesson</span> : null}
      <ol>
        {sections.map((section, index) => {
          const isDone = done.includes(section.sectionId);
          const isActive = active === section.sectionId;
          return (
            <li key={section.sectionId}>
              <button
                type="button"
                className={`${isActive ? "is-active" : ""}${isDone ? " is-done" : ""}`}
                aria-current={isActive ? "location" : undefined}
                onClick={() => onJump(section.sectionId)}
              >
                <span className="snav-dot" aria-hidden="true">{isDone ? <Icon name="check" className="eng-icon" /> : index + 1}</span>
                <span className="snav-name">{section.short || section.title}</span>
                {section.minutes ? <span className="snav-min">{section.minutes}m</span> : null}
                {bookmarks.includes(section.sectionId) ? <span className="snav-mark" title="Bookmarked">★</span> : null}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
