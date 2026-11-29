// JavaScript course, Module 9, Lesson 31: Array basics and mutating methods.
import { lesson, p, ul, t, warn, pack, code, ex } from "./_kit.js";

export default lesson({
  id: "m09-basics-and-mutating",
  n: 31,
  module: 9,
  packTitle: "Module 9: Arrays",
  title: "Array basics and mutating methods",
  subtitle: "Literals, length, push, pop, shift, unshift, splice, sort, fill and reverse",
  intro:
    "Arrays in JavaScript are ordered, dynamically sized lists. Several classic array methods mutate the array **in place**, which is fast when intentional—and a common source of bugs when forgotten.",
  objectives: [
    "Add and remove elements from both ends with `push`/`pop` and `unshift`/`shift`",
    "Insert, remove, or replace elements at any index with `splice(start, deleteCount, ...items)`",
    "Explain why `arr.sort()` mutates in place and sorts numbers as strings without a comparator",
  ],
  introExtra: [
    pack("m09", "Module 9 practice pack", "Starter functions and Node tests for Module 9."),
  ],
  parts: [
    {
      id: "ends-and-length",
      short: "Basics & ends",
      title: "Indexing, length, push/pop and shift/unshift",
      minutes: 3,
      blocks: [
        p("`push` and `pop` add/remove at the **end** in O(1) time. `unshift` and `shift` add/remove at the **front** (shifting every remaining index). For reading from the end without mutating, ES2022 added `arr.at(-1)`."),
        code('const q = ["a", "b"];\nq.push("c");\nconst first = q.shift();\nconsole.log(first, q.at(-1), q.length);', "a c 2", { since: "2022", filename: "array-ends.mjs" }),
      ],
    },
    {
      id: "splice-sort-reverse",
      short: "splice, sort, reverse",
      title: "In-place mutation: splice, sort, reverse and fill",
      minutes: 3,
      blocks: [
        p("`splice(start, deleteCount, ...items)` modifies the array at `start` and returns an array of removed items. `sort()` and `reverse()` also mutate the original array—and `sort()` converts elements to strings by default (`[10, 2].sort()` -> `[10, 2]` because `\"10\" < \"2\"`)!"),
        code('const nums = [10, 2, 30];\nnums.sort((a, b) => a - b);\nconsole.log(nums.join(","));\n\nconst letters = ["a", "b", "c", "d"];\nconst removed = letters.splice(1, 2, "X");\nconsole.log(removed.join(","), "|", letters.join(","));', "2,10,30\nb,c | a,X,d", { filename: "splice-sort.mjs" }),
        warn("Default sort() sorts strings", "Always pass `(a, b) => a - b` when sorting numbers, or use ES2023 `toSorted((a, b) => a - b)` to avoid mutating the original array."),
      ],
    },
  ],
  mistakes: [
    t("Using `delete arr[1]` to remove an element", "`delete` leaves an `empty` sparse hole (`undefined`) without shrinking `arr.length`. Use `arr.splice(1, 1)` or `arr.filter(...)`."),
    t("Calling `nums.sort()` on numbers without a comparator", "`[10, 2, 1].sort()` produces `[1, 10, 2]` because `\"10\" < \"2\"` alphabetically."),
  ],
  exercises: [
    ex(
      "predict-default-sort", "predict", "Default .sort() trap",
      "Decide what this script prints before running it.",
      'const a = [20, 3, 100];\na.sort();\nconsole.log(a.join(","));',
      "100,20,3",
      ["Without a comparator, `.sort()` compares UTF-16 strings: `\"100\" < \"20\" < \"3\"`."],
      'const a = [20, 3, 100];\na.sort();\nconsole.log(a.join(","));',
      "Lexicographical sorting puts `\"100\"` before `\"20\"` and `\"3\"`.",
    ),
    ex(
      "predict-splice-return", "predict", "What splice() returns",
      "What do `removed` and `items` contain after `splice`?",
      'const items = [10, 20, 30, 40];\nconst removed = items.splice(1, 2, 99);\nconsole.log(removed.join(","), "|", items.join(","));',
      "20,30 | 10,99,40",
      ["`splice(1, 2, 99)` removes 2 elements starting at index 1 (`20, 30`) and inserts `99`."],
      'const items = [10, 20, 30, 40];\nconst removed = items.splice(1, 2, 99);\nconsole.log(removed.join(","), "|", items.join(","));',
      "`splice` returns the removed elements and mutates `items` in place.",
    ),
    ex(
      "fix-numeric-sort", "fix", "Sort numbers ascending",
      "Add a comparator `(a, b) => a - b` so `[10, 2, 30, 5]` sorts numerically.",
      'const nums = [10, 2, 30, 5];\nnums.sort();\nconsole.log(nums.join(","));',
      "2,5,10,30",
      ["Pass `(a, b) => a - b` to `nums.sort(...)`."],
      'const nums = [10, 2, 30, 5];\nnums.sort((a, b) => a - b);\nconsole.log(nums.join(","));',
      "`a - b` returns negative when `a < b`, `0` when equal, and positive when `a > b`.",
    ),
    ex(
      "complete-at-last", "complete", "Read the last element with at()",
      "Replace `___` using `.at(-1)` so it prints `\"c\"`.",
      'const arr = ["a", "b", "c"];\nconsole.log(arr.___);',
      "c",
      ["Call `at(-1)`."],
      'const arr = ["a", "b", "c"];\nconsole.log(arr.at(-1));',
      "`arr.at(-1)` reads from the end of the array cleanly without `arr[arr.length - 1]`.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-remove-at", "build", "Remove an element by index cleanly",
      "Write `removeAtMut(arr, index)` that uses `splice` to remove 1 element at `index` (if `0 <= index < arr.length`) and returns `arr`.",
      'function removeAtMut(arr, index) {\n  return arr;\n}\n\nconsole.log(removeAtMut(["a", "b", "c"], 1).join(","));',
      "a,c",
      ["If `index >= 0 && index < arr.length`, call `arr.splice(index, 1)`."],
      'function removeAtMut(arr, index) {\n  if (index >= 0 && index < arr.length) {\n    arr.splice(index, 1);\n  }\n  return arr;\n}\n\nconsole.log(removeAtMut(["a", "b", "c"], 1).join(","));',
      "Guarding the index prevents `splice(-1, 1)` from removing the last element on negative indices.",
      {
        starter: 'export function removeAtMut(arr, index) {\n  return arr;\n}',
        packCode: 'export function removeAtMut(arr, index) {\n  if (index >= 0 && index < arr.length) {\n    arr.splice(index, 1);\n  }\n  return arr;\n}',
        tests: 'assert.deepEqual(ex.removeAtMut(["a", "b", "c"], 1), ["a", "c"]);\nassert.deepEqual(ex.removeAtMut(["a", "b"], -1), ["a", "b"]);',
      },
    ),
    ex(
      "challenge-rotate-right", "challenge", "Rotate array right in place",
      "Write `rotateRight(arr, k)` that moves the last `k` elements to the front in place (using `pop` and `unshift`, modulo `arr.length`) and returns `arr`.",
      'function rotateRight(arr, k) {\n  return arr;\n}\n\nconsole.log(rotateRight([1, 2, 3, 4, 5], 2).join(","));',
      "4,5,1,2,3",
      ["If `arr.length === 0` return `arr`; loop `k % arr.length` times doing `arr.unshift(arr.pop())`."],
      'function rotateRight(arr, k) {\n  if (arr.length === 0) return arr;\n  const steps = k % arr.length;\n  for (let i = 0; i < steps; i++) {\n    arr.unshift(arr.pop());\n  }\n  return arr;\n}\n\nconsole.log(rotateRight([1, 2, 3, 4, 5], 2).join(","));',
      "Taking `k % arr.length` avoids unnecessary full rotations when `k >= arr.length`.",
      {
        starter: 'export function rotateRight(arr, k) {\n  return arr;\n}',
        packCode: 'export function rotateRight(arr, k) {\n  if (arr.length === 0) return arr;\n  const steps = k % arr.length;\n  for (let i = 0; i < steps; i++) {\n    arr.unshift(arr.pop());\n  }\n  return arr;\n}',
        tests: 'assert.deepEqual(ex.rotateRight([1, 2, 3, 4, 5], 2), [4, 5, 1, 2, 3]);\nassert.deepEqual(ex.rotateRight([], 3), []);',
      },
    ),
  ],
  takeaways: [
    "`push`/`pop`/`shift`/`unshift`/`splice`/`sort`/`reverse` mutate the array in place.",
    "Always supply `(a, b) => a - b` when sorting numbers.",
  ],
  next: { id: "m09-non-mutating", connection: "Next, explore non-mutating array methods (slice, concat, flat, flatMap, toSorted) and searching." },
  references: [
    { title: "MDN: Array", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array", note: "Mutating vs copying array methods." },
  ],
});
