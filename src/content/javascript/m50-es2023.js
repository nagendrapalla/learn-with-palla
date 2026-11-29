import { lesson, p, note, warn, code, part, ex, pack } from "./_kit.js";

export default lesson({
  id: "m50-es2023",
  n: 195,
  module: 50,
  packTitle: "Module 50 practice pack",
  title: "ES2023: change-array-by-copy, Symbols in WeakMap and findLast",
  subtitle: "toSorted, toReversed, toSpliced, with, Symbol WeakMap keys and findLast/findLastIndex.",
  intro:
    "For years, `Array.prototype.sort`, `reverse`, and `splice` mutated arrays in place — a notorious source of bugs in React and functional code. ES2023 added non-mutating counterparts (`toSorted`, `toReversed`, `toSpliced`, `with`), `findLast`/`findLastIndex`, and `Symbol` keys in `WeakMap`.",
  introExtra: [
    pack("m50", "ECMAScript 2023–2024", "Change-array-by-copy, findLast, Object.groupBy, Promise.withResolvers and /v flag."),
  ],
  objectives: [
    "Use `toSorted()`, `toReversed()`, `toSpliced()`, and `with()` without mutating the original array",
    "Search arrays from the end using `findLast()` and `findLastIndex()`",
    "Store non-registered `Symbol` keys in `WeakMap` and explain why `Symbol.for()` keys are rejected",
  ],
  parts: [
    part(
      "01",
      "Change-array-by-copy methods",
      4,
      p(
        "`toSorted()`, `toReversed()`, `toSpliced()`, and `with(index, value)` always return a new Array and leave the original untouched."
      ),
      code(
        `const nums = [3, 1, 2];
const sorted = nums.toSorted((a, b) => a - b);
const reversed = nums.toReversed();
const spliced = nums.toSpliced(1, 1, 99);
const replaced = nums.with(-1, 42);

console.log(nums);
console.log(sorted, reversed, spliced, replaced);`,
        `[ 3, 1, 2 ]\n[ 1, 2, 3 ] [ 2, 1, 3 ] [ 3, 99, 2 ] [ 3, 1, 42 ]`
      )
    ),
    part(
      "02",
      "findLast, findLastIndex, and Symbols as WeakMap keys",
      3,
      p(
        "`findLast()` and `findLastIndex()` scan from the end of the array without reversing it first. ES2023 also allows unique `Symbol()` values as `WeakMap` keys (registered `Symbol.for()` keys are rejected because they live forever in the global registry)."
      ),
      code(
        `const events = [
  { type: 'click', id: 1 },
  { type: 'key', id: 2 },
  { type: 'click', id: 3 },
];
console.log(events.findLast((e) => e.type === 'click'));
console.log(events.findLastIndex((e) => e.type === 'click'));

const wm = new WeakMap();
const sym = Symbol('local');
wm.set(sym, 'cached');
console.log(wm.get(sym));`,
        `{ type: 'click', id: 3 }\n2\ncached`
      )
    ),
  ],
  mistakes: [
    {
      title: "Passing `Symbol.for('k')` as a `WeakMap` key",
      body: "Registered symbols in the global symbol registry are never garbage-collected, so `wm.set(Symbol.for('k'), v)` throws `TypeError: Invalid value used as weak map key`.",
    },
  ],
  exercises: [
    ex(
      "m50-e1",
      "code",
      "Immutable leaderboard update",
      "Write `updateAndSort(scores, index, newScore)` using `.with(index, newScore)` and `.toSorted((a, b) => b - a)` so the original `scores` array is unchanged. Test with `[10, 30, 20]`, index `0`, newScore `50`.",
      `function updateAndSort(scores, index, newScore) { /* ... */ }`,
      `[ 50, 30, 20 ] [ 10, 30, 20 ]`,
      [
        "Return `scores.with(index, newScore).toSorted((a, b) => b - a)`.",
      ],
      `function updateAndSort(scores, index, newScore) {
  return scores.with(index, newScore).toSorted((a, b) => b - a);
}
const orig = [10, 30, 20];
console.log(updateAndSort(orig, 0, 50), orig);`,
      "Chaining .with() and .toSorted() produces an updated, sorted array without mutating orig.",
      {
        starter: `function updateAndSort(scores, index, newScore) {
  // use .with() and .toSorted()
}`,
        packCode: `export function updateAndSort(scores, index, newScore) {
  return scores.with(index, newScore).toSorted((a, b) => b - a);
}`,
        tests: `const orig = [10, 30, 20];
assert.deepEqual(ex.updateAndSort(orig, 0, 50), [50, 30, 20]);
assert.deepEqual(orig, [10, 30, 20]);`,
      }
    ),
  ],
  takeaways: [
    "Prefer `toSorted`, `toReversed`, `toSpliced`, and `with` whenever preserving input arrays matters.",
    "`findLast` and `findLastIndex` avoid copying+reversing arrays just to find the last match.",
    "Only unregistered `Symbol()` values can be `WeakMap` keys.",
  ],
  next: {
    id: "m50-es2024",
    title: "ES2024: Promise.withResolvers, groupBy, /v flag and ArrayBuffer.transfer",
    why: "Next, explore ES2024's grouping helpers, deferred Promises, and Unicode regex upgrades.",
  },
});
