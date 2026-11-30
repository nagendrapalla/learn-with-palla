// Page builder and authoring helpers for SQL for Data Analysts.
// Uses the same article/lesson-engine block format as Python, with PostgreSQL / MySQL / Oracle dialect tabs.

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
  if (c.references) sections[sections.length - 1].references = c.references;

  return {
    format: "sql",
    layout: "article",
    kind: c.kind || "lesson",
    dayId: `sql-${c.id}`,
    dayNumber: c.number,
    chapterNumber: c.module ?? 0,
    eyebrow: c.eyebrow || `Module ${c.module} · Lesson ${c.number}`,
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
export const ul = (items) => ({ type: "list", ordered: false, items });
export const ol = (items) => ({ type: "list", ordered: true, items });
export const t = (text) => ({ type: "text", text });
export const note = (title, text) => ({ type: "aside", title, text });
export const warn = (title, text) => ({ type: "aside", tone: "warn", title, text });
export const analogy = (title, text) => ({ type: "aside", title: title || "Analogy", text });
export const code = (codeText, lang = "sql", more = {}) => ({ type: "code", lang, code: codeText, ...more });
export const sql = (codeText, more = {}) => code(codeText, "sql", more);
export const sh = (codeText, more = {}) => code(codeText, "bash", more);
export const table = (headers, rows, caption) => ({ type: "table", headers, rows, caption });
export const under = (title, blocks) => ({ type: "internals", title, blocks });
export const part = (id, short, title, blocks) => ({ id, short, title, blocks });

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

export const pair = (left, right) => [
  ...(Array.isArray(left) ? left : [left]),
  ...(Array.isArray(right) ? right : [right]),
];

export const ex = (id, kind, title, prompt, starterCode, expected, hints, solutionCode, explanation, more = {}) => ({
  type: "exercise",
  id,
  kind,
  title,
  prompt,
  code: starterCode,
  expected,
  hints,
  solution: { code: solutionCode, output: expected, explanation },
  ...more,
});

export const q = (question, choices, answerIndex, explanation) => {
  const shift = question.length % choices.length;
  const rotated = choices.map((_, i) => choices[(i + shift) % choices.length]);
  const newIndex = (answerIndex - shift + choices.length) % choices.length;
  return { level: "concept", prompt: question, options: rotated, correct: newIndex, explanation };
};

export const qs = (items) => ({ type: "qa", items });
export const a = (text, codeText) => ({ text, ...(codeText ? { code: sql(codeText) } : {}) });
export const qa = (level, question, answer, codeText) => {
  if (answer && typeof answer === "object" && !Array.isArray(answer)) {
    return { level, q: question, a: answer.text, ...(answer.code ? { code: answer.code } : {}) };
  }
  return { level, q: question, a: answer, ...(codeText ? { code: sql(codeText) } : {}) };
};

export function lesson(c) {
  return makeSqlPage({
    ...c,
    kind: "lesson",
    sections: [
      ...(c.parts || []).map((pt) => part(pt.id, pt.short, pt.title, pt.blocks)),
      ...(c.mistakes?.length ? [part("mistakes", "Mistakes", "Common mistakes", c.mistakes)] : []),
      ...(c.exercises?.length ? [part("practice", "Practice", "Practice exercises", c.exercises)] : []),
    ],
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
  return makeSqlPage({
    ...c,
    kind: "review",
    number: 0,
    eyebrow: `Module ${c.module} · Review`,
  });
}

export function interview(c) {
  return makeSqlPage({
    objectives: [
      "Explain the module's SQL concepts clearly in plain words",
      "Walk through a short query example for each answer",
    ],
    ...c,
    kind: "interview",
    number: 0,
    eyebrow: `Module ${c.module} · Interview`,
  });
}
