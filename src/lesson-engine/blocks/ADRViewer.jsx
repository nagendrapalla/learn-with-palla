import { useState } from "react";
import { useLesson } from "../context.js";

function toMarkdown(adr) {
  const list = (items) => items.map((x) => `- ${x}`).join("\n");
  return [
    `# ${adr.id}: ${adr.title}`,
    `Status: ${adr.status}`,
    `## Context\n${adr.context}`,
    `## Decision\n${adr.decision}`,
    `## Options considered\n${adr.options.map((o) => `### ${o.name}${o.chosen ? " (chosen)" : ""}\n${o.summary}\n${list(o.pros.map((p) => `+ ${p}`))}\n${list(o.cons.map((c) => `- ${c}`))}`).join("\n\n")}`,
    `## Consequences\nPositive:\n${list(adr.consequences.positive)}\nNegative:\n${list(adr.consequences.negative)}`,
    `## Risks\n${list(adr.risks)}`,
    `## Assumptions\n${list(adr.assumptions)}`,
  ].join("\n\n");
}

// Architecture Decision Record viewer: the decision, the alternatives that lost, and what it costs.
export function ADRViewer({ block }) {
  const { lesson } = useLesson();
  const adr = lesson.architectureDecisions.find((x) => x.id === block.ref);
  const [copied, setCopied] = useState(false);
  if (!adr) return null;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(toMarkdown(adr));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };
  return (
    <article className="eng-adr" aria-label={`${adr.id}: ${adr.title}`}>
      <header>
        <div>
          <span className="eng-callout-title">Architecture Decision Record · example</span>
          <h4>{adr.id}: {adr.title}</h4>
        </div>
        <span className="eng-chip is-status">{adr.status}</span>
      </header>
      <div className="eng-adr-grid">
        <section><h5>Context</h5><p>{adr.context}</p></section>
        <section className="is-decision"><h5>Decision</h5><p>{adr.decision}</p></section>
      </div>
      <h5 className="eng-adr-h">Options considered</h5>
      <div className="eng-adr-options">
        {adr.options.map((o) => (
          <details key={o.name} open={o.chosen} className={o.chosen ? "is-chosen" : "is-rejected"}>
            <summary><span>{o.name}</span><em>{o.chosen ? "Chosen" : "Rejected"}</em></summary>
            <p>{o.summary}</p>
            <div className="eng-cols">
              <div className="eng-col is-good"><h5>For</h5><ul className="eng-list is-check">{o.pros.map((p) => <li key={p}>{p}</li>)}</ul></div>
              <div className="eng-col is-bad"><h5>Against</h5><ul className="eng-list is-cross">{o.cons.map((c) => <li key={c}>{c}</li>)}</ul></div>
            </div>
          </details>
        ))}
      </div>
      <div className="eng-adr-grid">
        <section><h5>Consequences</h5><ul className="eng-list is-check">{adr.consequences.positive.map((x) => <li key={x}>{x}</li>)}</ul><ul className="eng-list is-cross">{adr.consequences.negative.map((x) => <li key={x}>{x}</li>)}</ul></section>
        <section><h5>Risks</h5><ul className="eng-list">{adr.risks.map((x) => <li key={x}>{x}</li>)}</ul><h5>Assumptions</h5><ul className="eng-list">{adr.assumptions.map((x) => <li key={x}>{x}</li>)}</ul></section>
      </div>
      {adr.contextNote ? <p className="eng-note"><b>Context matters:</b> {adr.contextNote}</p> : null}
      <div className="eng-row-actions"><button type="button" className="eng-link" onClick={copy}>{copied ? "Copied ✓" : "Copy as Markdown"}</button></div>
    </article>
  );
}
