// JavaScript course, Module 7 review.
import { review, q, qs } from "./_kit.js";

export default review({
  id: "m07-review",
  module: 7,
  title: "Module 7 review: loops and number stats",
  intro:
    "Review `for`, `while`, `do-while`, `for...of`, `for...in`, `Array.forEach`, `break`, `continue`, and nested loop algorithms.",
  objectives: [
    "Pick the right loop for arrays, objects, strings, and condition-based repetition",
    "Avoid off-by-one bounds and `for...in` array pitfalls",
    "Exit nested loops cleanly with `return` or labeled `break`",
  ],
  ids: [
    "m07-for-and-while",
    "m07-for-of-and-for-in",
    "m07-break-continue-nested",
  ],
  notes: [
    "for, while, do-while, let loop scope and off-by-one guards.",
    "for-of for iterables, Object.entries for objects, for-in traps, forEach limits.",
    "break, continue, labeled break and 2D matrix loops.",
  ],
  project: {
    short: "NumberStats loop analyzer",
    block: {
      title: "NumberStats Loop Analyzer",
      goal: "Write `analyzeNumbers(nums)` using a single `for...of` pass to return `{ count, sum, min, max, avg }` (or `null` if `nums` is empty).",
      requirements: [
        "Return `null` if `!nums || nums.length === 0`",
        "Compute `count`, `sum`, `min`, `max`, and `avg` in one `for...of` loop",
      ],
      steps: [
        "Initialize `min = nums[0]`, `max = nums[0]`, `sum = 0`.",
        "Loop with `for (const n of nums)` and update `sum`, `min`, `max`.",
      ],
      starter: 'function analyzeNumbers(nums) {\n  return null;\n}\nconsole.log(JSON.stringify(analyzeNumbers([4, 9, 2, 5])));',
      stretch: [
        "Ignore non-finite values with `continue`.",
      ],
      solution: {
        code: 'function analyzeNumbers(nums) {\n  if (!nums || nums.length === 0) return null;\n  let sum = 0;\n  let min = nums[0];\n  let max = nums[0];\n  for (const n of nums) {\n    sum += n;\n    if (n < min) min = n;\n    if (n > max) max = n;\n  }\n  return { count: nums.length, sum, min, max, avg: sum / nums.length };\n}\nconsole.log(JSON.stringify(analyzeNumbers([4, 9, 2, 5])));',
        output: '{"count":4,"sum":20,"min":2,"max":9,"avg":5}',
        explanation: "A single `for...of` pass computes all five statistics in O(n) time.",
      },
    },
  },
  real: {
    lead: "Choosing `for...of` vs `forEach` vs `for` matters for both correctness (early exits, async/await) and readability.",
    helps: [
      "`for...of` supports `break`, `return`, and `await` sequentially—none of which work cleanly in `forEach`.",
      "`Object.entries(obj)` avoids prototype pollution bugs that `for...in` can trigger.",
    ],
    title: "Why `forEach` + `async` silently runs out of order",
    text: "A very common bug is writing `items.forEach(async (item) => await save(item))` expecting sequential execution. `forEach` ignores returned Promises and fires all iterations at once! Using `for (const item of items) { await save(item); }` runs them sequentially as intended.",
    takeaway: "Use `for...of` whenever you need early exit, `break`, or sequential `await`.",
    tryIt: [
      "Replace a `for...in` loop over an object with `for (const [k, v] of Object.entries(obj))`.",
    ],
  },
  quiz: [
    q("basic", "Which loop is guaranteed to execute its body at least once?", ["for", "while", "do-while", "for...of"], 2, "`do-while` tests its condition after running the body."),
    q("basic", "What is wrong with `for (let i = 0; i <= arr.length; i++)`?", ["SyntaxError", "Reads `arr[arr.length]` (`undefined`) on the last pass", "Skips index 0", "Runs forever"], 1, "Valid 0-based indices are `0` to `arr.length - 1` (`i < arr.length`)."),
    q("basic", "Which loop is designed to iterate the *values* of an Array, String, Set, or Map?", ["for...in", "for...of", "do...while", "switch"], 1, "`for...of` consumes the iterable protocol (`Symbol.iterator`)."),
    q("basic", "What does `continue` do inside a loop?", ["Exits the loop immediately", "Skips the rest of the current iteration and moves to the next", "Exits the entire function", "Throws an error"], 1, "`continue` jumps straight to the next iteration."),
    q("basic", "What happens if you use `for...of` directly on a plain object `{ a: 1 }`?", ["Iterates keys", "Iterates values", "Throws TypeError: is not iterable", "Does nothing"], 2, "Plain objects are not iterable; use `Object.entries(obj)` or `Object.keys(obj)`."),
    q("intermediate", "Why should you avoid `for...in` on arrays?", ["It is a SyntaxError", "Keys are strings, order/extra properties can appear, and inherited prototype keys are visited", "It skips index 0", "It mutates the array"], 1, "`for...in` visits all enumerable string keys including inherited ones."),
    q("intermediate", "What does `return` inside `arr.forEach((x) => { if (x > 5) return x; })` do?", ["Returns `x` from the enclosing function", "Only skips the current `forEach` callback iteration", "Breaks the loop", "Throws SyntaxError"], 1, "`forEach` ignores callback return values and keeps iterating."),
    q("intermediate", "In `for (let i = 0; i < 3; i++) { ... }`, is `i` accessible after the loop?", ["Yes", "No — `let` is scoped to the `for` loop", "Only in strict mode", "Only if i === 3"], 1, "`let` in a `for` header is scoped per-loop/per-iteration and not visible outside."),
    q("intermediate", "How do you get both index and value in a `for...of` loop over `arr`?", ["for (const [i, v] of arr)", "for (const [i, v] of arr.entries())", "for (const i, v of arr)", "for (const [i, v] in arr)"], 1, "`arr.entries()` yields `[index, value]` pairs."),
    q("intermediate", "In a `while` loop, what danger does `continue` introduce if placed before `i++`?", ["SyntaxError", "Infinite loop because `i` never advances", "Off-by-one", "Stack overflow"], 1, "Unlike `for`, `while` has no separate step clause, so `continue` before `i++` repeats the same `i` forever."),
    q("advanced", "What does a plain `break` inside the inner loop of two nested `for` loops do?", ["Exits both loops", "Exits only the inner loop", "Exits the function", "Skips one outer iteration"], 1, "`break` always exits only the innermost enclosing loop or `switch` unless labeled."),
    q("advanced", "Which is usually cleaner than a labeled `break outer;` in nested loops?", ["Using `var` flags", "Extracting a helper function and using `return`", "Throwing an exception", "Using `forEach`"], 1, "An early `return` from a small helper function exits all nested loops cleanly."),
    qs("You write `for (const ch of \"🚀\") { count++; }`.", "How many iterations does `for...of` run on the 4-byte emoji `\"🚀\"`?", ["0", "1 (iterates Unicode code points, unlike `.length` which is 2)", "2", "4"], 1, "String's `[Symbol.iterator]` iterates full Unicode code points (`1`), whereas `\"🚀\".length` is `2` UTF-16 code units."),
    qs("You run `for (let i = 0; i < 3; i++) { if (i === 1) continue; out.push(i); }`.", "What is `out`?", ["[0, 1, 2]", "[0, 2]", "[1, 2]", "[0]"], 1, "`i === 1` is skipped, so `out` receives `0` and `2`."),
    q("advanced", "Why does `for (const [k, v] of Object.entries(obj))` beat `for (const k in obj)`?", ["It visits only own enumerable properties without needing `Object.hasOwn`", "It mutates `obj`", "It includes non-enumerable symbols", "It is a syntax keyword"], 0, "`Object.entries(obj)` automatically ignores prototype properties."),
  ],
  takeaways: [
    "Use `for...of` for iterables, `Object.entries` for plain objects, and `return` in helpers for nested exits.",
  ],
  next: { id: "m07-interview", connection: "Practise explaining loop choices and pitfalls out loud in the Module 7 interview Q&A." },
});
