// Page builder and authoring helpers for SQL for Data Analysts.
// Uses the same article/lesson-engine block format as Python, with PostgreSQL / MySQL / Oracle dialect tabs,
// 20/80 theory-to-practice shaping, "What you will learn" introduction section, and collapsible solutions.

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

export function makeSqlPage(c) {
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
    format: "sql",
    layout: "article",
    kind: c.kind || "lesson",
    dayId: `sql-${c.id}`,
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
export const code = (codeText, lang = "sql", more = {}) => ({ type: "code", lang, code: codeText, ...more });
export const sql = (codeText, more = {}) => code(codeText, "sql", more);
export const sh = (codeText, more = {}) => code(codeText, "bash", more);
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

export const sqlTabs = (postgresql, mysql, oracle) => ({
  type: "os",
  tabs: [
    { os: "postgresql", label: "PostgreSQL", blocks: Array.isArray(postgresql) ? postgresql : [postgresql] },
    { os: "mysql", label: "MySQL", blocks: Array.isArray(mysql) ? mysql : [mysql] },
    { os: "oracle", label: "Oracle", blocks: Array.isArray(oracle) ? oracle : [oracle] },
  ],
});

export const osTabs = (windows, macos, linux) => ({
  type: "os",
  tabs: [
    { os: "windows", label: "Windows", blocks: Array.isArray(windows) ? windows : [windows] },
    { os: "macos", label: "macOS", blocks: Array.isArray(macos) ? macos : [macos] },
    { os: "linux", label: "Linux", blocks: Array.isArray(linux) ? linux : [linux] },
  ],
});

export const ex = (id, kind, title, prompt, starterCode, expected, hints, solutionCode, explanation, more = {}) => ({
  type: "exercise",
  id,
  kind,
  title,
  prompt,
  code: starterCode,
  ...(expected !== undefined ? { expected } : {}),
  hints,
  solution: { code: solutionCode, ...(expected !== undefined ? { output: expected } : {}), explanation },
  ...more,
});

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
  options.forEach((option, i) => { moved[(i + shift) % n] = option; });
  return { options: moved, correct: target };
}

// Supports both q(level, prompt, choices, answerIndex, explanation, scenario?) and legacy 4-arg q(question, choices, answerIndex, explanation).
export const q = (a0, a1, a2, a3, a4, a5) => {
  if (typeof a1 === "string") {
    return {
      level: a0,
      prompt: a1,
      ...spread(a2, a3, a1),
      explanation: a4,
      ...(a5 ? { scenario: a5 } : {}),
    };
  }
  return {
    level: "concept",
    prompt: a0,
    ...spread(a1, a2, a0),
    explanation: a3,
  };
};

export const qScenario = (scenario, prompt, choices, answerIndex, explanation) =>
  q("scenario", prompt, choices, answerIndex, explanation, scenario);

export const qs = (items) => ({ type: "qa", items });
export const a = (text, codeText, outputText) => ({
  text,
  ...(codeText ? { code: sql(codeText, outputText ? { output: outputText } : {}) } : {}),
});
export const qa = (level, question, answer, codeText, outputText) => {
  if (answer && typeof answer === "object" && !Array.isArray(answer)) {
    return { level, q: question, a: answer.text, ...(answer.code ? { code: answer.code } : {}) };
  }
  return {
    level,
    q: question,
    a: answer,
    ...(codeText ? { code: sql(codeText, outputText ? { output: outputText } : {}) } : {}),
  };
};

const wordsOf = (value) =>
  typeof value === "string"
    ? value.split(/\s+/).filter(Boolean).length
    : Array.isArray(value)
    ? value.reduce((sum, item) => sum + wordsOf(item), 0)
    : value && typeof value === "object"
    ? Object.entries(value).reduce((sum, [key, item]) => sum + (["code", "output", "lang", "filename", "type", "expected"].includes(key) ? 0 : wordsOf(item)), 0)
    : 0;

