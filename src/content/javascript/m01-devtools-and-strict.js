// JavaScript course, Module 1, Lesson 3: DevTools, strict mode and your first program.
import { lesson, p, h3, ul, t, note, warn, code, ex } from "./_kit.js";

export default lesson({
  id: "m01-devtools-and-strict",
  n: 3,
  module: 1,
  title: "DevTools, strict mode and your first program",
  subtitle: "Console, Sources, debugger panel, strict mode declaration and ASI rules",
  intro:
    "Modern JavaScript is almost always written in strict mode, where silent bugs become explicit errors. This lesson covers strict mode, Automatic Semicolon Insertion (ASI), and how to inspect running code in browser DevTools.",
  objectives: [
    "Explain what `\"use strict\"` changes and when it is enabled automatically",
    "Predict where Automatic Semicolon Insertion (ASI) helps and where it bites",
    "Use `console.log`, `console.table` and `debugger` to inspect execution",
  ],
  parts: [
    {
      id: "devtools",
      short: "DevTools",
      title: "Browser DevTools: Console and Sources",
      minutes: 2,
      blocks: [
        p("Every major browser ships a built-in workbench called **DevTools** (`F12` or `Cmd+Option+I` on macOS). Three features matter immediately:"),
        ul(
          t("Console panel", "Shows `console.log`, `console.warn`, `console.error`, and uncaught exceptions, and lets you run expressions against the live page."),
          t("Sources panel", "Lets you open any loaded script, click a line number to set a **breakpoint**, and step line by line."),
          t("`debugger;` statement", "Pauses execution in DevTools automatically if DevTools is open—ignored otherwise."),
        ),
        code('const items = [\n  { item: "Tea", price: 3 },\n  { item: "Toast", price: 5 },\n];\nconsole.log("Items:", items.length);', "Items: 2", { filename: "console-demo.mjs" }),
      ],
    },
    {
      id: "strict-mode",
      short: "Strict mode",
      title: "Strict mode (`\"use strict\"`)",
      minutes: 3,
      blocks: [
        p("Early JavaScript silently tolerated mistakes—such as assigning to an undeclared variable, which accidentally created a global property. ES5 introduced **strict mode** to turn those silent bugs into `ReferenceError` or `TypeError`."),
        p("ES modules (`.mjs` and `<script type=\"module\">`) and `class` bodies are **always** in strict mode automatically. In classic scripts, you opt in by placing `\"use strict\";` as the very first statement."),
        code('"use strict";\nlet score = 10;\nscore += 5;\nconsole.log(score);', "15", { filename: "strict-demo.mjs" }),
        warn("What strict mode forbids", "Assigning to an undeclared variable throws `ReferenceError`; duplicate parameter names throw `SyntaxError`; deleting undeletable properties throws `TypeError`; `this` in a standalone function is `undefined` instead of `globalThis`."),
      ],
    },
    {
      id: "asi",
      short: "Semicolons & ASI",
      title: "Semicolons and Automatic Semicolon Insertion",
      minutes: 2,
      blocks: [
        p("JavaScript statements end with `;`, yet the parser inserts missing semicolons automatically at line breaks in many cases (**ASI**). That convenience has two famous traps:"),
        code('function getUser() {\n  return\n  {\n    name: "Asha"\n  };\n}\nconsole.log(getUser());', "undefined", { filename: "asi-trap.mjs", note: "ASI inserts a semicolon right after `return`, so the object literal is never returned!" }),
        note("Rule of thumb", "Either write semicolons explicitly at the end of statements (our convention in this course), or use Prettier so formatting and ASI traps are caught automatically. Never put a newline between `return` and its value."),
      ],
    },
  ],
  mistakes: [
    t("Putting a newline after `return`", "`return\\n{ ... }` parses as `return; { ... }` and returns `undefined`."),
    t("Placing `\"use strict\"` after another statement", "In a classic script, `\"use strict\";` only activates if it is the very first statement in the file or function."),
  ],
  exercises: [
    ex(
      "predict-asi", "predict", "The return newline trap",
      "Decide what this prints before running it.",
      'function makePair() {\n  return\n  [1, 2];\n}\nconsole.log(makePair());',
      "undefined",
      ["ASI inserts `;` immediately after `return` when followed by a newline."],
      'function makePair() {\n  return\n  [1, 2];\n}\nconsole.log(makePair());',
      "Because of ASI, `return` finishes on its own line and the function returns `undefined`.",
    ),
    ex(
      "fix-asi-return", "fix", "Fix the broken return",
      "Fix `makeConfig()` so it returns `{ port: 3000 }` instead of `undefined`.",
      'function makeConfig() {\n  return\n  {\n    port: 3000\n  };\n}\nconsole.log(makeConfig());',
      "{ port: 3000 }",
      ["Put the opening `{` on the same line as `return`."],
      'function makeConfig() {\n  return {\n    port: 3000\n  };\n}\nconsole.log(makeConfig());',
      "Keeping `{` on the same line as `return` prevents ASI from ending the statement early.",
    ),
    ex(
      "fix-undeclared", "fix", "Strict mode catches typos",
      "This strict-mode script throws `ReferenceError: total is not defined`. Fix the declaration so it prints `42`.",
      '"use strict";\ntotal = 42;\nconsole.log(total);',
      "42",
      ["Declare `total` with `let` or `const`."],
      '"use strict";\nconst total = 42;\nconsole.log(total);',
      "In strict mode, assigning to an undeclared variable throws `ReferenceError` instead of creating a global.",
      { verify: false, reason: "Starter code throws ReferenceError on purpose." },
    ),
    ex(
      "complete-strict-check", "complete", "Detect strict mode",
      "In strict mode, `this` inside a plain function call is `undefined`. Replace `___` so the function returns `true` in strict mode.",
      'function isStrict() {\n  return this === ___;\n}\nconsole.log(isStrict());',
      "true",
      ["Compare `this` against `undefined`."],
      'function isStrict() {\n  return this === undefined;\n}\nconsole.log(isStrict());',
      "In sloppy mode `this` defaults to `globalThis`; in strict mode (and all ES modules) it is `undefined`.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-make-point", "build", "Return an object safely",
      "Write `makePoint(x, y)` that returns `{ x, y }` (avoiding the ASI `return` trap).",
      'function makePoint(x, y) {\n  return null;\n}\n\nconsole.log(JSON.stringify(makePoint(3, 4)));',
      '{"x":3,"y":4}',
      ["Write `return { x, y };` with `{` on the same line as `return`."],
      'function makePoint(x, y) {\n  return { x, y };\n}\n\nconsole.log(JSON.stringify(makePoint(3, 4)));',
      "Shorthand `{ x, y }` creates an object with properties `x` and `y`.",
      {
        starter: 'export function makePoint(x, y) {\n  return null;\n}',
        packCode: 'export function makePoint(x, y) {\n  return { x, y };\n}',
        tests: 'assert.deepEqual(ex.makePoint(3, 4), { x: 3, y: 4 });\nassert.deepEqual(ex.makePoint(0, -1), { x: 0, y: -1 });',
      },
    ),
    ex(
      "challenge-format-log", "challenge", "Format a debug summary",
      "Write `debugLine(label, value)` returning `\"[DEBUG] <label>=<value>\"`.",
      'function debugLine(label, value) {\n  return "";\n}\n\nconsole.log(debugLine("port", 8080));',
      "[DEBUG] port=8080",
      ["Use a template literal: `` `[DEBUG] ${label}=${value}` ``."],
      'function debugLine(label, value) {\n  return `[DEBUG] ${label}=${value}`;\n}\n\nconsole.log(debugLine("port", 8080));',
      "Consistent log formatting makes Console and terminal output easy to scan.",
      {
        starter: 'export function debugLine(label, value) {\n  return "";\n}',
        packCode: 'export function debugLine(label, value) {\n  return `[DEBUG] ${label}=${value}`;\n}',
        tests: 'assert.equal(ex.debugLine("port", 8080), "[DEBUG] port=8080");\nassert.equal(ex.debugLine("ok", true), "[DEBUG] ok=true");',
      },
    ),
  ],
  takeaways: [
    "ES modules (`.mjs`) and `class` bodies enable strict mode automatically; classic scripts need `\"use strict\";` at the top.",
    "Strict mode turns silent bugs (like undeclared variable assignment) into immediate errors.",
    "Never place a newline between `return` and the returned value, or ASI will insert a semicolon.",
  ],
  next: { id: "m01-syntax-and-errors", connection: "Next, learn JavaScript's core syntax building blocks, comments, naming rules and common beginner syntax errors." },
  references: [
    { title: "MDN: Strict mode", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode", note: "Full list of strict-mode changes." },
    { title: "MDN: Lexical grammar — Automatic semicolon insertion", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar#automatic_semicolon_insertion", note: "Rules for ASI." },
  ],
});
