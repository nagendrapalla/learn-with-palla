// Page builder for Analytics Foundations. Same article layout as Python/SQL; lessons stay plain data.
// Filename starts with "_" so the lesson loader never treats this as a page.

function numberExercises(sections) {
  const found = [];
  const walk = (blocks = []) =>
    blocks.forEach((block) => {
      if (block.type === "exercise") found.push(block);
      if (block.type === "os") (block.tabs || []).forEach((tab) => walk(tab.blocks));
      walk(block.blocks);
    });
  sections.forEach((section) => walk(section.blocks));
  return found.map((block, index) => ({ ...block, n: index + 1, total: found.length }));
}

export function makeAnalyticsPage(c) {
  const exercises = numberExercises(c.sections);
  const byId = new Map(exercises.map((exercise) => [exercise.id, exercise]));
  const withNumbers = (blocks = []) =>
    blocks.map((block) => {
      if (block.type === "exercise") return byId.get(block.id);
      if (block.type === "os") return { ...block, tabs: block.tabs.map((tab) => ({ ...tab, blocks: withNumbers(tab.blocks) })) };
      if (block.blocks) return { ...block, blocks: withNumbers(block.blocks) };
      return block;
    });

  const sections = c.sections.map((section, index) => {
    const last = index === c.sections.length - 1;
    return {
      sectionId: section.id,
      short: section.short || section.title,
      title: section.title,
      minutes: section.minutes,
      blocks: [
        ...withNumbers(section.blocks),
        ...(last && c.takeaways ? [{ type: "takeaways", title: "Key takeaways", items: c.takeaways }] : []),
      ],
      ...(section.references ? { references: section.references } : {}),
    };
  });
  if (c.references && sections.length) sections[sections.length - 1].references = c.references;

  return {
    format: "analytics",
    layout: "article",
    kind: c.kind || "lesson",
    dayId: `af-${c.id}`,
    dayNumber: c.number,
    chapterNumber: c.module ?? 0,
    eyebrow: c.eyebrow || `Lesson ${c.number} · Module ${c.module}`,
    title: c.title,
    subtitle: c.subtitle,
    introduction: c.introduction,
    dek: c.dek,
    estimatedMinutes: c.minutes || 15,
    estimatedDuration: `${c.minutes || 15} minutes`,
    learningObjectives: (c.objectives || []).map((text, i) => ({ id: `o${i + 1}`, text })),
    sections,
    quizQuestions: (c.quiz || []).map((item, i) => ({ id: `q${i + 1}`, ...item })),
    packSlug: c.packSlug,
    packTitle: c.packTitle,
    nextDayPreview: c.next,
  };
}

export const p = (text) => ({ type: "p", text });
export const lead = (text) => ({ type: "p", text, lead: true });
export const h3 = (text) => ({ type: "h3", text });
export const ul = (items) => ({ type: "list", style: "bullets", items });
export const ol = (items) => ({ type: "list", style: "numbered", items });
export const t = (title, text) => (text === undefined ? { text: title } : { title, text });
export const note = (title, text) => ({ type: "aside", title, text });
export const warn = (title, text) => ({ type: "aside", tone: "warn", title, text });
export const analogy = (text, title = "An analogy, and where it breaks") => ({ type: "aside", title, text });
export const code = (codeText, lang = "text", more = {}) => ({ type: "code", lang, code: codeText, ...more });
export const table = (columns, ...rows) => ({
  type: "table",
  columns,
  rows: rows.map(([label, ...cells]) => ({ label, cells })),
});
export const pair = (leftTitle, left, rightTitle, right) => ({
  type: "pair",
  columns: [
    { title: leftTitle, style: "check", items: left },
    { title: rightTitle, style: "check", items: right },
  ],
});
export const under = (title, blocks) => ({ type: "internals", title, blocks: Array.isArray(blocks) ? blocks : [blocks] });
export const pack = (slug, title, text) => ({ type: "pack", slug, title, text });
export const part = (id, short, title, blocks, minutes) => ({
  id,
  short,
  title,
  blocks,
  ...(minutes !== undefined ? { minutes } : {}),
});
export const pages = (ids, notes) => ({ type: "pages", ids, ...(notes ? { notes } : {}) });

// Written / workbook exercises. Solution is plain text shown in a code block.
export const ex = (id, kind, title, prompt, hints, solution, explanation, more = {}) => {
  const { lang = "text", code, expected, filename, ...rest } = more;
  return {
    type: "exercise",
    id,
    kind,
    title,
    prompt,
    lang,
    ...(code !== undefined ? { code } : {}),
    ...(expected !== undefined ? { expected } : {}),
    ...(filename ? { filename } : {}),
    hints,
    solution:
      typeof solution === "string"
        ? { code: solution, ...(expected !== undefined ? { output: expected } : {}), explanation }
        : { ...solution, explanation: explanation ?? solution.explanation },
    ...rest,
  };
};