function splitIntro(text = "") {
  const match = text.match(/^(.+?[.!?])\s+([\s\S]*)$/);
  return match ? [match[1], match[2]] : [text, ""];
}

const THEORY_WORDS = 360;

export function lesson(c) {
  const [dek, rest] = splitIntro(c.introduction);
  const rawParts = (c.parts || []).map((pt) => part(pt.id, pt.short, pt.title, pt.blocks, pt.minutes));
  const theory = [];
  const deeper = [];
  let used = 0;
  for (const pt of rawParts) {
    const size = wordsOf(pt.blocks);
    if (theory.length === 0 || used + size <= THEORY_WORDS) {
      theory.push(pt);
      used += size;
    } else {
      deeper.push(pt);
    }
  }
  const totalUsed = used || 1;
  const timedTheory = theory.map((pt) => ({
    ...pt,
    minutes: pt.minutes ?? Math.max(1, Math.round((3 * wordsOf(pt.blocks)) / totalUsed)),
  }));
  const mistakes = c.mistakes?.length
    ? (c.mistakes[0]?.type === "h3" ? c.mistakes : [h3("Common mistakes at this stage"), ...c.mistakes])
    : [];
  const deeperBlocks = [
    ...deeper.flatMap((pt) => [h3(pt.title), ...pt.blocks]),
    ...mistakes,
  ];

  const hasIntro = rawParts.some((pt) => pt.id === "introduction");
  const sections = [
    ...(hasIntro
      ? []
      : [
          part(
            "introduction",
            "Introduction",
            c.introTitle || "Where this fits",
            [lead(rest || c.introduction), ...(c.introExtra || [])],
            1,
          ),
        ]),
    ...timedTheory,
    ...(deeperBlocks.length
      ? [
          part(
            "deeper",
            "Go deeper",
            "Common mistakes and edge cases",
            [{ type: "more", title: "Open the common mistakes and dialect edge cases", blocks: deeperBlocks }],
            1,
          ),
        ]
      : []),
    ...(c.exercises?.length
      ? [
          part(
            "practice",
            "Practice",
            "Practice",
            [
              p(
                c.practiceIntro ||
                  "Open Practice and work through all six questions on your own database (PostgreSQL, MySQL, or Oracle) using our sample datasets before checking the solution.",
              ),
              ...c.exercises,
            ],
            12,
          ),
        ]
      : []),
  ];

  return makeSqlPage({
    ...c,
    dek: c.dek || dek,
    kind: "lesson",
    sections,
  });
}

export function overview(c) {
  return makeSqlPage({
    ...c,
    kind: "overview",
    number: 0,
    eyebrow: `Module ${c.module} · Overview`,
  });
}

export function review(c) {
  if (c.ids && c.project && c.real) {
    return makeSqlPage({
      ...c,
      subtitle: c.subtitle || "Recap, mini project, real-world case study, and 15-question quiz.",
      minutes: c.minutes || 20,
      kind: "review",
      number: 0,
      eyebrow: `Module ${c.module} · Review`,
      sections: [
        part("introduction", "Introduction", "Before you begin", [lead(c.introLead || "Try the recap from memory first: scan each lesson topic, say the SQL rule aloud, and revisit a lesson only for gaps.")], 1),
        part("recap", "Recap", "The module in one page", [{ type: "pages", ids: c.ids, notes: c.notes }], 3),
        part("project", `Mini project`, `Mini project: ${c.project.short}`, [p("Build this query on your own ShopNova database before opening the sample solution."), { type: "project", ...c.project.block }], 8),
        part("case-study", "In real teams", "In real analytics teams", [lead(c.real.lead), h3(c.real.helpsTitle || "How this module applies in production"), ul(c.real.helps), { type: "case", label: "Real-world example", title: c.real.title, text: c.real.text, takeaway: c.real.takeaway }, h3("Try it on your own database"), ol(c.real.tryIt)], 3),
        part("assessment", "Quiz", "Check yourself and recap", [p("Fifteen questions across concepts, scenarios, and harder SQL edge cases. Answer without looking back, submit, and read every explanation.")], 6),
      ],
    });
  }
  const hasIntro = (c.sections || []).some((s) => s.id === "introduction");
  const sections = hasIntro
    ? c.sections
    : [
        part(
          "introduction",
          "Introduction",
          "Before you begin",
          [lead(c.introLead || "Try the recap from memory first: scan each lesson topic, explain the SQL rule aloud, and revisit the lesson only for gaps.")],
          1,
        ),
        ...(c.sections || []),
      ];
  return makeSqlPage({
    ...c,
    sections,
    kind: "review",
    number: 0,
    eyebrow: `Module ${c.module} · Review`,
  });
}

