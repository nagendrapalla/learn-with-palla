// JavaScript course, Module 9, Lesson 34: Spread syntax and array destructuring.
import { lesson, p, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m09-spread-and-destructuring",
  n: 34,
  module: 9,
  title: "Spread syntax and array destructuring",
  subtitle: "Spread in calls and literals, rest in destructuring and default values",
  intro:
    "Spread (`...arr`) unpacks an iterable into function arguments or a new array literal, while array destructuring (`const [first, , third = 0, ...rest] = arr`) extracts positions into variables in one line.",
  objectives: [
    "Combine and copy arrays cleanly with spread (`[...a, ...b]`)",
    "Pass an array of arguments to functions like `Math.max(...nums)`",
    "Destructure arrays with skipping, default values (`=`), and `...rest`",
  ],
  parts: [
    {
      id: "spread",
      short: "Spread syntax",
      title: "Spread in literals and calls",
      minutes: 2,
      blocks: [
        p("Spread (`...`) expands any iterable (arrays, strings, `Set`s) in place—ideal for shallow-copying, merging, or passing arguments to variadic functions:"),
        code('const a = [1, 2];\nconst b = [3, 4];\nconst merged = [0, ...a, ...b];\nconsole.log(merged.join(","), "| max:", Math.max(...merged));', "0,1,2,3,4 | max: 4", { filename: "spread.mjs" }),
      ],
    },
    {
      id: "destructuring",
      short: "Destructuring",
      title: "Array destructuring, defaults and rest",
      minutes: 3,
      blocks: [
        p("Destructuring unpacks elements by position. You can skip slots with `, ,`, supply defaults (`= val`, triggered only on `undefined`), and gather trailing items with `...rest`:"),
        code('const [first, , third = 99, ...rest] = [10, 20];\nconsole.log(first, third, rest.length);\n\nlet x = "left", y = "right";\n[x, y] = [y, x];\nconsole.log(x, y);', "10 99 0\nright left", { filename: "destructuring.mjs" }),
        note("Destructuring swaps without temp", "`[x, y] = [y, x]` swaps two variables in one clean statement."),
      ],
    },
  ],
  mistakes: [
    { title: "Putting `...rest` anywhere except the last position", text: "`const [...head, tail] = arr` is a `SyntaxError`; `...rest` must always be last." },
  ],
  exercises: [
    ex(
      "predict-destructure", "predict", "Skipping and defaults",
      "Decide what this script prints before running it.",
      'const [a, , b = 50, ...rest] = [10, 20, undefined, 40, 50];\nconsole.log(a, b, rest.join(","));',
      "10 50 40,50",
      ["Index 1 (`20`) is skipped; index 2 is `undefined`, so `b` gets default `50`; `rest` gets `[40, 50]`."],
      'const [a, , b = 50, ...rest] = [10, 20, undefined, 40, 50];\nconsole.log(a, b, rest.join(","));',
      "Default values in destructuring trigger on `undefined`, just like default function parameters.",
    ),
    ex(
      "predict-spread-string", "predict", "Spreading a string",
      "What does `[...\"JS!\"]` produce?",
      'const chars = [..."JS!"];\nconsole.log(chars.length, chars[1]);',
      "3 S",
      ["Strings are iterable, so `[...\"JS!\"]` splits into characters."],
      'const chars = [..."JS!"];\nconsole.log(chars.length, chars[1]);',
      "Spreading a string iterates full Unicode code points into an array.",
    ),
    ex(
      "fix-max-call", "fix", "Spread array into Math.max",
      "`Math.max([4, 12, 7])` returns `NaN` because `Math.max` expects separate numbers, not an array. Spread `...nums`.",
      'const nums = [4, 12, 7];\nconsole.log(Math.max(nums));',
      "12",
      ["Write `Math.max(...nums)`."],
      'const nums = [4, 12, 7];\nconsole.log(Math.max(...nums));',
      "`...nums` unpacks `[4, 12, 7]` into `Math.max(4, 12, 7)`.",
    ),
    ex(
      "complete-head-tail", "complete", "Split head and tail",
      "Replace `___` so `head` is `1` and `tail` is `[2, 3]`.",
      'const [head, ___tail] = [1, 2, 3];\nconsole.log(head, tail.join(","));',
      "1 2,3",
      ["Use `...` before `tail`."],
      'const [head, ...tail] = [1, 2, 3];\nconsole.log(head, tail.join(","));',
      "`...tail` collects all remaining elements into an array.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-merge-unique", "build", "Merge two arrays without duplicates",
      "Write `mergeUnique(a, b)` using spread and `Set` (`[...new Set([...a, ...b])]`).",
      'function mergeUnique(a, b) {\n  return [];\n}\n\nconsole.log(mergeUnique([1, 2], [2, 3, 1]).join(","));',
      "1,2,3",
      ["Return `[...new Set([...a, ...b])]`."],
      'function mergeUnique(a, b) {\n  return [...new Set([...a, ...b])];\n}\n\nconsole.log(mergeUnique([1, 2], [2, 3, 1]).join(","));',
      "`Set` deduplicates in insertion order, and `[...set]` converts it back to an `Array`.",
      {
        starter: 'export function mergeUnique(a, b) {\n  return [];\n}',
        packCode: 'export function mergeUnique(a, b) {\n  return [...new Set([...a, ...b])];\n}',
        tests: 'assert.deepEqual(ex.mergeUnique([1, 2], [2, 3, 1]), [1, 2, 3]);\nassert.deepEqual(ex.mergeUnique([], ["a"]), ["a"]);',
      },
    ),
    ex(
      "challenge-head-or-default", "challenge", "Destructure with fallback",
      "Write `firstAndRest([first = \"none\", ...rest])` returning `{ first, rest }`.",
      'function firstAndRest([first = "none", ...rest]) {\n  return {};\n}\n\nconsole.log(JSON.stringify(firstAndRest([])), JSON.stringify(firstAndRest([10, 20, 30])));',
      '{"first":"none","rest":[]} {"first":10,"rest":[20,30]}',
      ["Return `{ first, rest }` directly since the parameter is already destructured."],
      'function firstAndRest([first = "none", ...rest]) {\n  return { first, rest };\n}\n\nconsole.log(JSON.stringify(firstAndRest([])), JSON.stringify(firstAndRest([10, 20, 30])));',
      "Parameter destructuring with defaults and rest works seamlessly in function signatures.",
      {
        starter: 'export function firstAndRest([first = "none", ...rest]) {\n  return {};\n}',
        packCode: 'export function firstAndRest([first = "none", ...rest]) {\n  return { first, rest };\n}',
        tests: 'assert.deepEqual(ex.firstAndRest([]), { first: "none", rest: [] });\nassert.deepEqual(ex.firstAndRest([10, 20, 30]), { first: 10, rest: [20, 30] });',
      },
    ),
  ],
  takeaways: [
    "Spread (`...arr`) shallow-copies and merges iterables or unpacks arguments.",
    "Destructuring (`[a, , b = 0, ...rest]`) extracts positional elements with defaults and trailing rest.",
  ],
  next: { id: "m09-from-and-algorithms", connection: "Next, finish Module 9 with Array.from, Array.of, sorting comparators, and common algorithms." },
  references: [
    { title: "MDN: Destructuring assignment", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring_assignment", note: "Array destructuring patterns." },
  ],
});
