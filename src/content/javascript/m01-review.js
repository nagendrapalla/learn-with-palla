// JavaScript course, Module 1 review.
import { review, q, qs, p } from "./_kit.js";

export default review({
  id: "m01-review",
  module: 1,
  title: "Module 1 review",
  intro:
    "Test your recall of Module 1: JavaScript's history and ECMAScript standard, how engines run code, Node.js vs the browser, strict mode, ASI and clean tooling.",
  objectives: [
    "Recall how ECMAScript, TC39 and JavaScript engines relate",
    "Choose the right script mode (`type=\"module\"`, `.mjs`) and use `globalThis`",
    "Avoid strict-mode and ASI pitfalls in your own code",
  ],
  ids: [
    "m01-what-is-javascript",
    "m01-node-and-browser",
    "m01-devtools-and-strict",
    "m01-syntax-and-errors",
    "m01-tooling",
  ],
  notes: [
    "History, ECMAScript (ECMA-262), TC39 and V8/SpiderMonkey/JSC.",
    "<script defer>, <script type=\"module\">, Node.js .mjs and globalThis.",
    "DevTools Console/Sources, \"use strict\" and Automatic Semicolon Insertion.",
    "Statements, blocks, comments, JSDoc and identifier conventions.",
    "ESLint vs Prettier and keeping pure logic separate from I/O.",
  ],
  project: {
    short: "Environment info banner",
    block: {
      title: "Environment Info Banner",
      goal: "Write a small `.mjs` script that prints a formatted diagnostic banner showing the JavaScript runtime, Node.js version, OS platform and whether strict mode is active.",
      requirements: [
        "Detect whether `process` is defined to label the runtime as `Node.js` or `Browser`",
        "Check strict mode using `(function () { return this === undefined; })()`",
        "Format the output cleanly into aligned lines using template literals",
      ],
      steps: [
        "Create `banner.mjs` in your practice folder.",
        "Write a pure `buildBanner(info)` function that takes `{ runtime, version, platform, strict }` and returns a multi-line string.",
        "Gather the values from `process` and run `console.log(buildBanner(...))`.",
      ],
      starter: 'function isStrictMode() {\n  return (function () {\n    return this === undefined;\n  })();\n}\n\nfunction buildBanner(info) {\n  // TODO: return a formatted multi-line string\n  return "";\n}\n\nconsole.log(buildBanner({\n  runtime: typeof process !== "undefined" ? "Node.js" : "Browser",\n  version: typeof process !== "undefined" ? process.version : "unknown",\n  platform: typeof process !== "undefined" ? process.platform : "web",\n  strict: isStrictMode(),\n}));',
      stretch: [
        "Add a `hasGlobalThis` check using `typeof globalThis !== \"undefined\"`.",
        "Export `buildBanner` and write a `node --test` test for it.",
      ],
      solution: {
        code: 'function isStrictMode() {\n  return (function () {\n    return this === undefined;\n  })();\n}\n\nfunction buildBanner(info) {\n  return [\n    "=== JS Environment ===",\n    `Runtime : ${info.runtime} (${info.version})`,\n    `Platform: ${info.platform}`,\n    `Strict  : ${info.strict}`,\n  ].join("\\n");\n}\n\nconsole.log(buildBanner({\n  runtime: "Node.js",\n  version: "v22.0.0",\n  platform: "linux",\n  strict: isStrictMode(),\n}));',
        output: "=== JS Environment ===\nRuntime : Node.js (v22.0.0)\nPlatform: linux\nStrict  : true",
        explanation: "Separating `buildBanner` as a pure function makes it easy to test with deterministic inputs.",
      },
    },
  },
  real: {
    lead: "In production web apps, separating pure logic from browser/Node host APIs lets teams run fast unit tests in Node.js while shipping the same code to browsers.",
    helps: [
      "Using `globalThis` instead of `window` keeps shared utility libraries portable across browsers, Web Workers and Node.js.",
      "Using ES modules (`type=\"module\"` and `.mjs`) guarantees strict mode everywhere and prevents accidental global variables.",
      "Running ESLint in CI catches `==` coercion bugs and unreachable code before deployment.",
    ],
    title: "Porting a shared validation library across browser and server",
    text: "Teams often share input validators between a browser form and a Node.js API. When early code references `window` directly or relies on non-strict globals, it crashes as soon as it runs on the server. Switching to ES modules and `globalThis` (or pure functions) makes the exact same `.mjs` file run unmodified in both environments.",
    takeaway: "Write core logic in pure ES modules, check host globals with `typeof`, and let a linter guard your conventions.",
    tryIt: [
      "Open a previous script you wrote and move its pure calculation into a separate `.mjs` function.",
      "Run it with `node` and verify it never touches `window` or `document`.",
    ],
  },
  quiz: [
    q("basic", "Who maintains the ECMAScript (ECMA-262) specification?", ["Google V8 team", "TC39 at Ecma International", "W3C", "OpenJS Foundation"], 1, "TC39 (Technical Committee 39) at Ecma International evolves ECMA-262."),
    q("basic", "Which JavaScript engine powers Chrome and Node.js?", ["SpiderMonkey", "JavaScriptCore", "V8", "Chakra"], 2, "Google's V8 engine powers Chrome, Edge, Node.js and Deno."),
    q("basic", "What does `typeof window` return in Node.js (where `window` is not declared)?", ["Throws ReferenceError", "\"null\"", "\"undefined\"", "\"object\""], 2, "`typeof` is safe on undeclared identifiers and returns `\"undefined\"`."),
    q("basic", "Which `<script>` attribute downloads the script in parallel and runs it in order after HTML parsing?", ["async", "defer", "sync", "inline"], 1, "`defer` (and `type=\"module\"`) downloads in parallel and executes in document order after parsing."),
    q("basic", "What is the portable standard name for the global object across browsers, Workers and Node.js?", ["window", "global", "self", "globalThis"], 3, "ES2020 introduced `globalThis` as the universal global object reference."),
    q("intermediate", "When is strict mode enabled automatically without writing `\"use strict\";`?", ["In every .js file", "In ES modules (.mjs / type=\"module\") and class bodies", "Only inside arrow functions", "Only in Node.js"], 1, "ES modules and class bodies are always in strict mode by specification."),
    q("intermediate", "What does `function f() { return\\n { ok: true }; }` return?", ["{ ok: true }", "null", "undefined", "Throws SyntaxError"], 2, "ASI inserts a semicolon right after `return`, so `f()` returns `undefined`."),
    q("intermediate", "In strict mode, what happens if you assign `x = 10;` without declaring `x`?", ["x becomes a global property", "Throws ReferenceError", "x is undefined", "Silently ignored"], 1, "Strict mode forbids implicit globals and throws a `ReferenceError`."),
    q("intermediate", "Which identifier is INVALID in JavaScript?", ["_count", "$price", "2ndItem", "camelCase2"], 2, "Identifiers cannot start with a digit."),
    q("intermediate", "What is the standard naming convention for JavaScript classes?", ["camelCase", "PascalCase", "UPPER_SNAKE_CASE", "kebab-case"], 1, "Classes use PascalCase (e.g. `BankAccount`), while variables and functions use camelCase."),
    q("advanced", "What does V8's Ignition component do?", ["Parses HTML", "Generates and interprets bytecode from the AST", "Manages CSS layout", "Downloads npm packages"], 1, "Ignition is V8's bytecode interpreter; TurboFan/Maglev JIT-compile hot functions."),
    q("advanced", "In an ES module (`.mjs`), does `const x = 1;` at the top level create `globalThis.x`?", ["Yes", "No — top-level module bindings stay scoped to the module", "Only in Node.js", "Only in browsers"], 1, "Module scope is isolated from the global object."),
    qs("You run `node app.js` and see `SyntaxError: Cannot use import statement outside a module`.", "What is the simplest fix for a single standalone script?", ["Rename app.js to app.mjs", "Add \"use strict\"; at the top", "Run node --strict app.js", "Wrap the import in a block"], 0, "The `.mjs` extension tells Node.js to parse the file as an ES module."),
    qs("A teammate formats a file with Prettier, but `if (loggedIn = true)` is still in the code.", "Why did Prettier not flag it?", ["Prettier only formats syntax and whitespace; a linter like ESLint checks for logic hazards", "Assignment in if is valid and recommended", "Prettier disables checks in modules", "Node.js forbids Prettier"], 0, "Prettier is a formatter, not a linter; ESLint's `no-cond-assign` catches this."),
    q("advanced", "Inside a standalone function in strict mode, what is the value of `this`?", ["globalThis", "window", "undefined", "null"], 2, "In strict mode, an unbound function call sets `this` to `undefined` instead of `globalThis`."),
  ],
  takeaways: [
    "ECMAScript (ECMA-262) is the standard; V8, SpiderMonkey and JavaScriptCore are engines; browsers and Node.js add host APIs.",
    "Prefer ES modules (`.mjs` / `type=\"module\"`) for automatic strict mode and isolated module scope.",
    "Combine clean syntax, consistent naming, and linter/formatter discipline from day one.",
  ],
  next: { id: "m01-interview", connection: "Practise explaining these Module 1 concepts out loud with the interview Q&A." },
});
