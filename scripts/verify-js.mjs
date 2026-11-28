// Runs every piece of JavaScript in the course through Node.js and checks it does what the lesson says.
//   node scripts/verify-js.mjs
//
// What is checked for each page in src/content/javascript:
//   - a code block with an `output` is run with `node --input-type=module` and must print exactly that
//   - a code block marked `run: true` runs without throwing
//   - an exercise's solution is run and must print its `output` (or the exercise's `expected`)
//   - a "predict" exercise's own code must print its `expected`
//   - the tests of every practice pack run with `node --test` against the answer key
// Blocks that cannot run in Node.js (DOM, Fetch, Web Crypto, browser APIs) must set
//   `verify: false` and a `reason`. A block with `since: "2022"` only runs on Node >= that major.
// Exit code 1 on any failure.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { validateHandsOnLesson } from "../src/lesson-engine/schema.js";
import { collectPacks, loadPages, packFiles, walkBlocks } from "./lib/js-content.mjs";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const tidy = (text) => text.replace(/\r\n/g, "\n").split("\n").map((line) => line.replace(/\s+$/, "")).join("\n").trim();

function runNode(source, { stdin = "", args = [], cwd, timeout = 10000 } = {}) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, ["--input-type=module", ...args], { cwd, stdio: ["pipe", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => (stdout += d));
    child.stderr.on("data", (d) => (stderr += d));
    child.stdin.write(source);
    child.stdin.end();
    const timer = setTimeout(() => { child.kill(); resolve({ status: 1, stdout, stderr: stderr + "\n[timed out]" }); }, timeout);
    child.on("close", (status) => { clearTimeout(timer); resolve({ status: status ?? 1, stdout, stderr }); });
  });
}

function runNodeFile(file, { args = [], cwd, timeout = 10000 } = {}) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [file, ...args], { cwd, stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => (stdout += d));
    child.stderr.on("data", (d) => (stderr += d));
    const timer = setTimeout(() => { child.kill(); resolve({ status: 1, stdout, stderr: stderr + "\n[timed out]" }); }, timeout);
    child.on("close", (status) => { clearTimeout(timer); resolve({ status: status ?? 1, stdout, stderr }); });
  });
}

// ---------------------------------------------------------------------------
// Node.js version check
// ---------------------------------------------------------------------------

const nodeVersion = process.versions.node;
const nodeMajor = parseInt(nodeVersion.split(".")[0], 10);
console.log(`JavaScript check: Node.js ${nodeVersion}`);

function atLeast(minMajor) {
  return nodeMajor >= parseInt(String(minMajor), 10);
}

// ---------------------------------------------------------------------------
// Load pages
// ---------------------------------------------------------------------------

const pages = await loadPages();
const problems = [];
let checks = 0;
let skipped = 0;

// Every page must be listed in src/data/courses/javascript.json with matching title and kind.
const roadmap = JSON.parse(fs.readFileSync(path.resolve("src/data/courses/javascript.json"), "utf8"));
const listed = new Map(
  [...roadmap.start.items, ...roadmap.levels.flatMap((level) => level.modules.flatMap((module) => module.items || []))].map((item) => [item.id, item])
);
for (const { id, lesson } of pages) {
  const item = listed.get(id);
  if (!item) problems.push(`${id}: not listed in src/data/courses/javascript.json`);
  else {
    if (item.title !== lesson.title) problems.push(`${id}: title "${lesson.title}" differs from javascript.json "${item.title}"`);
    if ((item.kind || "lesson") !== lesson.kind) problems.push(`${id}: kind ${lesson.kind} differs from javascript.json ${item.kind}`);
  }
}
const have = new Set(pages.map((page) => page.id));
listed.forEach((item, id) => item.published && !have.has(id) && problems.push(`${id}: published in javascript.json but has no page`));

if (!pages.length) {
  console.log(`JavaScript check: 0 pages, 0 checks (Node.js ${nodeVersion}).`);
  problems.forEach((problem) => console.error(`  - ${problem}`));
  process.exit(problems.length ? 1 : 0);
}

// ---------------------------------------------------------------------------
// Schema validation
// ---------------------------------------------------------------------------

for (const { id, lesson } of pages) {
  const errors = validateHandsOnLesson(lesson);
  if (errors && errors.length) {
    errors.forEach((e) => problems.push(`${id} [schema]: ${e}`));
  }
}

// ---------------------------------------------------------------------------
// Block verification
// ---------------------------------------------------------------------------

const tasks = [];

function fail(where, label, detail) {
  problems.push(`${where}${label ? ` (${label})` : ""}: ${detail}`);
}

