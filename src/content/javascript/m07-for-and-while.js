// JavaScript course, Module 7, Lesson 24: for, while and do-while loops.
import { lesson, p, ul, t, warn, pack, code, ex } from "./_kit.js";

export default lesson({
  id: "m07-for-and-while",
  n: 24,
  module: 7,
  packTitle: "Module 7: Loops and Iteration",
  title: "for, while and do-while loops",
  subtitle: "Counting loops, condition-first vs post-test, loop variable scope and off-by-one",
  intro:
    "`for`, `while`, and `do-while` are JavaScript's classic imperative loops. Choosing `let` for the loop counter scopes it safely per iteration, while paying attention to `<` vs `<=` prevents off-by-one bugs.",
  objectives: [
    "Write `for` loops with `let` and predict exact iteration counts",
    "Choose between `while` (zero or more times) and `do-while` (at least once)",
    "Avoid infinite loops and off-by-one index errors",
  ],
  introExtra: [
    pack("m07", "Module 7 practice pack", "Starter functions and Node tests for Module 7."),
  ],
  parts: [
    {
      id: "for-loop",
      short: "for loop",
      title: "Counting with for",
      minutes: 2,
      blocks: [
        p("A `for (init; condition; step)` loop checks `condition` before each pass and runs `step` after each pass. Always declare the counter with `let`, never `var`."),
        code('const nums = [10, 20, 30];\nlet sum = 0;\nfor (let i = 0; i < nums.length; i++) {\n  sum += nums[i];\n}\nconsole.log(sum);', "60", { filename: "for-sum.mjs" }),
      ],
    },
    {
      id: "while-do-while",
      short: "while & do-while",
      title: "while vs do-while",
      minutes: 2,
      blocks: [
        p("Use `while (cond)` when you don't know how many iterations you need up front and the body might run zero times. Use `do { ... } while (cond);` when the body must execute at least once before checking."),
        code('let n = 1;\nwhile (n < 10) n *= 2;\nconsole.log("while:", n);\n\nlet attempts = 0;\ndo {\n  attempts++;\n} while (attempts < 0);\nconsole.log("do-while:", attempts);', "while: 16\ndo-while: 1", { filename: "while-do.mjs" }),
        warn("Off-by-one with <=", "For an array of length `3`, valid indices are `0, 1, 2`. Using `i <= arr.length` reads `arr[3]`, which is `undefined`!"),
      ],
    },
  ],
  mistakes: [
    t("Using `i <= arr.length` instead of `i < arr.length`", "Reads one slot past the end (`undefined`), turning sums into `NaN`."),
    t("Forgetting to update the `while` condition variable", "Leaving out `n++` or `n = Math.trunc(n / 2)` creates an infinite loop."),
  ],
  exercises: [
    ex(
      "predict-while-double", "predict", "Doubling while loop",
      "Decide what this script prints before running it.",
      'let x = 3;\nwhile (x < 20) {\n  x *= 2;\n}\nconsole.log(x);',
      "24",
      ["`x` takes values `3 -> 6 -> 12 -> 24`, then `24 < 20` is `false`."],
      'let x = 3;\nwhile (x < 20) {\n  x *= 2;\n}\nconsole.log(x);',
      "When `x` is `12`, `12 < 20` is true, so `x` doubles to `24` before the loop stops.",
    ),
    ex(
      "predict-do-while", "predict", "Post-test do-while",
      "How many times does the body run when `count` starts at `5`?",
      'let count = 5;\ndo {\n  count++;\n} while (count < 5);\nconsole.log(count);',
      "6",
      ["`do-while` runs the body once before checking `count < 5`."],
      'let count = 5;\ndo {\n  count++;\n} while (count < 5);\nconsole.log(count);',
      "The body increments `count` to `6`, then `6 < 5` is `false` and the loop exits.",
    ),
    ex(
      "fix-off-by-one", "fix", "Fix the off-by-one NaN bug",
      "`sumArray([2, 4, 6])` prints `NaN` because `i <= arr.length` adds `undefined`. Change `<=` to `<`.",
      'function sumArray(arr) {\n  let total = 0;\n  for (let i = 0; i <= arr.length; i++) {\n    total += arr[i];\n  }\n  return total;\n}\nconsole.log(sumArray([2, 4, 6]));',
      "12",
      ["Use `i < arr.length`."],
      'function sumArray(arr) {\n  let total = 0;\n  for (let i = 0; i < arr.length; i++) {\n    total += arr[i];\n  }\n  return total;\n}\nconsole.log(sumArray([2, 4, 6]));',
      "Stopping at `arr.length - 1` (`i < arr.length`) avoids adding `undefined` (`12 + undefined = NaN`).",
    ),
    ex(
      "complete-reverse-loop", "complete", "Count down cleanly",
      "Replace `___` so the loop pushes `3, 2, 1` into `out`.",
      'const out = [];\nfor (let i = 3; i >= 1; ___) {\n  out.push(i);\n}\nconsole.log(out.join(","));',
      "3,2,1",
      ["Decrement `i` with `i--`."],
      'const out = [];\nfor (let i = 3; i >= 1; i--) {\n  out.push(i);\n}\nconsole.log(out.join(","));',
      "Using `i--` steps downward from `3` to `1`.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-repeat-char", "build", "Build a string with a for loop",
      "Write `repeatText(text, times)` using a `for` loop (returning `\"\"` when `times <= 0`).",
      'function repeatText(text, times) {\n  return "";\n}\n\nconsole.log(repeatText("ab", 3), repeatText("ab", 0) === "");',
      "ababab true",
      ["Initialize `let out = \"\";` and append `out += text;` `times` times."],
      'function repeatText(text, times) {\n  let out = "";\n  for (let i = 0; i < times; i++) {\n    out += text;\n  }\n  return out;\n}\n\nconsole.log(repeatText("ab", 3), repeatText("ab", 0) === "");',
      "When `times <= 0`, `0 < times` is immediately `false` and `\"\"` is returned.",
      {
        starter: 'export function repeatText(text, times) {\n  return "";\n}',
        packCode: 'export function repeatText(text, times) {\n  let out = "";\n  for (let i = 0; i < times; i++) {\n    out += text;\n  }\n  return out;\n}',
        tests: 'assert.equal(ex.repeatText("ab", 3), "ababab");\nassert.equal(ex.repeatText("ab", 0), "");\nassert.equal(ex.repeatText("x", -2), "");',
      },
    ),
    ex(
      "challenge-digit-sum", "challenge", "Sum the digits of a non-negative integer",
      "Write `digitSum(n)` using a `while (n > 0)` loop with `n % 10` and `Math.trunc(n / 10)` so `digitSum(482)` returns `14`.",
      'function digitSum(n) {\n  return 0;\n}\n\nconsole.log(digitSum(482), digitSum(0));',
      "14 0",
      ["While `n > 0`, add `n % 10` to `sum`, then set `n = Math.trunc(n / 10)`."],
      'function digitSum(n) {\n  let sum = 0;\n  while (n > 0) {\n    sum += n % 10;\n    n = Math.trunc(n / 10);\n  }\n  return sum;\n}\n\nconsole.log(digitSum(482), digitSum(0));',
      "Dividing by 10 with `Math.trunc` peels off one decimal digit per iteration.",
      {
        starter: 'export function digitSum(n) {\n  return 0;\n}',
        packCode: 'export function digitSum(n) {\n  let sum = 0;\n  while (n > 0) {\n    sum += n % 10;\n    n = Math.trunc(n / 10);\n  }\n  return sum;\n}',
        tests: 'assert.equal(ex.digitSum(482), 14);\nassert.equal(ex.digitSum(0), 0);\nassert.equal(ex.digitSum(909), 18);',
      },
    ),
  ],
  takeaways: [
    "Always use `let` for `for` loop counters and `i < arr.length` for 0-based array bounds.",
    "Use `while` for zero-or-more iterations and `do-while` when the body must run at least once.",
  ],
  next: { id: "m07-for-of-and-for-in", connection: "Next, compare for...of, for...in, and Array.forEach." },
  references: [
    { title: "MDN: Loops and iteration", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Loops_and_iteration", note: "for, while and do-while." },
  ],
});
