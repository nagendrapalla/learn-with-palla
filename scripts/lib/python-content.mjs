// Shared by the Python course tools (verify-python, practice-packs, py-trace): finds the pages in
// src/content/python and walks their blocks.

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";

const root = path.resolve("src/content/python");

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

// Calls visit(block, where) for every block, including those inside tabs, "Under the hood" and projects.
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

// The interpreters to test with: --python <cmd> (repeatable), otherwise python3 and any python3.NN found.
export function findPythons(argv) {
  const asked = [];
  argv.forEach((arg, i) => arg === "--python" && argv[i + 1] && asked.push(argv[i + 1]));
  const candidates = asked.length ? asked : ["python3", ...[11, 12, 13, 14, 15, 16].map((minor) => `python3.${minor}`)];
  const found = [];
  const seen = new Set();
  for (const command of candidates) {
    const probe = spawnSync(command, ["-c", "import sys; print(sys.version_info[0], sys.version_info[1], sys.version_info[2], sys.executable)"], { encoding: "utf8" });
    if (probe.status !== 0) continue;
    const [major, minor, micro, ...exe] = probe.stdout.trim().split(" ");
    const key = `${major}.${minor}.${micro}`; // the same release can be reached by two names
    if (seen.has(key)) continue;
    seen.add(key);
    found.push({ command, version: [Number(major), Number(minor)], label: `${major}.${minor}.${micro}` });
  }
  return found;
}

export const atLeast = (version, since) => {
  const [major, minor] = since.split(".").map(Number);
  return version[0] > major || (version[0] === major && version[1] >= minor);
};

// Every exercise that has tests, grouped by practice pack ("m01", "setup", …) in lesson order.
export function collectPacks(pages) {
  const packs = new Map();
  pages.forEach(({ lesson }) => {
    const slug = lesson.packSlug;
    if (!slug) return;
    walkBlocks(lesson, (block) => {
      if (block.type !== "exercise" || !block.tests) return;
      if (!packs.has(slug)) packs.set(slug, { slug, title: lesson.packTitle || lesson.title, exercises: [] });
      packs.get(slug).exercises.push({ ...block, lessonTitle: lesson.title, lessonNumber: lesson.dayNumber });
    });
  });
  return [...packs.values()];
}

// Pack code is for importing, so the lines that only demonstrate it (a top-level print call) are left out.
const withoutDemo = (source) =>
  source
    .split("\n")
    .filter((line) => !/^print\(.*\)\s*$/.test(line))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trimEnd();

// The two files of a pack. `useSolutions` builds the answer key, which the verifier runs the tests against.
export function packFiles(pack, { useSolutions = false } = {}) {
  const heading = (exercise) => `# ---------- Exercise ${exercise.n}: ${exercise.title} (${exercise.lessonTitle}) ----------`;
  const exercisesPy = [
    `"""Practice pack: ${pack.title}`,
    "",
    "Fill in each function below. Then check your work from this folder with:",
    "",
    "    python -m unittest -v",
    "",
    "(On macOS and Linux, use python3 if python is not found.)",
    '"""',
    "",
    ...pack.exercises.flatMap((exercise) => [heading(exercise), "", withoutDemo(useSolutions ? exercise.solution.code : exercise.starter || exercise.code), "", ""]),
  ].join("\n");
  // import lines inside a test are moved to the top of the file, where Python expects them.
  const isImport = (line) => /^(import|from) \S+/.test(line);
  const imports = [...new Set(pack.exercises.flatMap((exercise) => exercise.tests.split("\n").filter(isImport)))];
  const testsPy = [
    "import unittest",
    ...imports,
    "",
    "import exercises as ex",
    "",
    "",
    ...pack.exercises.flatMap((exercise) => [
      `class TestExercise${exercise.n}(unittest.TestCase):`,
      `    """${exercise.title}"""`,
      "",
      ...exercise.tests.trimEnd().split("\n").filter((line) => !isImport(line)).map((line) => (line ? `    ${line}` : line)),
      "",
      "",
    ]),
    'if __name__ == "__main__":',
    "    unittest.main()",
    "",
  ].join("\n");
  return { "exercises.py": exercisesPy, "test_exercises.py": testsPy };
}