function checkBlock(where, block, label = "") {
  // Browser/environment blocks that cannot run in Node.js.
  if (block.verify === false) {
    skipped += 1;
    return;
  }
  // Skip if requires a newer Node.js version.
  if (block.since && !atLeast(block.since)) {
    skipped += 1;
    return;
  }

  if (block.type === "code" && block.lang === "javascript" && block.output !== undefined) {
    tasks.push(async () => {
      checks += 1;
      const result = await runNode(block.code, { stdin: block.stdin, args: block.args });
      if (result.status !== 0) {
        fail(where, label, `failed to run:\n${tidy(result.stderr).split("\n").slice(-4).join("\n")}`);
      } else {
        const actual = tidy(result.stdout);
        const expected = tidy(block.output);
        if (actual !== expected) {
          fail(where, label, `printed\n${actual}\nbut the lesson says\n${expected}`);
        }
      }
    });
  }

  if (block.type === "code" && block.lang === "javascript" && block.run === true) {
    tasks.push(async () => {
      checks += 1;
      const result = await runNode(block.code, { stdin: block.stdin, args: block.args });
      if (result.status !== 0) {
        fail(where, label, `failed to run:\n${tidy(result.stderr).split("\n").slice(-4).join("\n")}`);
      }
    });
  }
}

for (const { id, lesson } of pages) {
  walkBlocks(lesson, (block, where) => {
    // Exercises
    if (block.type === "exercise") {
      const loc = `${where} (exercise ${block.kind === "predict" ? "predict" : ""} ${block.title || block.id})`;
      const solution = block.solution;
      const expected = solution?.output ?? block.expected;
      const solutionCode = solution?.code;

      // Predict exercises: the shown code must print the expected value.
      if (block.kind === "predict" && block.code && block.expected !== undefined) {
        if (block.verify === false) { skipped += 1; return; }
        tasks.push(async () => {
          checks += 1;
          const result = await runNode(block.code);
          if (result.status !== 0) {
            fail(loc, "its code", `failed to run:\n${tidy(result.stderr).split("\n").slice(-4).join("\n")}`);
          } else {
            const actual = tidy(result.stdout);
            const exp = tidy(block.expected);
            if (actual !== exp) {
              fail(loc, "its code", `printed\n${actual}\nbut the lesson says\n${exp}`);
            }
          }
        });
      }

      // Solution verification.
      if (solutionCode && expected !== undefined) {
        if (solution?.verify === false) { skipped += 1; return; }
        tasks.push(async () => {
          checks += 1;
          const result = await runNode(solutionCode);
          if (result.status !== 0) {
            fail(loc, "its solution", `failed to run:\n${tidy(result.stderr).split("\n").slice(-4).join("\n")}`);
          } else {
            const actual = tidy(result.stdout);
            const exp = tidy(expected);
            if (actual !== exp) {
              fail(loc, "its solution", `printed\n${actual}\nbut the lesson says\n${exp}`);
            }
          }
        });
      }
      return;
    }

    // Regular code blocks.
    checkBlock(where, block);
  });
}

// ---------------------------------------------------------------------------
// Practice pack tests
// ---------------------------------------------------------------------------

const packs = collectPacks(pages);
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "lwp-verify-js-"));

for (const pack of packs) {
  const answer = packFiles(pack, { useSolutions: true });
  const starter = packFiles(pack);

  tasks.push(async () => {
    checks += 1;
    const goodDir = fs.mkdtempSync(path.join(temp, "pack-good-"));
    Object.entries(answer).forEach(([name, content]) => fs.writeFileSync(path.join(goodDir, name), content));
    const goodRun = await runNodeFile("--test", { cwd: goodDir });
    if (goodRun.status !== 0) {
      fail(`pack ${pack.slug}`, null, `tests fail against the answer key:\n${tidy(goodRun.stdout + "\n" + goodRun.stderr).split("\n").slice(-8).join("\n")}`);
    }

    const badDir = fs.mkdtempSync(path.join(temp, "pack-bad-"));
    Object.entries(starter).forEach(([name, content]) => fs.writeFileSync(path.join(badDir, name), content));
    const badRun = await runNodeFile("--test", { cwd: badDir });
    if (badRun.status === 0) {
      fail(`pack ${pack.slug}`, null, "the tests already pass with the starter code, so they check nothing");
    }
  });
}

// ---------------------------------------------------------------------------
// Run all tasks in parallel
// ---------------------------------------------------------------------------

const workers = Math.max(4, Math.min(8, os.cpus().length));
console.log(`JavaScript check: running ${tasks.length} tasks across ${pages.length} pages and ${packs.length} packs on Node.js ${nodeVersion} (${workers} workers)...`);
let cursor = 0;
let done = 0;
async function worker() {
  while (cursor < tasks.length) {
    const i = cursor++;
    await tasks[i]();
    done += 1;
    if (done % 100 === 0 || done === tasks.length) {
      console.log(`  progress: ${done}/${tasks.length}`);
    }
  }
}
await Promise.all(Array.from({ length: workers }, worker));

fs.rmSync(temp, { recursive: true, force: true });
console.log(`JavaScript check: ${pages.length} page${pages.length === 1 ? "" : "s"}, ${checks} checks on Node.js ${nodeVersion}${skipped ? `, ${skipped} blocks skipped on purpose` : ""}.`);
problems.forEach((problem) => console.error(`  - ${problem}`));
console.log(problems.length ? `${problems.length} problem${problems.length === 1 ? "" : "s"}.` : "No problems.");
process.exit(problems.length ? 1 : 0);
