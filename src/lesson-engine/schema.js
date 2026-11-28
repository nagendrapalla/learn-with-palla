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

export function validateLesson(lesson) {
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
