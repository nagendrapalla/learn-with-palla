// JavaScript course, Module 1, Lesson 5: Tooling: ESLint, Prettier and editor setup.
import { lesson, p, ul, t, note, code, sh, ex } from "./_kit.js";

export default lesson({
  id: "m01-tooling",
  n: 5,
  module: 1,
  title: "Tooling: ESLint, Prettier and editor setup",
  subtitle: "Linting basics, formatting, VS Code setup and project organisation",
  intro:
    "Because JavaScript is dynamically typed and has no separate compile step before running, professional teams rely on a linter (ESLint) and a formatter (Prettier) to catch bugs early and keep code consistent.",
  objectives: [
    "Explain the difference between a formatter (Prettier) and a linter (ESLint)",
    "Recognize bugs a linter catches before the code ever runs",
    "Organise a small plain-JavaScript folder cleanly without build tools",
  ],
  parts: [
    {
      id: "eslint-vs-prettier",
      short: "ESLint vs Prettier",
      title: "Formatting vs linting",
      minutes: 3,
      blocks: [
        p("Two tools appear in almost every modern JavaScript project, and they solve different problems:"),
        ul(
          t("Prettier (formatter)", "Rewrites whitespace, indentation, quotes and line wrapping deterministically so nobody argues about style in code reviews."),
          t("ESLint (linter)", "Analyses your code's Abstract Syntax Tree to flag likely bugs: unused variables, unreachable code, `==` instead of `===`, or missing `await`."),
        ),
        sh("npx eslint .\nnpx prettier --check .", "Runs ESLint and Prettier in a configured project."),
        note("Not required for this course", "You do not need ESLint or Prettier installed to complete this course—Node.js alone is enough. Knowing what they do prepares you for real codebases."),
      ],
    },
    {
      id: "project-layout",
      short: "Organisation",
      title: "Organising a plain JavaScript project",
      minutes: 2,
      blocks: [
        p("Even without a bundler, keeping files organised makes small projects easy to navigate:"),
        code("my-app/\n  index.html        # loads src/main.mjs with type=\"module\"\n  src/\n    main.mjs        # entry point\n    math.mjs        # pure helper functions\n  tests/\n    math.test.mjs   # node --test tests", undefined, { lang: "text", filename: "Folder layout", verify: false, reason: "Directory tree diagram." }),
        p("Separating pure logic (`math.mjs`) from I/O (`main.mjs`) lets you test your logic directly in Node.js with `node --test` even if the app runs in a browser."),
      ],
    },
  ],
  mistakes: [
    t("Expecting Prettier to catch logic bugs", "Prettier only reformats syntax; it will happily format `if (x = 1)` cleanly without warning you about the assignment-in-condition bug."),
    t("Mixing browser DOM code into pure logic files", "Keeping calculation functions free of `document` lets you unit-test them directly in Node.js."),
  ],
  exercises: [
    ex(
      "predict-assignment-trap", "predict", "Assignment inside a condition",
      "A linter flags `if (status = 200)` because `=` assigns instead of comparing. What does this code print?",
      'let status = 404;\nif ((status = 200)) {\n  console.log("assigned:", status);\n}',
      "assigned: 200",
      ["`status = 200` sets `status` to `200` and evaluates to `200`, which is truthy."],
      'let status = 404;\nif ((status = 200)) {\n  console.log("assigned:", status);\n}',
      "Assigning inside `if` overwrites `status` and evaluates to `200` (truthy)—one of the classic bugs ESLint's `no-cond-assign` rule catches.",
    ),
    ex(
      "fix-unused-and-eq", "fix", "Fix a loose-equality bug",
      "A linter warns about `==` here because `0 == \"\"` is `true` in JavaScript. Change `==` to strict `===` so the check prints `not equal`.",
      'const count = 0;\nconst input = "";\nconsole.log(count == input ? "equal" : "not equal");',
      "not equal",
      ["Replace `==` with `===`."],
      'const count = 0;\nconst input = "";\nconsole.log(count === input ? "equal" : "not equal");',
      "`0 === \"\"` is `false` because their types differ (`number` vs `string`).",
    ),
    ex(
      "fix-unreachable", "fix", "Remove unreachable code",
      "ESLint's `no-unreachable` rule flags statements after `return`. Move the `console.log` before `return` so it prints `computing` then `12`.",
      'function double(n) {\n  return n * 2;\n  console.log("computing");\n}\nconsole.log(double(6));',
      "computing\n12",
      ["Place `console.log(\"computing\")` on the line before `return n * 2;`."],
      'function double(n) {\n  console.log("computing");\n  return n * 2;\n}\nconsole.log(double(6));',
      "Any statement after `return` in the same block never executes.",
    ),
    ex(
      "complete-pure-helper", "complete", "Keep logic pure and testable",
      "Replace `___` so `formatPrice(cents)` returns `\"$12.50\"` for `1250`.",
      'function formatPrice(cents) {\n  return `$${(cents / ___).toFixed(2)}`;\n}\nconsole.log(formatPrice(1250));',
      "$12.50",
      ["There are 100 cents in a dollar."],
      'function formatPrice(cents) {\n  return `$${(cents / 100).toFixed(2)}`;\n}\nconsole.log(formatPrice(1250));',
      "Dividing by `100` and calling `.toFixed(2)` converts integer cents into a formatted dollar string.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-lint-check", "build", "Detect trailing whitespace",
      "Write `hasTrailingSpaces(line)` returning `true` if `line` ends with a space or tab, and `false` otherwise.",
      'function hasTrailingSpaces(line) {\n  return false;\n}\n\nconsole.log(hasTrailingSpaces("hello "), hasTrailingSpaces("hello"));',
      "true false",
      ["Compare `line.trimEnd() !== line` or test `/[ \\t]$/.test(line)`."],
      'function hasTrailingSpaces(line) {\n  return /[ \\t]$/.test(line);\n}\n\nconsole.log(hasTrailingSpaces("hello "), hasTrailingSpaces("hello"));',
      "Checking the end of the line with a regex or `trimEnd()` catches trailing whitespace just like a formatter.",
      {
        starter: 'export function hasTrailingSpaces(line) {\n  return false;\n}',
        packCode: 'export function hasTrailingSpaces(line) {\n  return /[ \\t]$/.test(line);\n}',
        tests: 'assert.equal(ex.hasTrailingSpaces("hello "), true);\nassert.equal(ex.hasTrailingSpaces("hello\\t"), true);\nassert.equal(ex.hasTrailingSpaces("hello"), false);',
      },
    ),
    ex(
      "challenge-slug", "challenge", "Build a filename normalizer",
      "Write `toFileSlug(title)` that trims whitespace, lowercases, and replaces spaces with hyphens (e.g. `\" My App \"` -> `\"my-app\"`).",
      'function toFileSlug(title) {\n  return "";\n}\n\nconsole.log(toFileSlug("  My First Script  "));',
      "my-first-script",
      ["Chain `.trim().toLowerCase().replaceAll(/\\s+/g, \"-\")`."],
      'function toFileSlug(title) {\n  return title.trim().toLowerCase().replaceAll(/\\s+/g, "-");\n}\n\nconsole.log(toFileSlug("  My First Script  "));',
      "Normalizing file names keeps project folders consistent across Windows, macOS and Linux.",
      {
        starter: 'export function toFileSlug(title) {\n  return "";\n}',
        packCode: 'export function toFileSlug(title) {\n  return title.trim().toLowerCase().replaceAll(/\\s+/g, "-");\n}',
        tests: 'assert.equal(ex.toFileSlug("  My First Script  "), "my-first-script");\nassert.equal(ex.toFileSlug("HelloWorld"), "helloworld");',
      },
    ),
  ],
  takeaways: [
    "Prettier handles formatting (whitespace, quotes, line length); ESLint catches potential bugs and anti-patterns.",
    "Separating pure logic from DOM or terminal I/O makes functions easy to test with `node --test`.",
  ],
  next: { id: "m01-review", connection: "Review everything in Module 1, build a small project, and take the 15-question quiz." },
  references: [
    { title: "ESLint Documentation", author: "ESLint", url: "https://eslint.org/docs/latest/", note: "Core rules and AST-based linting." },
    { title: "Prettier Documentation", author: "Prettier", url: "https://prettier.io/docs/en/", note: "Opinionated code formatting." },
  ],
});
