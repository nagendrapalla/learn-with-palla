import { useState } from "react";
import { useLesson } from "../context.js";
import { ArchitectureDiagram } from "../diagrams/ArchitectureDiagram.jsx";
import { InteractiveFlowDiagram } from "../diagrams/InteractiveFlowDiagram.jsx";
import { SequenceDiagram } from "../diagrams/SequenceDiagram.jsx";
import { ADRViewer } from "./ADRViewer.jsx";

const TABS = [
  ["business", "Business"],
  ["requirements", "Requirements"],
  ["architecture", "Architecture"],
  ["failures", "Failure scenarios"],
  ["decisions", "Decisions & trade-offs"],
];

const Bullets = ({ title, items }) => (
  <div className="eng-listwrap"><h4 className="eng-h4">{title}</h4><ul className="eng-list">{items.map((x) => <li key={x}>{x}</li>)}</ul></div>
);

// Realistic enterprise case study, organised so the learner can move from the business
// problem to the structure, then stress it with failures and see the decisions behind it.
export function CaseStudyViewer({ block }) {
  const { lesson } = useLesson();
  const cs = lesson.caseStudies.find((x) => x.id === block.ref);
  const tabs = TABS.filter(([id]) => !block.tabs || block.tabs.includes(id));
  const [tab, setTab] = useState(block.defaultTab || tabs[0][0]);
  const [failure, setFailure] = useState(0);
  if (!cs) return null;
  const fail = cs.failureScenarios[failure];

  return (
    <section className="eng-case" aria-label={cs.title}>
      <header className="eng-case-head">
        <span className="eng-callout-title">Case study · illustrative, fictional company</span>
        <h4>{cs.title}</h4>
        <p>{cs.tagline}</p>
        {block.compact && cs.brief ? <p className="eng-case-brief">{cs.brief}</p> : null}
      </header>
      <div className="eng-tabs" role="tablist" aria-label="Case study parts">
        {tabs.map(([id, label]) => (
          <button key={id} type="button" role="tab" id={`cs-tab-${id}`} aria-selected={tab === id} aria-controls={`cs-panel-${id}`} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>

      <div className="eng-tabpanel" role="tabpanel" id={`cs-panel-${tab}`} aria-labelledby={`cs-tab-${tab}`}>
        {tab === "business" ? (
          <>
            <div className="eng-listwrap"><h4 className="eng-h4">Business background</h4><p className="eng-p">{cs.background}</p></div>
            <Bullets title="Business requirements" items={cs.businessRequirements} />
          </>
        ) : null}

        {tab === "requirements" ? (
          <div className="eng-cols is-three">
            <div className="eng-col"><h5>Functional</h5><ul className="eng-list">{cs.functional.map((x) => <li key={x}>{x}</li>)}</ul></div>
            <div className="eng-col is-hot"><h5>Non-functional</h5><ul className="eng-list">{cs.nonFunctional.map((x) => <li key={x}>{x}</li>)}</ul></div>
            <div className="eng-col"><h5>Technical constraints</h5><ul className="eng-list">{cs.constraints.map((x) => <li key={x}>{x}</li>)}</ul></div>
          </div>
        ) : null}

        {tab === "architecture" ? (
          <>
            <ArchitectureDiagram spec={{ ...cs.diagram, title: "Proposed architecture: click any element" }} />
            <InteractiveFlowDiagram spec={cs.diagram} steps={cs.dataFlow} title="Data flow: placing an order (happy path)" explanation="Follow one order from the browser to the confirmation email. Note which calls are synchronous and which go through the broker." />
            {block.compact ? null : (
              <>
                <SequenceDiagram spec={cs.sequence} title="The same flow as a sequence diagram" />
                <div className="eng-listwrap">
                  <h4 className="eng-h4">Component responsibilities</h4>
                  <dl className="eng-dl">{cs.diagram.nodes.map((n) => <div key={n.id}><dt>{n.label}</dt><dd>{n.summary}</dd></div>)}</dl>
                </div>
                <div className="eng-listwrap">
                  <h4 className="eng-h4">Communication mechanisms</h4>
                  <div className="eng-table-wrap">
                    <table className="eng-table">
                      <thead><tr><th scope="col">Between</th><th scope="col">Mechanism</th><th scope="col">Why</th></tr></thead>
                      <tbody>{cs.communication.map((row) => <tr key={row.between}><th scope="row">{row.between}</th><td>{row.mechanism}</td><td>{row.why}</td></tr>)}</tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </>
        ) : null}

        {tab === "failures" ? (
          <>
            <div className="eng-focus" role="group" aria-label="Failure scenario">
              {cs.failureScenarios.map((f, i) => (
                <button key={f.title} type="button" aria-pressed={failure === i} onClick={() => setFailure(i)}>{f.title}</button>
              ))}
            </div>
            <InteractiveFlowDiagram key={fail.title} spec={cs.diagram} steps={fail.steps} title={fail.title} />
            <div className="eng-cols">
              <div className="eng-col is-bad"><h5>What goes wrong</h5><p>{fail.problem}</p></div>
              <div className="eng-col is-good"><h5>How the design responds</h5><p>{fail.mitigation}</p></div>
            </div>
          </>
        ) : null}

        {tab === "decisions" ? (
          <>
            {cs.decisionRefs.map((ref) => <ADRViewer key={ref} block={{ ref }} />)}
            <Bullets title="Other decisions made" items={cs.decisions} />
            <div className="eng-cols">
              <div className="eng-col is-bad"><h5>Trade-offs accepted</h5><ul className="eng-list">{cs.tradeoffs.map((x) => <li key={x}>{x}</li>)}</ul></div>
              <div className="eng-col"><h5>Alternative solutions</h5><ul className="eng-list">{cs.alternatives.map((x) => <li key={x.title}><b>{x.title}.</b> {x.text}</li>)}</ul></div>
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
