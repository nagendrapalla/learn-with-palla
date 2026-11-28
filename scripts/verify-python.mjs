// Runs every piece of Python in the course on a real interpreter and checks it does what the lesson says.
//   node scripts/verify-python.mjs                         every python3 / python3.NN found on this machine
//   node scripts/verify-python.mjs --python python3.13     only that interpreter (repeatable)
//   node scripts/verify-python.mjs --only m11              only the pages whose id starts with m11
//
// What is checked, for each page in src/content/python:
//   - a code block with an `output` runs (with `stdin` and `args` if it has them) and prints exactly that
//   - a code block marked `run: true` runs without an error
//   - an exercise's solution runs, and prints its `output` (or the exercise's `expected`)
//   - a "predict" exercise's own code prints its `expected`
//   - a >>> transcript (lang "repl") replays and prints the lines shown
//   - a "step through" block matches a fresh trace of its code
//   - the tests of every practice pack pass against the pack's answer key
// Blocks that cannot be run (they install software, or need a keyboard) say so with `verify: false` and a
// `reason`. A block with `since: "3.12"` is only run on that version or newer. Exit code 1 on any failure.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { validatePythonLesson } from "../src/lesson-engine/schema.js";
import { atLeast, collectPacks, findPythons, loadPages, packFiles, walkBlocks } from "./lib/python-content.mjs";
import { traceFile } from "./py-trace.mjs";

const pythons = findPythons(process.argv.slice(2));
if (!pythons.length) {
  console.error("No Python interpreter found. Install Python, or pass --python <command>.");
  process.exit(1);
}
const allPages = await loadPages();
// --only m11 checks just the pages whose id starts with m11 (the catalog checks still look at every page).
const onlyAt = process.argv.indexOf("--only");
const only = onlyAt >= 0 ? process.argv[onlyAt + 1] : "";
const pages = only ? allPages.filter((page) => page.id.startsWith(only)) : allPages;
const problems = [];
let checks = 0;
let skipped = 0;

const tidy = (text) => text.replace(/\r\n/g, "\n").split("\n").map((line) => line.replace(/\s+$/, "")).join("\n").trim();
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "lwp-verify-"));

function run(python, args, { input = "", files = {}, cwd } = {}) {
  const dir = cwd || fs.mkdtempSync(path.join(temp, "run-"));
  Object.entries(files).forEach(([name, content]) => {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.writeFileSync(path.join(dir, name), content);
  });
  return spawnSync(python.command, args, { cwd: dir, input, encoding: "utf8", timeout: 20000, env: { ...process.env, PYTHONIOENCODING: "utf-8", NO_COLOR: "1" } });
}

function fail(where, python, message) {
  problems.push(`${where} [Python ${python.label}]: ${message}`);
}

// A program: write it to a file, run it, compare stdout.
function checkProgram(python, where, { code, expected, files, stdin, filename, args = [] }) {
  const name = filename && filename.endsWith(".py") ? filename : "snippet.py";
  const result = run(python, [name, ...args], { files: { ...files, [name]: code }, input: stdin || "" });
  checks += 1;
  if (result.status !== 0) return fail(where, python, `exited with an error:\n${tidy(result.stderr).split("\n").slice(-4).join("\n")}`);
  if (expected !== undefined && tidy(result.stdout) !== tidy(expected)) fail(where, python, `printed\n${tidy(result.stdout)}\nbut the lesson says\n${tidy(expected)}`);
}

// A >>> transcript: feed what is typed to the interactive prompt, compare with the lines that are not typed.
function checkRepl(python, where, { code, files }) {
  const lines = code.split("\n");
  const typed = lines.filter((line) => /^(>>> |\.\.\. )/.test(line) || line === ">>>" || line === "...").map((line) => line.slice(4));
  const shown = lines.filter((line) => !/^(>>> |\.\.\. )/.test(line) && line !== ">>>" && line !== "...");
  const result = run(python, ["-i", "-q"], { input: `${typed.join("\n")}\n`, files: files || {} });
  checks += 1;
  if (result.status !== 0 && /Traceback/.test(result.stderr) && !shown.some((line) => /Error/.test(line))) return fail(where, python, `error in the session:\n${tidy(result.stderr).split("\n").slice(-4).join("\n")}`);
  if (tidy(result.stdout) !== tidy(shown.join("\n"))) fail(where, python, `the session printed\n${tidy(result.stdout)}\nbut the lesson shows\n${tidy(shown.join("\n"))}`);
}

// Every page must be listed in src/data/courses/python.json with the same title and kind (and the other way round).
const roadmap = JSON.parse(fs.readFileSync(path.resolve("src/data/courses/python.json"), "utf8"));
const listed = new Map([...roadmap.start.items, ...roadmap.levels.flatMap((level) => level.modules.flatMap((module) => module.items || []))].map((item) => [item.id, item]));
for (const { id, lesson } of allPages) {
  const item = listed.get(id);
  if (!item) problems.push(`${id}: not listed in src/data/courses/python.json`);
  else {
    if (item.title !== lesson.title) problems.push(`${id}: title "${lesson.title}" differs from python.json "${item.title}"`);
    if ((item.kind || "lesson") !== lesson.kind) problems.push(`${id}: kind ${lesson.kind} differs from python.json ${item.kind}`);
  }
}
const have = new Set(allPages.map((page) => page.id));
listed.forEach((item, id) => item.published && !have.has(id) && problems.push(`${id}: published in python.json but has no page`));

