// Builds a page of the JavaScript course from plain data. Pages are written as data (see setup.js):
// this file only fills in what every page shares, so a page holds its teaching content and nothing else.
// It starts with "_", so the lesson loader never treats it as a page.
//
// config = {
//   id, number, module, title, subtitle, introduction, minutes, eyebrow?, kind?,
//   objectives: ["…"],
//   sections: [{ id, short, title, blocks: [...] }],
//   takeaways: ["…"],
//   next?: { id, label, connection },
//   quiz?: [...],
//   packSlug?: "m01", packTitle?: "…",
//   references?: [{ title, author, year, note }],
// }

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

export function makeJavaScriptPage(c) {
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
      blocks: [...withNumbers(section.blocks), ...(last && c.takeaways ? [{ type: "takeaways", title: "Key takeaways", items: c.takeaways }] : [])],
      ...(section.references ? { references: section.references } : {}),
    };
  });
  if (c.references) sections[sections.length - 1].references = c.references;

  return {
    format: "javascript",
    layout: "article",
    kind: c.kind || "lesson",
    dayId: `javascript-${c.id}`,
    dayNumber: c.number,
    chapterNumber: c.module ?? 0,
    eyebrow: c.eyebrow,
    title: c.title,
    subtitle: c.subtitle,
    introduction: c.introduction,
    dek: c.dek,
    estimatedMinutes: c.minutes,
    estimatedDuration: `${c.minutes} minutes`,
    learningObjectives: (c.objectives || []).map((text, i) => ({ id: `o${i + 1}`, text })),
    sections,
    quizQuestions: (c.quiz || []).map((item, i) => ({ id: `q${i + 1}`, ...item })),
    packSlug: c.packSlug,
    packTitle: c.packTitle,
    nextDayPreview: c.next,
  };
}

// ---------------------------------------------------------------------------
// Short builders — a page holds its teaching content and nothing else.
// ---------------------------------------------------------------------------

export const p = (text) => ({ type: "p", text });
export const lead = (text) => ({ type: "p", lead: true, text });
export const h3 = (text) => ({ type: "h3", text });
export const ul = (...items) => ({ type: "list", items });
export const ol = (...items) => ({ type: "list", style: "numbered", items });
export const t = (title, text) => ({ title, text }); // bold lead-in list item
export const note = (title, text) => ({ type: "aside", title, text });
export const warn = (title, text) => ({ type: "aside", tone: "warn", title, text });
export const analogy = (text) => note("An analogy, and where it breaks", text);

// JavaScript code block. `output` is what node prints; omit for browser-only blocks.
// Add `verify: false, reason: "..."` for DOM/Web API examples that cannot run in Node.js.
export const code = (source, output, more = {}) => ({ type: "code", lang: "javascript", code: source, ...(output === undefined ? {} : { output }), ...more });

// A shell/terminal block — always verify: false.
export const sh = (source, reason = "Runs in the terminal.", more = {}) => ({ type: "code", lang: "bash", code: source, verify: false, reason, ...more });

// HTML snippet for DOM examples — always verify: false.
export const html = (source, more = {}) => ({ type: "code", lang: "html", code: source, verify: false, reason: "HTML is a browser document; cannot run in Node.js.", ...more });

export const table = (columns, ...rows) => ({ type: "table", columns, rows: rows.map((cells) => ({ label: cells[0], cells })) });
export const pair = (leftTitle, left, rightTitle, right) => ({ type: "pair", columns: [{ title: leftTitle, style: "check", items: left }, { title: rightTitle, style: "check", items: right }] });
export const under = (title, ...blocks) => ({ type: "internals", title, blocks });

// Practice pack opener on the first lesson of a module.
export const pack = (slug, title, text) => ({ type: "pack", course: "javascript", slug, title, text });

export const part = (id, title, minutes, ...blocks) => ({ id, short: title, title, minutes, blocks });

// Exercise builder: ex(id, kind, title, prompt, code, expected, hints, solution, explanation, more)
// For Node-runnable exercises: code is JS, expected is what node prints.
// For browser exercises: add more = { verify: false, reason: "..." }
export const ex = (id, kind, title, prompt, source, expected, hints, solution, explanation, more = {}) => {
  const { output, packCode, ...rest } = more;
  return {
    type: "exercise", id, kind, title, prompt,
    ...(source === undefined ? {} : { code: source }),
    ...(expected === undefined ? {} : { expected }),
    hints,
    solution: { code: solution, ...(packCode ? { packCode } : {}), output: output ?? expected, explanation },
    ...rest,
  };
};

