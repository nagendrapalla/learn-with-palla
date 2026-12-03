// Builds a page of the Python course from plain data. Pages are written as data (see setup.js): this file
// only fills in what every page shares, so a page holds its teaching content and nothing else.
// It starts with "_", so the lesson loader never treats it as a page.
//
// config = {
//   id, number, module, title, subtitle, introduction, minutes, eyebrow?, kind?,
//   objectives: ["…"],
//   sections: [{ id, short, title, blocks: [...] }],   // blocks: see pyblocks.jsx, plus p, h3, list, aside, table
//   takeaways: ["…"],
//   next?: { id, label, connection },                  // the page that follows
//   quiz?: [...],                                      // only module reviews have a quiz
//   packSlug?: "m01", packTitle?: "…",                 // practice pack the exercises with `tests` go into, and its name
//   references?: [{ title, author, year, note }],
// }

// Numbers the exercises across the page ("Exercise 2 of 6"), including those inside tabs and "Under the hood".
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

// Pages the analyst course does not show (interpreter internals, match, packages, hashing, deque, mocks, closures,
// recursion and the like). Questions and recap lines about them are left out of the review and interview pages.
const NOT_IN_COURSE = /bytecode|\.pyc|__pycache__|CPython|PyPy|Jython|IronPython|MicroPython|\bimplementations?\b|match-case|\bcase _|\bmatch\b[^."]{0,50}\b(case|pattern)|__main__|__name__|__init__\.py|relative import|\bseek\(|\btell\(|binary file|\bhash\b|__hash__|\bdeque\b|ChainMap|OrderedDict|unittest\.mock|\bmocks?\b|doctest|\bcoverage\b|\*args|\*\*kwargs|closure|nonlocal|\brecurs|functools|lru_cache|nested loops?|pyramid/i;
const keep = (items = []) => items.filter((item) => !NOT_IN_COURSE.test(JSON.stringify(item)));
// The modules the course shows. The pages of the hidden modules are kept as they were.
const SHOWN_MODULES = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 13, 18, 20]);

export function makePythonPage(c) {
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

  // Review and interview pages only ask about what the course shows: questions, recap lines and takeaways about
  // pages the course does not have are left out.
  const trim = SHOWN_MODULES.has(c.module) && (c.kind === "review" || c.kind === "interview");
  // A quiz question counts as being about a hidden page when its question, right answer or explanation is.
  const aboutHidden = (item) => NOT_IN_COURSE.test([item.scenario, item.prompt, item.options?.[item.correct], item.explanation].filter(Boolean).join(" "));
  const quiz = trim && c.kind === "review" ? (c.quiz || []).filter((item) => !aboutHidden(item)) : c.quiz || [];
  if (trim) {
    const fix = (text) => (typeof text === "string" ? text.replace(/\b\d+-question quiz/, `${quiz.length}-question quiz`).replace(/^(Fifteen|\d+) questions across/, `${quiz.length} questions across`) : text);
    sections.forEach((section) => {
      section.blocks = section.blocks.map((block) => {
        if (block.type === "qa" || block.type === "list" || block.type === "takeaways") return { ...block, items: keep(block.items) };
        if (block.type === "p" && c.kind === "review") return { ...block, text: fix(block.text) };
        return block;
      });
    });
    if (c.kind === "review") c = { ...c, objectives: c.objectives.map(fix) };
  }

  return {
    format: "python",
    layout: "article",
    kind: c.kind || "lesson",
    dayId: `py-${c.id}`,
    dayNumber: c.number,
    chapterNumber: c.module ?? 0,
    eyebrow: c.eyebrow,
    title: c.title,
    subtitle: c.subtitle,
    introduction: c.introduction,
    dek: c.dek,
    estimatedMinutes: c.minutes,
    estimatedDuration: `${c.minutes} minutes`,
    learningObjectives: c.objectives.map((text, i) => ({ id: `o${i + 1}`, text })),
    sections,
    quizQuestions: quiz.map((item, i) => ({ id: `q${i + 1}`, ...item })),
    packSlug: c.packSlug,
    packTitle: c.packTitle,
    nextDayPreview: c.next,
  };
}

// ---------------------------------------------------------------------------
// Short builders, so a page holds its teaching content and little else.
// ---------------------------------------------------------------------------

