import {
  lesson,
  p,
  note,
  warn,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m38-code-performance",
  n: 148,
  module: 38,
  title: "Code-level optimisation: shapes, strings and allocations",
  subtitle: "Object shape stability, string optimisation, array method costs and GC pressure.",
  intro:
    "Once a flame chart points to a hot JavaScript loop, the biggest wins usually come from reducing intermediate object/array allocations, keeping object shapes monomorphic, avoiding catastrophic regex backtracking, and choosing the right data structure (Set/Map over repeated Array.includes).",
  objectives: [
    "Replace O(N²) `Array.includes` / `find` inside loops with `Set` / `Map` O(1) lookups",
    "Avoid allocating temporary arrays on every iteration of a hot loop",
    "Pre-compile RegExp objects outside loops and avoid catastrophic backtracking",
  ],
  parts: [
    part(
      "01",
      "Algorithmic wins beat micro-tricks",
      3,
      p(
        "The single highest-leverage code optimization in JS is replacing `O(N * M)` nested array scans (`items.filter(x => allowed.includes(x.id))`) with a `Set` (`const allowedSet = new Set(allowed)`), turning 10,000 × 10,000 comparisons into 10,000 O(1) hash lookups."
      ),
      code(
        `const allowed = new Set(["js", "ts", "wasm"]);
const items = [
  { id: 1, tag: "js" },
  { id: 2, tag: "css" },
  { id: 3, tag: "wasm" },
];

const filtered = items.filter((item) => allowed.has(item.tag));
console.log(filtered.map((i) => i.id));`,
        `[ 1, 3 ]`
      )
    ),
    part(
      "02",
      "Allocations, strings, and regexes in hot loops",
      2,
      p(
        "- Hoist `new RegExp(...)` outside loops so the regex isn't recompiled every iteration.\n- Avoid `acc = { ...acc, [k]: v }` inside `reduce()` over 50,000 items—mutating a locally created object inside a pure function is still pure externally and is O(N) instead of O(N²)!\n- For multi-step transforms over large arrays, a single `for` loop (or lazy `Iterator` helpers) avoids allocating 4 intermediate arrays."
      ),
      warn(
        "The `reduce({ ...acc, ... })` O(N²) trap",
        "Spreading `...acc` on every step of a 10,000-item `reduce()` copies 1 + 2 + ... + 10,000 keys = 50 million property copies! Mutate the fresh local `acc` object instead."
      ),
      note(
        "Locally impure, externally pure",
        "Creating a fresh `const out = {}` inside a function, populating it in a loop, and returning it preserves external purity with O(N) speed."
      )
    ),
  ],
  mistakes: [
    {
      title: "Spreading `...acc` inside `reduce` over large arrays",
      body: "`arr.reduce((acc, x) => ({ ...acc, [x.id]: x }), {})` is O(N²) time and memory. Write `acc[x.id] = x; return acc;` on a fresh `{}` accumulator.",
    },
    {
      title: "Using `array.includes()` inside another loop",
      body: "Convert the lookup array to a `Set` once outside the loop.",
    },
  ],
  exercises: [
    ex(
      "m38-e4",
      "code",
      "O(N) index-by-id builder",
      "Write `indexById(items)` that builds a `{ [id]: item }` lookup object in O(N) time without O(N²) object spreading.",
      `function indexById(items) {
  // O(N) lookup object
}`,
      `{ '1': { id: 1, name: 'A' }, '2': { id: 2, name: 'B' } }`,
      [
        "Create `const map = Object.create(null)` or `{}`.",
        "Loop `for (const item of items) map[item.id] = item;` and return `map`.",
      ],
      `export function indexById(items) {
  const out = {};
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    out[item.id] = item;
  }
  return out;
}

console.log(indexById([{ id: 1, name: "A" }, { id: 2, name: "B" }]));`,
      "Mutating a freshly allocated local object inside the loop runs in O(N) with minimal GC pressure while staying pure to callers.",
      {
        starter: `export function indexById(items) {
  // TODO
}`,
        packCode: `export function indexById(items) {
  const out = {};
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    out[item.id] = item;
  }
  return out;
}`,
        tests: `const res = ex.indexById([{ id: "a", v: 1 }, { id: "b", v: 2 }]);
assert.deepEqual(res, { a: { id: "a", v: 1 }, b: { id: "b", v: 2 } });`,
      }
    ),
  ],
  takeaways: [
    "Replace nested Array.includes() with Set.has() / Map.get() for O(1) lookups.",
    "Never spread `{ ...acc }` inside reduce() over large arrays.",
    "Hoist RegExp compilation and avoid unnecessary intermediate arrays in hot loops.",
  ],
  next: {
    id: "m38-review",
    title: "Module 38 review: performance profiler utility",
    why: "Consolidate Performance API, rendering pipeline, profiling, and hot-path optimization.",
  },
});
