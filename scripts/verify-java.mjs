// Compiles and runs every piece of Java in the course on a real JDK and checks it does what the lesson says.
//   node scripts/verify-java.mjs                    uses JAVA_HOME or javac/java on PATH
//   node scripts/verify-java.mjs --jdk /path/to/jdk only that JDK (repeatable)
//
// What is checked, for each page in src/content/java:
//   - a code block with an `output` compiles and runs (with `stdin` and `args` if it has them) and prints exactly that
//   - a code block marked `run: true` compiles and runs without an error
//   - an exercise's solution compiles and runs, and prints its `output` (or the exercise's `expected`)
//   - a "predict" exercise's own code prints its `expected`
//   - a jshell> transcript (lang "jshell") replays in jshell and matches the shown output
//   - the tests of every practice pack compile and pass against the pack's answer key, and fail against starter code
// Blocks that cannot be run (they install software, or need interactive keyboard/external DB) say so with
// `verify: false` and a `reason`. A block, exercise or project with `since: "25"` is only run on that JDK version or newer (a pack leaves such exercises out on an older JDK).
// Exit code 1 on any failure.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { validateHandsOnLesson } from "../src/lesson-engine/schema.js";
import { atLeast, collectPacks, findJdks, loadPages, packFiles, walkBlocks } from "./lib/java-content.mjs";

const pages = await loadPages();
const jdks = findJdks(process.argv.slice(2));
const problems = [];
let checks = 0;
let skipped = 0;

const tidy = (text) => text.replace(/\r\n/g, "\n").split("\n").map((line) => line.replace(/\s+$/, "")).join("\n").trim();

// Every page must be listed in src/data/courses/java.json with the same title and kind (and the other way round).
const roadmap = JSON.parse(fs.readFileSync(path.resolve("src/data/courses/java.json"), "utf8"));
const listed = new Map([...roadmap.start.items, ...roadmap.levels.flatMap((level) => level.modules.flatMap((module) => module.items || []))].map((item) => [item.id, item]));
for (const { id, lesson } of pages) {
  const item = listed.get(id);
  if (!item) problems.push(`${id}: not listed in src/data/courses/java.json`);
  else {
    if (item.title !== lesson.title) problems.push(`${id}: title "${lesson.title}" differs from java.json "${item.title}"`);
    if ((item.kind || "lesson") !== lesson.kind) problems.push(`${id}: kind ${lesson.kind} differs from java.json ${item.kind}`);
  }
}
const have = new Set(pages.map((page) => page.id));
listed.forEach((item, id) => item.published && !have.has(id) && problems.push(`${id}: published in java.json but has no page`));

if (!pages.length) {
  console.log(`Java check: 0 pages, 0 checks (${jdks.length ? `JDK ${jdks.map((j) => j.label).join(", ")}` : "no JDK on PATH"}).`);
  problems.forEach((problem) => console.error(`  - ${problem}`));
  process.exit(problems.length ? 1 : 0);
}

if (!jdks.length) {
  console.error("No JDK (javac/java) found. Install JDK 21+ or pass --jdk <home>.");
  process.exit(1);
}

const temp = fs.mkdtempSync(path.join(os.tmpdir(), "lwp-verify-java-"));

function runTool(cmd, args, { input = "", files = {}, cwd } = {}) {
  const dir = cwd || fs.mkdtempSync(path.join(temp, "run-"));
  Object.entries(files).forEach(([name, content]) => {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.writeFileSync(path.join(dir, name), content);
  });
  return new Promise((resolve) => {
    const child = spawn(cmd, args, { cwd: dir, env: { ...process.env, NO_COLOR: "1" }, windowsHide: true });
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill("SIGKILL");
    }, 25000);
    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (d) => { stdout += d; });
    child.stderr.on("data", (d) => { stderr += d; });
    child.on("error", (err) => {
      clearTimeout(timer);
      resolve({ status: 1, stdout, stderr: `${stderr}\n${err.message}`, dir });
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (timedOut) stderr += "\nTimed out after 25000ms";
      resolve({ status: timedOut ? 1 : (code ?? 1), stdout, stderr, dir });
    });
    if (input) child.stdin.write(input);
    child.stdin.end();
  });
}

function fail(where, jdk, message) {
  problems.push(`${where} [JDK ${jdk.label}]: ${message}`);
}

function inferClassName(code, filename) {
  if (filename && filename.endsWith(".java")) return { file: filename, mainClass: filename.replace(/\.java$/, "") };
  const pub = code.match(/\bpublic\s+(?:class|interface|enum|record)\s+([A-Za-z_]\w*)/);
  if (pub) return { file: `${pub[1]}.java`, mainClass: pub[1] };
  const anyClass = code.match(/\b(?:class|interface|enum|record)\s+([A-Za-z_]\w*)/);
  if (anyClass) return { file: `${anyClass[1]}.java`, mainClass: anyClass[1] };
  return { file: "Main.java", mainClass: "Main" };
}