export const p = (text) => ({ type: "p", text });
export const lead = (text) => ({ type: "p", lead: true, text });
export const h3 = (text) => ({ type: "h3", text });
export const ul = (...items) => ({ type: "list", items });
export const ol = (...items) => ({ type: "list", style: "numbered", items });
export const t = (title, text) => ({ title, text }); // a list item with a bold lead-in
export const note = (title, text) => ({ type: "aside", title, text });
export const warn = (title, text) => ({ type: "aside", tone: "warn", title, text });
export const analogy = (text) => note("An analogy, and where it breaks", text);
export const code = (source, output, more = {}) => ({ type: "code", code: source, ...(output === undefined ? {} : { output }), ...more });
export const repl = (source, more = {}) => ({ type: "code", lang: "repl", code: source, ...more });
export const sh = (source, reason = "Runs in the terminal.", more = {}) => ({ type: "code", lang: "bash", code: source, verify: false, reason, ...more });
export const table = (columns, ...rows) => ({ type: "table", columns, rows: rows.map(([label, ...cells]) => ({ label, cells })) });
export const pair = (leftTitle, left, rightTitle, right) => ({ type: "pair", columns: [{ title: leftTitle, style: "check", items: left }, { title: rightTitle, style: "check", items: right }] });
export const under = (title, ...blocks) => ({ type: "internals", title, blocks });
export const pack = (slug, title, text) => ({ type: "pack", slug, title, text });
export const part = (id, title, minutes, ...blocks) => ({ id, short: title, title, minutes, blocks });

// An exercise: ex(id, kind, title, prompt, code, expected, hints, solution, explanation, more)
// `more` can hold filename, stdin, args, verify, reason, starter, tests, output (the solution's output).
export const ex = (id, kind, title, prompt, source, expected, hints, solution, explanation, more = {}) => {
  const { output, ...rest } = more;
  return {
    type: "exercise", id, kind, title, prompt,
    ...(source === undefined ? {} : { code: source }),
    ...(expected === undefined ? {} : { expected }),
    hints,
    solution: { code: solution, output: output ?? expected, explanation },
    ...rest,
  };
};

// A quiz question: q(level, prompt, options, correct, explanation, scenario)
// The right answer is moved to a position that depends on the question, so that it is not always in the same place.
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

// A scenario question: qs(situation, prompt, options, correct, explanation)
export const qs = (scenario, prompt, options, correct, explanation) => q("scenario", prompt, options, correct, explanation, scenario);

// Interview items: a(question, level, answer paragraphs (array or string), optional code block)
export const a = (question, level, answer, codeBlock) => ({ q: question, level, a: answer, ...(codeBlock ? { code: codeBlock } : {}) });
export const qa = (...items) => ({ type: "qa", items });

const SETUP = "[the setup page](/analyst/python/set-up-python-on-your-computer)";
export { SETUP };

// The page header shows the first sentence of the introduction, and the first section shows the rest.
function splitIntro(text) {
  const match = text.match(/^(.+?[.!?])\s+([\s\S]*)$/);
  return match ? [match[1], match[2]] : [text, ""];
}

// Every lesson follows the site's rule: about 20% theory and 80% practice. Theory is the introduction and the
// first parts, up to a short word budget (about three minutes). Whatever is left of the explanation, and the
// common mistakes, sit in one optional "Go deeper" block. Practice is five questions, about twelve minutes.
const THEORY_WORDS = 330;
const wordsOf = (value) => (typeof value === "string" ? value.split(/\s+/).filter(Boolean).length : Array.isArray(value) ? value.reduce((sum, item) => sum + wordsOf(item), 0) : value && typeof value === "object" ? Object.entries(value).reduce((sum, [key, item]) => sum + (["code", "output", "lang", "filename", "type"].includes(key) ? 0 : wordsOf(item)), 0) : 0);

function shape(c) {
  const theory = [];
  const deeper = [];
  let used = 0;
  for (const part of c.parts) {
    const size = wordsOf(part.blocks);
    if (theory.length === 0 || used + size <= THEORY_WORDS) {
      theory.push(part);
      used += size;
    } else deeper.push(part);
  }
  const total = used || 1;
  const timed = theory.map((part) => ({ ...part, minutes: Math.max(1, Math.round((3 * wordsOf(part.blocks)) / total)) }));
  const moreBlocks = [
    ...deeper.flatMap((part) => [h3(part.title), ...part.blocks]),
    ...(c.mistakes ? [h3("Common mistakes at this stage"), { type: "list", items: c.mistakes }] : []),
  ];
  // Five questions, in the order predict, fix, complete, build, challenge. A sixth is dropped from the kind that repeats.
  let exercises = [...c.exercises];
  if (exercises.length > 5) {
    const seen = new Set();
    const repeat = exercises.findIndex((exercise) => (seen.has(exercise.kind) ? true : (seen.add(exercise.kind), false)));
    exercises.splice(repeat >= 0 ? repeat : exercises.length - 1, 1);
  }
  return { theory: timed, moreBlocks, exercises };
}

