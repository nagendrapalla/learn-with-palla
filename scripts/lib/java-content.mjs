// Shared by the Java course tools (verify-java, practice-packs): finds the pages in
// src/content/java and walks their blocks.

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";

const root = path.resolve("src/content/java");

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

function parseVersion(text) {
  const match = text.match(/(\d+)(?:\.(\d+))?(?:\.(\d+))?/);
  if (!match) return null;
  const major = Number(match[1]);
  const minor = Number(match[2] || 0);
  const patch = Number(match[3] || 0);
  return { version: [major, minor], label: patch ? `${major}.${minor}.${patch}` : minor ? `${major}.${minor}` : `${major}` };
}

function jdkFromHome(home) {
  const bin = path.join(home, "bin");
  return {
    java: path.join(bin, "java"),
    javac: path.join(bin, "javac"),
    jshell: path.join(bin, "jshell"),
  };
}

function discoverSystemJdks() {
  const roots = process.platform === "win32"
    ? ["C:\\Program Files\\Java", "C:\\Program Files\\Eclipse Adoptium", "C:\\Program Files\\Microsoft", "C:\\Program Files\\Amazon Corretto"]
    : process.platform === "darwin"
      ? ["/Library/Java/JavaVirtualMachines"]
      : ["/usr/lib/jvm"];
  const homes = [];
  for (const dir of roots) {
    if (!fs.existsSync(dir)) continue;
    try {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (!entry.isDirectory() && !entry.isSymbolicLink()) continue;
        const candidate = process.platform === "darwin"
          ? path.join(dir, entry.name, "Contents", "Home")
          : path.join(dir, entry.name);
        if (fs.existsSync(path.join(candidate, "bin", process.platform === "win32" ? "javac.exe" : "javac"))) {
          homes.push(candidate);
        }
      }
    } catch {
      // Ignore unreadable system directories.
    }
  }
  return homes.sort().reverse().map(jdkFromHome);
}

// The JDKs to test with: --jdk <home> (repeatable), otherwise JAVA_HOME, standard JDK dirs, and javac/java on PATH.
export function findJdks(argv = []) {
  const asked = [];
  argv.forEach((arg, i) => (arg === "--jdk" || arg === "--java") && argv[i + 1] && asked.push(argv[i + 1]));
  const systemJdks = discoverSystemJdks();
  const candidates = asked.length
    ? asked.map((entry) => {
        // A JDK folder (the one that holds bin/java), as the usage line says, is the common case.
        if (fs.existsSync(path.join(entry, "bin", process.platform === "win32" ? "java.exe" : "java"))) return jdkFromHome(entry);
        const clean = entry.replace(/[\\/]bin[\\/]?(?:java(?:c)?(?:\.exe)?)?$/i, "");
        return clean === entry ? { java: entry, javac: "javac", jshell: "jshell" } : jdkFromHome(clean);
      })
    : [
        ...(process.env.JAVA_HOME ? [jdkFromHome(process.env.JAVA_HOME)] : []),
        ...systemJdks,
        ...(!process.env.JAVA_HOME && !systemJdks.length ? [{ java: "java", javac: "javac", jshell: "jshell" }] : []),
      ];

  const found = [];
  const seen = new Set();
  for (const tools of candidates) {
    const probe = spawnSync(tools.javac, ["-version"], { encoding: "utf8", timeout: 5000 });
    if (probe.status !== 0) continue;
    const parsed = parseVersion(`${probe.stdout}\n${probe.stderr}`);
    if (!parsed || seen.has(parsed.label)) continue;
    seen.add(parsed.label);
    found.push({ ...tools, ...parsed });
  }
  return found;
}