function spread(options, correct, key) {
  const n = options.length;
  let hash = 2166136261;
  for (const ch of key) hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619);
  hash ^= hash >>> 15;
  hash = Math.imul(hash, 2246822507);
  hash ^= hash >>> 13;
  const target = (hash >>> 0) % n;
  const shift = (target - correct + n) % n;
  const moved = new Array(n);
  options.forEach((option, i) => {
    moved[(i + shift) % n] = option;
  });
  return { options: moved, correct: target };
}

export const q = (level, prompt, options, correct, explanation, scenario) => ({
  level,
  prompt,
  ...spread(options, correct, prompt),
  explanation,
  ...(scenario ? { scenario } : {}),
});

export const qs = (scenario, prompt, options, correct, explanation) =>
  q("scenario", prompt, options, correct, explanation, scenario);

export const a = (question, level, answer, codeBlock) => ({
  q: question,
  level,
  a: answer,
  ...(codeBlock ? { code: codeBlock } : {}),
});
export const qa = (...items) => ({ type: "qa", items });

export const SETUP = "[the setup page](/analyst/analytics-foundations/before-you-start-excel-workbooks-and-how-the-course-works)";

/** Overview page builder. */
export function overview(c) {
  return makeAnalyticsPage({
    number: 0,
    kind: "overview",
    eyebrow: `Module ${c.module} · Overview`,
    minutes: c.minutes || 5,
    ...c,
  });
}

/** Interview page builder: basic / intermediate / advanced qa sections. */
export function interview(c) {
  return makeAnalyticsPage({
    id: c.id,
    number: 0,
    module: c.module,
    kind: "interview",
    eyebrow: `Module ${c.module} · Interview questions`,
    title: c.title,
    subtitle: c.subtitle || `Questions asked about ${c.about}, with answers`,
    introduction:
      c.introduction ||
      "These are the questions people are asked about the ideas in this module, in job interviews and in everyday conversations with colleagues. Say your own answer out loud first, then read the answer here to compare.",
    minutes: c.minutes || 15,
    objectives: c.objectives || [
      "Explain the ideas of the module in plain words, out loud",
      "Give a short example with each answer",
      "Answer the follow-up question as well as the first",
    ],
    sections: [
      part("introduction", "Introduction", "How to use this page", [
        lead("A good answer is short, correct and then stops. Aim for two or three sentences, add a tiny example if it helps, and be ready for the follow-up question."),
        ...(c.introExtra || []),
      ]),
      part("basic", "Basic", "Basic questions", [qa(...c.basic)], 4),
      part("intermediate", "Intermediate", "Intermediate questions", [qa(...c.intermediate)], 5),
      part("advanced", "Advanced", "Advanced questions", [qa(...c.advanced)], 4),
    ],
    takeaways: c.takeaways,
    references: c.references,
    next: c.next,
  });
}

/** Review page: pages recap, mini-project, case, quiz. */
export function review(c) {
  return makeAnalyticsPage({
    id: c.id,
    number: 0,
    module: c.module,
    kind: "review",
    eyebrow: `Module ${c.module} · Review`,
    title: c.title,
    subtitle: c.subtitle || "Recap, mini project, real-world case and quiz",
    introduction: c.introduction,
    minutes: c.minutes || 25,
    objectives: c.objectives,
    sections: [
      part("introduction", "Introduction", "Before you begin", [
        lead(
          "Try the recap from memory first: read each line, say the idea aloud, and only then open the lesson if you cannot. Retrieving an idea teaches it better than rereading it.",
        ),
      ]),
      part("recap", "Recap", "The module in one page", [pages(c.ids, c.notes)], 3),
      part("project", "Mini project", `Mini project: ${c.project.short}`, [
        p("Build this on your own before you look at the sample."),
        { type: "project", ...c.project.block },
      ], 8),
      part("case-study", "In the wild", "In real projects", [
        lead(c.real.lead),
        h3("How this module helps"),
        ul(c.real.helps),
        note(c.real.title, `${c.real.text}${c.real.takeaway ? ` Takeaway: ${c.real.takeaway}` : ""}`),
        h3("Try it on your own work"),
        ol(c.real.tryIt),
      ], 4),
      part("assessment", "Quiz", "Check yourself", [
        p(c.quizIntro || "Answer without looking back, then read the explanations — especially for the ones you got wrong."),
        { type: "assessment" },
      ], 10),
    ],
    takeaways: c.takeaways,
    quiz: c.quiz,
    references: c.references,
    next: c.next,
    packSlug: c.packSlug,
    packTitle: c.packTitle,
  });
}
