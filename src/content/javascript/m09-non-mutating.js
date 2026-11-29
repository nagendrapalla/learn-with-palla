// JavaScript course, Module 9, Lesson 32: Non-mutating methods and searching.
import { lesson, p, ul, t, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m09-non-mutating",
  n: 32,
  module: 9,
  title: "Non-mutating methods and searching",
  subtitle: "slice, concat, indexOf, includes, find, findIndex, findLast, flat and flatMap",
  intro:
    "Modern JavaScript favors non-mutating array methods that return a new array or search without altering the original. ES2023 even added non-mutating twins (`toSorted`, `toReversed`, `toSpliced`, `with`) and `findLast`.",
  objectives: [
    "Extract sub-arrays with `slice(start, end)` and flatten nested arrays with `flat` / `flatMap`",
    "Search primitives with `includes` / `indexOf` (SameValueZero for `NaN`) and objects with `find` / `findIndex` / `findLast`",
    "Use ES2023 non-mutating methods `toSorted`, `toReversed`, and `with`",
  ],
  parts: [
    {
      id: "slice-flat",
      short: "slice, flat, toSorted",
      title: "Non-mutating copies: slice, concat, flat and toSorted",
      minutes: 3,
      blocks: [
        p("`slice(start, end)` copies elements from `start` up to (not including) `end` without changing the original array. `flat(depth)` flattens nested arrays, and `flatMap(fn)` maps and flattens 1 level in a single pass."),
        code('const nums = [3, 1, 2];\nconst sorted = nums.toSorted((a, b) => a - b);\nconsole.log(nums.join(","), "|", sorted.join(","));\nconsole.log([1, [2, [3]]].flat(2).join(","));\nconsole.log(["a b", "c"].flatMap((s) => s.split(" ")).join(","));', "3,1,2 | 1,2,3\n1,2,3\na,b,c", { since: "2023", filename: "non-mutating.mjs" }),
      ],
    },
    {
      id: "searching",
      short: "Searching",
      title: "includes, indexOf, find, findIndex and findLast",
      minutes: 2,
      blocks: [
        p("`includes(val)` returns a boolean (and even finds `NaN`!), whereas `indexOf(val)` uses `===` and returns `-1` when missing. For objects or predicates, use `find`, `findIndex`, or ES2023 `findLast`."),
        code('const users = [{ id: 1, ok: false }, { id: 2, ok: true }, { id: 3, ok: true }];\nconsole.log([NaN].includes(NaN), [NaN].indexOf(NaN));\nconsole.log(users.find((u) => u.ok)?.id, users.findLast((u) => u.ok)?.id);', "true -1\n2 3", { since: "2023", filename: "searching.mjs" }),
      ],
    },
  ],
  mistakes: [
    t("Confusing `slice(start, end)` with `splice(start, count)`", "`slice` is non-mutating and takes an `end` index; `splice` mutates in place and takes a `deleteCount`."),
  ],
  exercises: [
    ex(
      "predict-slice", "predict", "slice with negative indices",
      "Decide what `arr.slice(1, -1)` prints.",
      'const arr = ["a", "b", "c", "d"];\nconsole.log(arr.slice(1, -1).join(","));\nconsole.log(arr.length);',
      "b,c\n4",
      ["Negative `-1` counts from the end (`arr.length - 1`), and `slice` leaves `arr` unchanged."],
      'const arr = ["a", "b", "c", "d"];\nconsole.log(arr.slice(1, -1).join(","));\nconsole.log(arr.length);',
      "`slice(1, -1)` copies indices `1` and `2`, leaving `arr` untouched at length `4`.",
    ),
    ex(
      "predict-flatmap", "predict", "flatMap one-level flatten",
      "What does `flatMap` produce here?",
      'const res = [1, 2, 3].flatMap((n) => (n % 2 === 0 ? [n, n * 10] : []));\nconsole.log(res.join(","));',
      "2,20",
      ["Returning `[]` drops an item, while `[2, 20]` expands it—combining filter + map in one pass."],
      'const res = [1, 2, 3].flatMap((n) => (n % 2 === 0 ? [n, n * 10] : []));\nconsole.log(res.join(","));',
      "`flatMap` flattens each returned array by one level.",
    ),
    ex(
      "fix-find-missing", "fix", "Handle missing find() result",
      "`getUserName(users, 99)` crashes when `find` returns `undefined`. Use optional chaining `?.name ?? \"Unknown\"`.",
      'const users = [{ id: 1, name: "Asha" }];\nfunction getUserName(list, id) {\n  return list.find((u) => u.id === id).name;\n}\nconsole.log(getUserName(users, 99));',
      "Unknown",
      ["Use `list.find((u) => u.id === id)?.name ?? \"Unknown\"`."],
      'const users = [{ id: 1, name: "Asha" }];\nfunction getUserName(list, id) {\n  return list.find((u) => u.id === id)?.name ?? "Unknown";\n}\nconsole.log(getUserName(users, 99));',
      "`find()` returns `undefined` when no element matches, so `?.` prevents a `TypeError`.",
      { verify: false, reason: "Starter code throws TypeError on purpose." },
    ),
    ex(
      "complete-tosorted", "complete", "Non-mutating sort",
      "Replace `___` so `orig` stays `[3, 1, 2]` while `sorted` is `[1, 2, 3]`.",
      'const orig = [3, 1, 2];\nconst sorted = orig.___((a, b) => a - b);\nconsole.log(orig.join(","), "|", sorted.join(","));',
      "3,1,2 | 1,2,3",
      ["Use `toSorted` (ES2023)."],
      'const orig = [3, 1, 2];\nconst sorted = orig.toSorted((a, b) => a - b);\nconsole.log(orig.join(","), "|", sorted.join(","));',
      "`toSorted` returns a sorted copy without mutating `orig`.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-unique-words", "build", "Split sentences into words",
      "Write `allWords(sentences)` using `flatMap` to split each sentence on `\" \"` (filtering out empty strings if any).",
      'function allWords(sentences) {\n  return [];\n}\n\nconsole.log(allWords(["hi there", "js rocks"]).join(","));',
      "hi,there,js,rocks",
      ["Use `sentences.flatMap((s) => s.split(\" \").filter(Boolean))`."],
      'function allWords(sentences) {\n  return sentences.flatMap((s) => s.split(" ").filter(Boolean));\n}\n\nconsole.log(allWords(["hi there", "js rocks"]).join(","));',
      "`flatMap` maps each sentence to its word array and flattens them into one list.",
      {
        starter: 'export function allWords(sentences) {\n  return [];\n}',
        packCode: 'export function allWords(sentences) {\n  return sentences.flatMap((s) => s.split(" ").filter(Boolean));\n}',
        tests: 'assert.deepEqual(ex.allWords(["hi there", "js rocks"]), ["hi", "there", "js", "rocks"]);\nassert.deepEqual(ex.allWords([""]), []);',
      },
    ),
    ex(
      "challenge-replace-at", "challenge", "Immutable element replacement",
      "Write `replaceAt(arr, index, value)` using `arr.with(index, value)` (or `slice`) without mutating `arr`.",
      'function replaceAt(arr, index, value) {\n  return arr;\n}\n\nconst a = [10, 20, 30];\nconst b = replaceAt(a, 1, 99);\nconsole.log(a.join(","), "|", b.join(","));',
      "10,20,30 | 10,99,30",
      ["Return `arr.with(index, value)`."],
      'function replaceAt(arr, index, value) {\n  return arr.with(index, value);\n}\n\nconst a = [10, 20, 30];\nconst b = replaceAt(a, 1, 99);\nconsole.log(a.join(","), "|", b.join(","));',
      "ES2023 `Array.prototype.with(index, value)` returns a copy with one element replaced.",
      {
        starter: 'export function replaceAt(arr, index, value) {\n  return arr;\n}',
        packCode: 'export function replaceAt(arr, index, value) {\n  return arr.with(index, value);\n}',
        tests: 'const a = [10, 20, 30];\nconst b = ex.replaceAt(a, 1, 99);\nassert.deepEqual(a, [10, 20, 30]);\nassert.deepEqual(b, [10, 99, 30]);',
      },
    ),
  ],
  takeaways: [
    "`slice`, `concat`, `flat`, `flatMap`, `toSorted`, `toReversed`, and `with` never mutate the source array.",
    "`includes` finds `NaN`; `find`/`findLast` search by predicate.",
  ],
  next: { id: "m09-iteration-methods", connection: "Next, transform, filter, and aggregate arrays with map, filter, reduce, some, and every." },
  references: [
    { title: "MDN: Array.prototype.toSorted()", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/toSorted", note: "ES2023 copying array methods." },
  ],
});
