import { Icon } from "./ConceptExplanation.jsx";

// Right-hand panel (desktop): terms, related topics, insights and takeaways for the section in view.
export function ContextPanel({ section, index, nav }) {
  if (!section) return null;
  const ctx = section.context || {};
  return (
    <aside className="eng-context" aria-label="Lesson sections and context">
      {nav}
      <span className="eng-callout-title eng-context-title">Section {index + 1} · {section.short || section.title}</span>
      {ctx.terms?.length ? (
        <div>
          <h4>Key concepts</h4>
          <dl>{ctx.terms.map((t) => <div key={t.term}><dt>{t.term}</dt><dd>{t.definition}</dd></div>)}</dl>
        </div>
      ) : null}
      {ctx.insights?.length ? (
        <div>
          <h4>Architectural insight</h4>
          <ul className="is-insight">{ctx.insights.map((x) => <li key={x}><Icon name="bulb" className="eng-icon" /><span>{x}</span></li>)}</ul>
        </div>
      ) : null}
      {ctx.related?.length ? (
        <div>
          <h4>Related topics</h4>
          <ul>{ctx.related.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      ) : null}
      {section.keyTakeaways?.length ? (
        <div>
          <h4>Section takeaways</h4>
          <ul className="is-take">{section.keyTakeaways.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      ) : null}
    </aside>
  );
}
