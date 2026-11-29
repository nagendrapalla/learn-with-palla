// JavaScript course, Module 16, Lesson 65: Closures in loops and asynchronous code.
import { lesson, p, warn, code, ex } from "./_kit.js";

export default lesson({
  id: "m16-loops-and-async",
  n: 65,
  module: 16,
  title: "Closures in loops and asynchronous code",
  subtitle: "Classic var loop trap, fix with let and IIFE, closures in event listeners",
  intro:
    "Because closures capture live bindings, creating callbacks inside a `var` loop or an async handler can read stale or final loop values unless each iteration gets its own lexical binding via `let`.",
  objectives: [
    "Diagnose the classic `for (var i = 0; ...)` async closure bug",
    "Fix loop closures cleanly with `let` (or an IIFE in legacy ES5 code)",
    "Avoid stale closure state in timers and event listeners",
  ],
  parts: [
    {
      id: "loop-trap",
      short: "Loop closure trap",
      title: "var vs let in asynchronous loops",
      minutes: 3,
      blocks: [
        p("In `for (var i = 0; i < 3; i++)`, there is only **one** `i` binding shared by every callback. By the time `Promise.resolve().then(...)` or `setTimeout` runs, the loop has finished and `i` is `3`. Replacing `var` with `let` creates a fresh `i` per iteration:"),
        code('const out = [];\nfor (let i = 0; i < 3; i++) {\n  Promise.resolve().then(() => out.push(i));\n}\nawait Promise.resolve();\nconsole.log(out.join(","));', "0,1,2", { filename: "loop-let.mjs" }),
        warn("Stale closures in event handlers", "If a listener closes over `let count = 0` and someone reassigns `count = 5`, the listener sees `5`. Conversely, if a callback captures a parameter `const snapshot = count` at creation time, it keeps `snapshot` even when outer `count` changes."),
      ],
    },
  ],
  mistakes: [
    { title: "Declaring the loop variable outside `for` (`let i; for (i = 0; ...)`)", text: "Writing `let i` *before* `for` creates only ONE `i` binding for the whole loop—reintroducing the `var` bug! Keep `let` inside `for (let i = 0; ...)`." },
  ],
  exercises: [
    ex(
      "predict-outer-let-loop", "predict", "let outside for() trap",
      "Decide what this script prints when `let i;` is declared *outside* the `for` header.",
      'let i;\nconst fns = [];\nfor (i = 0; i < 3; i++) fns.push(() => i);\nconsole.log(fns.map((f) => f()).join(","));',
      "3,3,3",
      ["Because `let i;` was declared outside `for (...)`, all 3 closures share the single `i` binding."],
      'let i;\nconst fns = [];\nfor (i = 0; i < 3; i++) fns.push(() => i);\nconsole.log(fns.map((f) => f()).join(","));',
      "Only `for (let i = 0; ...)` inside the `for` header creates a per-iteration binding.",
    ),
    ex(
      "predict-iife-fix", "predict", "Legacy IIFE fix for var loops",
      "What does the IIFE `(function (j) { ... })(i)` print?",
      'var fns = [];\nfor (var i = 0; i < 3; i++) {\n  ((j) => fns.push(() => j))(i);\n}\nconsole.log(fns.map((f) => f()).join(","));',
      "0,1,2",
      ["Each IIFE call creates a new parameter binding `j` holding that iteration's value."],
      'var fns = [];\nfor (var i = 0; i < 3; i++) {\n  ((j) => fns.push(() => j))(i);\n}\nconsole.log(fns.map((f) => f()).join(","));',
      "Before `let` arrived in ES6, wrapping the loop body in an IIFE was the standard workaround.",
    ),
    ex(
      "fix-var-loop", "fix", "Fix the var loop closure bug",
      "Change `var i` to `let i` so `results` records `0,1,2` instead of `3,3,3`.",
      'const tasks = [];\nfor (var i = 0; i < 3; i++) {\n  tasks.push(() => i);\n}\nconsole.log(tasks.map((t) => t()).join(","));',
      "0,1,2",
      ["Replace `var i` with `let i`."],
      'const tasks = [];\nfor (let i = 0; i < 3; i++) {\n  tasks.push(() => i);\n}\nconsole.log(tasks.map((t) => t()).join(","));',
      "`let i` in the `for` header gives each closure its own `i`.",
    ),
    ex(
      "complete-async-loop", "complete", "Per-item async capture",
      "Replace `___` so each microtask records its own `item`.",
      'const log = [];\nfor (___ item of ["a", "b", "c"]) {\n  queueMicrotask(() => log.push(item));\n}\nawait Promise.resolve();\nconsole.log(log.join(","));',
      "a,b,c",
      ["Use `const` (or `let`) inside `for (... of ...)`."],
      'const log = [];\nfor (const item of ["a", "b", "c"]) {\n  queueMicrotask(() => log.push(item));\n}\nawait Promise.resolve();\nconsole.log(log.join(","));',
      "`for (const item of ...)` binds a fresh `item` on every iteration.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-make-handlers", "build", "Build indexed click handlers",
      "Write `makeHandlers(labels)` returning an array of functions where `handlers[i]()` returns `\"clicked:\" + labels[i]`.",
      'function makeHandlers(labels) {\n  return [];\n}\n\nconst hs = makeHandlers(["save", "cancel"]);\nconsole.log(hs.map((h) => h()).join(","));',
      "clicked:save,clicked:cancel",
      ["Use `labels.map((label) => () => \"clicked:\" + label)` (or `for (const label of labels)`)."],
      'function makeHandlers(labels) {\n  return labels.map((label) => () => `clicked:${label}`);\n}\n\nconst hs = makeHandlers(["save", "cancel"]);\nconsole.log(hs.map((h) => h()).join(","));',
      "Each `map` callback has its own `label` parameter binding.",
      {
        starter: 'export function makeHandlers(labels) {\n  return [];\n}',
        packCode: 'export function makeHandlers(labels) {\n  return labels.map((label) => () => `clicked:${label}`);\n}',
        tests: 'const hs = ex.makeHandlers(["save", "cancel"]);\nassert.equal(hs[0](), "clicked:save");\nassert.equal(hs[1](), "clicked:cancel");',
      },
    ),
    ex(
      "challenge-delayed-values", "challenge", "Async sequence preserving iteration values",
      "Write `async collectDelayed(items)` using `for (const item of items)` and `Promise.resolve(item)` to collect and return all items in order.",
      'async function collectDelayed(items) {\n  return [];\n}\n\nconsole.log((await collectDelayed([10, 20, 30])).join(","));',
      "10,20,30",
      ["Await `Promise.resolve(item)` inside `for (const item of items)` or use `Promise.all(items.map((x) => Promise.resolve(x)))`."],
      'async function collectDelayed(items) {\n  const out = [];\n  for (const item of items) {\n    out.push(await Promise.resolve(item));\n  }\n  return out;\n}\n\nconsole.log((await collectDelayed([10, 20, 30])).join(","));',
      "`for (const item of items)` creates a fresh `item` binding per iteration even across `await`.",
      {
        starter: 'export async function collectDelayed(items) {\n  return [];\n}',
        packCode: 'export async function collectDelayed(items) {\n  const out = [];\n  for (const item of items) {\n    out.push(await Promise.resolve(item));\n  }\n  return out;\n}',
        tests: 'return ex.collectDelayed([10, 20, 30]).then((res) => assert.deepEqual(res, [10, 20, 30]));',
      },
    ),
  ],
  takeaways: [
    "Always put `let` or `const` inside the `for (...)` header—not before the loop.",
    "In legacy `var` code, an IIFE parameter captures each iteration's value.",
  ],
  next: { id: "m16-review", connection: "Review Module 16 with the CounterFactory mini project and 15-question quiz." },
  references: [
    { title: "MDN: Creating closures in loops", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures#creating_closures_in_loops_a_common_mistake", note: "The classic var loop trap and let fix." },
  ],
});
