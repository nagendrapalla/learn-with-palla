import {
  lesson,
  p,
  note,
  code,
  table,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m31-realms-and-other-engines",
  n: 123,
  module: 31,
  title: "Realms, OSR and other engines",
  subtitle: "Realm concept, on-stack replacement, Turboshaft/Maglev and SpiderMonkey/JSC notes.",
  intro:
    "A JavaScript Realm is a self-contained world with its own global object and its own copy of every built-in intrinsic (Array, Object, Promise, Error). Realms explain why `iframeArr instanceof Array` can return false—and why Array.isArray() exists.",
  objectives: [
    "Explain what an ECMAScript Realm is and how cross-realm objects behave",
    "Understand On-Stack Replacement (OSR) for hot long-running loops",
    "Compare the tiered JIT architectures of V8, SpiderMonkey, and JavaScriptCore",
  ],
  parts: [
    part(
      "01",
      "Realms and cross-realm pitfalls",
      3,
      p(
        "Every browser `<iframe>`, Web Worker, or Node `vm` context creates a separate **Realm** with its own `Array.prototype`, `Object.prototype`, and `Error.prototype`. Checking `val instanceof Array` checks `Array.prototype` from the *current* Realm—which fails on arrays created in another Realm! Use `Array.isArray(val)` and `Error.isError(val)` (ES2025/modern) instead."
      ),
      code(
        `import vm from "node:vm";

const foreignArr = vm.runInNewContext("[1, 2, 3]");
console.log("instanceof Array:", foreignArr instanceof Array);
console.log("Array.isArray:", Array.isArray(foreignArr));`,
        `instanceof Array: false
Array.isArray: true`
      )
    ),
    part(
      "02",
      "On-Stack Replacement (OSR) and engine tiers",
      3,
      p(
        "What if a function is called only **once**, but contains a `for` loop running 10 million times? **On-Stack Replacement (OSR)** compiles the hot loop into optimized machine code and swaps the live execution frame mid-loop without waiting for the function to return."
      ),
      table(
        ["Engine", "Host", "Interpreter", "Optimizing JIT tiers"],
        ["V8", "Chrome, Node.js, Deno", "Ignition", "Sparkplug -> Maglev -> TurboFan / Turboshaft"],
        ["SpiderMonkey", "Firefox", "Interpreter", "Baseline -> WarpMonkey (Ion)"],
        ["JavaScriptCore", "Safari, Bun", "LLInt", "Baseline JIT -> DFG -> FTL"]
      ),
      note(
        "Different engines, same mental model",
        "Even though tier names differ across V8, SpiderMonkey, and JSC, all three reward the same habits: consistent object shapes, type-consistent hot loops, and avoiding eval/with."
      )
    ),
  ],
  mistakes: [
    {
      title: "Using `x instanceof Array` in library code",
      body: "Cross-iframe or cross-vm arrays have a different Array.prototype and fail instanceof. Always use Array.isArray(x).",
    },
    {
      title: "Assuming V8-specific optimizations apply equally without testing",
      body: "Always measure real workloads across target engines rather than coding to one engine's internal quirks.",
    },
  ],
  exercises: [
    ex(
      "m31-e4",
      "code",
      "Cross-realm safe array check",
      "Write `normalizeList(input)` that returns `input` if `Array.isArray(input)` is true, `[...input]` if `input` is non-null and iterable (e.g. a Set or cross-realm iterable), or `[input]` otherwise (empty array for `null`/`undefined`).",
      `function normalizeList(input) {
  // cross-realm safe array normalization
}`,
      `[ 1, 2 ]
[ 'a', 'b' ]
[]`,
      [
        "Check `if (input == null) return [];` first.",
        "Use `Array.isArray(input)` rather than `instanceof Array`.",
      ],
      `export function normalizeList(input) {
  if (input == null) return [];
  if (Array.isArray(input)) return input;
  if (typeof input !== "string" && typeof input[Symbol.iterator] === "function") {
    return [...input];
  }
  return [input];
}

console.log(normalizeList([1, 2]));
console.log(normalizeList(new Set(["a", "b"])));
console.log(normalizeList(null));`,
      "Array.isArray checks the internal [[Array]] exotic slot across all Realms, unlike instanceof.",
      {
        starter: `export function normalizeList(input) {
  // TODO
}`,
        packCode: `export function normalizeList(input) {
  if (input == null) return [];
  if (Array.isArray(input)) return input;
  if (typeof input !== "string" && typeof input[Symbol.iterator] === "function") {
    return [...input];
  }
  return [input];
}`,
        tests: `assert.deepEqual(ex.normalizeList([1, 2]), [1, 2]);
assert.deepEqual(ex.normalizeList(new Set([3, 4])), [3, 4]);
assert.deepEqual(ex.normalizeList("hi"), ["hi"]);
assert.deepEqual(ex.normalizeList(null), []);`,
      }
    ),
  ],
  takeaways: [
    "Each iframe, Worker, or vm context is a separate Realm with its own built-in prototypes.",
    "Use Array.isArray() instead of instanceof Array for cross-realm safety.",
    "On-Stack Replacement (OSR) optimizes hot loops even inside single-call functions.",
  ],
  next: {
    id: "m31-review",
    title: "Module 31 review: engine behaviour explorer",
    why: "Consolidate V8 pipeline, hidden classes, execution contexts, and Realms with a mini project and quiz.",
  },
});