export const atLeast = (version, since) => {
  const [major, minor = 0] = String(since).split(".").map(Number);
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

const isImport = (line) => /^import\s+(?:static\s+)?[\w.*]+;\s*$/.test(line.trim());

// Strips top-level main(...) method(s) (including throws clauses and nested blocks) from extracted class members.
function stripMainMethods(text) {
  let out = text;
  const sig = /(?:public\s+)?static\s+void\s+main\s*\([^)]*\)(?:\s+throws\s+[\w.,\s]+)?\s*\{/;
  while (true) {
    const m = sig.exec(out);
    if (!m) break;
    let i = m.index + m[0].length;
    let depth = 1;
    while (i < out.length && depth > 0) {
      if (out[i] === "{") depth++;
      else if (out[i] === "}") depth--;
      i++;
    }
    out = (out.slice(0, m.index) + "\n" + out.slice(i)).trim();
  }
  return out;
}

// Extracts static method bodies from an exercise snippet (which may be bare methods or wrapped in a class).
function extractMembers(source) {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const imports = lines.filter(isImport).map((line) => line.trim());
  const bodyLines = lines.filter((line) => !isImport(line) && !/^package\s+[\w.]+;\s*$/.test(line.trim()));
  let text = bodyLines.join("\n").trim();
  const classMatch = text.match(/^(?:public\s+)?class\s+\w+\s*\{([\s\S]*)\}\s*$/);
  if (classMatch) {
    text = stripMainMethods(classMatch[1]);
  }
  return { imports, body: text };
}

// The two Java files of a zero-dependency Core Java pack.
export function packFiles(pack, { useSolutions = false } = {}) {
  const imports = new Set();
  const memberBlocks = pack.exercises.map((exercise) => {
    const raw = useSolutions ? exercise.solution.packCode || exercise.solution.code : exercise.starter || exercise.code;
    const { imports: foundImports, body } = extractMembers(raw);
    foundImports.forEach((imp) => imports.add(imp));
    const indented = body
      .split("\n")
      .map((line) => (line ? `    ${line}` : ""))
      .join("\n");
    return `    // ---------- Exercise ${exercise.n}: ${exercise.title} (${exercise.lessonTitle}) ----------\n\n${indented}`;
  });

  const testImports = new Set();
  pack.exercises.forEach((exercise) => {
    exercise.tests
      .replace(/\r\n/g, "\n")
      .split("\n")
      .filter(isImport)
      .forEach((imp) => testImports.add(imp.trim()));
  });

  const exercisesJava = [
    `/* Practice pack: ${pack.title}`,
    " *",
    " * Fill in each method below. Then check your work from this folder with:",
    " *",
    " *     javac Exercises.java TestExercises.java && java TestExercises",
    " */",
    "",
    ...imports,
    ...(imports.size ? [""] : []),
    "public class Exercises {",
    "",
    ...memberBlocks.flatMap((block) => [block, ""]),
    "}",
    "",
  ].join("\n");

  const testMethods = pack.exercises.map((exercise, index) => {
    const body = exercise.tests
      .replace(/\r\n/g, "\n")
      .trimEnd()
      .split("\n")
      .filter((line) => !isImport(line))
      .map((line) => (line ? `        ${line}` : ""))
      .join("\n");
    return [
      `    static void testExercise${index + 1}() {`,
      body,
      "    }",
    ].join("\n");
  });

  const calls = pack.exercises.map(
    (exercise, index) => `        run("L${exercise.lessonNumber} Ex ${exercise.n}: ${exercise.title.replace(/"/g, '\\"')}", TestExercises::testExercise${index + 1});`,
  );

  const testsJava = [
    ...testImports,
    ...(testImports.size ? [""] : []),
    "import java.util.Objects;",
    "",
    "public class TestExercises {",
    "    private static int passed = 0;",
    "    private static int failed = 0;",
    "",
    "    static void check(boolean condition, String message) {",
    "        if (!condition) {",
    "            throw new AssertionError(message);",
    "        }",
    "    }",
    "",
    "    static void checkEquals(Object expected, Object actual, String label) {",
    "        if (!Objects.equals(expected, actual)) {",
    '            throw new AssertionError(label + ": expected <" + expected + "> but got <" + actual + ">");',
    "        }",
    "    }",
    "",
    "    private static void run(String name, Runnable test) {",
    "        try {",
    "            test.run();",
    "            passed++;",
    '            System.out.println("PASS  " + name);',
    "        } catch (Throwable error) {",
    "            failed++;",
    '            System.out.println("FAIL  " + name + " -> " + error.getMessage());',
    "        }",
    "    }",
    "",
    ...testMethods.flatMap((block) => [block, ""]),
    "    public static void main(String[] args) {",
    ...calls,
    '        System.out.println("\\n" + passed + " passed, " + failed + " failed.");',
    "        if (failed > 0) {",
    "            System.exit(1);",
    "        }",
    "    }",
    "}",
    "",
  ].join("\n");

  return { "Exercises.java": exercisesJava, "TestExercises.java": testsJava };
}
