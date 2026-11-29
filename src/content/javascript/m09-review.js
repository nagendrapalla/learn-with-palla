// JavaScript course, Module 9 review.
import { review, q, qs } from "./_kit.js";

export default review({
  id: "m09-review",
  module: 9,
  title: "Module 9 review: array pipelines",
  intro:
    "Review mutating vs non-mutating array methods, `map`/`filter`/`reduce`, `some`/`every`, spread and destructuring, `Array.from`, and multi-key sorting.",
  objectives: [
    "Separate mutating methods from copying methods",
    "Build declarative `filter`/`map`/`reduce` pipelines",
    "Use `Array.from`, spread, destructuring, and comparators cleanly",
  ],
  ids: [
    "m09-basics-and-mutating",
    "m09-non-mutating",
    "m09-iteration-methods",
    "m09-spread-and-destructuring",
    "m09-from-and-algorithms",
  ],
  notes: [
    "push/pop, shift/unshift, splice, sort and reverse (in-place).",
    "slice, flat, flatMap, toSorted, includes, find and findLast.",
    "map, filter, reduce (with initialValue), some and every.",
    "Spread (...) and array destructuring with defaults and rest.",
    "Array.from ranges, Array.of and multi-key comparators.",
  ],
  project: {
    short: "ArrayPipeline leaderboard",
    block: {
      title: "ArrayPipeline Leaderboard",
      goal: "Write `topActiveNames(users, limit)` that filters `users` where `u.active`, sorts by `u.score` descending (using `toSorted`), slices the top `limit`, and maps to uppercase `u.name`.",
      requirements: [
        "Do not mutate the input `users` array",
        "Chain `filter`, `toSorted`, `slice`, and `map`",
      ],
      steps: [
        "Filter `u.active`.",
        "Sort descending by `b.score - a.score`.",
        "Take `slice(0, limit)` and map to `u.name.toUpperCase()`.",
      ],
      starter: 'function topActiveNames(users, limit) {\n  return [];\n}\nconsole.log(topActiveNames([{ name: "asha", score: 50, active: true }, { name: "bo", score: 90, active: false }, { name: "ravi", score: 80, active: true }], 2).join(","));',
      stretch: [
        "Add a tie-breaker `|| a.name.localeCompare(b.name)`.",
      ],
      solution: {
        code: 'function topActiveNames(users, limit) {\n  return users\n    .filter((u) => u.active)\n    .toSorted((a, b) => b.score - a.score || a.name.localeCompare(b.name))\n    .slice(0, limit)\n    .map((u) => u.name.toUpperCase());\n}\nconsole.log(topActiveNames([{ name: "asha", score: 50, active: true }, { name: "bo", score: 90, active: false }, { name: "ravi", score: 80, active: true }], 2).join(","));',
        output: "RAVI,ASHA",
        explanation: "Each step is non-mutating and expresses one clear transformation.",
      },
    },
  },
  real: {
    lead: "Declarative `filter`/`map`/`reduce` pipelines and ES2023 copying methods (`toSorted`, `with`) prevent accidental state mutations in UI and API code.",
    helps: [
      "`toSorted` eliminates the classic `state.items.sort()` bug where state appears unchanged because the reference stayed identical.",
      "`flatMap` replaces nested `.map().flat()` allocations with a single pass.",
    ],
    title: "Why `.sort()` in place broke React/UI state diffs",
    text: "Calling `items.sort(...)` on an array stored in application state mutates the existing array reference in place, so reference-equality checks (`prevItems === nextItems`) see `true` and skip re-rendering. Using `items.toSorted(...)` or `[...items].sort(...)` returns a new array reference every time.",
    takeaway: "Use `toSorted`, `toReversed`, `with`, and spread when transforming arrays you do not own.",
    tryIt: [
      "Audit any `.sort()` or `.reverse()` calls in a project and check whether the caller expects the original array untouched.",
    ],
  },
  quiz: [
    q("basic", "Which method mutates the original array in place?", ["slice", "map", "splice", "filter"], 2, "`splice` modifies the array in place; `slice`, `map`, and `filter` return new arrays."),
    q("basic", "What does `[10, 2, 1].sort()` return?", ["[1, 2, 10]", "[1, 10, 2]", "[10, 2, 1]", "Throws TypeError"], 1, "Without a comparator, `.sort()` sorts by UTF-16 string order (`\"1\" < \"10\" < \"2\"`)."),
    q("basic", "Which method checks whether an array contains `NaN`?", ["indexOf(NaN) !== -1", "includes(NaN)", "find(x => x === NaN)", "has(NaN)"], 1, "`includes` uses SameValueZero equality, which matches `NaN`."),
    q("basic", "What does `[1, 2, 3].map((x) => x * 2)` return?", ["6", "[2, 4, 6]", "undefined", "[1, 2, 3]"], 1, "`map` returns a new array of the same length."),
    q("basic", "What does `Array.of(3)` return?", ["[undefined, undefined, undefined]", "[ <3 empty items> ]", "[3]", "3"], 2, "`Array.of(3)` creates `[3]`, unlike `new Array(3)` which creates 3 empty holes."),
    q("intermediate", "What happens when you call `[].reduce((a, b) => a + b)` with NO initialValue?", ["Returns 0", "Returns undefined", "Throws TypeError", "Returns NaN"], 2, "`reduce` on an empty array with no initial value throws `TypeError`."),
    q("intermediate", "What does `[].every((n) => n > 10)` return?", ["false", "true", "undefined", "Throws TypeError"], 1, "`every` is vacuously `true` on an empty array."),
    q("intermediate", "Which ES2023 method sorts an array WITHOUT mutating the original?", ["sortCopy()", "toSorted()", "sorted()", "copySort()"], 1, "`toSorted()` returns a sorted copy while leaving the original unchanged."),
    q("intermediate", "What does `const [a, , b = 5] = [1, 2];` set `a` and `b` to?", ["a = 1, b = 2", "a = 1, b = 5", "a = 1, b = undefined", "SyntaxError"], 1, "Index 1 (`2`) is skipped, and index 2 is `undefined`, so `b` takes default `5`."),
    q("intermediate", "Why does `new Array(4).map((_, i) => i)` NOT produce `[0, 1, 2, 3]`?", ["SyntaxError", "`new Array(4)` has sparse empty slots that `.map()` skips", "map starts at index 1", "It returns [4]"], 1, "Use `Array.from({ length: 4 }, (_, i) => i)` instead."),
    q("advanced", "Which is true about `arr.at(-1)` (ES2022)?", ["Mutates the array", "Returns the last element (or undefined if empty) without mutating", "Throws RangeError on empty array", "Only works on Strings"], 1, "`.at(-1)` cleanly indexes from the end."),
    q("advanced", "What does `arr.flatMap(fn)` do?", ["Flattens infinitely deep", "Maps each element and flattens the result by 1 level", "Filters and sorts", "Mutates arr in place"], 1, "`flatMap` is equivalent to `arr.map(fn).flat(1)` in a single pass."),
    qs("You write `const nums = [1, 2, 3]; delete nums[1];`.", "What is `nums.length` afterward?", ["2", "3 (index 1 becomes an empty hole)", "1", "Throws TypeError"], 1, "`delete` leaves a sparse hole without shrinking `length`; use `splice(1, 1)` instead."),
    qs("You want to merge `a` and `b` and deduplicate elements in insertion order.", "Which expression does this cleanly?", ["a.concat(b)", "[...new Set([...a, ...b])]", "a.push(...b)", "Array.from(a, b)"], 1, "`new Set([...a, ...b])` deduplicates and `[...set]` converts back to an array."),
    q("advanced", "How does `a.name.localeCompare(b.name)` behave inside `.toSorted(...)`?", ["Returns a boolean", "Returns a negative, zero, or positive number suitable for a comparator", "Mutates the strings", "Only works for ASCII"], 1, "`localeCompare` returns `< 0`, `0`, or `> 0` respecting locale ordering."),
  ],
  takeaways: [
    "Keep `map`/`filter`/`reduce`/`toSorted` pure, always pass `initialValue` to `reduce`, and use `Array.from` for ranges.",
  ],
  next: { id: "m09-interview", connection: "Practise explaining arrays, mutations, and pipelines out loud in the Module 9 interview Q&A." },
});
