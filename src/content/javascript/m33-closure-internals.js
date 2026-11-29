import {
  lesson,
  p,
  note,
  warn,
  code,
  part,
  ex,
  pack,
} from "./_kit.js";

export default lesson({
  id: "m33-closure-internals",
  n: 128,
  module: 33,
  packTitle: "Module 33 practice pack",
  title: "Closure internals in V8 and deoptimisation",
  subtitle: "Context objects, closure deopt triggers, eval penalty and dynamic scope risks.",
  intro:
    "When a function returns an inner closure, V8 places captured variables into a heap-allocated Context slot. Understanding how Contexts are shared—and what breaks static scope analysis—prevents subtle memory and performance surprises.",
  introExtra: [
    pack("m33", "Advanced Closures & WeakRefs", "Closure isolation, WeakMap/WeakRef memoisation and async closure exercises."),
  ],
  objectives: [
    "Explain how sibling closures share one V8 Context object",
    "Avoid direct eval() and `with` so scope lookups stay statically indexed",
    "Isolate short-lived large buffers from long-lived closures",
  ],
  parts: [
    part(
      "01",
      "Context slot indexing and direct eval()",
      3,
      p(
        "Normally, every variable in a closure Context is assigned a fixed slot index at parse time, so reading a captured variable is a fast indexed pointer read. Direct `eval(...)` can dynamically declare or read *any* local variable name at runtime—forcing the engine to keep **all** outer variables in the Context and fall back to slower name-based lookups."
      ),
      code(
        `function safeOuter(x) {
  const factor = x * 2;
  return (n) => n * factor; // factor is statically indexed in Context[0]
}

const doubleIt = safeOuter(1);
console.log(doubleIt(7));`,
        `14`
      ),
      warn(
        "Never use direct eval() inside performance-sensitive functions",
        "Even an unreachable `if (false) eval(...)` forces the parser to treat the entire scope chain conservatively."
      )
    ),
    part(
      "02",
      "Isolating large temporary objects from surviving closures",
      2,
      p(
        "Because sibling functions in the same scope share one Context, keep large temporary setup buffers in a helper function rather than the same lexical scope as a long-lived returned closure."
      ),
      note(
        "Scope separation rule",
        "Extract `const summary = summarizeHugeBuffer();` into its own function so `hugeBuffer` is never even in the outer scope of the returned closure."
      )
    ),
  ],
  mistakes: [
    {
      title: "Assuming `if (debug) eval(...)` has zero cost when debug is false",
      body: "Scope analysis runs at parse time before `debug` is known, penalizing the entire enclosing scope.",
    },
    {
      title: "Re-creating closures inside tight loops unnecessarily",
      body: "Each closure allocation creates a JSFunction object; hoist stateless callbacks outside hot loops when possible.",
    },
  ],
  exercises: [
    ex(
      "m33-e1",
      "code",
      "Isolated setup closure",
      "Write `createDigestHandler(rawItems)` that computes a small `total` using a helper `computeTotal(rawItems)` and returns a closure `() => total` without capturing `rawItems` in the returned closure's scope.",
      `function createDigestHandler(rawItems) {
  // compute summary in helper so rawItems is not in returned closure scope
}`,
      `10`,
      [
        "Write a separate top-level helper `computeTotal(items)`.",
        "Inside `createDigestHandler(rawItems)`, store `const total = computeTotal(rawItems)` and return `() => total`.",
      ],
      `function computeTotal(items) {
  let sum = 0;
  for (const n of items) sum += n;
  return sum;
}

export function createDigestHandler(rawItems) {
  const total = computeTotal(rawItems);
  return () => total;
}

const getTotal = createDigestHandler([1, 2, 3, 4]);
console.log(getTotal());`,
      "Because computeTotal runs and returns a primitive total, rawItems is never referenced by any inner closure and can be GC'd immediately.",
      {
        starter: `export function createDigestHandler(rawItems) {
  // TODO
}`,
        packCode: `function computeTotal(items) {
  let sum = 0;
  for (const n of items) sum += n;
  return sum;
}

export function createDigestHandler(rawItems) {
  const total = computeTotal(rawItems);
  return () => total;
}`,
        tests: `const fn = ex.createDigestHandler([5, 10, 15]);
assert.equal(fn(), 30);`,
      }
    ),
  ],
  takeaways: [
    "V8 indexes captured closure variables statically in Context objects.",
    "Direct eval() defeats static scope analysis across enclosing scopes.",
    "Isolate temporary buffers in helper functions so long-lived closures only capture small summaries.",
  ],
  next: {
    id: "m33-weakref-caching",
    title: "WeakRef and FinalizationRegistry caching patterns",
    why: "Next, build self-cleaning caches and weak observer registries using WeakMap and WeakRef.",
  },
});
