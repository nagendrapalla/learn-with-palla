// JavaScript course, Module 9 interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m09-interview",
  module: 9,
  title: "Module 9 interview questions",
  about: "arrays, mutating vs non-mutating methods, map/filter/reduce and destructuring",
  basic: [
    a("Which array methods mutate the array in place vs return a new array?", "basic", [
      "`push`, `pop`, `shift`, `unshift`, `splice`, `sort`, `reverse`, and `fill` mutate in place. `slice`, `concat`, `map`, `filter`, `flat`, `flatMap`, and ES2023 `toSorted`/`toReversed`/`toSpliced`/`with` return new arrays.",
    ]),
    a("Why does `[10, 2, 1].sort()` return `[1, 10, 2]`?", "basic", [
      "By default, `Array.prototype.sort()` converts elements to strings and sorts in UTF-16 code unit order. Pass `(a, b) => a - b` for numeric sorting.",
    ]),
    a("What is the difference between `slice()` and `splice()`?", "basic", [
      "`slice(start, end)` is non-mutating and copies a sub-range. `splice(start, deleteCount, ...items)` mutates the array in place by removing/inserting elements and returns the removed elements.",
    ]),
    a("How do `find()` and `filter()` differ?", "basic", [
      "`filter` returns a new array of ALL matching elements (or `[]`). `find` stops at the FIRST matching element and returns it (or `undefined`).",
    ]),
  ],
  intermediate: [
    a("Why should you always pass an `initialValue` to `reduce()`?", "intermediate", [
      "If the array is empty and no `initialValue` is given, `reduce` throws `TypeError: Reduce of empty array with no initial value`. Passing `0` or `{}` also makes the accumulator type consistent.",
    ], code('console.log([].reduce((a, b) => a + b, 0));', "0")),
    a("What is the difference between `includes(val)` and `indexOf(val) !== -1`?", "intermediate", [
      "`includes` uses SameValueZero equality, so `[NaN].includes(NaN)` is `true`, whereas `[NaN].indexOf(NaN)` uses `===` and returns `-1`.",
    ]),
    a("What does `[].every(fn)` return, and why?", "intermediate", [
      "It returns `true` (vacuous truth: no element failed the predicate). Always check `arr.length > 0` first if an empty array should be rejected.",
    ]),
    a("Why does `new Array(3).map(() => 1)` not produce `[1, 1, 1]`?", "intermediate", [
      "`new Array(3)` creates a sparse array with 3 empty slots, and `map`/`forEach`/`filter` skip empty slots. Use `Array.from({ length: 3 }, () => 1)` instead.",
    ]),
    a("How do `Array.of(3)` and `new Array(3)` differ?", "intermediate", [
      "`new Array(3)` creates an empty sparse array of length 3; `Array.of(3)` creates `[3]` regardless of how many arguments are passed.",
    ]),
  ],
  advanced: [
    a("How do you implement a multi-key sort in JavaScript without mutating the input?", "advanced", [
      "Use `arr.toSorted((a, b) => primaryDiff || secondaryDiff)`, for example `b.score - a.score || a.name.localeCompare(b.name)`.",
    ]),
    a("Why shouldn't you use `delete arr[i]` to remove an element from an array?", "advanced", [
      "`delete arr[i]` leaves a sparse empty hole at index `i` without updating `arr.length` or shifting elements. Use `arr.splice(i, 1)` (in-place) or `arr.toSpliced(i, 1)` / `arr.filter(...)` (copying).",
    ]),
    a("When is `flatMap(fn)` better than `.filter().map()` or `.map().flat()`?", "advanced", [
      "`flatMap` can filter and map (or expand 1-to-many) in a single pass with one intermediate array allocation instead of two.",
    ]),
    a("How does `[...arr]` behave on nested objects inside `arr`?", "advanced", [
      "Spread performs a shallow copy: top-level slots are copied into a new array, while object elements still share references to the original objects. Use `structuredClone(arr)` when deep isolation is needed.",
    ]),
  ],
  takeaways: [
    "Know mutating vs copying methods, `reduce` initialValue, sparse holes, and `includes` vs `indexOf` on `NaN`.",
  ],
  next: { id: "m10-overview", connection: "Continue to Module 10 to master JavaScript objects, destructuring, descriptors, and JSON." },
});