// Running every code block takes a few minutes, so say so, and show which module is being checked.
// Progress goes to stderr, so the summary on stdout stays the same.
console.error(`Checking ${pages.length} page${pages.length === 1 ? "" : "s"} on ${pythons.map((p) => p.label).join(", ")}. This can take a few minutes.`);
let currentModule = "";
for (const { id, lesson } of pages) {
  const moduleName = (id.match(/^(m\d+|setup)/) || [id])[0];
  if (moduleName !== currentModule) {
    currentModule = moduleName;
    console.error(`  ${moduleName}...`);
  }
  validatePythonLesson(lesson).forEach((problem) => problems.push(`${id}: ${problem}`));
  walkBlocks(lesson, (block, where) => {
    const here = `${where} (${block.type}${block.id ? ` ${block.id}` : ""})`;
    if (block.type === "code" && (block.lang || "python") === "bash" && block.verify !== false && block.output !== undefined) {
      problems.push(`${here}: a terminal command with output must say verify: false and why`);
    }
    if (block.verify === false && !block.reason) problems.push(`${here}: verify: false needs a reason`);
    // An exercise may start from code that fails on purpose (verify: false), and still has a solution that is checked.
    if (block.verify === false && block.type !== "exercise") return void (skipped += 1);
    if (block.verify === false) skipped += 1;

    const targets = [];
    if (block.type === "code" && (block.lang || "python") === "python" && (block.output !== undefined || block.run)) {
      targets.push({ kind: "program", code: block.code, expected: block.output, files: block.files, stdin: block.stdin, args: block.args, filename: block.filename, since: block.since });
    }
    if (block.type === "code" && block.lang === "repl") targets.push({ kind: "repl", code: block.code, files: block.files, since: block.since });
    if (block.type === "exercise") {
      if ((block.lang || "python") === "python") {
        if (block.kind === "predict" && block.expected !== undefined && block.verify !== false) targets.push({ kind: "program", code: block.code, expected: block.expected, files: block.files, stdin: block.stdin, args: block.args, since: block.since, label: "its code" });
        if (block.solution?.verify !== false) targets.push({ kind: "program", code: block.solution.code, expected: block.solution.output ?? block.expected, files: block.files, stdin: block.stdin, args: block.args, since: block.since, label: "its solution" });
      }
    }
    if (block.type === "project") {
      if (block.solution?.code && block.solution.verify !== false && (block.solution.lang || "python") === "python") targets.push({ kind: "program", code: block.solution.code, expected: block.solution.output, files: block.solution.files, stdin: block.solution.stdin, args: block.solution.args, since: block.solution.since, label: "the sample solution" });
    }
    if (block.type === "qa") {
      block.items.forEach((item, i) => {
        if (item.code && (item.code.lang || "python") === "python" && item.code.verify !== false && item.code.output !== undefined) {
          targets.push({ kind: "program", code: item.code.code, expected: item.code.output, files: item.code.files, since: item.code.since, label: `answer ${i + 1}` });
        }
      });
    }
    targets.forEach((target) => {
      pythons.forEach((python) => {
        if (target.since && !atLeast(python.version, target.since)) return;
        const where2 = `${here}${target.label ? ` ${target.label}` : ""}`;
        if (target.kind === "repl") checkRepl(python, where2, target);
        else checkProgram(python, where2, target);
      });
    });
    if (block.type === "trace") {
      const file = path.join(temp, `trace-${id}.py`);
      fs.writeFileSync(file, block.code);
      checks += 1;
      try {
        const fresh = traceFile(file, pythons[0].command);
        if (JSON.stringify(fresh) !== JSON.stringify(block.steps)) problems.push(`${here}: the steps do not match a fresh trace. Regenerate them with: node scripts/py-trace.mjs <file with the code>`);
      } catch (error) {
        problems.push(`${here}: could not trace the code: ${error.message}`);
      }
    }
  });
}

// Practice packs: the tests must pass against the answer key, and fail against the starter code.
console.error("  practice packs...");
for (const pack of collectPacks(pages)) {
  const answer = packFiles(pack, { useSolutions: true });
  const starter = packFiles(pack);
  pythons.forEach((python) => {
    checks += 1;
    const good = run(python, ["-m", "unittest", "-q"], { files: answer });
    if (good.status !== 0) fail(`pack ${pack.slug}`, python, `the tests fail against the answer key:\n${tidy(good.stderr).split("\n").slice(-6).join("\n")}`);
    const bad = run(python, ["-m", "unittest", "-q"], { files: starter });
    if (bad.status === 0) fail(`pack ${pack.slug}`, python, "the tests already pass with the starter code, so they check nothing");
  });
}

fs.rmSync(temp, { recursive: true, force: true });
console.log(`Python check: ${pages.length} page${pages.length === 1 ? "" : "s"}, ${checks} checks on ${pythons.map((p) => p.label).join(", ")}${skipped ? `, ${skipped} blocks skipped on purpose` : ""}.`);
problems.forEach((problem) => console.error(`  - ${problem}`));
console.log(problems.length ? `${problems.length} problem${problems.length === 1 ? "" : "s"}.` : "No problems.");
process.exit(problems.length ? 1 : 0);
