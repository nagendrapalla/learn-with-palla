// JavaScript course, Module 4, Lesson 14: Arithmetic and assignment operators.
import { lesson, p, ul, t, note, pack, code, ex } from "./_kit.js";

export default lesson({
  id: "m04-arithmetic-assignment",
  n: 14,
  module: 4,
  packTitle: "Module 4: Operators and Expressions",
  title: "Arithmetic and assignment operators",
  subtitle: "Division behaviour, unary operators, compound assignment and string +",
  intro:
    "Because JavaScript uses floating-point numbers by default, `5 / 2` evaluates to `2.5`, not `2`. Meanwhile, `+` does double duty as numeric addition and string concatenation.",
  objectives: [
    "Predict division (`/`), remainder (`%`), and exponentiation (`**`) results",
    "Distinguish prefix (`++x`) from postfix (`x++`) and unary `+` conversion",
    "Avoid the `+` string concatenation trap when mixing strings and numbers",
  ],
  introExtra: [
    pack("m04", "Module 4 practice pack", "Starter functions and Node tests for Module 4."),
  ],
  parts: [
    {
      id: "arithmetic",
      short: "Arithmetic",
      title: "Arithmetic, remainder and exponentiation",
      minutes: 3,
      blocks: [
        p("JavaScript supports `+`, `-`, `*`, `/` (always floating-point unless `BigInt`), `%` (remainder with the sign of the dividend), and `**` (ES2016 exponentiation). Use `Math.trunc(a / b)` or `Math.floor(a / b)` when you want integer division."),
        code('console.log(5 / 2, Math.trunc(5 / 2));\nconsole.log(-7 % 3, 2 ** 10);', "2.5 2\n-1 1024", { filename: "arithmetic.mjs" }),
      ],
    },
    {
      id: "unary-assignment",
      short: "Unary & assignment",
      title: "Unary operators, ++/-- and string +",
      minutes: 3,
      blocks: [
        p("Prefix `++x` increments first and returns the new value; postfix `x++` returns the old value and then increments. Unary `+x` converts `x` to a number, while binary `+` concatenates if *either* operand is a string:"),
        code('let a = 5;\nconsole.log(a++, ++a);\nconsole.log(+"42" + 8);\nconsole.log("42" + 8);\nlet total = 10;\ntotal *= 3;\nconsole.log(total);', "5 7\n50\n428\n30", { filename: "unary-assign.mjs" }),
        note("Order matters with +", "`1 + 2 + \"3\"` evaluates left-to-right: `(1 + 2) + \"3\"` = `\"33\"`, whereas `\"1\" + 2 + 3` is `\"123\"`!"),
      ],
    },
  ],
  mistakes: [
    t("Expecting `5 / 2` to return `2`", "Unlike Java or C++, `/` performs floating-point division (`2.5`). Use `Math.trunc(5 / 2)` for integer truncation."),
    t("Concatenating instead of adding", "`\"10\" + 5` produces `\"105\"`; convert with `Number(\"10\") + 5` first."),
  ],
  exercises: [
    ex(
      "predict-plus-order", "predict", "Left-to-right + evaluation",
      "Decide what this script prints before running it.",
      'console.log(1 + 2 + "3");\nconsole.log("1" + 2 + 3);',
      "33\n123",
      ["`+` associates left-to-right; once a string appears, subsequent `+` operations concatenate."],
      'console.log(1 + 2 + "3");\nconsole.log("1" + 2 + 3);',
      "`1 + 2` is `3`, then `3 + \"3\"` is `\"33\"`. In the second line, `\"1\" + 2` is `\"12\"`, then `\"12\" + 3` is `\"123\"`.",
    ),
    ex(
      "predict-inc", "predict", "Prefix vs postfix increment",
      "What does `x++ + ++x` print when `x` starts at `3`?",
      'let x = 3;\nconsole.log(x++ + ++x, x);',
      "8 5",
      ["`x++` yields `3` (making `x` 4), then `++x` makes `x` 5 and yields `5`."],
      'let x = 3;\nconsole.log(x++ + ++x, x);',
      "`3 + 5` equals `8`, and `x` ends at `5`.",
    ),
    ex(
      "fix-int-div", "fix", "Integer quotient",
      "`pagesNeeded(25, 10)` should return `2` full pages (`Math.trunc(25 / 10)`), not `2.5`. Fix it.",
      'function fullPages(items, pageSize) {\n  return items / pageSize;\n}\nconsole.log(fullPages(25, 10));',
      "2",
      ["Wrap `items / pageSize` in `Math.trunc(...)`."],
      'function fullPages(items, pageSize) {\n  return Math.trunc(items / pageSize);\n}\nconsole.log(fullPages(25, 10));',
      "`Math.trunc` drops the fractional part without rounding.",
    ),
    ex(
      "complete-power", "complete", "Exponentiation operator",
      "Replace `___` using `**` so `cube(3)` returns `27`.",
      'function cube(n) {\n  return n ___ 3;\n}\nconsole.log(cube(3));',
      "27",
      ["Use the `**` operator."],
      'function cube(n) {\n  return n ** 3;\n}\nconsole.log(cube(3));',
      "`**` raises the left operand to the power of the right operand.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-divmod", "build", "Quotient and remainder",
      "Write `divMod(a, b)` returning `[quotient, remainder]` using `Math.trunc(a / b)` and `a % b`.",
      'function divMod(a, b) {\n  return [0, 0];\n}\n\nconsole.log(divMod(17, 5).join(","));',
      "3,2",
      ["Return `[Math.trunc(a / b), a % b]`."],
      'function divMod(a, b) {\n  return [Math.trunc(a / b), a % b];\n}\n\nconsole.log(divMod(17, 5).join(","));',
      "`Math.trunc(17 / 5)` is `3` and `17 % 5` is `2`.",
      {
        starter: 'export function divMod(a, b) {\n  return [0, 0];\n}',
        packCode: 'export function divMod(a, b) {\n  return [Math.trunc(a / b), a % b];\n}',
        tests: 'assert.deepEqual(ex.divMod(17, 5), [3, 2]);\nassert.deepEqual(ex.divMod(10, 2), [5, 0]);',
      },
    ),
    ex(
      "challenge-wrap-index", "challenge", "Positive modulo wrap",
      "Write `wrapIndex(i, len)` that wraps any integer `i` (including negative numbers like `-1`) into `0 .. len - 1` using `((i % len) + len) % len`.",
      'function wrapIndex(i, len) {\n  return 0;\n}\n\nconsole.log(wrapIndex(-1, 5), wrapIndex(7, 5));',
      "4 2",
      ["Compute `((i % len) + len) % len`."],
      'function wrapIndex(i, len) {\n  return ((i % len) + len) % len;\n}\n\nconsole.log(wrapIndex(-1, 5), wrapIndex(7, 5));',
      "Because `%` in JavaScript preserves the sign of `i`, adding `len` and taking `% len` again gives a true non-negative circular index.",
      {
        starter: 'export function wrapIndex(i, len) {\n  return 0;\n}',
        packCode: 'export function wrapIndex(i, len) {\n  return ((i % len) + len) % len;\n}',
        tests: 'assert.equal(ex.wrapIndex(-1, 5), 4);\nassert.equal(ex.wrapIndex(7, 5), 2);\nassert.equal(ex.wrapIndex(0, 5), 0);',
      },
    ),
  ],
  takeaways: [
    "`/` always performs floating-point division on `number`; use `Math.trunc(a / b)` for integer division.",
    "`+` concatenates if either side is a string, and evaluates left-to-right.",
  ],
  next: { id: "m04-comparison-logical", connection: "Next, compare == vs === and learn how &&, ||, and ?? short-circuit." },
  references: [
    { title: "MDN: Expressions and operators", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Expressions_and_operators", note: "Arithmetic, assignment and unary operators." },
  ],
});
