// JavaScript course, Module 3, Lesson 12: Numbers, strings and BigInt.
import { lesson, p, ul, t, note, warn, code, ex } from "./_kit.js";

export default lesson({
  id: "m03-numbers-and-strings",
  n: 12,
  module: 3,
  title: "Numbers, strings and BigInt",
  subtitle: "IEEE 754 double, NaN, Infinity, BigInt, string literals and template literals",
  intro:
    "Unlike languages with separate `int`, `long`, `float`, and `double` types, JavaScript represents all regular numbers as 64-bit IEEE 754 floating-point values (`number`), plus arbitrary-precision integers with `BigInt`.",
  objectives: [
    "Explain why `0.1 + 0.2 !== 0.3` and how `Number.isNaN` differs from global `isNaN`",
    "Use `BigInt` (`123n`) for integers larger than `Number.MAX_SAFE_INTEGER`",
    "Write single/double-quoted strings, escape sequences, and template literals",
  ],
  parts: [
    {
      id: "ieee-754",
      short: "Numbers & NaN",
      title: "IEEE 754 numbers, NaN and Infinity",
      minutes: 3,
      blocks: [
        p("Every JavaScript `number` is a 64-bit IEEE 754 double-precision float. Integers are exact up to `Number.MAX_SAFE_INTEGER` (`9007199254740991`, or $2^{53} - 1$), while binary fractions like `0.1` and `0.2` have tiny rounding errors:"),
        code('console.log(0.1 + 0.2 === 0.3);\nconsole.log(1 / 0, -1 / 0);\nconsole.log(Number("abc"), Number.isNaN(Number("abc")));\nconsole.log(NaN === NaN);', "false\nInfinity -Infinity\nNaN true\nfalse", { filename: "numbers.mjs" }),
        warn("NaN is never equal to itself", "Always test for `NaN` with `Number.isNaN(x)`—never `x === NaN`, which is always `false`!"),
      ],
    },
    {
      id: "bigint-strings",
      short: "BigInt & Strings",
      title: "BigInt and String literals",
      minutes: 3,
      blocks: [
        p("When you need exact integer math beyond $2^{53} - 1$ (e.g., 64-bit database IDs or cryptography), append `n` to create a **`BigInt`** (`10n`). Note that you cannot mix `BigInt` and `number` in `+` or `*` without explicit conversion."),
        p("Strings are immutable sequences of UTF-16 code units written with `'...'`, `\"...\"`, or backticks `` `...` `` (template literals, which support multi-line text and `${expr}` interpolation):"),
        code('const big = 9007199254740991n + 2n;\nconsole.log(big.toString());\nconst lang = "JS";\nconsole.log(`Line 1: ${lang}\\nLine 2: ${1 + 2}`);', "9007199254740993\nLine 1: JS\nLine 2: 3", { since: "2020", filename: "bigint-strings.mjs" }),
      ],
    },
  ],
  mistakes: [
    t("Using `x === NaN`", "`NaN === NaN` is `false`; use `Number.isNaN(x)`."),
    t("Mixing `BigInt` and `number` with `+`", "`1n + 2` throws `TypeError: Cannot mix BigInt and other types`; convert explicitly (`1n + BigInt(2)`)."),
  ],
  exercises: [
    ex(
      "predict-nan-eq", "predict", "NaN identity quirk",
      "Decide what this script prints before running it.",
      'const bad = 0 / 0;\nconsole.log(bad === bad, Number.isNaN(bad));',
      "false true",
      ["`0 / 0` produces `NaN`, and `NaN === NaN` is always `false`."],
      'const bad = 0 / 0;\nconsole.log(bad === bad, Number.isNaN(bad));',
      "`NaN` is the only JavaScript value not equal to itself; `Number.isNaN(bad)` returns `true`.",
    ),
    ex(
      "predict-safe-int", "predict", "Precision loss above MAX_SAFE_INTEGER",
      "Compare `number` vs `BigInt` at `2 ** 53`.",
      'console.log(9007199254740992 === 9007199254740993);\nconsole.log(9007199254740992n === 9007199254740993n);',
      "true\nfalse",
      ["IEEE 754 `number` loses 1-unit precision above $2^{53} - 1$; `BigInt` stays exact."],
      'console.log(9007199254740992 === 9007199254740993);\nconsole.log(9007199254740992n === 9007199254740993n);',
      "`BigInt` preserves arbitrary integer precision where `number` rounds.",
    ),
    ex(
      "fix-bigint-mix", "fix", "Fix mixing BigInt and number",
      "Adding `10n + 5` throws a `TypeError`. Convert `5` to `BigInt` so it prints `15`.",
      'console.log((10n + 5).toString());',
      "15",
      ["Use `5n` or `BigInt(5)`."],
      'console.log((10n + 5n).toString());',
      "`BigInt` arithmetic requires both operands to be `BigInt`.",
      { verify: false, reason: "Starter code throws TypeError on purpose." },
    ),
    ex(
      "complete-template", "complete", "Multi-line template literal",
      "Replace `___` so `greetCard(name)` returns `\"Hi Asha!\"` using template interpolation.",
      'function greetCard(name) {\n  return `Hi ${___}!`;\n}\nconsole.log(greetCard("Asha"));',
      "Hi Asha!",
      ["Put `name` inside `${...}`."],
      'function greetCard(name) {\n  return `Hi ${name}!`;\n}\nconsole.log(greetCard("Asha"));',
      "Template literals evaluate any expression inside `${...}`.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-nearly-equal", "build", "Compare floats safely",
      "Write `nearlyEqual(a, b, eps = 1e-9)` returning `Math.abs(a - b) < eps` so `nearlyEqual(0.1 + 0.2, 0.3)` returns `true`.",
      'function nearlyEqual(a, b, eps = 1e-9) {\n  return false;\n}\n\nconsole.log(nearlyEqual(0.1 + 0.2, 0.3));',
      "true",
      ["Return `Math.abs(a - b) < eps`."],
      'function nearlyEqual(a, b, eps = 1e-9) {\n  return Math.abs(a - b) < eps;\n}\n\nconsole.log(nearlyEqual(0.1 + 0.2, 0.3));',
      "Comparing the absolute difference against a small epsilon avoids binary floating-point rounding traps.",
      {
        starter: 'export function nearlyEqual(a, b, eps = 1e-9) {\n  return false;\n}',
        packCode: 'export function nearlyEqual(a, b, eps = 1e-9) {\n  return Math.abs(a - b) < eps;\n}',
        tests: 'assert.equal(ex.nearlyEqual(0.1 + 0.2, 0.3), true);\nassert.equal(ex.nearlyEqual(1, 2), false);',
      },
    ),
    ex(
      "challenge-cents", "challenge", "Exact money math in cents",
      "Write `addDollars(a, b)` that avoids float error by converting to integer cents (`Math.round(x * 100)`), adding, and dividing by `100`.",
      'function addDollars(a, b) {\n  return 0;\n}\n\nconsole.log(addDollars(0.1, 0.2));',
      "0.3",
      ["Compute `(Math.round(a * 100) + Math.round(b * 100)) / 100`."],
      'function addDollars(a, b) {\n  return (Math.round(a * 100) + Math.round(b * 100)) / 100;\n}\n\nconsole.log(addDollars(0.1, 0.2));',
      "Working in integer cents keeps currency addition exact.",
      {
        starter: 'export function addDollars(a, b) {\n  return 0;\n}',
        packCode: 'export function addDollars(a, b) {\n  return (Math.round(a * 100) + Math.round(b * 100)) / 100;\n}',
        tests: 'assert.equal(ex.addDollars(0.1, 0.2), 0.3);\nassert.equal(ex.addDollars(1.99, 0.01), 2);',
      },
    ),
  ],
  takeaways: [
    "All regular JS numbers are 64-bit IEEE 754 floats; use `Number.isNaN(x)` to detect `NaN`.",
    "Use `BigInt` (`123n`) for exact integers beyond `Number.MAX_SAFE_INTEGER` ($2^{53} - 1$).",
  ],
  next: { id: "m03-reference-types", connection: "Next, see how objects and arrays behave as reference values and how dynamic typing works." },
  references: [
    { title: "MDN: BigInt", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt", note: "Arbitrary-precision integers in JavaScript." },
  ],
});
