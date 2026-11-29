import { project, ol, t } from "./_kit.js";

export default project({
  id: "m30-util-library",
  n: 119,
  base: 111,
  module: 30,
  title: "Project 8: ES module utility library with unit tests",
  subtitle: "ES modules, node:test, assert and test-first development.",
  intro:
    "Assemble a small, pure ES module utility library combining Level 2 techniques—memoise (closures + Map), pipe (FP), chunk (arrays), and pick/omit (objects)—and verify every function with node:assert/strict.",
  uses: "Modules 16 (Closures), 20 (Objects), 21 (FP) and 24 (ES6 Modules)",
  objectives: [
    "Design pure, well-documented utility functions with clear edge-case handling",
    "Verify correctness using node:assert/strict assertions",
    "Keep functions composable and free of input mutations",
  ],
  plan: [
    ol(
      t("Core utilities", "Implement `pipe`, `memoize`, `chunk`, and `pick` cleanly."),
      t("Edge cases", "Handle empty arrays, missing keys in `pick`, and `chunkSize <= 0` validation."),
      t("Assertions", "Write automated `assert.deepEqual` and `assert.throws` checks.")
    ),
  ],
  project: {
    title: "Tested ES module utility library",
    description:
      "Implement pure utility helpers and verify them with Node's built-in strict assertions.",
    solution: {
      code: `import assert from "node:assert/strict";

export const pipe = (...fns) => (x) => fns.reduce((v, f) => f(v), x);

export function memoize(fn) {
  const cache = new Map();
  return (arg) => {
    if (cache.has(arg)) return cache.get(arg);
    const res = fn(arg);
    cache.set(arg, res);
    return res;
  };
}

export function chunk(arr, size) {
  if (size < 1) throw new RangeError("size must be >= 1");
  const out = [];
  for (let i = 0; i < arr.length; i += size) {
    out.push(arr.slice(i, i + size));
  }
  return out;
}

export function pick(obj, keys) {
  const res = {};
  for (const k of keys) {
    if (Object.hasOwn(obj, k)) res[k] = obj[k];
  }
  return res;
}

// Unit checks
let calls = 0;
const square = memoize((n) => { calls++; return n * n; });
assert.equal(square(5), 25);
assert.equal(square(5), 25);
assert.equal(calls, 1);

assert.deepEqual(chunk([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
assert.throws(() => chunk([1], 0), RangeError);
assert.deepEqual(pick({ a: 1, b: 2, c: 3 }, ["a", "c", "missing"]), { a: 1, c: 3 });

const transform = pipe(
  (xs) => chunk(xs, 2),
  (groups) => groups.map((g) => g.reduce((a, b) => a + b, 0))
);
assert.deepEqual(transform([1, 2, 3, 4]), [3, 7]);
console.log("All 4 utility checks passed!");`,
      output: `All 4 utility checks passed!`,
      explanation:
        "Pure functions with explicit edge-case validation and strict assertions give you a solid, reusable foundation before diving into Level 3 internals.",
    },
  },
  extend: [
    t("Split into modules", "Move the utilities into lib.mjs and run tests in lib.test.mjs with `node --test`."),
    t("Multi-arg memoize", "Accept a custom keyResolver(...args) so memoize works for multi-argument functions."),
  ],
  takeaways: [
    "Small pure functions compose cleanly via pipe().",
    "Object.hasOwn() safely checks own properties in helpers like pick().",
    "Node's built-in node:assert/strict and node:test let you test ESM libraries with zero dependencies.",
  ],
  next: {
    id: "m31-overview",
    title: "Module 31: JavaScript Engine Internals and Execution Context",
    why: "Welcome to Level 3! Explore how V8 compiles, optimizes, and executes your JavaScript.",
  },
});
