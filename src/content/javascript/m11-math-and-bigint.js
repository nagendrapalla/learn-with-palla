// JavaScript course, Module 11, Lesson 44: Math object, BigInt and Intl.
import { lesson, p, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m11-math-and-bigint",
  n: 44,
  module: 11,
  title: "Math object, BigInt and Intl",
  subtitle: "Math.floor/ceil/round/random, BigInt arithmetic, numeric separators and Intl.NumberFormat",
  intro:
    "JavaScript's `Math` object handles rounding, powers, roots, min/max, and random numbers, while `1_000_000` numeric separators make large constants readable and `Intl.NumberFormat` formats currencies and percentages for any locale.",
  objectives: [
    "Distinguish `Math.floor`, `Math.ceil`, `Math.round`, and `Math.trunc` (especially on negatives)",
    "Generate bounded random integers with `Math.floor(Math.random() * (max - min + 1)) + min`",
    "Format numbers and currencies cleanly with `Intl.NumberFormat` and numeric separators (`_`)",
  ],
  parts: [
    {
      id: "math-rounding",
      short: "Math rounding",
      title: "Math.floor, ceil, round, trunc and random",
      minutes: 3,
      blocks: [
        p("On positive numbers `Math.floor` and `Math.trunc` match, but on negatives `-3.7` gives `-4` with `Math.floor` (toward $-\\infty$) and `-3` with `Math.trunc` (toward 0). Note also that `Math.random()` returns `[0, 1)` (including `0`, never `1`):"),
        code('console.log(Math.floor(-3.7), Math.trunc(-3.7), Math.ceil(-3.7));\nconsole.log(Math.min(4, 1, 9), Math.max(4, 1, 9), Math.hypot(3, 4));', "-4 -3 -3\n1 9 5", { filename: "math-utils.mjs" }),
      ],
    },
    {
      id: "separators-intl",
      short: "Separators & Intl",
      title: "Numeric separators (_) and Intl.NumberFormat",
      minutes: 2,
      blocks: [
        p("ES2021 numeric separators (`1_000_000`, `0xff_ff`) improve readability with zero runtime cost. For currency or localized numbers, `Intl.NumberFormat` formats numbers without manual regexes:"),
        code('const budget = 1_250_000;\nconst fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });\nconsole.log(fmt.format(budget));', "$1,250,000.00", { since: "2021", filename: "intl-format.mjs" }),
        note("BigInt division truncates", "`7n / 2n` evaluates to `3n` (truncating toward zero), unlike `7 / 2 === 3.5`."),
      ],
    },
  ],
  mistakes: [
    { title: "Using `Math.floor` when you meant `Math.trunc` on negative numbers", text: "`Math.floor(-1.2)` is `-2`, whereas `Math.trunc(-1.2)` is `-1`." },
  ],
  exercises: [
    ex(
      "predict-neg-floor", "predict", "Rounding negative numbers",
      "Decide what `Math.floor(-2.3)` and `Math.trunc(-2.3)` print.",
      'console.log(Math.floor(-2.3), Math.trunc(-2.3), Math.round(-2.3));',
      "-3 -2 -2",
      ["`floor` rounds down toward $-\\infty$ (`-3`); `trunc` drops `.3` (`-2`)."],
      'console.log(Math.floor(-2.3), Math.trunc(-2.3), Math.round(-2.3));',
      "Knowing `floor` vs `trunc` prevents subtle off-by-one bugs with negative numbers.",
    ),
    ex(
      "predict-bigint-div", "predict", "BigInt integer division",
      "What does `10n / 3n` evaluate to?",
      'console.log((10n / 3n).toString(), (-10n / 3n).toString());',
      "3 -3",
      ["`BigInt` division truncates toward zero."],
      'console.log((10n / 3n).toString(), (-10n / 3n).toString());',
      "`BigInt` has no fractional part, so `/` truncates toward zero.",
    ),
    ex(
      "fix-math-max-array", "fix", "Pass an array to Math.max",
      "`Math.max([3, 9, 2])` returns `NaN`. Spread `...nums` so it prints `9`.",
      'const nums = [3, 9, 2];\nconsole.log(Math.max(nums));',
      "9",
      ["Use `Math.max(...nums)`."],
      'const nums = [3, 9, 2];\nconsole.log(Math.max(...nums));',
      "`Math.max` takes individual numeric arguments, not an array.",
    ),
    ex(
      "complete-intl", "complete", "Format USD currency",
      "Replace `___` so `usd.format(12.5)` prints `\"$12.50\"`.",
      'const usd = new Intl.___("en-US", { style: "currency", currency: "USD" });\nconsole.log(usd.format(12.5));',
      "$12.50",
      ["Use `Intl.NumberFormat`."],
      'const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });\nconsole.log(usd.format(12.5));',
      "`Intl.NumberFormat` handles grouping separators, decimal digits, and currency symbols.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-random-int", "build", "Inclusive random integer helper",
      "Write `randomInt(min, max, rng = Math.random)` returning an integer in `[min, max]` using `Math.floor(rng() * (max - min + 1)) + min`.",
      'function randomInt(min, max, rng = Math.random) {\n  return min;\n}\n\nconsole.log(randomInt(1, 6, () => 0), randomInt(1, 6, () => 0.999));',
      "1 6",
      ["Return `Math.floor(rng() * (max - min + 1)) + min`."],
      'function randomInt(min, max, rng = Math.random) {\n  return Math.floor(rng() * (max - min + 1)) + min;\n}\n\nconsole.log(randomInt(1, 6, () => 0), randomInt(1, 6, () => 0.999));',
      "Injecting `rng = Math.random` makes random-number code deterministic and unit-testable!",
      {
        starter: 'export function randomInt(min, max, rng = Math.random) {\n  return min;\n}',
        packCode: 'export function randomInt(min, max, rng = Math.random) {\n  return Math.floor(rng() * (max - min + 1)) + min;\n}',
        tests: 'assert.equal(ex.randomInt(1, 6, () => 0), 1);\nassert.equal(ex.randomInt(1, 6, () => 0.999), 6);',
      },
    ),
    ex(
      "challenge-format-usd", "challenge", "Format cents as USD",
      "Write `formatCentsUSD(cents)` using `Intl.NumberFormat(\"en-US\", { style: \"currency\", currency: \"USD\" })` so `125050` returns `\"$1,250.50\"`.",
      'function formatCentsUSD(cents) {\n  return "";\n}\n\nconsole.log(formatCentsUSD(125050));',
      "$1,250.50",
      ["Create `const usd = new Intl.NumberFormat(\"en-US\", { style: \"currency\", currency: \"USD\" });` and return `usd.format(cents / 100)`."],
      'const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });\nfunction formatCentsUSD(cents) {\n  return usd.format(cents / 100);\n}\n\nconsole.log(formatCentsUSD(125050));',
      "Reusing a single `Intl.NumberFormat` instance avoids recreating the formatter on every call.",
      {
        starter: 'export function formatCentsUSD(cents) {\n  return "";\n}',
        packCode: 'const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });\nexport function formatCentsUSD(cents) {\n  return usd.format(cents / 100);\n}',
        tests: 'assert.equal(ex.formatCentsUSD(125050), "$1,250.50");\nassert.equal(ex.formatCentsUSD(50), "$0.50");',
      },
    ),
  ],
  takeaways: [
    "`Math.trunc` truncates toward zero while `Math.floor` rounds down toward $-\\infty$.",
    "Use `Intl.NumberFormat` for localized currency and numeric formatting, and `_` separators for large literals.",
  ],
  next: { id: "m11-review", connection: "Review Module 11 with the TextAnalyzer mini project and 15-question quiz." },
  references: [
    { title: "MDN: Intl.NumberFormat", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat", note: "Locale-aware number and currency formatting." },
  ],
});
