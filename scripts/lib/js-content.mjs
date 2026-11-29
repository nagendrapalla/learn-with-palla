// Shared by the JavaScript course tools (verify-js): finds the pages in
// src/content/javascript and walks their blocks.

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = path.resolve("src/content/javascript");

export async function loadPages() {
  if (!fs.existsSync(root)) return [];
  const files = fs.readdirSync(root).filter((name) => name.endsWith(".js") && !name.startsWith("_")).sort();
  const pages = [];
  for (const file of files) {
    const lesson = (await import(pathToFileURL(path.join(root, file)).href)).default;
    pages.push({ id: file.replace(/\.js$/, ""), file, lesson });
  }
  return pages;
}

// Calls visit(block, where) for every block, including those inside tabs and "Under the hood".
export function walkBlocks(lesson, visit) {
  const walk = (blocks = [], where) =>
    blocks.forEach((block) => {
      visit(block, where);
      if (block.type === "os") (block.tabs || []).forEach((tab) => walk(tab.blocks, `${where} > ${tab.os}`));
      if (block.blocks) walk(block.blocks, where);
      if (block.type === "qa") block.items.forEach((item) => item.blocks && walk(item.blocks, where));
    });
  lesson.sections.forEach((section) => walk(section.blocks, `${lesson.dayId} / ${section.sectionId}`));
}

// Collect all practice packs across pages (one pack per module's first lesson).
export function collectPacks(pages) {
  const packs = new Map();
  for (const { id, lesson } of pages) {
    walkBlocks(lesson, (block, where) => {
      if (block.type !== "pack") return;
      const slug = block.slug;
      if (!packs.has(slug)) {
        packs.set(slug, { slug, title: block.title, exercises: [], lessonId: id });
      }
    });
    walkBlocks(lesson, (block, where) => {
      if (block.type !== "exercise" || !block.tests) return;
      // Find the module number from the lesson's dayId (javascript-mXX-...)
      const moduleMatch = id.match(/^m(\d+)/);
      const moduleNum = moduleMatch ? Number(moduleMatch[1]) : 0;
      const packSlug = lesson.packSlug || `m${String(moduleNum).padStart(2, "0")}`;
      if (!packs.has(packSlug)) {
        packs.set(packSlug, { slug: packSlug, title: lesson.packTitle || packSlug, exercises: [], lessonId: id });
      }
      packs.get(packSlug).exercises.push({ ...block, lessonNumber: lesson.dayNumber });
    });
  }
  return [...packs.values()].filter((pack) => pack.exercises.length > 0);
}

// Build the exercises.mjs and test.mjs files for a pack.
export function packFiles(pack, { useSolutions = false } = {}) {
  const blocks = pack.exercises.map((exercise, index) => {
    const source = useSolutions
      ? (exercise.solution?.packCode || exercise.solution?.code || "// TODO")
      : (exercise.starter || "// TODO");
    return `// L${exercise.lessonNumber} Ex ${exercise.n}: ${exercise.title}\n${source.trimEnd()}`;
  });

  const exercisesJs = [
    "// Practice pack: " + pack.title,
    "// Fill in each exported function below, then run: node --test test.mjs",
    "",
    ...blocks,
  ].join("\n\n") + "\n";

  const testCases = pack.exercises.map((exercise) => {
    const tests = (exercise.tests || "assert.ok(true, 'no tests defined');")
      .replace(/\r\n/g, "\n")
      .trimEnd()
      .split("\n")
      .map((line) => (line ? `  ${line}` : ""))
      .join("\n");
    return `test("L${exercise.lessonNumber} Ex ${exercise.n}: ${exercise.title.replace(/"/g, '\\"')}", () => {\n${tests}\n});`;
  });

  const testJs = [
    'import { test } from "node:test";',
    'import assert from "node:assert/strict";',
    'import * as ex from "./exercises.mjs";',
    "",
    ...testCases,
  ].join("\n") + "\n";

  return { "exercises.mjs": exercisesJs, "test.mjs": testJs };
}
