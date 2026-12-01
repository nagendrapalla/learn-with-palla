/**
 * Structured lesson schema (see src/content/architecture/day-01.js for a complete example).
 *
 * lesson = {
 *   dayId, dayNumber, chapterNumber, title, subtitle, introduction, whyItMatters, relevance,
 *   estimatedDuration, prerequisites[], learningObjectives[{id,text}], outcomes[],
 *   sections[],                // any subset of the standard sections (SECTION_IDS), in that order
 *   caseStudies[], architectureDecisions[], handsOnExercises[],
 *   interviewQuestions[], quizQuestions[], reflectionQuestions[], nextDayPreview
 * }
 *
 * section = {
 *   sectionId, title, description, blocks[],   // blocks are rendered in order (visuals sit between explanations)
 *   keyTakeaways[], references[], context: { terms[], related[], insights[] }
 *   // Also accepted and appended after blocks: teachingContent[], subsections[], illustrations[],
 *   // diagrams[], animations[], examples[], comparisons[], interactiveElements[]
 * }
 *
 * block = { type, ...fields }  -- types are registered in SectionRenderer.jsx.
 * Blocks refer to lesson-level content by id: { type: "caseStudy", ref }, { type: "adr", ref },
 * { type: "exercise", ref }. Sections and blocks that have nothing to say are simply omitted.
 */
export const SECTION_IDS = [
  "introduction",
  "core-concept",
  "internals",
  "approaches",
  "trade-offs",
  "case-study",
  "exercise",
  "assessment",
];

// The hands-on lessons (Python and Java courses): sections are free-form; what matters is that every block
// is complete, so a half-written exercise or an empty snippet is caught while writing.
export function validateHandsOnLesson(lesson) {
  const problems = [];
  const need = (cond, text) => !cond && problems.push(text);
  ["dayId", "dayNumber", "title", "subtitle", "introduction", "estimatedMinutes"].forEach((key) => need(lesson[key] !== undefined, `missing ${key}`));
  need(Array.isArray(lesson.learningObjectives) && lesson.learningObjectives.length > 0, "missing learningObjectives");
  const ids = new Set();
  const exerciseIds = new Set();
  if (lesson.quizQuestions?.length) {
    lesson.quizQuestions.forEach((item) => {
      need(item.options?.length >= 3 && Number.isInteger(item.correct) && item.correct >= 0 && item.correct < item.options.length, `quiz question "${item.prompt}" needs 3+ options and a valid correct index`);
      need(new Set(item.options).size === item.options.length, `quiz question "${item.prompt}" repeats an option`);
      need(item.explanation, `quiz question "${item.prompt}" has no explanation`);
    });
    need(lesson.quizQuestions.length >= 10, "a quiz needs at least 10 questions");
  }
  (lesson.sections || []).forEach((section) => {
    need(section.sectionId && !ids.has(section.sectionId), `section "${section.sectionId}" is missing or repeated`);
    ids.add(section.sectionId);
    need(section.title && section.blocks?.length, `section ${section.sectionId} needs a title and blocks`);
    const walk = (blocks = []) =>
      blocks.forEach((block) => {
        if (block.type === "code") need(typeof block.code === "string" && block.code.trim(), `section ${section.sectionId}: a code block is empty`);
        if (block.type === "exercise") {
          need(block.id && !exerciseIds.has(block.id), `exercise "${block.id}" is missing an id or repeated`);
          exerciseIds.add(block.id);
          ["kind", "title", "prompt"].forEach((key) => need(block[key], `exercise ${block.id} has no ${key}`));
          need(block.solution?.code, `exercise ${block.id} has no solution`);
          need((block.hints || []).length >= 1, `exercise ${block.id} needs at least one hint`);
        }
        if (block.type === "trace") {
          const lines = block.code.split("\n").length;
          need(block.steps?.length > 1, "a trace needs steps");
          (block.steps || []).forEach((step, i) => need(step.line >= 1 && step.line <= lines, `trace step ${i + 1} points at line ${step.line}, which does not exist`));
        }
        if (block.type === "table") (block.rows || []).forEach((row) => need(row.cells.length === block.columns.length, `table in ${section.sectionId}: row "${row.label}" has ${row.cells.length} cells but the table has ${block.columns.length} columns`));
        if (block.type === "os") (block.tabs || []).forEach((tab) => walk(tab.blocks));
        walk(block.blocks);
      });
    walk(section.blocks);
  });
  return problems;
}

export const validatePythonLesson = validateHandsOnLesson;

export function validateLesson(lesson) {
  if (lesson?.format === "python" || lesson?.format === "java" || lesson?.format === "javascript" || lesson?.format === "sql" || lesson?.format === "analytics") return validateHandsOnLesson(lesson);
  const problems = [];
  const need = (cond, text) => !cond && problems.push(text);
  need(lesson && typeof lesson === "object", "lesson must be an object");
  if (!lesson) return problems;
  ["dayId", "dayNumber", "chapterNumber", "title", "subtitle", "introduction", "estimatedDuration"].forEach((key) =>
    need(lesson[key] !== undefined, `missing ${key}`),
  );
  need(Array.isArray(lesson.learningObjectives) && lesson.learningObjectives.length > 0, "missing learningObjectives");
  const sections = lesson.sections || [];
  need(sections.length >= 1, "a lesson needs at least one section");
  let last = -1;
  sections.forEach((section, index) => {
    const position = SECTION_IDS.indexOf(section.sectionId);
    need(position > last, `section ${index + 1} "${section.sectionId}" is unknown, repeated or out of order`);
    last = position;
    need(section.title, `section ${section.sectionId} has no title`);
    need(
      (section.blocks && section.blocks.length) || section.teachingContent || section.subsections,
      `section ${section.sectionId} is empty`,
    );
  });
  const ids = {
    caseStudy: new Set((lesson.caseStudies || []).map((x) => x.id)),
    adr: new Set((lesson.architectureDecisions || []).map((x) => x.id)),
    exercise: new Set((lesson.handsOnExercises || []).map((x) => x.id)),
  };
  const walk = (blocks) =>
    (blocks || []).forEach((block) => {
      if (ids[block.type] && block.ref && !ids[block.type].has(block.ref))
        problems.push(`${block.type} block refers to unknown "${block.ref}"`);
      if (block.blocks) walk(block.blocks);
    });
  sections.forEach((section) => walk(section.blocks));
  const levels = (lesson.quizQuestions || []).reduce((acc, q) => ({ ...acc, [q.level]: (acc[q.level] || 0) + 1 }), {});
  need((levels.concept || 0) >= 3, `expected at least 3 concept questions, found ${levels.concept || 0}`);
  need((levels.scenario || 0) >= 2, `expected at least 2 scenario questions, found ${levels.scenario || 0}`);
  need((levels.advanced || 0) >= 1, `expected at least 1 advanced question, found ${levels.advanced || 0}`);
  need(lesson.nextDayPreview, "missing nextDayPreview");
  if (lesson.estimatedMinutes !== undefined) {
    const total = sections.reduce((sum, s) => sum + (s.minutes || 0), 0);
    need(total === lesson.estimatedMinutes, `section minutes add up to ${total}, but estimatedMinutes is ${lesson.estimatedMinutes}`);
  }
  return problems;
}
