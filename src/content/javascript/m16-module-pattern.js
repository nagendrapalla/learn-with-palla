// JavaScript course, Module 16, Lesson 64: Module pattern and revealing module pattern.
import { lesson, p, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m16-module-pattern",
  n: 64,
  module: 16,
  title: "Module pattern and revealing module pattern",
  subtitle: "IIFE-based modules, factory functions vs classes for encapsulation",
  intro:
    "Before ES6 modules existed, JavaScript developers used the **Module Pattern** (an IIFE returning a public API object) to hide private state. Today, factory functions with closures remain a clean alternative to `class` when you want true privacy without `this` binding worries.",
  objectives: [
    "Write a revealing module using an IIFE or factory function",
    "Compare factory functions with closures against ES6 `class` with `#private` fields",
    "Know when factories beat classes (no `new`, no `this` loss in callbacks)",
  ],
  parts: [
    {
      id: "revealing-module",
      short: "Revealing module",
      title: "Revealing module and factory functions",
      minutes: 3,
      blocks: [
        p("In the **revealing module pattern**, private helpers and state stay inside the function, and you return an object exposing only the public methods:"),
        code('const idGen = (() => {\n  let next = 1;\n  const format = (n) => `ID-${String(n).padStart(3, "0")}`;\n  return {\n    nextId: () => format(next++),\n  };\n})();\nconsole.log(idGen.nextId(), idGen.nextId());', "ID-001 ID-002", { filename: "revealing-module.mjs" }),
        note("Factories vs classes", "Methods inside a closure factory never lose `this` when passed as callbacks (like `btn.addEventListener(\"click\", counter.inc)`), whereas class methods share one prototype across 10,000 instances for lower memory overhead."),
      ],
    },
  ],
  mistakes: [
    { title: "Returning a primitive copy of private state as a property `{ count }`", text: "Exposing `{ count }` copies the initial number `0` once; expose a getter function `getCount: () => count` or `get count() { return count; }` instead." },
  ],
  exercises: [
    ex(
      "predict-stale-prop", "predict", "Stale primitive property vs getter",
      "Decide what this script prints before running it.",
      'function makeCounter() {\n  let count = 0;\n  return { count, inc: () => { count++; } };\n}\nconst c = makeCounter();\nc.inc();\nconsole.log(c.count);',
      "0",
      ["`{ count }` copied `0` when `makeCounter` returned; `c.inc()` updates the closure `count`, not `c.count`."],
      'function makeCounter() {\n  let count = 0;\n  return { count, inc: () => { count++; } };\n}\nconst c = makeCounter();\nc.inc();\nconsole.log(c.count);',
      "Use a method `getCount: () => count` or `get count() { return count; }` to read live closure state.",
    ),
    ex(
      "predict-iife-singleton", "predict", "IIFE module singleton",
      "What does `registry` print?",
      'const registry = (() => {\n  const items = [];\n  return {\n    add(x) { items.push(x); },\n    list() { return [...items]; },\n  };\n})();\nregistry.add("a");\nregistry.add("b");\nconsole.log(registry.list().join(","));',
      "a,b",
      ["The IIFE runs once and returns the public API closing over `items`."],
      'const registry = (() => {\n  const items = [];\n  return {\n    add(x) { items.push(x); },\n    list() { return [...items]; },\n  };\n})();\nregistry.add("a");\nregistry.add("b");\nconsole.log(registry.list().join(","));',
      "IIFE modules create a single encapsulated instance.",
    ),
    ex(
      "fix-live-getter", "fix", "Expose live closure state with a getter",
      "`c.value` stays `0` after `c.inc()` because `value` was copied by value. Replace `value` with `get value() { return count; }`.",
      'function createCounter() {\n  let count = 0;\n  return { value: count, inc: () => ++count };\n}\nconst c = createCounter();\nc.inc();\nconsole.log(c.value);',
      "1",
      ["Use `get value() { return count; }`."],
      'function createCounter() {\n  let count = 0;\n  return { get value() { return count; }, inc: () => ++count };\n}\nconst c = createCounter();\nc.inc();\nconsole.log(c.value);',
      "A getter reads the live `count` binding on every property access.",
    ),
    ex(
      "complete-factory-method", "complete", "Pass a closure method as a callback",
      "Replace `___` so `runTwice(c.inc)` increments `c` twice without losing `this`.",
      'function createTick() {\n  let n = 0;\n  return { inc: () => ++n, read: () => n };\n}\nconst c = createTick();\nfunction runTwice(fn) { fn(); fn(); }\nrunTwice(___);\nconsole.log(c.read());',
      "2",
      ["Pass `c.inc`."],
      'function createTick() {\n  let n = 0;\n  return { inc: () => ++n, read: () => n };\n}\nconst c = createTick();\nfunction runTwice(fn) { fn(); fn(); }\nrunTwice(c.inc);\nconsole.log(c.read());',
      "Closure-based factory methods don't depend on `this`, so detaching `c.inc` works seamlessly.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-event-bus", "build", "Revealing module event emitter",
      "Write `createEmitter()` returning `{ on(event, fn), emit(event, data) }` using a private `Map` of listener arrays.",
      'function createEmitter() {\n  return { on() {}, emit() {} };\n}\n\nconst bus = createEmitter();\nconst seen = [];\nbus.on("msg", (d) => seen.push(d));\nbus.emit("msg", "hi");\nconsole.log(seen.join(","));',
      "hi",
      ["Store `const listeners = new Map();`, push in `on`, and call each listener in `emit`."],
      'function createEmitter() {\n  const listeners = new Map();\n  return {\n    on(event, fn) {\n      const list = listeners.get(event) ?? [];\n      list.push(fn);\n      listeners.set(event, list);\n    },\n    emit(event, data) {\n      for (const fn of listeners.get(event) ?? []) fn(data);\n    },\n  };\n}\n\nconst bus = createEmitter();\nconst seen = [];\nbus.on("msg", (d) => seen.push(d));\nbus.emit("msg", "hi");\nconsole.log(seen.join(","));',
      "`listeners` stays completely private inside `createEmitter`.",
      {
        starter: 'export function createEmitter() {\n  return { on() {}, emit() {} };\n}',
        packCode: 'export function createEmitter() {\n  const listeners = new Map();\n  return {\n    on(event, fn) {\n      const list = listeners.get(event) ?? [];\n      list.push(fn);\n      listeners.set(event, list);\n    },\n    emit(event, data) {\n      for (const fn of listeners.get(event) ?? []) fn(data);\n    },\n  };\n}',
        tests: 'const bus = ex.createEmitter();\nconst out = [];\nbus.on("ping", (x) => out.push(x));\nbus.emit("ping", 7);\nbus.emit("other", 9);\nassert.deepEqual(out, [7]);',
      },
    ),
    ex(
      "challenge-stack-factory", "challenge", "Encapsulated Stack factory",
      "Write `createStack()` returning `{ push(x), pop(), peek(), size() }` with a private array.",
      'function createStack() {\n  return {};\n}\n\nconst s = createStack();\ns.push("a");\ns.push("b");\nconsole.log(s.peek(), s.pop(), s.size());',
      "b b 1",
      ["Keep `const items = [];` private; `peek` returns `items.at(-1)`, `pop` returns `items.pop()`, `size` returns `items.length`."],
      'function createStack() {\n  const items = [];\n  return {\n    push: (x) => { items.push(x); },\n    pop: () => items.pop(),\n    peek: () => items.at(-1),\n    size: () => items.length,\n  };\n}\n\nconst s = createStack();\ns.push("a");\ns.push("b");\nconsole.log(s.peek(), s.pop(), s.size());',
      "Nobody can mutate `items` directly with `s.items[0] = ...` because `items` is hidden in the closure.",
      {
        starter: 'export function createStack() {\n  return {};\n}',
        packCode: 'export function createStack() {\n  const items = [];\n  return {\n    push: (x) => { items.push(x); },\n    pop: () => items.pop(),\n    peek: () => items.at(-1),\n    size: () => items.length,\n  };\n}',
        tests: 'const s = ex.createStack();\ns.push(1); s.push(2);\nassert.equal(s.peek(), 2);\nassert.equal(s.pop(), 2);\nassert.equal(s.size(), 1);\nassert.equal(s.items, undefined);',
      },
    ),
  ],
  takeaways: [
    "Revealing modules and factory functions encapsulate private state cleanly without `this` binding pitfalls.",
    "Never expose primitive closure state as a plain value property; use a method or `get` accessor.",
  ],
  next: { id: "m16-loops-and-async", connection: "Next, solve closure-in-loop traps and async closure state." },
  references: [
    { title: "MDN: Closures — Emulating private methods", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures#emulating_private_methods_with_closures", note: "Module pattern with closures." },
  ],
});
