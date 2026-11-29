import { review, q, qs, code } from "./_kit.js";

export default review({
  id: "m24-review",
  module: 24,
  title: "Module 24 review: modular utility library",
  intro:
    "In Module 24 you learned ESM import/export syntax, barrel re-exports, dynamic import(), top-level await, the parse/link/evaluate lifecycle, live bindings, and browser import maps.",
  objectives: [
    "Structure multi-file JS projects cleanly with named and barrel exports",
    "Use dynamic import() for lazy loading and conditional modules",
    "Reason accurately about live bindings, module caching, and circular dependencies",
  ],
  ids: ["m24-syntax", "m24-dynamic-and-phases", "m24-import-maps-and-patterns"],
  notes: {
    "m24-syntax": "Named vs default exports, aliases, * as ns, export ... from barrels.",
    "m24-dynamic-and-phases": "import(), top-level await, parse/link/evaluate, live bindings & cycles.",
    "m24-import-maps-and-patterns": "Import maps, singleton caching, ESM vs CommonJS, tree shaking.",
  },
  project: {
    short:
      "Simulate a modular UtilLibrary composed via dynamic import() of separate string/math modules and aggregated into one namespace.",
    block: {
      title: "UtilLibrary",
      description:
        "Dynamically load separate ESM modules and combine their exports into a single utility facade.",
      ...code(
        `const load = (src) => import("data:text/javascript," + encodeURIComponent(src));

const [strMod, numMod] = await Promise.all([
  load('export const cap = (s) => s[0].toUpperCase() + s.slice(1);'),
  load('export const clamp = (n, min, max) => Math.min(max, Math.max(min, n));'),
]);

const utils = { ...strMod, ...numMod };
console.log(utils.cap("module"), utils.clamp(15, 0, 10));`,
        `Module 10`
      ),
    },
  },
  real: {
    lead: "Dynamic import() and tree-shakable named exports keep web apps fast by shipping only the code each route needs.",
    helps: [
      "Split heavy charts or editors out of the initial bundle with import()",
      "Share singletons cleanly via module caching without global variables",
      "Run native ESM in browsers and Node.js with zero transpilation",
    ],
    title: "Route-based code splitting",
    text: "Instead of importing every admin screen at startup, an app calls await import('./admin-panel.mjs') only when the user opens /admin.",
    takeaway: "Use static named exports by default and dynamic import() for optional or heavy features.",
    tryIt: [
      "Split a small script into math.mjs and main.mjs and run node main.mjs in your terminal.",
    ],
  },
  quiz: [
    q(
      "recall",
      "Are ES modules in strict mode automatically?",
      ["Only with 'use strict'", "Yes, always", "Only in browsers", "Only in Node.js"],
      1,
      "All ECMAScript modules run in strict mode automatically."
    ),
    q(
      "recall",
      "How many default exports can a single ES module have?",
      ["Unlimited", "Two", "At most one", "Zero"],
      2,
      "A module can have at most one `export default`, alongside any number of named exports."
    ),
    q(
      "understand",
      "What does `import { add } from './math.mjs'` import?",
      ["The default export", "The named export `add`", "Everything in math.mjs", "A CommonJS copy"],
      1,
      "Curly braces select named exports by their exact exported name."
    ),
    q(
      "understand",
      "What is a live binding in ESM?",
      [
        "A copy of the exported value created at import time",
        "A read-only reference to the exporting module's variable slot that reflects updates",
        "A WebSocket connection",
        "A writable shared variable",
      ],
      1,
      "Importers see updates made by the exporting module, but cannot reassign the binding themselves."
    ),
    q(
      "recall",
      "What are the three phases of loading an ES module?",
      [
        "Compile, Run, Cleanup",
        "Parse (Construction), Link (Instantiation), Evaluate",
        "Fetch, Bundle, Minify",
        "Require, Cache, Export",
      ],
      1,
      "ESM parses the graph, links all export/import slots, and then evaluates modules bottom-up."
    ),
    q(
      "apply",
      "What does `export { x as y } from './a.mjs'` do?",
      [
        "Creates local variables x and y, then exports y",
        "Re-exports `x` from a.mjs under the name `y` without creating a local binding",
        "Imports x as default",
        "Throws SyntaxError",
      ],
      1,
      "Re-exporting forwards the binding directly without introducing a local identifier."
    ),
    q(
      "recall",
      "What does dynamic `import('./mod.mjs')` return?",
      ["The default export directly", "A Promise resolving to the Module Namespace Object", "undefined", "A string"],
      1,
      "Dynamic import() is asynchronous and returns a Promise."
    ),
    q(
      "understand",
      "Why can static ES modules be tree-shaken while dynamic require() usually cannot?",
      [
        "ESM files are smaller",
        "Static import/export declarations are fixed at parse time before code runs",
        "ESM strips comments",
        "CommonJS has no functions",
      ],
      1,
      "Static structure lets tools determine which exports are unused without executing the code."
    ),
    q(
      "analyse",
      "If module A exports `export let count = 0` and a function that increments `count`, what happens if importer B runs `count++`?",
      [
        "count becomes 1 in both modules",
        "Throws TypeError: Assignment to constant variable",
        "count becomes 1 only in B",
        "Silently fails",
      ],
      1,
      "Imported bindings are read-only in the importing module."
    ),
    q(
      "recall",
      "In HTML, what does `<script type=\"importmap\">` allow?",
      [
        "Running TypeScript directly",
        "Mapping bare specifiers like 'lodash' to URLs in native browser ESM",
        "Bundling files into one zip",
        "Enabling CommonJS require()",
      ],
      1,
      "Import maps tell the browser how to resolve bare module specifiers."
    ),
    q(
      "understand",
      "How many times is a module's top-level code executed if 5 different files import it?",
      ["5 times", "1 time (cached by resolved URL)", "0 times", "Every time a function is called"],
      1,
      "Modules are evaluated once and cached in the module map."
    ),
    q(
      "understand",
      "Why does top-level `await` only work in ES modules (not classic scripts)?",
      [
        "Classic scripts have no Promises",
        "ESM has an asynchronous Parse/Link/Evaluate lifecycle that can pause dependent modules",
        "Classic scripts are strict mode",
        "Top-level await is only for Node.js",
      ],
      1,
      "ESM's module loader coordinates async module evaluation across the dependency graph."
    ),
    q(
      "apply",
      "Which syntax imports all exports of `./utils.mjs` under a single namespace object `U`?",
      [
        "import U from './utils.mjs'",
        "import * as U from './utils.mjs'",
        "import { * as U } from './utils.mjs'",
        "require('./utils.mjs') as U",
      ],
      1,
      "`import * as U from '...'` binds the Module Namespace Object to `U`."
    ),
    qs(
      "Module A imports `val` (a `const`) from Module B, and Module B imports `fn` (a `function`) from Module A. Node starts evaluating A first, which triggers B.",
      "What happens if B calls `fn()` at top level, vs if A reads `val` at top level before B finishes?",
      [
        "Both throw",
        "Calling hoisted `fn()` works, while reading uninitialized `val` throws ReferenceError (TDZ)",
        "Both return undefined",
        "Node hangs in an infinite loop",
      ],
      1,
      "Function declarations are hoisted/initialized during Link, whereas const bindings remain in TDZ until their module evaluates."
    ),
    q(
      "recall",
      "In `<head>`, where must `<script type=\"importmap\">` appear relative to `<script type=\"module\">`?",
      [
        "After all module scripts",
        "Before any module script that uses the mapped specifiers",
        "Inside a CSS file",
        "Order does not matter",
      ],
      1,
      "The browser must parse the import map before resolving module specifiers."
    ),
  ],
  takeaways: [
    "Named exports + static structure enable clean refactoring and tree shaking.",
    "ESM runs Parse -> Link -> Evaluate with live read-only bindings.",
    "Modules evaluate once and cache by resolved URL.",
  ],
  next: {
    id: "m24-interview",
    title: "Module 24 interview questions",
    why: "Practise answering ESM, live binding, and CJS comparison questions.",
  },
});
