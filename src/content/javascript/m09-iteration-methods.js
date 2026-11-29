// JavaScript course, Module 9, Lesson 33: Iteration methods: map, filter and reduce.
import { lesson, p, ul, t, warn, code, ex } from "./_kit.js";

export default lesson({
  id: "m09-iteration-methods",
  n: 33,
  module: 9,
  title: "Iteration methods: map, filter and reduce",
  subtitle: "Transforming, filtering and reducing arrays; some, every, entries and keys",
  intro:
    "`map`, `filter`, `reduce`, `some`, and `every` let you express array transformations declaratively without manual index loops or temporary mutable arrays.",
  objectives: [
    "Transform elements 1-to-1 with `map` and keep subsets with `filter`",
    "Accumulate a single value (sum, count, lookup map) with `reduce(fn, initialValue)`",
    "Test conditions with `some` (at least one) and `every` (all, vacuously true on `[]`)",
  ],
  parts: [
    {
      id: "map-filter",
      short: "map & filter",
      title: "Transforming and filtering pipelines",
      minutes: 3,
      blocks: [
        p("`map(fn)` always returns a new array of the **exact same length**; `filter(pred)` returns a new array containing only elements where `pred(el)` is truthy. Chaining them reads top-to-bottom:"),
        code('const orders = [\n  { item: "Tea", price: 3, paid: true },\n  { item: "Cake", price: 6, paid: false },\n  { item: "Coffee", price: 4, paid: true },\n];\nconst paidItems = orders.filter((o) => o.paid).map((o) => o.item);\nconsole.log(paidItems.join(","));', "Tea,Coffee", { filename: "map-filter.mjs" }),
      ],
    },
    {
      id: "reduce-some-every",
      short: "reduce, some, every",
      title: "Accumulating with reduce and testing with some/every",
      minutes: 3,
      blocks: [
        p("`reduce((acc, item) => nextAcc, initialValue)` folds an array into a single number, object, or `Map`. Always pass `initialValue` so empty arrays don't throw `TypeError: Reduce of empty array with no initial value`!"),
        code('const prices = [3, 6, 4];\nconst total = prices.reduce((sum, p) => sum + p, 0);\nconsole.log(total, prices.some((p) => p > 5), prices.every((p) => p > 0));', "13 true true", { filename: "reduce-some-every.mjs" }),
        warn("Vacuous truth on [].every()", "`[].every(fn)` returns `true` and `[].some(fn)` returns `false`! Guard `arr.length > 0` if an empty array should fail."),
      ],
    },
  ],
  mistakes: [
    t("Omitting `initialValue` in `arr.reduce(fn)`", "Calling `[].reduce((a, b) => a + b)` with no initial value throws a `TypeError`."),
    t("Using `map` just for side effects", "If you don't use the returned array, use `for...of` instead of `map`."),
  ],
  exercises: [
    ex(
      "predict-vacuous", "predict", "some and every on an empty array",
      "Decide what `[].every(...)` and `[].some(...)` print.",
      'console.log([].every((n) => n > 0), [].some((n) => n > 0));',
      "true false",
      ["`every` on an empty array is vacuously `true`; `some` is `false`."],
      'console.log([].every((n) => n > 0), [].some((n) => n > 0));',
      "No element violated `every`, so `every` returns `true`; no element satisfied `some`, so `some` returns `false`.",
    ),
    ex(
      "predict-reduce-obj", "predict", "Counting frequencies with reduce",
      "What does `counts` hold after reducing `[\"a\", \"b\", \"a\"]`?",
      'const counts = ["a", "b", "a"].reduce((acc, ch) => {\n  acc[ch] = (acc[ch] ?? 0) + 1;\n  return acc;\n}, {});\nconsole.log(JSON.stringify(counts));',
      '{"a":2,"b":1}',
      ["Remember to `return acc` at the end of each `reduce` callback."],
      'const counts = ["a", "b", "a"].reduce((acc, ch) => {\n  acc[ch] = (acc[ch] ?? 0) + 1;\n  return acc;\n}, {});\nconsole.log(JSON.stringify(counts));',
      "`reduce` accumulates character counts into `{}` starting from `{}`.",
    ),
    ex(
      "fix-reduce-initial", "fix", "Prevent TypeError on empty reduce",
      "`totalPrice([])` throws `TypeError: Reduce of empty array with no initial value`. Pass `0` as the second argument to `reduce`.",
      'function totalPrice(prices) {\n  return prices.reduce((a, b) => a + b);\n}\nconsole.log(totalPrice([]));',
      "0",
      ["Add `, 0` as the second argument to `reduce(...)`."],
      'function totalPrice(prices) {\n  return prices.reduce((a, b) => a + b, 0);\n}\nconsole.log(totalPrice([]));',
      "Providing `0` as `initialValue` makes `reduce` return `0` safely on empty arrays.",
      { verify: false, reason: "Starter code throws TypeError on purpose." },
    ),
    ex(
      "complete-filter-map", "complete", "Filter then map",
      "Replace `___` so `upperLongNames` returns `[\"ASHA\", \"PRIYA\"]` (names with length >= 4).",
      'const names = ["Asha", "Bo", "Priya"];\nconst res = names.filter((n) => n.length >= ___).map((n) => n.toUpperCase());\nconsole.log(res.join(","));',
      "ASHA,PRIYA",
      ["Filter with `n.length >= 4`."],
      'const names = ["Asha", "Bo", "Priya"];\nconst res = names.filter((n) => n.length >= 4).map((n) => n.toUpperCase());\nconsole.log(res.join(","));',
      "`filter` keeps strings of length 4+, then `map` uppercases them.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-paid-total", "build", "Pipeline with filter and reduce",
      "Write `paidTotal(orders)` that sums `o.amount` for all orders where `o.paid === true`.",
      'function paidTotal(orders) {\n  return 0;\n}\n\nconsole.log(paidTotal([{ amount: 10, paid: true }, { amount: 5, paid: false }, { amount: 20, paid: true }]));',
      "30",
      ["Chain `.filter((o) => o.paid).reduce((sum, o) => sum + o.amount, 0)`."],
      'function paidTotal(orders) {\n  return orders.filter((o) => o.paid).reduce((sum, o) => sum + o.amount, 0);\n}\n\nconsole.log(paidTotal([{ amount: 10, paid: true }, { amount: 5, paid: false }, { amount: 20, paid: true }]));',
      "`filter` narrows to paid orders and `reduce` sums their amounts from `0`.",
      {
        starter: 'export function paidTotal(orders) {\n  return 0;\n}',
        packCode: 'export function paidTotal(orders) {\n  return orders.filter((o) => o.paid).reduce((sum, o) => sum + o.amount, 0);\n}',
        tests: 'assert.equal(ex.paidTotal([{ amount: 10, paid: true }, { amount: 5, paid: false }, { amount: 20, paid: true }]), 30);\nassert.equal(ex.paidTotal([]), 0);',
      },
    ),
    ex(
      "challenge-all-positive", "challenge", "Non-empty and all positive",
      "Write `allPositive(nums)` returning `true` only if `nums.length > 0` AND every element is `> 0`.",
      'function allPositive(nums) {\n  return false;\n}\n\nconsole.log(allPositive([]), allPositive([1, 2]), allPositive([1, -1]));',
      "false true false",
      ["Return `nums.length > 0 && nums.every((n) => n > 0)`."],
      'function allPositive(nums) {\n  return nums.length > 0 && nums.every((n) => n > 0);\n}\n\nconsole.log(allPositive([]), allPositive([1, 2]), allPositive([1, -1]));',
      "Checking `nums.length > 0` avoids vacuous truth on `[]`.",
      {
        starter: 'export function allPositive(nums) {\n  return false;\n}',
        packCode: 'export function allPositive(nums) {\n  return nums.length > 0 && nums.every((n) => n > 0);\n}',
        tests: 'assert.equal(ex.allPositive([]), false);\nassert.equal(ex.allPositive([1, 2, 3]), true);\nassert.equal(ex.allPositive([1, 0, 3]), false);',
      },
    ),
  ],
  takeaways: [
    "`map` transforms 1-to-1, `filter` keeps matching items, `reduce` folds with an `initialValue`.",
    "`[].every(...)` is `true`; check `arr.length > 0` if empty arrays should return `false`.",
  ],
  next: { id: "m09-spread-and-destructuring", connection: "Next, master spread syntax (...) and array destructuring." },
  references: [
    { title: "MDN: Array.prototype.reduce()", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce", note: "Accumulator and initialValue." },
  ],
});
