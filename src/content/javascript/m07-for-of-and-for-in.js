// JavaScript course, Module 7, Lesson 25: for-of, for-in and forEach.
import { lesson, p, ul, t, warn, code, ex } from "./_kit.js";

export default lesson({
  id: "m07-for-of-and-for-in",
  n: 25,
  module: 7,
  title: "for-of, for-in and forEach",
  subtitle: "Iterating arrays and objects, for-in pitfalls, forEach vs for-of trade-offs",
  intro:
    "`for...of` iterates values of any iterable (arrays, strings, `Set`, `Map`), whereas `for...in` iterates enumerable string *keys*—including inherited prototype properties! Knowing which to use avoids subtle bugs.",
  objectives: [
    "Use `for...of` to iterate arrays, strings, `Set`, `Map`, and `arr.entries()`",
    "Explain why `for...in` should not be used on arrays (inherited keys, string indices, sparse holes)",
    "Contrast `for...of` (supports `break`/`continue`/`return`/`await`) with `Array.forEach()`",
  ],
  parts: [
    {
      id: "for-of",
      short: "for...of",
      title: "for...of for values and entries",
      minutes: 3,
      blocks: [
        p("ES2015 introduced `for (const item of iterable)` as the clean way to iterate values. Need both the index and the value? Use `arr.entries()`:"),
        code('const letters = ["a", "b"];\nfor (const [i, ch] of letters.entries()) {\n  console.log(i, ch);\n}\nfor (const ch of "JS") {\n  console.log(ch);\n}', "0 a\n1 b\nJ\nS", { filename: "for-of.mjs" }),
      ],
    },
    {
      id: "for-in-vs-entries",
      short: "for...in vs entries",
      title: "Why Object.entries beats for...in, and forEach vs for...of",
      minutes: 3,
      blocks: [
        p("`for...in` loops over all enumerable string keys on an object **and its prototype chain**. For plain objects, `for (const [k, v] of Object.entries(obj))` only visits the object's own enumerable properties and gives both key and value cleanly."),
        p("Meanwhile, `arr.forEach(fn)` cannot be stopped early with `break`, `continue`, or `return` from the enclosing function—so prefer `for...of` whenever you might exit early."),
        code('const scores = { asha: 90, ravi: 85 };\nfor (const [name, score] of Object.entries(scores)) {\n  console.log(`${name}: ${score}`);\n}', "asha: 90\nravi: 85", { filename: "object-entries.mjs" }),
        warn("Never use for...in on arrays", "`for (const i in arr)` gives `i` as a **string** (`\"0\"`, not `0`) and also visits any extra non-index properties attached to the array or `Array.prototype`."),
      ],
    },
  ],
  mistakes: [
    t("Trying to `break` or `return` out of `arr.forEach`", "`return` inside a `forEach` callback only skips that one iteration (like `continue`); it does not exit the outer function!"),
    t("Using `for...of` directly on a plain `{}` object", "Plain objects are not iterable (`TypeError: obj is not iterable`); wrap them in `Object.entries(obj)` or `Object.keys(obj)`."),
  ],
  exercises: [
    ex(
      "predict-for-of-string", "predict", "Iterating a string with for...of",
      "Decide what this script prints before running it.",
      'let count = 0;\nfor (const ch of "hello") {\n  if (ch === "l") count++;\n}\nconsole.log(count);',
      "2",
      ["`for...of` visits each character of `\"hello\"` one by one."],
      'let count = 0;\nfor (const ch of "hello") {\n  if (ch === "l") count++;\n}\nconsole.log(count);',
      "`\"l\"` appears twice in `\"hello\"`, so `count` becomes `2`.",
    ),
    ex(
      "predict-foreach-return", "predict", "return inside forEach",
      "Does `return` inside `forEach` exit `findFirstEven`?",
      'function findFirstEven(nums) {\n  nums.forEach((n) => {\n    if (n % 2 === 0) return n;\n  });\n  return null;\n}\nconsole.log(findFirstEven([1, 2, 4]));',
      "null",
      ["`return n` only returns from the inner `forEach` callback, so `findFirstEven` always reaches `return null`."],
      'function findFirstEven(nums) {\n  nums.forEach((n) => {\n    if (n % 2 === 0) return n;\n  });\n  return null;\n}\nconsole.log(findFirstEven([1, 2, 4]));',
      "Use `for...of` (or `nums.find(...)`) when you want to return early.",
    ),
    ex(
      "fix-plain-obj-iter", "fix", "Iterate a plain object",
      "`for (const pair of obj)` throws `TypeError: obj is not iterable`. Wrap `obj` in `Object.entries(obj)` so it prints `a=1` and `b=2`.",
      'const obj = { a: 1, b: 2 };\nfor (const [k, v] of obj) {\n  console.log(`${k}=${v}`);\n}',
      "a=1\nb=2",
      ["Use `Object.entries(obj)`."],
      'const obj = { a: 1, b: 2 };\nfor (const [k, v] of Object.entries(obj)) {\n  console.log(`${k}=${v}`);\n}',
      "`Object.entries(obj)` returns an array of `[key, value]` pairs, which is iterable.",
      { verify: false, reason: "Starter code throws TypeError on purpose." },
    ),
    ex(
      "complete-entries", "complete", "Index + value with entries()",
      "Replace `___` so `for...of` receives `[index, item]` pairs from `items`.",
      'const items = ["x", "y"];\nfor (const [i, v] of items.___()) {\n  console.log(`${i}:${v}`);\n}',
      "0:x\n1:y",
      ["Call `items.entries()`."],
      'const items = ["x", "y"];\nfor (const [i, v] of items.entries()) {\n  console.log(`${i}:${v}`);\n}',
      "`Array.prototype.entries()` yields `[index, value]` pairs.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-sum-values", "build", "Sum own object values",
      "Write `sumValues(obj)` using `for (const v of Object.values(obj))` to return the sum of all own property values.",
      'function sumValues(obj) {\n  return 0;\n}\n\nconsole.log(sumValues({ a: 10, b: 25, c: 5 }));',
      "40",
      ["Loop `for (const v of Object.values(obj)) total += v;`."],
      'function sumValues(obj) {\n  let total = 0;\n  for (const v of Object.values(obj)) {\n    total += v;\n  }\n  return total;\n}\n\nconsole.log(sumValues({ a: 10, b: 25, c: 5 }));',
      "`Object.values(obj)` safely reads only own enumerable values.",
      {
        starter: 'export function sumValues(obj) {\n  return 0;\n}',
        packCode: 'export function sumValues(obj) {\n  let total = 0;\n  for (const v of Object.values(obj)) {\n    total += v;\n  }\n  return total;\n}',
        tests: 'assert.equal(ex.sumValues({ a: 10, b: 25, c: 5 }), 40);\nassert.equal(ex.sumValues({}), 0);',
      },
    ),
    ex(
      "challenge-first-above", "challenge", "Early exit with for...of",
      "Write `firstAbove(nums, limit)` using `for...of` and `return` to return the first number strictly greater than `limit`, or `null` if none.",
      'function firstAbove(nums, limit) {\n  return null;\n}\n\nconsole.log(firstAbove([3, 8, 12, 5], 7), firstAbove([1, 2], 5));',
      "8 null",
      ["Inside `for (const n of nums)`, check `if (n > limit) return n;`."],
      'function firstAbove(nums, limit) {\n  for (const n of nums) {\n    if (n > limit) return n;\n  }\n  return null;\n}\n\nconsole.log(firstAbove([3, 8, 12, 5], 7), firstAbove([1, 2], 5));',
      "Unlike `forEach`, `for...of` returns from the enclosing function immediately on the first match.",
      {
        starter: 'export function firstAbove(nums, limit) {\n  return null;\n}',
        packCode: 'export function firstAbove(nums, limit) {\n  for (const n of nums) {\n    if (n > limit) return n;\n  }\n  return null;\n}',
        tests: 'assert.equal(ex.firstAbove([3, 8, 12, 5], 7), 8);\nassert.equal(ex.firstAbove([1, 2], 5), null);',
      },
    ),
  ],
  takeaways: [
    "Use `for...of` for iterables (`Array`, `String`, `Set`, `Map`) and `Object.entries()`/`Object.values()` for plain objects.",
    "Avoid `for...in` on arrays and avoid `forEach` when you need `break` or early `return`.",
  ],
  next: { id: "m07-break-continue-nested", connection: "Next, master break, continue, labeled loops, and nested 2D patterns." },
  references: [
    { title: "MDN: for...of", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...of", note: "Iterating iterable objects." },
  ],
});
