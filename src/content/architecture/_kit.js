// Small builders shared by the architecture lessons (Days 2 onward).
// Lessons stay plain data: this file only removes the boilerplate that every five-section lesson repeats.
// It is not matched by the registry's day-*.js glob, so it is never loaded as a lesson itself.

const CELL = { w: 186, h: 100, nodeW: 120, nodeH: 56 };

/** A diagram node. kind: ui | service | db | queue | external | actor | infra | step | doc | team | event | command | rule | gear | chart | shield | money | clock */
export const N = (id, label, kind, col, row, summary, responsibilities = [], more = {}) => ({
  id, label, kind, col, row, summary, responsibilities, ...more,
});

/** An edge. Its id is derived from its ends, so flow steps can name it with step(). */
export const E = (from, to, label, more = {}) => ({ id: `e-${from}-${to}`, from, to, label, ...more });

/** A diagram "scene": the nodes and edges one lesson animates. */
export const scene = (o) => ({ id: "scene", rows: 1, concern: "", cell: CELL, ...o });

/** One animation step along an edge. opts: { dir: "reverse", fail: [nodeIds], noPacket: true } */
export const step = (from, to, title, text, opts = {}) => ({ edge: `e-${from}-${to}`, title, text, ...opts });

/** A quiz question. level: concept | scenario | advanced. */
export const q = (level, prompt, options, correct, explanation, scenario) => ({
  level, prompt, options, correct, explanation, ...(scenario ? { scenario } : {}),
});

const defaultContext = {
  terms: [],
  insights: ["Retention comes from retrieval. Try the questions again in a week, without looking back."],
  related: [],
};

/**
 * Build a five-section lesson (introduction, core concept, internals, trade-offs, assessment).
 * Section minutes are fixed at 1 + 3 + 3 + 2 + 2 = 11.
 */
export function makeLesson(c) {
  const nn = String(c.day).padStart(2, "0");
  const section = (sectionId, minutes, short, s) => ({
    sectionId,
    short: s.short || short,
    minutes,
    title: s.title,
    description: s.description,
    blocks: s.blocks,
    keyTakeaways: s.keyTakeaways,
    context: s.context,
    ...(s.references ? { references: s.references } : {}),
  });
  return {
    dayId: `arch-day-${nn}`,
    dayNumber: c.day,
    chapterNumber: c.week,
    title: c.title,
    subtitle: c.subtitle,
    introduction: c.introduction,
    whyItMatters: c.whyItMatters,
    estimatedDuration: "11 minutes",
    estimatedMinutes: 11,
    prerequisites: c.prerequisites || ["Day " + (c.day - 1) + " of this course helps, but is not required"],
    learningObjectives: c.objectives.map((text, i) => ({ id: `o${i + 1}`, text })),
    outcomes: c.outcomes,
    sections: [
      section("introduction", 1, "Introduction", { title: "The problem, in a short story", description: "What goes wrong, and what you will be able to do about it.", ...c.intro }),
      section("core-concept", 3, "What it is", c.core),
      section("internals", 3, "How it works", c.how),
      section("trade-offs", 2, "Why it matters", c.why),
      {
        sectionId: "assessment",
        short: "Check yourself",
        minutes: 2,
        title: "Check yourself and recap",
        description: "Ten quick questions, the key points, and what comes next.",
        blocks: [
          { type: "assessment" },
          { type: "takeaways", title: "Key takeaways", items: c.recap },
          { type: "reflection", title: "Your turn" },
          { type: "nextDay" },
        ],
        context: c.assessContext || defaultContext,
      },
    ],
    caseStudies: [],
    architectureDecisions: c.adrs || [],
    handsOnExercises: [],
    interviewQuestions: [],
    quizQuestions: c.quiz.map((item, i) => ({ id: `q${i + 1}`, ...item })),
    reflectionQuestions: [{ id: "r1", prompt: c.reflection }],
    nextDayPreview: c.next,
  };
}
