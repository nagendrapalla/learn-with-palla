// Turns a lesson written with makeLesson (see _kit.js) into the article layout used by Day 1 and Day 2:
// one narrow column of text with small static figures, plain lists and tables, and the quiz in a popup.
// The lesson's data stays the same; this file only chooses how each block reads in an article.
// Interactive pieces (decision trees, simulators, matrices, animated flows) become plain text, lists,
// tables or a static diagram, so nothing the lesson teaches is dropped.
import { makeLesson } from "./_kit.js";
import { PRACTICE } from "./_practice.js";

const SECTION_TITLES = { introduction: "Introduction", assessment: "Recap and quiz" };
const unquote = (text) => text.replace(/^[“"'‘]+|[”"'’]+$/g, "");
// Instructions for a widget ("Select a cell", "Tick what is true") make no sense in an article.
const widgetWords = /\b(select|click|tap|tick|step through|yes or no|drag|slider|node|nodes)\b/i;
const tidyTitle = (text) => (text ? text.replace(/\.? Tick [^?.]*$/i, "") : text);
const withoutWidgetSentences = (text = "") =>
  text.split(/(?<=[.!?])\s+/).filter((sentence) => !/\b(step through|select|click|tap|tick|drag|set what matters)\b/i.test(sentence)).join(" ");
const capitalise = (text) => text.charAt(0).toUpperCase() + text.slice(1);

// Walk a yes/no tree: each question becomes a line with what a "yes" (or "no") leads to.
function treeItems(tree) {
  const get = (key) => tree.nodes[key];
  const items = [];
  const answer = (prefix, result) => `${prefix}${result.title}. ${result.text}`;
  let key = tree.start;
  for (let guard = 0; key && guard < 30; guard += 1) {
    const node = get(key);
    if (node.result) {
      items.push({ title: "If none of those apply", text: answer("", node.result) });
      return items;
    }
    const yes = get(node.yes);
    const no = get(node.no);
    if (yes?.result) {
      items.push({ title: node.question, text: answer("Yes: ", yes.result) });
      key = node.no;
    } else if (no?.result) {
      items.push({ title: node.question, text: answer("No: ", no.result) });
      key = node.yes;
    } else {
      // Branches on both sides: list every outcome instead.
      const leaves = Object.values(tree.nodes).filter((n) => n.result).map((n) => ({ title: n.result.title, text: n.result.text }));
      return leaves;
    }
  }
  return items;
}

function convert(blocks = [], ctx = { adrs: [] }) {
  return blocks.flatMap((block) => {
    const title = (text) => (text ? [{ type: "h3", text: tidyTitle(text) }] : []);
    const intro = (text) => (text && !widgetWords.test(text) ? [{ type: "p", text }] : []);
    switch (block.type) {
      case "p": {
        const text = withoutWidgetSentences(block.text);
        return text ? [{ type: "p", lead: block.lead, text }] : [];
      }
      case "callout":
        return [{ type: "aside", title: block.title, text: block.text }];
      case "definition":
        return [{ type: "quote", term: block.term, text: block.text, note: block.note }];
      case "list":
        return [...title(block.title), { type: "list", style: block.style === "numbered" ? "numbered" : "bullets", items: block.items }];
      case "rows":
      case "cards":
        return [...title(block.title), { type: "list", items: block.items.map((i) => ({ title: i.title, text: i.text })) }];
      case "columns":
        return [
          ...title(block.title),
          {
            type: "pair",
            columns: block.columns.map((c) => ({
              title: c.title,
              style: c.style === "check" || c.style === "cross" ? c.style : "bullets",
              items: c.items || [c.text],
            })),
          },
        ];
      case "analogy":
        return [
          ...title(block.title),
          { type: "p", text: block.text },
          { type: "list", items: block.pairs.map(([from, to]) => `${from} → ${to}`) },
          ...(block.limit ? [{ type: "aside", title: "Where the analogy breaks", text: block.limit }] : []),
        ];
      case "misconceptions":
        return [...title(block.title || "Common mistakes"), { type: "list", items: block.items.map((i) => ({ title: unquote(i.myth), text: i.reality })) }];
      case "decisionTree":
        return [...title(block.title), ...intro(block.intro), { type: "list", items: treeItems(block) }];
      case "decisionSimulator": {
        const label = (s) => block.verdicts[s.verdict]?.label || s.verdict;
        const short = block.scenarios.every((s) => label(s).length <= 16);
        return [
          ...title(block.title),
          ...intro(block.intro),
          short
            ? { type: "verdicts", items: block.scenarios.map((s) => ({ text: s.text, tag: label(s), why: s.explanation })) }
            : { type: "list", items: block.scenarios.map((s) => ({ title: s.text, text: `${label(s)}. ${s.explanation}` })) },
        ];
      }
      case "comparison":
        return [
          ...title(block.title),
          { type: "table", columns: block.columns.map((c) => c.label), rows: block.rows.map((r) => ({ label: r.label, cells: block.columns.map((c) => r.values[c.id] ?? "") })) },
          ...(block.guidance?.length ? [{ type: "list", items: block.guidance.map((g) => ({ title: g.when.replace(/:$/, ""), text: g.choose })) }] : []),
        ];
      case "matrix":
        return [
          ...title(block.title),
          ...intro(block.intro),
          {
            type: "table",
            columns: block.options.map((o) => o.label),
            rows: block.qualities.map((quality) => ({
              label: quality.label,
              cells: block.options.map((o) => {
                const cell = quality.scores[o.id];
                return cell ? { tag: capitalise(cell.score), text: cell.note } : "";
              }),
            })),
          },
        ];
      case "checklist":
        return [...title(block.title), ...intro(block.intro), { type: "list", items: block.items }];
      case "quadrant":
        return [
          ...title(block.title),
          ...intro(block.intro),
          { type: "list", items: block.cells.map((c) => ({ title: c.tag, text: `${c.label}. ${c.text}` })) },
        ];
      case "beforeAfter":
        return [
          ...title(block.title),
          { type: "figure", scene: block.before.diagram, alt: block.before.alt || block.before.title, caption: `${block.before.title}. ${block.before.text}` },
          { type: "figure", scene: block.after.diagram, alt: block.after.alt || block.after.title, caption: `${block.after.title}. ${block.after.text}` },
        ];
      case "flow":
        return [
          { type: "figure", scene: block.spec, alt: block.spec.alt, caption: block.title },
          { type: "list", style: "numbered", items: block.steps.map((s) => ({ title: s.title, text: s.text })) },
          ...(block.explanation && !widgetWords.test(block.explanation) ? [{ type: "aside", text: block.explanation }] : []),
        ];
      case "diagram": {
        const views = block.spec.views || [block.spec];
        return [
          ...views.map((view) => ({
            type: "figure",
            scene: view,
            alt: [block.spec.alt, view.label].filter(Boolean).join(": "),
            caption: [view.label, view.concern].filter(Boolean).join(". "),
          })),
          ...(block.spec.explanation && !widgetWords.test(block.spec.explanation) ? [{ type: "aside", text: block.spec.explanation }] : []),
        ];
      }
      case "adr": {
        const adr = ctx.adrs.find((x) => x.id === block.ref);
        if (!adr) return [];
        const sentence = (items) => items.map((item) => (/[.!?]$/.test(item) ? item : `${item}.`)).join(" ");
        return [
          { type: "h3", text: `Example record: ${adr.id}, ${adr.title}` },
          { type: "list", items: [{ title: "Status", text: `${adr.status}.` }, { title: "Context", text: adr.context }, { title: "Decision", text: adr.decision }] },
          {
            type: "table",
            columns: adr.options.map((o) => (o.chosen ? `${o.name} (chosen)` : o.name)),
            rows: [
              { label: "What it is", cells: adr.options.map((o) => o.summary) },
              { label: "Upsides", cells: adr.options.map((o) => sentence(o.pros)) },
              { label: "Downsides", cells: adr.options.map((o) => sentence(o.cons)) },
            ],
          },
          {
            type: "list",
            items: [
              { title: "Consequences", text: `Good: ${sentence(adr.consequences.positive)} Costs: ${sentence(adr.consequences.negative)}` },
              { title: "Risks", text: sentence(adr.risks) },
              { title: "Assumptions", text: sentence(adr.assumptions) },
            ],
          },
        ];
      }
      case "deeper":
        return [{ type: "more", title: block.title, minutes: block.minutes, blocks: convert(block.blocks, ctx) }];
      case "assessment":
      case "takeaways":
      case "reflection":
      case "nextDay":
        return [block];
      default:
        return [];
    }
  });
}

// The practical section that follows the teaching: how the lesson helps on real projects, one real case,
// and three things to try. Its content lives in _practice.js, keyed by day.
function practiceSection(practice) {
  const { example } = practice;
  // "Real-world example: the year 2000 problem" is shown as a label and a title.
  const [label, ...rest] = example.title.split(": ");
  const caseTitle = capitalise(rest.join(": ") || example.title);
  return {
    sectionId: "case-study",
    short: "In practice",
    minutes: 2,
    title: "In real projects",
    blocks: [
      { type: "p", lead: true, text: practice.intro },
      { type: "h3", text: "How this helps on a real project" },
      { type: "list", items: practice.helps },
      { type: "case", label, title: caseTitle, text: example.text, takeaway: example.takeaway },
      { type: "h3", text: "Try it on your own project" },
      { type: "list", style: "numbered", items: practice.steps },
    ],
    ...(practice.references ? { references: practice.references } : {}),
  };
}

// Adds that section (before the quiz) to an article-style lesson, and the two minutes it takes to read.
export function withPractice(lesson, practice = PRACTICE[lesson.dayNumber]) {
  if (!practice || lesson.sections.some((section) => section.sectionId === "case-study")) return lesson;
  const sections = [...lesson.sections];
  sections.splice(sections.findIndex((section) => section.sectionId === "assessment"), 0, practiceSection(practice));
  const minutes = sections.reduce((sum, section) => sum + (section.minutes || 0), 0);
  return { ...lesson, sections, estimatedMinutes: minutes, estimatedDuration: `${minutes} minutes` };
}

// `config.practice` (optional) carries the "In real projects" content with the lesson itself. Days 1 to 37
// keep theirs in _practice.js and _practice-11-37.js.
export function makeArticle(config) {
  const lesson = makeLesson(config);
  const article = {
    ...lesson,
    layout: "article",
    sections: lesson.sections.map((section) => ({
      sectionId: section.sectionId,
      short: section.short,
      minutes: section.minutes,
      title: SECTION_TITLES[section.sectionId] || section.title,
      blocks: convert(section.blocks, { adrs: lesson.architectureDecisions || [] }),
      ...(section.references ? { references: section.references } : {}),
    })),
  };
  return withPractice(article, config.practice || PRACTICE[lesson.dayNumber]);
}