// Quiz question builder — identical to Java's to reuse the question renderer.
function spread(options, correct, key) {
  const n = options.length;
  let hash = 2166136261;
  for (const ch of key) hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619);
  hash ^= hash >>> 15; hash = Math.imul(hash, 2246822507); hash ^= hash >>> 13;
  const target = (hash >>> 0) % n;
  const shift = (target - correct + n) % n;
  const moved = new Array(n);
  options.forEach((option, i) => { moved[(i + shift) % n] = option; });
  return { options: moved, correct: target };
}
export const q = (level, prompt, options, correct, explanation, scenario) => ({ level, prompt, ...spread(options, correct, prompt), explanation, ...(scenario ? { scenario } : {}) });
export const qs = (scenario, prompt, options, correct, explanation) => q("scenario", prompt, options, correct, explanation, scenario);

// Interview Q&A builders.
export const a = (question, level, answer, codeBlock) => ({ q: question, level, a: answer, ...(codeBlock ? { code: codeBlock } : {}) });
export const qa = (...items) => ({ type: "qa", items });

const SETUP = "[the setup page](/javascript/set-up-javascript-on-your-computer)";
export { SETUP };

function splitIntro(text) {
  const match = text.match(/^(.+?[.!?])\s+([\s\S]*)$/);
  return match ? [match[1], match[2]] : [text, ""];
}

// A concept lesson: introduction, topic parts, common mistakes and six exercises.
export function lesson(c) {
  const [dek, rest] = splitIntro(c.intro);
  const sections = [
    { id: "introduction", short: "Introduction", title: c.introTitle || "Where this fits", blocks: [lead(rest || c.intro), ...(c.introExtra || [])] },
    ...c.parts,
    ...(c.mistakes ? [{ id: "mistakes", short: "Common mistakes", title: "Common mistakes at this stage", minutes: 1, blocks: [{ type: "list", items: c.mistakes }] }] : []),
    { id: "practice", short: "Practice", title: "Practice", minutes: 4, blocks: [...(c.practiceIntro ? [p(c.practiceIntro)] : []), ...c.exercises] },
  ];
  return makeJavaScriptPage({
    id: c.id, number: c.n, module: c.module,
    eyebrow: `Lesson ${c.n} · Module ${c.module}`,
    packSlug: c.packSlug || `m${String(c.module).padStart(2, "0")}`, packTitle: c.packTitle,
    title: c.title, subtitle: c.subtitle, introduction: c.intro, dek, minutes: c.minutes || 11,
    objectives: c.objectives, sections, takeaways: c.takeaways, next: c.next, references: c.references,
  });
}

// Module overview page.
export function overview(c) {
  return makeJavaScriptPage({
    id: c.id, number: 0, module: c.module, kind: "overview", eyebrow: `Module ${c.module} · Overview`,
    title: c.title, subtitle: c.subtitle, introduction: c.intro, minutes: 5, objectives: c.objectives,
    sections: [
      { id: "introduction", short: "Introduction", title: "Where this module fits", blocks: [lead(c.fits), ...(c.before ? [{ type: "pages", ids: c.before, notes: c.beforeNotes }] : [])] },
      part("lessons", "What is in the module", 2, p("Work through the pages in this order. Each lesson takes about ten minutes to read and about as long again to practise, and ends with six exercises."), { type: "pages", ids: c.ids, notes: c.notes }),
      part("how", "How to work through it", 1, ol(
        t("Read a little, then run it", "Copy each example into a .mjs file and run it with node, or paste it into the browser console."),
        t("Predict before you run", "Decide what the code will print or whether it will throw, then check."),
        t("Use hints, then solutions", "Open a hint when you are stuck. Look at a solution only after a real attempt."),
        t("Finish with the review", "The review page has a quiz and a mini project, and the interview page is for practising your answers aloud."),
      ), ...(c.aside ? [note(c.aside[0], c.aside[1])] : [])),
    ],
    takeaways: c.takeaways, next: c.next,
  });
}

