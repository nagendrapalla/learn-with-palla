// JavaScript course, Module 1 interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m01-interview",
  module: 1,
  title: "Module 1 interview questions",
  about: "JavaScript fundamentals, engines, strict mode and environments",
  basic: [
    a("What is the difference between JavaScript and ECMAScript?", "basic", [
      "ECMAScript (ECMA-262) is the official language specification maintained by TC39. JavaScript is the language in practice, combining ECMAScript with host APIs provided by browsers (like `document` and `fetch`) or Node.js (like `node:fs` and `process`).",
    ]),
    a("How do `<script>`, `<script defer>`, and `<script type=\"module\">` differ in HTML?", "basic", [
      "A plain `<script>` pauses HTML parsing while it downloads and runs. `<script defer>` downloads in parallel and executes in order after the HTML is parsed. `<script type=\"module\">` is deferred by default, runs in strict mode, and supports `import`/`export`.",
    ]),
    a("What is `globalThis` and why was it added?", "basic", [
      "Different environments used different names for the global object (`window` in browsers, `global` in Node.js, `self` in Web Workers). ES2020 added `globalThis` as a single standard way to access the global object everywhere.",
    ]),
    a("What is the difference between ESLint and Prettier?", "basic", [
      "Prettier is a code formatter that enforces consistent whitespace, quotes and indentation. ESLint is a static-analysis linter that catches likely bugs and anti-patterns such as unused variables, `==` coercion, or unreachable code.",
    ]),
  ],
  intermediate: [
    a("What does `\"use strict\"` change in JavaScript?", "intermediate", [
      "Strict mode turns silent mistakes into explicit errors: assigning to an undeclared variable throws `ReferenceError`, duplicate parameter names throw `SyntaxError`, and `this` in an unbound function is `undefined` instead of `globalThis`. ES modules and `class` bodies enable strict mode automatically.",
    ], code('"use strict";\nfunction showThis() { return this; }\nconsole.log(showThis());', "undefined")),
    a("What is Automatic Semicolon Insertion (ASI), and what bug can it cause with `return`?", "intermediate", [
      "ASI automatically inserts missing semicolons at line breaks in certain positions. If you put a newline right after `return`, JavaScript inserts `;` after `return` and returns `undefined` instead of the expression on the next line.",
    ], code("function broken() {\n  return\n  { ok: true };\n}\nconsole.log(broken());", "undefined")),
    a("Why does `typeof undeclaredVar` not throw a `ReferenceError`?", "intermediate", [
      "By specification, `typeof` is safe on undeclared identifiers and returns the string `\"undefined\"`. This is useful for feature-detecting host globals like `typeof window !== \"undefined\"`.",
    ]),
    a("Do top-level `const` declarations in an ES module attach to `globalThis`?", "intermediate", [
      "No. ES modules have their own module scope, so top-level `const`, `let`, `function` and `var` stay private to that module unless explicitly exported.",
    ]),
    a("What happens if you load a `.js` file with `import` in Node.js without configuration?", "intermediate", [
      "Node.js defaults `.js` files to CommonJS unless the nearest `package.json` has `\"type\": \"module\"` or the file uses the `.mjs` extension, so `import` throws a `SyntaxError`.",
    ]),
  ],
  advanced: [
    a("At a high level, how does a modern engine like V8 execute JavaScript?", "advanced", [
      "V8 parses source text into an Abstract Syntax Tree (AST), compiles it into bytecode via its Ignition interpreter so execution starts quickly, and profiles hot functions to compile them into optimised native machine code using JIT compilers (Maglev and TurboFan). If assumptions break at runtime, it deoptimises back to bytecode.",
    ]),
    a("Why is JavaScript often described as 'single-threaded' even though browsers handle network requests and timers concurrently?", "advanced", [
      "JavaScript executes one call stack at a time, so two JS functions do not mutate shared objects simultaneously on the main thread. Concurrency comes from the host environment (browser or libuv in Node.js) running I/O and timers in the background and queuing callbacks onto the event loop when ready.",
    ]),
    a("Why does JSDoc still matter in plain JavaScript without TypeScript?", "advanced", [
      "Editors like VS Code use JSDoc comments (`@param`, `@returns`) to provide autocomplete, hover docs and optional static type-checking (`// @ts-check`) without requiring a build or transpilation step.",
    ]),
    a("Why is separating pure functions from DOM or filesystem I/O a key architectural habit even in small scripts?", "advanced", [
      "Pure functions take inputs and return outputs without touching `document` or `node:fs`. That makes them deterministic, portable between browser and Node.js, and trivial to unit-test with `node --test`.",
    ]),
  ],
  takeaways: [
    "Keep answers concise: state the rule, give a 2-line example, and mention why it matters in practice.",
  ],
  next: { id: "m02-overview", connection: "Continue to Module 2 to explore the call stack, execution context, and Node vs browser internals." },
});
