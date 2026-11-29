// JavaScript course, Module 8, Lesson 30: Function scope, purity and recursion.
import { lesson, p, ul, t, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m08-scope-and-recursion",
  n: 30,
  module: 8,
  title: "Function scope, purity and recursion",
  subtitle: "Local scope, side effects, pure functions, recursive calls and stack overflow",
  intro:
    "Pure functions—functions whose output depends only on their inputs and that change nothing outside—are the easiest code to understand and test. Meanwhile, recursion lets a function solve a problem by breaking it into a smaller instance of itself.",
  objectives: [
    "Distinguish local variables from outer/module state",
    "Identify side effects and write pure functions that don't mutate inputs",
    "Design recursive functions with a base case and recursive step",
  ],
  parts: [
    {
      id: "purity",
      short: "Scope & purity",
      title: "Pure functions vs side effects",
      minutes: 3,
      blocks: [
        p("A **pure function** has two properties: (1) given the same inputs, it always returns the same output; (2) it produces no **side effects** (it does not mutate input arrays/objects, modify outer `let` variables, or log to `console`)."),
        code('// Pure: depends only on arguments, mutates nothing\nconst tax = 0.25;\nfunction addTaxPure(price, rate) {\n  return price * (1 + rate);\n}\nconsole.log(addTaxPure(200, tax));', "250", { filename: "pure-vs-impure.mjs" }),
      ],
    },
    {
      id: "recursion",
      short: "Recursion",
      title: "Recursion and base cases",
      minutes: 3,
      blocks: [
        p("Every recursive function needs two parts: a **base case** that returns directly without recursing, and a **recursive step** that moves strictly closer to the base case."),
        code('function fib(n) {\n  if (n <= 1) return n;\n  return fib(n - 1) + fib(n - 2);\n}\nconsole.log(fib(0), fib(1), fib(6));', "0 1 8", { filename: "recursion.mjs" }),
        note("Deep recursion vs loops", "JavaScript engines generally do not perform Tail Call Optimization (outside Safari/JavaScriptCore). For 100,000+ steps, prefer a `for`/`while` loop so you never overflow the call stack."),
      ],
    },
  ],
  mistakes: [
    { title: "Mutating an array parameter inside a helper", text: "`arr.sort()` mutates `arr` in place! Copy `[...arr].sort(...)` or use `arr.toSorted(...)` (ES2023) to keep helpers pure." },
  ],
  exercises: [
    ex(
      "predict-pure-copy", "predict", "Pure vs mutating sort",
      "Decide what this script prints before running it.",
      'function sortedCopy(nums) {\n  return [...nums].sort((a, b) => a - b);\n}\nconst orig = [3, 1, 2];\nconst sorted = sortedCopy(orig);\nconsole.log(orig.join(","), "|", sorted.join(","));',
      "3,1,2 | 1,2,3",
      ["Spreading `[...nums]` before `.sort()` leaves `orig` untouched."],
      'function sortedCopy(nums) {\n  return [...nums].sort((a, b) => a - b);\n}\nconst orig = [3, 1, 2];\nconst sorted = sortedCopy(orig);\nconsole.log(orig.join(","), "|", sorted.join(","));',
      "`sortedCopy` is pure: it returns a new sorted array without mutating `orig`.",
    ),
    ex(
      "predict-rec-reverse", "predict", "Recursive string reversal",
      "Trace `rev(\"abc\")`.",
      'function rev(s) {\n  if (s.length <= 1) return s;\n  return rev(s.slice(1)) + s[0];\n}\nconsole.log(rev("abc"));',
      "cba",
      ["`rev(\"abc\")` -> `rev(\"bc\") + \"a\"` -> `rev(\"c\") + \"b\" + \"a\"` -> `\"cba\"`."],
      'function rev(s) {\n  if (s.length <= 1) return s;\n  return rev(s.slice(1)) + s[0];\n}\nconsole.log(rev("abc"));',
      "Each call slices off the first character until length `<= 1`, then appends it on the way back.",
    ),
    ex(
      "fix-impure-push", "fix", "Remove the side effect",
      "`withItem(list, item)` currently mutates `list` with `.push(item)`. Make it pure by returning `[...list, item]`.",
      'function withItem(list, item) {\n  list.push(item);\n  return list;\n}\nconst base = [1, 2];\nconst next = withItem(base, 3);\nconsole.log(base.length, next.length);',
      "2 3",
      ["Return `[...list, item]` without calling `list.push`."],
      'function withItem(list, item) {\n  return [...list, item];\n}\nconst base = [1, 2];\nconst next = withItem(base, 3);\nconsole.log(base.length, next.length);',
      "Returning a new array keeps `base` unchanged.",
    ),
    ex(
      "complete-rec-pow", "complete", "Recursive power",
      "Replace `___` so `recPow(base, exp)` computes `base ** exp` recursively for `exp >= 0`.",
      'function recPow(base, exp) {\n  if (exp === 0) return 1;\n  return base * recPow(base, ___);\n}\nconsole.log(recPow(2, 5));',
      "32",
      ["Decrement `exp` by 1: `exp - 1`."],
      'function recPow(base, exp) {\n  if (exp === 0) return 1;\n  return base * recPow(base, exp - 1);\n}\nconsole.log(recPow(2, 5));',
      "`exp - 1` steps toward the base case `exp === 0`.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-count-down-arr", "build", "Recursive range array",
      "Write `countDownArr(n)` recursively: for `n <= 0` return `[]`, otherwise return `[n, ...countDownArr(n - 1)]`.",
      'function countDownArr(n) {\n  return [];\n}\n\nconsole.log(countDownArr(4).join(","));',
      "4,3,2,1",
      ["Base case `if (n <= 0) return [];`, recursive case `return [n, ...countDownArr(n - 1)];`."],
      'function countDownArr(n) {\n  if (n <= 0) return [];\n  return [n, ...countDownArr(n - 1)];\n}\n\nconsole.log(countDownArr(4).join(","));',
      "This builds the array purely without any mutable accumulator.",
      {
        starter: 'export function countDownArr(n) {\n  return [];\n}',
        packCode: 'export function countDownArr(n) {\n  if (n <= 0) return [];\n  return [n, ...countDownArr(n - 1)];\n}',
        tests: 'assert.deepEqual(ex.countDownArr(4), [4, 3, 2, 1]);\nassert.deepEqual(ex.countDownArr(0), []);',
      },
    ),
    ex(
      "challenge-deep-sum", "challenge", "Sum nested arrays recursively",
      "Write `deepSum(arr)` that sums all numbers in arbitrarily nested arrays (e.g. `[1, [2, [3, 4]], 5]` -> `15`).",
      'function deepSum(arr) {\n  return 0;\n}\n\nconsole.log(deepSum([1, [2, [3, 4]], 5]));',
      "15",
      ["Loop `for (const item of arr)`: if `Array.isArray(item)` add `deepSum(item)`, else add `item`."],
      'function deepSum(arr) {\n  let total = 0;\n  for (const item of arr) {\n    total += Array.isArray(item) ? deepSum(item) : item;\n  }\n  return total;\n}\n\nconsole.log(deepSum([1, [2, [3, 4]], 5]));',
      "Recursion is a natural fit for arbitrarily nested trees and nested arrays.",
      {
        starter: 'export function deepSum(arr) {\n  return 0;\n}',
        packCode: 'export function deepSum(arr) {\n  let total = 0;\n  for (const item of arr) {\n    total += Array.isArray(item) ? deepSum(item) : item;\n  }\n  return total;\n}',
        tests: 'assert.equal(ex.deepSum([1, [2, [3, 4]], 5]), 15);\nassert.equal(ex.deepSum([]), 0);\nassert.equal(ex.deepSum([[[]]]), 0);',
      },
    ),
  ],
  takeaways: [
    "Pure functions always return the same output for the same inputs and cause no side effects.",
    "Recursive functions require a base case and progress toward it; use loops for very deep iterations.",
  ],
  next: { id: "m08-review", connection: "Review Module 8 with the FunctionCalc mini project and 15-question quiz." },
  references: [
    { title: "MDN: Recursion", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Glossary/Recursion", note: "Base cases and recursive steps." },
  ],
});