// Module review page: recap, mini project, real-world case and quiz.
export function review(c) {
  return makeJavaScriptPage({
    id: c.id, number: 0, module: c.module, kind: "review", eyebrow: `Module ${c.module} · Review`,
    title: c.title, subtitle: "Recap, quiz, real-world case and mini project", introduction: c.intro, minutes: 20, objectives: c.objectives,
    sections: [
      { id: "introduction", short: "Introduction", title: "Before you begin", blocks: [lead("Try the recap from memory first: read each line, say the idea aloud, and only then open the lesson if you cannot. Retrieving an idea teaches it better than rereading it.")] },
      part("recap", "The module in one page", 3, { type: "pages", ids: c.ids, notes: c.notes }),
      part("project", "Mini project: " + c.project.short, 8, p("Build this on your own before you look at the sample."), { type: "project", ...c.project.block }),
      part("case-study", "In real projects", 3, lead(c.real.lead), h3("How this module helps on a real project"), ul(...c.real.helps), { type: "case", label: "Real-world example", title: c.real.title, text: c.real.text, takeaway: c.real.takeaway }, h3("Try it on your own work"), ol(...c.real.tryIt)),
      part("assessment", "Check yourself and recap", 6, p("Fifteen questions across the whole module. Answer them without looking back, submit, and read the explanations, especially for the ones you got wrong.")),
    ],
    takeaways: c.takeaways, next: c.next, quiz: c.quiz, references: c.references,
  });
}

// Module interview questions page.
export function interview(c) {
  return makeJavaScriptPage({
    id: c.id, number: 0, module: c.module, kind: "interview", eyebrow: `Module ${c.module} · Interview questions`,
    title: c.title, subtitle: "Questions asked about " + c.about + ", with answers",
    introduction: "These are the questions people are asked about the ideas in this module, in job interviews and in everyday conversations with colleagues. Cover each answer, say yours out loud, and then open it to compare.",
    minutes: 15,
    objectives: ["Explain the ideas of the module in plain words, out loud", "Give a short JavaScript example with each answer", "Answer the follow-up question as well as the first"],
    sections: [
      { id: "introduction", short: "Introduction", title: "How to use this page", blocks: [lead("A good answer is short, correct and then stops. Aim for two or three sentences, add a tiny example if it helps, and be ready for the follow-up question.")] },
      part("basic", "Basic questions", 4, qa(...c.basic)),
      part("intermediate", "Intermediate questions", 5, qa(...c.intermediate)),
      part("advanced", "Advanced questions", 4, qa(...c.advanced)),
    ],
    takeaways: c.takeaways, references: c.references, next: c.next,
  });
}

// Project page inside the projects modules.
export function project(c) {
  const sample = c.project.solution;
  const typed = sample && sample.stdin ? sample.stdin.trimEnd().split("\n") : null;
  const [dek, rest] = splitIntro(c.intro);
  return makeJavaScriptPage({
    id: c.id, number: c.n, module: c.module, kind: "project", eyebrow: `Project ${c.n - c.base} · Module ${c.module}`,
    title: c.title, subtitle: c.subtitle, introduction: c.intro, dek, minutes: c.minutes || 25, objectives: c.objectives,
    sections: [
      { id: "introduction", short: "Introduction", title: "What you will build", blocks: [
        lead(rest || c.intro),
        p("This project uses ideas from " + c.uses + ". If one of them feels unfamiliar, the lesson is one click away."),
        ...(sample && sample.output ? [
          h3("What a run looks like"),
          ...(typed ? [p("Typed by the user, one line each: " + typed.map((line) => (line === "" ? "(Enter)" : line)).join(" · "))] : []),
          code(sample.output, undefined, { lang: "text", filename: "What it prints", verify: false, reason: "The output of the checked sample solution, shown for the plan." }),
        ] : []),
      ] },
      part("plan", "Plan it first", 3, ...c.plan),
      part("build", "Build it", 15, { type: "project", ...c.project }),
      part("extend", "Make it your own", 4, ul(...c.extend), ...(c.extendNote ? [note(c.extendNote[0], c.extendNote[1])] : [])),
    ],
    takeaways: c.takeaways, next: c.next, references: c.references,
  });
}

// OS-specific tabs: osTabs({ windows: [...blocks], macos: [...], linux: [...] })
export const osTabs = (byOs) => ({ type: "os", tabs: Object.entries(byOs).map(([os, blocks]) => ({ os, blocks })) });
