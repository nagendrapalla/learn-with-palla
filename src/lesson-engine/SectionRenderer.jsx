import { useState } from "react";
import { ArchitectureDiagram } from "./diagrams/ArchitectureDiagram.jsx";
import { InteractiveFlowDiagram } from "./diagrams/InteractiveFlowDiagram.jsx";
import { SequenceDiagram } from "./diagrams/SequenceDiagram.jsx";
import { ADRViewer } from "./blocks/ADRViewer.jsx";
import { ArchitectureExercise } from "./blocks/ArchitectureExercise.jsx";
import { CaseStudyViewer } from "./blocks/CaseStudyViewer.jsx";
import { Checklist } from "./blocks/Checklist.jsx";
import { ComparisonPanel } from "./blocks/ComparisonPanel.jsx";
import * as Concept from "./blocks/ConceptExplanation.jsx";
import { KeyTakeaways, NextLessonPreview, ReflectionPanel } from "./blocks/Closing.jsx";
import { DecisionSimulator } from "./blocks/DecisionSimulator.jsx";
import { DecisionTree } from "./blocks/DecisionTree.jsx";
import { InterviewQuestions, KnowledgeAssessment } from "./blocks/KnowledgeAssessment.jsx";
import { Quadrant } from "./blocks/Quadrant.jsx";
import { TradeOffMatrix } from "./blocks/TradeOffMatrix.jsx";
import { IllustrationBlock } from "./illustrations/IllustrationBlock.jsx";

// Block registry: a lesson section is an ordered list of typed blocks, so illustrations and
// interactive elements sit between the explanations they belong to.
const BLOCKS = {
  p: Concept.Paragraph,
  h3: Concept.Heading,
  list: Concept.List,
  callout: Concept.Callout,
  definition: Concept.Definition,
  analogy: Concept.RealWorldAnalogy,
  misconceptions: Concept.Misconceptions,
  beforeAfter: Concept.BeforeAfter,
  benefits: Concept.Benefits,
  cards: Concept.Cards,
  columns: Concept.Columns,
  definitions: Concept.Definitions,
  rows: Concept.NumberedRows,
  illustration: IllustrationBlock,
  diagram: ({ block }) => <ArchitectureDiagram spec={block.spec} />,
  flow: ({ block }) => <InteractiveFlowDiagram spec={block.spec} steps={block.steps} title={block.title} explanation={block.explanation} />,
  sequence: ({ block }) => <SequenceDiagram spec={block.spec} title={block.title} explanation={block.explanation} />,
  comparison: ComparisonPanel,
  matrix: TradeOffMatrix,
  decisionSimulator: DecisionSimulator,
  decisionTree: DecisionTree,
  adr: ADRViewer,
  caseStudy: CaseStudyViewer,
  exercise: ArchitectureExercise,
  assessment: KnowledgeAssessment,
  interviewQuestions: InterviewQuestions,
  takeaways: ({ block }) => <KeyTakeaways items={block.items} title={block.title} />,
  reflection: ReflectionPanel,
  nextDay: NextLessonPreview,
  deeper: Deeper,
  checklist: Checklist,
  quadrant: Quadrant,
};

// Minutes of optional "Go deeper" material in a list of blocks.
export function optionalMinutes(blocks = []) {
  return blocks.reduce(
    (sum, block) => sum + (block.type === "deeper" ? block.minutes || 0 : 0) + optionalMinutes(block.blocks),
    0,
  );
}

// Optional depth: closed by default and rendered only when opened, so the core path stays short.
function Deeper({ block }) {
  const [open, setOpen] = useState(false);
  return (
    <details className="eng-deeper" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>
        <span className="eng-deeper-tag">Go deeper</span>
        <span className="eng-deeper-title">{block.title}</span>
        {block.minutes ? <span className="eng-deeper-min">+{block.minutes} min · optional</span> : null}
      </summary>
      {open ? <div className="eng-deeper-body"><Blocks blocks={block.blocks} /></div> : null}
    </details>
  );
}

function Subsection({ block }) {
  return (
    <section className="eng-sub">
      <h3 className="eng-h3">{block.title}</h3>
      {block.description ? <p className="eng-note">{block.description}</p> : null}
      <Blocks blocks={block.blocks} />
    </section>
  );
}

export function Blocks({ blocks }) {
  return blocks.map((block, i) => {
    if (block.type === "subsection") return <Subsection key={`${block.title}-${i}`} block={block} />;
    const Component = BLOCKS[block.type];
    if (!Component) return null; // unknown block types are skipped, never rendered as placeholders
    return <Component key={`${block.type}-${i}`} block={block} />;
  });
}

// Accepts both the ordered `blocks` form and the named collections of the lesson schema.
export function normalizeBlocks(section) {
  const out = [...(section.blocks || [])];
  (section.teachingContent || []).forEach((item) => out.push(typeof item === "string" ? { type: "p", text: item } : item));
  (section.subsections || []).forEach((sub) => out.push({ type: "subsection", ...sub }));
  (section.illustrations || []).forEach((item) => out.push({ type: "illustration", ...item }));
  (section.diagrams || []).forEach((spec) => out.push({ type: "diagram", spec }));
  (section.animations || []).forEach((item) => out.push({ type: "flow", ...item }));
  (section.examples || []).forEach((item) => out.push({ type: "callout", tone: "tip", ...item }));
  (section.comparisons || []).forEach((item) => out.push({ type: "comparison", ...item }));
  (section.interactiveElements || []).forEach((item) => out.push(item));
  return out;
}
