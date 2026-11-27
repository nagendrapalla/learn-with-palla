import { DiagramCanvas } from "../diagrams/DiagramCanvas.jsx";

const ICONS = {
  target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.2" /></>,
  trend: <path d="m3 17 6-6 4 4 8-9M15 6h6v6" />,
  chat: <path d="M4 5h16v11H9l-5 4V5Z" />,
  refresh: <path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6" />,
  book: <><path d="M3 5.5C5 4 8.5 4 12 6c3.5-2 7-2 9-.5v13c-2-1.5-5.5-1.5-9 .5-3.5-2-7-2-9-.5V5.5Z" /><path d="M12 6v13" /></>,
  check: <><circle cx="12" cy="12" r="9" /><path d="m8 12.5 2.8 2.8L16 9.5" /></>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 13 9 5 9-5" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  shield: <path d="M12 3 4.5 6v5.5c0 4.5 3.2 8 7.5 9.5 4.3-1.5 7.5-5 7.5-9.5V6L12 3Z" />,
  users: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20a6 6 0 0 1 12 0" /><circle cx="17" cy="9" r="2.5" /><path d="M16 14.2A5 5 0 0 1 21 19" /></>,
  bulb: <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3Z" />,
  alert: <><path d="M12 3.5 2.5 20h19L12 3.5Z" /><path d="M12 10v4.5M12 17.4v.01" /></>,
};

export function Icon({ name, className = "eng-icon" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      {ICONS[name] || ICONS.check}
    </svg>
  );
}

export function Paragraph({ block }) {
  return <p className={`eng-p${block.lead ? " is-lead" : ""}`}>{block.text}</p>;
}

export function Heading({ block }) {
  return <h3 className="eng-h3">{block.text}</h3>;
}

export function List({ block }) {
  const Tag = block.style === "numbered" ? "ol" : "ul";
  return (
    <div className="eng-listwrap">
      {block.title ? <h4 className="eng-h4">{block.title}</h4> : null}
      <Tag className={`eng-list is-${block.style || "bullets"}`}>
        {block.items.map((item) => (
          <li key={typeof item === "string" ? item : item.title}>
            {typeof item === "string" ? item : <><b>{item.title}</b> {item.text}</>}
          </li>
        ))}
      </Tag>
    </div>
  );
}

export function Callout({ block }) {
  return (
    <aside className={`eng-callout is-${block.tone || "idea"}`}>
      {block.title ? <span className="eng-callout-title">{block.title}</span> : null}
      <p>{block.text}</p>
    </aside>
  );
}

export function Definition({ block }) {
  return (
    <div className="eng-definition">
      <span className="eng-callout-title">{block.label || "Definition"}</span>
      <p><b>{block.term}.</b> {block.text}</p>
      {block.note ? <small>{block.note}</small> : null}
    </div>
  );
}

export function RealWorldAnalogy({ block }) {
  return (
    <section className="eng-analogy" aria-label={block.title}>
      <header>
        <span className="eng-callout-title">Real-world analogy</span>
        <h4>{block.title}</h4>
      </header>
      <p>{block.text}</p>
      <div className="eng-analogy-pairs" role="table" aria-label="Analogy mapping">
        <div className="eng-analogy-head" role="row"><span role="columnheader">{block.fromLabel || "In the analogy"}</span><span /><span role="columnheader">{block.toLabel || "In software"}</span></div>
        {block.pairs.map(([from, to]) => (
          <div className="eng-analogy-row" role="row" key={from}><span role="cell">{from}</span><span aria-hidden="true">→</span><span role="cell">{to}</span></div>
        ))}
      </div>
      {block.limit ? <small className="eng-analogy-limit"><b>Where the analogy breaks:</b> {block.limit}</small> : null}
    </section>
  );
}

export function Misconceptions({ block }) {
  return (
    <div className="eng-myths">
      <h4 className="eng-h4">{block.title || "Common misconceptions"}</h4>
      {block.items.map((item) => (
        <details key={item.myth} className="eng-myth">
          <summary><Icon name="alert" /> <span>“{item.myth}”</span></summary>
          <p><b>Reality:</b> {item.reality}</p>
        </details>
      ))}
    </div>
  );
}

export function BeforeAfter({ block }) {
  return (
    <figure className="eng-figure">
      {block.title ? <figcaption className="eng-figure-title">{block.title}</figcaption> : null}
      <div className="eng-ba">
        {[["Before", "is-before", block.before], ["After", "is-after", block.after]].map(([label, tone, side]) => (
          <div key={label} className={`eng-ba-side ${tone}`}>
            <span className="eng-chip">{label}</span>
            <h4>{side.title}</h4>
            <div className="eng-stage is-mini"><DiagramCanvas view={side.diagram} compact label={side.alt || side.title} /></div>
            <p>{side.text}</p>
          </div>
        ))}
      </div>
      {block.caption ? <p className="eng-caption">{block.caption}</p> : null}
    </figure>
  );
}

export function Benefits({ block }) {
  return (
    <div className="eng-listwrap">
      {block.title ? <h4 className="eng-h4">{block.title}</h4> : null}
      <ul className="eng-benefits">
        {block.items.map((item) => (
          <li key={item.title}>
            <span className="eng-benefit-ico"><Icon name={item.icon} /></span>
            <div><b>{item.title}</b><small>{item.text}</small></div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Cards({ block }) {
  return (
    <div className="eng-listwrap">
      {block.title ? <h4 className="eng-h4">{block.title}</h4> : null}
      <ul className="eng-cards">
        {block.items.map((item) => (
          <li key={item.title} className={item.tone ? `is-${item.tone}` : ""}>
            <b>{item.title}</b>
            <p>{item.text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Columns({ block }) {
  return (
    <div className="eng-listwrap">
      {block.title ? <h4 className="eng-h4">{block.title}</h4> : null}
      <div className="eng-cols">
        {block.columns.map((col) => (
          <div key={col.title} className={`eng-col ${col.tone ? `is-${col.tone}` : ""}`}>
            <h5>{col.title}</h5>
            <ul className={`eng-list is-${col.style || "bullets"}`}>
              {col.items.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Definitions({ block }) {
  return (
    <div className="eng-listwrap">
      {block.title ? <h4 className="eng-h4">{block.title}</h4> : null}
      <dl className="eng-dl">
        {block.items.map((item) => (
          <div key={item.term}><dt>{item.term}</dt><dd>{item.text}</dd></div>
        ))}
      </dl>
    </div>
  );
}

export function NumberedRows({ block }) {
  return (
    <div className="eng-listwrap">
      {block.title ? <h4 className="eng-h4">{block.title}</h4> : null}
      <ol className="eng-rows">
        {block.items.map((item, i) => (
          <li key={item.title}>
            <span className="eng-n">{String(i + 1).padStart(2, "0")}</span>
            <div><b>{item.title}</b><small>{item.text}</small></div>
          </li>
        ))}
      </ol>
    </div>
  );
}