export function interview(c) {
  if (c.basic || c.intermediate || c.advanced) {
    return makeSqlPage({
      objectives: [
        "Explain the SQL concepts clearly in plain words, out loud",
        "Walk through a short worked ShopNova/PeopleOps query example",
        "Handle edge cases across PostgreSQL, MySQL, and Oracle cleanly",
      ],
      ...c,
      module: c.module ?? 16,
      kind: "interview",
      number: 0,
      eyebrow: c.eyebrow || `Practice · Interview questions (Module ${c.topicModule || c.module})`,
      subtitle: c.subtitle || (c.about ? `Common data-analyst SQL interview questions about ${c.about}, with answers` : undefined),
      minutes: c.minutes || 15,
      sections: [
        part(
          "introduction",
          "Introduction",
          "How to use this page",
          [
            lead("A strong interview answer is clear, brief, and concrete: two or three spoken sentences followed by a quick query example and any edge cases."),
            ul([
              t("Say it first", "Answer out loud before reading the sample below—speaking immediately exposes fuzzy logic."),
              t("Mind the level", "Basic questions are screen warm-ups; intermediate and advanced checks test why, not just syntax."),
              t("Call out dialect splits", "Mention whenever PostgreSQL, MySQL, and Oracle behave differently on limits, nulls, or date math."),
            ]),
          ],
          1,
        ),
        ...(c.basic?.length ? [part("basic", "Basic", "Basic questions", [qs(c.basic)], 4)] : []),
        ...(c.intermediate?.length ? [part("intermediate", "Intermediate", "Intermediate questions", [qs(c.intermediate)], 5)] : []),
        ...(c.advanced?.length ? [part("advanced", "Advanced", "Advanced questions", [qs(c.advanced)], 5)] : []),
      ],
    });
  }
  const hasIntro = (c.sections || []).some((s) => s.id === "introduction");
  const sections = hasIntro
    ? c.sections
    : [
        part(
          "introduction",
          "Introduction",
          "How to use this page",
          [lead("Say your answer aloud in two or three clear sentences first, mention any dialect difference or edge case, and only then read the sample answer below.")],
          1,
        ),
        ...(c.sections || []),
      ];
  return makeSqlPage({
    objectives: [
      "Explain the module's SQL concepts clearly in plain words",
      "Walk through a short query example for each answer",
      "Handle edge cases across PostgreSQL, MySQL, and Oracle",
    ],
    ...c,
    sections,
    kind: "interview",
    number: 0,
    eyebrow: `Module ${c.module} · Interview questions`,
  });
}

export function project(c) {
  const hasIntro = (c.sections || []).some((s) => s.id === "introduction");
  const sections = hasIntro
    ? c.sections
    : [
        part(
          "introduction",
          "Introduction",
          "Project brief and data",
          [lead(c.introduction), ...(c.plan || [])],
          2,
        ),
        ...(c.project ? [part("build", "Build it", "Your task", [{ type: "project", ...c.project }], 12)] : []),
        ...(c.extend?.length ? [part("extend", "Extend it", "Where to take it next", [ul(c.extend)], 1)] : []),
      ];
  return makeSqlPage({
    ...c,
    sections,
    kind: "project",
    eyebrow: c.eyebrow || `Module ${c.module} · Project ${c.projectNo || ""}`.trim(),
  });
}