// A lesson: a short introduction, the essential idea, an optional deeper read and five practice questions.
export function lesson(c) {
  const [dek, rest] = splitIntro(c.intro);
  const { theory, moreBlocks, exercises } = shape(c);
  const sections = [
    { id: "introduction", short: "Introduction", title: c.introTitle || "Where this fits", blocks: [lead(rest || c.intro), ...(c.introExtra || [])] },
    ...theory,
    ...(moreBlocks.length ? [{ id: "deeper", short: "Go deeper", title: "Go deeper, if you want it", minutes: 0, blocks: [{ type: "more", title: "The rest of the explanation and the common mistakes", blocks: moreBlocks }] }] : []),
    { id: "practice", short: "Practice", title: "Practice", minutes: c.practiceMinutes || 12, blocks: [p(c.practiceIntro || "This is the part that teaches. Open the practice and work through the five questions, one tab each. Run every answer on your own computer before you open the solution."), ...exercises] },
  ];
  return makePythonPage({
    id: c.id, number: c.n, module: c.module,
    eyebrow: `Lesson ${c.n} · Module ${c.module}`,
    packSlug: c.packSlug || `m${String(c.module).padStart(2, "0")}`, packTitle: c.packTitle,
    title: c.title, subtitle: c.subtitle, introduction: c.intro, dek, minutes: 15,
    objectives: c.objectives, sections, takeaways: c.takeaways, next: c.next, references: c.references,
  });
}

// A module overview page.
export function overview(c) {
  const pagesNote = c.notes;
  return makePythonPage({
    id: c.id, number: 0, module: c.module, kind: "overview", eyebrow: `Module ${c.module} · Overview`,
    title: c.title, subtitle: c.subtitle, introduction: c.intro, minutes: 5, objectives: c.objectives,
    sections: [
      { id: "introduction", short: "Introduction", title: "Where this module fits", blocks: [lead(c.fits), ...(c.before ? [{ type: "pages", ids: c.before, notes: c.beforeNotes }] : [])] },
      part("lessons", "What is in the module", 2, p("Work through the pages in this order. Each lesson takes about ten minutes to read and about as long again to practise, and ends with six exercises."), { type: "pages", ids: c.ids, notes: pagesNote }),
      part("how", "How to work through it", 1, ol(
        t("Read a little, then run it", "Copy each example into a file or the prompt, run it, and change something."),
        t("Predict before you press Enter", "Decide what the code will do, then check."),
        t("Use hints, then solutions", "Open a hint when you are stuck. Look at a solution only after a real attempt."),
        t("Finish with the review", "The review page has a quiz and a mini project, and the interview page is for practising your answers aloud."),
      ), ...(c.aside ? [note(c.aside[0], c.aside[1])] : [])),
    ],
    takeaways: c.takeaways, next: c.next,
  });
}


// A module review: recap, mini project, a real-world case and a quiz.
export function review(c) {
  return makePythonPage({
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

// A module's interview questions.
export function interview(c) {
  return makePythonPage({
    id: c.id, number: 0, module: c.module, kind: "interview", eyebrow: `Module ${c.module} · Interview questions`,
    title: c.title, subtitle: "Questions asked about " + c.about + ", with answers",
    introduction: "These are the questions people are asked about the ideas in this module, in job interviews and in everyday conversations with colleagues. Say your own answer out loud first, then read the answer here to compare.",
    minutes: 15,
    objectives: ["Explain the ideas of the module in plain words, out loud", "Give a short example with each answer", "Answer the follow-up question as well as the first"],
    sections: [
      { id: "introduction", short: "Introduction", title: "How to use this page", blocks: [lead("A good answer is short, correct and then stops. Aim for two or three sentences, add a tiny example if it helps, and be ready for the follow-up question.")] },
      part("basic", "Basic questions", 4, qa(...c.basic)),
      part("intermediate", "Intermediate questions", 5, qa(...c.intermediate)),
      part("advanced", "Advanced questions", 4, qa(...c.advanced)),
    ],
    takeaways: c.takeaways, references: c.references, next: c.next,
  });
}

// A project page of the "projects" modules. The sample run is taken from the verified solution.
export function project(c) {
  const sample = c.project.solution;
  const typed = sample.stdin ? sample.stdin.trimEnd().split("\n") : null;
  const [dek, rest] = splitIntro(c.intro);
  return makePythonPage({
    id: c.id, number: c.n, module: c.module, kind: "project", eyebrow: `Project ${c.n - c.base} · Module ${c.module}`,
    title: c.title, subtitle: c.subtitle, introduction: c.intro, dek, minutes: c.minutes || 25, objectives: c.objectives,
    sections: [
      { id: "introduction", short: "Introduction", title: "What you will build", blocks: [
        lead(rest || c.intro),
        p("This project uses ideas from " + c.uses + ". If one of them feels unfamiliar, the lesson is one click away."),
        ...(sample.output ? [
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

// Steps that differ per system: osTabs({ windows: [...blocks], macos: [...], linux: [...] })
export const osTabs = (byOs) => ({ type: "os", tabs: Object.entries(byOs).map(([os, blocks]) => ({ os, blocks })) });
