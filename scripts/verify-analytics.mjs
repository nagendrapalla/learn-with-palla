// Checks Analytics Foundations pages against the outline and lesson schema.
//   node scripts/verify-analytics.mjs
//   node scripts/verify-analytics.mjs --only m02

import fs from "node:fs";
import path from "node:path";
import { validateLesson } from "../src/lesson-engine/schema.js";
import { buildCourse } from "../src/lib/courseBuilder.js";
import { AF_PACKS } from "./lib/analytics-packs.mjs";
import { loadAnalyticsPages, walkBlocks } from "./lib/analytics-content.mjs";

const catalogue = JSON.parse(fs.readFileSync(path.resolve("src/data/catalogue.json"), "utf8"));
const meta = catalogue.courses.find((c) => c.slug === "analytics-foundations");
const outline = JSON.parse(fs.readFileSync(path.resolve("src/data/courses/analytics-foundations.json"), "utf8"));
const course = buildCourse(meta, outline);
const allPages = await loadAnalyticsPages();
const onlyAt = process.argv.indexOf("--only");
const only = onlyAt >= 0 ? process.argv[onlyAt + 1] : "";
const pages = only ? allPages.filter((page) => page.id.startsWith(only)) : allPages;

const problems = [];
let checks = 0;

const listed = new Map(
  [...outline.start.items, ...outline.levels.flatMap((level) => level.modules.flatMap((module) => module.items || []))].map((item) => [
    item.id,
    item,
  ]),
);

for (const { id, lesson } of allPages) {
  const item = listed.get(id);
  if (!item) {
    problems.push(`${id}: not listed in src/data/courses/analytics-foundations.json`);
    continue;
  }
  if (item.title !== lesson.title) problems.push(`${id}: title "${lesson.title}" differs from json "${item.title}"`);
  if ((item.kind || "lesson") !== (lesson.kind || "lesson")) {
    problems.push(`${id}: kind ${lesson.kind} differs from json ${item.kind}`);
  }
  if (item.kind === "project" && item.minutes != null && lesson.estimatedMinutes != null && item.minutes !== lesson.estimatedMinutes) {
    problems.push(`${id}: outline minutes=${item.minutes} differs from content minutes=${lesson.estimatedMinutes}`);
  }
  if (item.kind === "interview") {
    const qaCount = lesson.sections
      .flatMap((s) => s.blocks || [])
      .filter((b) => b.type === "qa")
      .reduce((sum, b) => sum + b.items.length, 0);
    if (item.questions !== qaCount) problems.push(`${id}: json questions=${item.questions} differs from actual qa count=${qaCount}`);
  }
}

const onDisk = new Set(allPages.map((p) => p.id));
listed.forEach((item, id) => {
  if (item.published && !onDisk.has(id)) problems.push(`${id}: listed in json as published but missing file`);
});

const packSlugs = new Set(AF_PACKS.map((p) => p.slug));
for (const { id, lesson } of pages) {
  checks += 1;
  validateLesson(lesson).forEach((err) => problems.push(`${id}: ${err}`));

  if (lesson.nextDayPreview?.id && !listed.has(lesson.nextDayPreview.id)) {
    problems.push(`${id}: nextDayPreview targets unknown id "${lesson.nextDayPreview.id}"`);
  }

  if (lesson.kind === "review" && lesson.quizQuestions?.length) {
    const levels = lesson.quizQuestions.reduce((acc, q) => ({ ...acc, [q.level]: (acc[q.level] || 0) + 1 }), {});
    if ((levels.concept || 0) < 3 || (levels.scenario || 0) < 2 || (levels.advanced || 0) < 1) {
      problems.push(
        `${id}: quiz needs ≥3 concept, ≥2 scenario, ≥1 advanced (found concept=${levels.concept || 0}, scenario=${levels.scenario || 0}, advanced=${levels.advanced || 0})`,
      );
    }
    if (lesson.quizQuestions.length < 10) problems.push(`${id}: review quiz has ${lesson.quizQuestions.length} questions; need ≥10`);
  }

  if (lesson.kind === "lesson") {
    let exerciseCount = 0;
    const kinds = new Set();
    walkBlocks(
      lesson.sections.flatMap((s) => s.blocks || []),
      (block) => {
        if (block.type === "exercise") {
          exerciseCount += 1;
          kinds.add(block.kind);
        }
      },
    );
    if (exerciseCount < 5) problems.push(`${id}: lesson has ${exerciseCount} exercises; aim for ≥5 (predict/fix/complete/build/challenge)`);
  }

  if (lesson.packSlug && !packSlugs.has(lesson.packSlug)) {
    problems.push(`${id}: packSlug "${lesson.packSlug}" has no generated AF pack`);
  }
  walkBlocks(
    lesson.sections.flatMap((s) => s.blocks || []),
    (block) => {
      if (block.type === "pack" && !packSlugs.has(block.slug)) {
        problems.push(`${id}: pack block slug "${block.slug}" has no generated AF pack`);
      }
    },
  );
}

const faqSet = catalogue.faqSets?.analytics?.faq || [];
if (faqSet.some((item) => /coming soon/i.test(item.q))) {
  problems.push(`catalogue faqSets.analytics still asks about "coming soon" while the course is live`);
}
if (meta.status !== "live") problems.push(`analytics-foundations catalogue status is "${meta.status}", expected live`);

if (problems.length) {
  console.error(`Analytics Foundations verify failed (${problems.length} problems, ${checks} pages checked):\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log(`Analytics Foundations verify ok: ${checks} pages checked, ${allPages.length} on disk, ${AF_PACKS.length} practice packs defined.`);