async function checkProgram(jdk, where, { code, expected, files = {}, stdin, filename, args = [], preview = false }) {
  const { file, mainClass } = inferClassName(code, filename);
  const allFiles = { ...files, [file]: code };
  const javaSources = Object.keys(allFiles).filter((name) => name.endsWith(".java"));
  const previewFlags = preview ? ["--enable-preview", "--release", String(jdk.version[0])] : [];
  const dir = fs.mkdtempSync(path.join(temp, "prog-"));
  const compiled = await runTool(jdk.javac, ["-encoding", "UTF-8", ...previewFlags, ...javaSources], { files: allFiles, cwd: dir });
  checks += 1;
  if (compiled.status !== 0) {
    return fail(where, jdk, `failed to compile:\n${tidy(compiled.stderr || compiled.stdout).split("\n").slice(-6).join("\n")}`);
  }
  const runFlags = preview ? ["--enable-preview"] : [];
  const executed = await runTool(jdk.java, [...runFlags, mainClass, ...args], { input: stdin || "", cwd: dir });
  if (executed.status !== 0) {
    return fail(where, jdk, `exited with an error:\n${tidy(executed.stderr || executed.stdout).split("\n").slice(-6).join("\n")}`);
  }
  if (expected !== undefined && tidy(executed.stdout) !== tidy(expected)) {
    fail(where, jdk, `printed\n${tidy(executed.stdout)}\nbut the lesson says\n${tidy(expected)}`);
  }
}

async function checkJshell(jdk, where, { code }) {
  const lines = code.replace(/\r\n/g, "\n").split("\n");
  const typed = lines
    .filter((line) => /^(jshell> |\s*\.\.\.> )/.test(line) || line === "jshell>" || /^\s*\.\.\.>$/.test(line))
    .map((line) => line.replace(/^(jshell> |\s*\.\.\.> |jshell>$|\s*\.\.\.>$)/, ""));
  const shown = lines.filter((line) => !/^(jshell> |\s*\.\.\.> )/.test(line) && line !== "jshell>" && !/^\s*\.\.\.>$/.test(line));
  const runner = `import jdk.jshell.*;
import java.nio.file.*;
public class JshellRunner {
  public static void main(String[] args) throws Exception {
    try (var js = JShell.create()) {
      var analysis = js.sourceCodeAnalysis();
      StringBuilder buf = new StringBuilder();
      for (String line : Files.readAllLines(Path.of("snippets.txt"))) {
        buf.append(line).append("\\n");
        var check = analysis.analyzeCompletion(buf.toString());
        if (check.completeness() == SourceCodeAnalysis.Completeness.DEFINITELY_INCOMPLETE
            || check.completeness() == SourceCodeAnalysis.Completeness.CONSIDERED_INCOMPLETE) {
          continue;
        }
        String rem = buf.toString();
        buf.setLength(0);
        while (!rem.isBlank()) {
          var info = analysis.analyzeCompletion(rem);
          String unit = info.source();
          if (unit.isBlank()) break;
          for (var ev : js.eval(unit)) {
            if (ev.status() == Snippet.Status.REJECTED) {
              js.diagnostics(ev.snippet()).forEach(d -> System.err.println(d.getMessage(null)));
              System.exit(1);
            }
            if (ev.status() == Snippet.Status.VALID && ev.value() != null) {
              if (ev.snippet() instanceof VarSnippet v) {
                System.out.println(v.name() + " ==> " + ev.value());
              } else {
                System.out.println(ev.value());
              }
            }
          }
          rem = info.remaining();
        }
      }
    }
  }
}
`;
  const dir = fs.mkdtempSync(path.join(temp, "jshell-"));
  const result = await runTool(jdk.java, ["JshellRunner.java"], {
    files: { "JshellRunner.java": runner, "snippets.txt": `${typed.join("\n")}\n` },
    cwd: dir,
  });
  checks += 1;
  if (result.status !== 0) {
    return fail(where, jdk, `jshell exited with an error:\n${tidy(result.stderr || result.stdout).split("\n").slice(-4).join("\n")}`);
  }
  if (tidy(result.stdout) !== tidy(shown.join("\n"))) {
    fail(where, jdk, `jshell printed\n${tidy(result.stdout)}\nbut the lesson shows\n${tidy(shown.join("\n"))}`);
  }
}

const tasks = [];

