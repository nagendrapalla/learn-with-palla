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
    estimatedMinutes: c.minutes,
    estimatedDuration: `${c.minutes} minutes`,
    learningObjectives: c.objectives.map((text, i) => ({ id: `o${i + 1}`, text })),
    sections,
    quizQuestions: (c.quiz || []).map((item, i) => ({ id: `q${i + 1}`, ...item })),
    packSlug: c.packSlug,
    packTitle: c.packTitle,
    nextDayPreview: c.next,
  };
}
