// JavaScript course, Module 2, Lesson 7: The global object and execution context.
import { lesson, p, ul, t, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m02-global-object",
  n: 7,
  module: 2,
  title: "The global object and execution context",
  subtitle: "window vs globalThis, module scope vs script scope, Node globals",
  intro:
    "Every JavaScript program starts in a top-level execution context, but what is visible at the top level depends on whether your file is a classic script, an ES module, a browser tab, or Node.js.",
  objectives: [
    "Explain what an execution context holds (variable bindings, scope chain, `this`)",
    "Compare top-level `this` and variable scope in classic scripts vs ES modules",
    "Use `globalThis` instead of environment-specific names (`window`, `global`)",
  ],
  parts: [
    {
      id: "execution-context",
      short: "Execution context",
      title: "What an execution context is",
      minutes: 2,
      blocks: [
        p("Whenever the engine runs top-level code or enters a function, it creates an **execution context**—the environment holding local bindings, a link to outer scopes, and the value of `this`."),
        ul(
          t("Global / Module context", "Created once when the script or module starts evaluating."),
          t("Function context", "Created fresh on every function call and pushed onto the call stack."),
        ),
        code('const outer = "module";\nfunction show() {\n  const inner = "function";\n  return `${outer} -> ${inner}`;\n}\nconsole.log(show());', "module -> function", { filename: "context.mjs" }),
      ],
    },
    {
      id: "module-vs-script",
      short: "Module vs script",
      title: "Module scope vs classic script scope",
      minutes: 3,
      blocks: [
        p("In an old-fashioned `<script>` tag (classic script), top-level `var` and `function` declarations attach themselves to `window` (`globalThis`), where unrelated scripts can accidentally overwrite them."),
        p("In an ES module (`.mjs` or `<script type=\"module\">`), top-level declarations stay inside the **module's own scope**, and top-level `this` is `undefined`."),
        code('const localToModule = 42;\nconsole.log("this is undefined:", this === undefined);\nconsole.log("on globalThis:", "localToModule" in globalThis);', "this is undefined: true\non globalThis: false", { filename: "module-scope.mjs" }),
        note("Node.js globals", "In Node.js, `process`, `Buffer`, and `console` are available everywhere, while `__dirname` and `__filename` only exist in CommonJS (`.cjs`) files—in ES modules you use `import.meta.url` instead."),
      ],
    },
  ],
  mistakes: [
    t("Expecting `this` at the top level of an `.mjs` file to be `globalThis`", "In ES modules, top-level `this` is `undefined`. Use `globalThis` explicitly if you mean the global object."),
    t("Using `__dirname` in an `.mjs` file", "`__dirname` is a CommonJS-only variable and throws `ReferenceError` in ES modules; use `import.meta.dirname` (Node 20.11+) or `import.meta.url`."),
  ],
  exercises: [
    ex(
      "predict-top-this", "predict", "Top-level this in an ES module",
      "What does `this` equal at the top level of a `.mjs` file?",
      'console.log(this);\nconsole.log(typeof globalThis);',
      "undefined\nobject",
      ["ES modules set top-level `this` to `undefined`."],
      'console.log(this);\nconsole.log(typeof globalThis);',
      "Top-level `this` in an ES module is `undefined`, whereas `globalThis` is always the global object.",
    ),
    ex(
      "predict-import-meta", "predict", "Module metadata",
      "Does `import.meta.url` exist in ES modules?",
      'console.log(typeof import.meta.url);\nconsole.log(import.meta.url.startsWith("file://") || import.meta.url.length > 0);',
      "string\ntrue",
      ["Every ES module provides `import.meta.url` as a non-empty string."],
      'console.log(typeof import.meta.url);\nconsole.log(import.meta.url.startsWith("file://") || import.meta.url.length > 0);',
      "`import.meta.url` is a standard ES module property containing the module's URL.",
    ),
    ex(
      "fix-global-ref", "fix", "Replace window with globalThis",
      "This code crashes in Node.js because `window` does not exist. Replace `window` with `globalThis` so it prints `true`.",
      'console.log(window.Array === Array);',
      "true",
      ["Use `globalThis.Array`."],
      'console.log(globalThis.Array === Array);',
      "`globalThis` works in browsers, Web Workers, and Node.js alike.",
      { verify: false, reason: "Starter code throws ReferenceError in Node.js on purpose." },
    ),
    ex(
      "complete-global-read", "complete", "Read a global safely",
      "Replace `___` so `getGlobal(key)` reads `globalThis[key]` if present.",
      'function getGlobal(key) {\n  return ___[key];\n}\nconsole.log(getGlobal("Infinity") === Infinity);',
      "true",
      ["Read from `globalThis`."],
      'function getGlobal(key) {\n  return globalThis[key];\n}\nconsole.log(getGlobal("Infinity") === Infinity);',
      "`globalThis[key]` accesses any global built-in property by name.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-is-module-this", "build", "Check module context",
      "Write `isTopLevelUndefined(val)` returning `val === undefined` and test it with `this`.",
      'function isTopLevelUndefined(val) {\n  return false;\n}\n\nconsole.log(isTopLevelUndefined(this));',
      "true",
      ["Return `val === undefined`."],
      'function isTopLevelUndefined(val) {\n  return val === undefined;\n}\n\nconsole.log(isTopLevelUndefined(this));',
      "Passing top-level `this` in an ES module yields `undefined`.",
      {
        starter: 'export function isTopLevelUndefined(val) {\n  return false;\n}',
        packCode: 'export function isTopLevelUndefined(val) {\n  return val === undefined;\n}',
        tests: 'assert.equal(ex.isTopLevelUndefined(undefined), true);\nassert.equal(ex.isTopLevelUndefined(globalThis), false);',
      },
    ),
    ex(
      "challenge-list-globals", "challenge", "Filter available globals",
      "Write `availableGlobals(names)` that returns only the names from `names` that exist on `globalThis` (using `Object.hasOwn`).",
      'function availableGlobals(names) {\n  return [];\n}\n\nconsole.log(availableGlobals(["Promise", "window", "Map"]).join(","));',
      "Promise,Map",
      ["Use `names.filter((n) => Object.hasOwn(globalThis, n))`."],
      'function availableGlobals(names) {\n  return names.filter((n) => Object.hasOwn(globalThis, n));\n}\n\nconsole.log(availableGlobals(["Promise", "window", "Map"]).join(","));',
      "Filtering with `Object.hasOwn(globalThis, n)` detects which globals exist in the current runtime.",
      {
        starter: 'export function availableGlobals(names) {\n  return [];\n}',
        packCode: 'export function availableGlobals(names) {\n  return names.filter((n) => Object.hasOwn(globalThis, n));\n}',
        tests: 'assert.deepEqual(ex.availableGlobals(["Promise", "noSuchGlobal", "Set"]), ["Promise", "Set"]);',
      },
    ),
  ],
  takeaways: [
    "ES modules isolate top-level declarations from `globalThis` and set top-level `this` to `undefined`.",
    "Always use `globalThis` instead of `window` or `global` in portable code.",
  ],
  next: { id: "m02-async-preview", connection: "Next, see how a single-threaded runtime handles asynchronous tasks without blocking." },
  references: [
    { title: "MDN: import.meta", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import.meta", note: "Module metadata in ES modules." },
  ],
});