for (const { id, lesson } of pages) {
  validateHandsOnLesson(lesson).forEach((problem) => problems.push(`${id}: ${problem}`));
  walkBlocks(lesson, (block, where) => {
    const here = `${where} (${block.type}${block.id ? ` ${block.id}` : ""})`;
    if (block.type === "code" && (block.lang || "java") === "bash" && block.verify !== false && block.output !== undefined) {
      problems.push(`${here}: a terminal command with output must say verify: false and why`);
    }
    if (block.verify === false && !block.reason) problems.push(`${here}: verify: false needs a reason`);
    if (block.verify === false && block.type !== "exercise") return void (skipped += 1);
    if (block.verify === false) skipped += 1;

    const targets = [];
    if (block.type === "code" && (block.lang || "java") === "java" && (block.output !== undefined || block.run)) {
      targets.push({ kind: "program", code: block.code, expected: block.output, files: block.files, stdin: block.stdin, args: block.args, filename: block.filename, since: block.since, preview: block.preview });
    }
    if (block.type === "code" && block.lang === "jshell") {
      targets.push({ kind: "jshell", code: block.code, since: block.since });
    }
    if (block.type === "exercise" && (block.lang || "java") === "java") {
      if (block.kind === "predict" && block.expected !== undefined && block.verify !== false) {
        targets.push({ kind: "program", code: block.code, expected: block.expected, files: block.files, stdin: block.stdin, args: block.args, filename: block.filename, since: block.since, preview: block.preview, label: "its code" });
      }
      if (block.solution?.verify !== false) {
        targets.push({ kind: "program", code: block.solution.code, expected: block.solution.output ?? block.expected, files: block.files, stdin: block.stdin, args: block.args, filename: block.solution.filename || block.filename, since: block.since, preview: block.preview, label: "its solution" });
      }
    }
    if (block.type === "project" && block.solution?.code && block.solution.verify !== false && (block.solution.lang || "java") === "java") {
      targets.push({ kind: "program", code: block.solution.code, expected: block.solution.output, files: block.solution.files, stdin: block.solution.stdin, args: block.solution.args, filename: block.solution.filename, since: block.solution.since, preview: block.solution.preview, label: "the sample solution" });
    }
    if (block.type === "qa") {
      block.items.forEach((item, i) => {
        if (item.code && (item.code.lang || "java") === "java" && item.code.verify !== false && item.code.output !== undefined) {
          targets.push({ kind: "program", code: item.code.code, expected: item.code.output, files: item.code.files, filename: item.code.filename, since: item.code.since, preview: item.code.preview, label: `answer ${i + 1}` });
        }
      });
    }

    targets.forEach((target) => {
      jdks.forEach((jdk) => {
        if (target.since && !atLeast(jdk.version, target.since)) return;
        const where2 = `${here}${target.label ? ` ${target.label}` : ""}`;
        tasks.push(() => (target.kind === "jshell" ? checkJshell(jdk, where2, target) : checkProgram(jdk, where2, target)));
      });
    });
  });
}

// Practice packs: compile and pass against the answer key, and fail against starter code.
const packs = collectPacks(pages);
for (const pack of packs) {
  jdks.forEach((jdk) => {
    // An exercise that needs a newer JDK (`since`) is left out of the pack on an older JDK, with its tests.
    const usable = { ...pack, exercises: pack.exercises.filter((exercise) => !exercise.since || atLeast(jdk.version, exercise.since)) };
    skipped += pack.exercises.length - usable.exercises.length;
    if (!usable.exercises.length) return;
    const answer = packFiles(usable, { useSolutions: true });
    const starter = packFiles(usable);
    tasks.push(async () => {
      checks += 1;
      const goodDir = fs.mkdtempSync(path.join(temp, "pack-good-"));
      const goodCompile = await runTool(jdk.javac, ["-encoding", "UTF-8", "Exercises.java", "TestExercises.java"], { files: answer, cwd: goodDir });
      if (goodCompile.status !== 0) {
        fail(`pack ${pack.slug}`, jdk, `answer key failed to compile:\n${tidy(goodCompile.stderr).split("\n").slice(-6).join("\n")}`);
      } else {
        const goodRun = await runTool(jdk.java, ["TestExercises"], { cwd: goodDir });
        if (goodRun.status !== 0) {
          fail(`pack ${pack.slug}`, jdk, `tests fail against the answer key:\n${tidy(goodRun.stdout + "\n" + goodRun.stderr).split("\n").slice(-8).join("\n")}`);
        }
      }

      const badDir = fs.mkdtempSync(path.join(temp, "pack-bad-"));
      const badCompile = await runTool(jdk.javac, ["-encoding", "UTF-8", "Exercises.java", "TestExercises.java"], { files: starter, cwd: badDir });
      if (badCompile.status === 0) {
        const badRun = await runTool(jdk.java, ["TestExercises"], { cwd: badDir });
        if (badRun.status === 0) {
          fail(`pack ${pack.slug}`, jdk, "the tests already pass with the starter code, so they check nothing");
        }
      }
    });
  });
}

const workers = Math.max(4, Math.min(8, os.cpus().length));
console.log(`Java check: running ${tasks.length} tasks across ${pages.length} pages and ${packs.length} packs on JDK ${jdks.map((j) => j.label).join(", ")} (${workers} workers)...`);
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
console.log(`Java check: ${pages.length} page${pages.length === 1 ? "" : "s"}, ${checks} checks on JDK ${jdks.map((j) => j.label).join(", ")}${skipped ? `, ${skipped} blocks skipped on purpose` : ""}.`);
problems.forEach((problem) => console.error(`  - ${problem}`));
console.log(problems.length ? `${problems.length} problem${problems.length === 1 ? "" : "s"}.` : "No problems.");
process.exit(problems.length ? 1 : 0);

