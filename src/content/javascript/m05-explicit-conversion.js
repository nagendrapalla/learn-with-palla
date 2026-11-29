// JavaScript course, Module 5, Lesson 18: Explicit type conversion.
import { lesson, p, table, warn, pack, code, ex } from "./_kit.js";

export default lesson({
  id: "m05-explicit-conversion",
  n: 18,
  module: 5,
  packTitle: "Module 5: Type Conversion and Type Coercion",
  title: "Explicit type conversion",
  subtitle: "Number(), String(), Boolean(), parseInt(), parseFloat() and their edge cases",
  intro:
    "When input arrives from a form, URL query, or environment variable, it is almost always a string. Converting it explicitly with `Number()`, `String()`, `Boolean()`, or `parseInt()` keeps your logic predictable.",
  objectives: [
    "Compare `Number(str)` vs `parseInt(str, 10)` and `parseFloat(str)`",
    "Predict `Number()` results for `\"\"`, `\"  42  \"`, `null`, `undefined`, `true`, and `\"42px\"`",
    "Use `String(val)` and `Boolean(val)` safely (avoiding `.toString()` on `null`/`undefined`)",
  ],
  introExtra: [
    pack("m05", "Module 5 practice pack", "Starter functions and Node tests for Module 5."),
  ],
  parts: [
    {
      id: "number-vs-parse",
      short: "Number vs parseInt",
      title: "Number() vs parseInt() and parseFloat()",
      minutes: 3,
      blocks: [
        p("`Number(val)` converts the entire value strictly (failing with `NaN` if any non-numeric character remains after trimming whitespace). `parseInt(str, 10)` and `parseFloat(str)` parse a leading number and stop at the first invalid character:"),
        table(
          ["Input", "`Number(x)`", "`parseInt(x, 10)`", "`parseFloat(x)`"],
          ["`\"42\"`", "`42`", "`42`", "`42`"],
          ["`\"42px\"`", "`NaN`", "`42`", "`42`"],
          ["`\"3.14\"`", "`3.14`", "`3`", "`3.14`"],
          ["`\"\"` / `\"   \"`", "`0`", "`NaN`", "`NaN`"],
          ["`null`", "`0`", "`NaN`", "`NaN`"],
          ["`undefined`", "`NaN`", "`NaN`", "`NaN`"],
        ),
        code('console.log(Number("42px"), parseInt("42px", 10));\nconsole.log(Number(""), Number(null), Number(undefined));', "NaN 42\n0 0 NaN", { filename: "number-conversion.mjs" }),
        warn("Beware Number(\"\") === 0", "An empty input string converts to `0` with `Number(\"\")`, NOT `NaN`! Always trim and check `str !== \"\"` before calling `Number(str)`."),
      ],
    },
    {
      id: "string-boolean",
      short: "String & Boolean",
      title: "String() and Boolean()",
      minutes: 2,
      blocks: [
        p("`String(val)` works safely on every value including `null` and `undefined` (whereas `val.toString()` throws `TypeError` on `null` or `undefined`). `Boolean(val)` returns `false` only for the falsy values and `true` for everything else."),
        code('console.log(String(null), String(undefined), String(42));\nconsole.log(Boolean("false"), Boolean(""));', "null undefined 42\ntrue false", { filename: "string-boolean.mjs" }),
      ],
    },
  ],
  mistakes: [
    { title: "Omitting the radix in `parseInt(str, 10)`", text: "Always pass `10` as the second argument so strings like `\"08\"` or `\"0x10\"` behave consistently." },
    { title: "Calling `x.toString()` when `x` might be `null`", text: "Use `String(x)` instead of `x.toString()` to avoid `TypeError: Cannot read properties of null`." },
  ],
  exercises: [
    ex(
      "predict-number-edges", "predict", "Number() edge cases",
      "Decide what this script prints before running it.",
      'console.log(Number("  "), Number(false), Number(true), Number("12px"));',
      "0 0 1 NaN",
      ["Blank strings and `false` convert to `0`; `true` converts to `1`; `\"12px\"` is `NaN`."],
      'console.log(Number("  "), Number(false), Number(true), Number("12px"));',
      "`Number()` trims whitespace (turning `\"  \"` into `0`) and rejects trailing non-digits (`\"12px\"` -> `NaN`).",
    ),
    ex(
      "predict-parseint", "predict", "parseInt vs parseFloat",
      "What does `parseInt(\"3.99\", 10)` print compared to `parseFloat(\"3.99\")`?",
      'console.log(parseInt("3.99", 10), parseFloat("3.99"));',
      "3 3.99",
      ["`parseInt` stops at the decimal point `.` and returns the integer `3`."],
      'console.log(parseInt("3.99", 10), parseFloat("3.99"));',
      "`parseInt` only reads integer digits before `.`; `parseFloat` reads fractional digits too.",
    ),
    ex(
      "fix-empty-number", "fix", "Reject blank strings in parseStrictNumber",
      "`parseStrictNumber(\"\")` currently returns `0` instead of `null`. Fix it so empty/whitespace strings and `NaN` return `null`.",
      'function parseStrictNumber(str) {\n  const n = Number(str);\n  return Number.isNaN(n) ? null : n;\n}\nconsole.log(parseStrictNumber(""), parseStrictNumber(" 25 "));',
      "null 25",
      ["Check `if (typeof str !== \"string\" || str.trim() === \"\") return null;` first."],
      'function parseStrictNumber(str) {\n  if (typeof str !== "string" || str.trim() === "") return null;\n  const n = Number(str);\n  return Number.isNaN(n) ? null : n;\n}\nconsole.log(parseStrictNumber(""), parseStrictNumber(" 25 "));',
      "Checking `str.trim() === \"\"` prevents `Number(\"\")` from silently returning `0`.",
    ),
    ex(
      "complete-safe-string", "complete", "Safe string conversion",
      "Replace `___` so `safeText(v)` converts `null` and `undefined` without throwing.",
      'function safeText(v) {\n  return ___(v);\n}\nconsole.log(safeText(null), safeText(123));',
      "null 123",
      ["Use the `String(...)` function."],
      'function safeText(v) {\n  return String(v);\n}\nconsole.log(safeText(null), safeText(123));',
      "`String(v)` handles `null`, `undefined`, and `Symbol` without throwing.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-parse-int-safe", "build", "Parse an integer safely",
      "Write `toSafeInt(input)` that trims `input`, returns `null` if it is not a valid base-10 integer string (e.g. `\"12px\"` or `\"\"`), and otherwise returns the integer.",
      'function toSafeInt(input) {\n  return null;\n}\n\nconsole.log(toSafeInt("42"), toSafeInt("42px"), toSafeInt(""));',
      "42 null null",
      ["Trim first, convert with `Number(trimmed)`, and check `trimmed !== \"\" && Number.isInteger(n)`."],
      'function toSafeInt(input) {\n  if (typeof input !== "string") return null;\n  const trimmed = input.trim();\n  if (trimmed === "") return null;\n  const n = Number(trimmed);\n  return Number.isInteger(n) ? n : null;\n}\n\nconsole.log(toSafeInt("42"), toSafeInt("42px"), toSafeInt(""));',
      "`Number()` + `Number.isInteger()` rejects partial strings like `\"42px\"` and floats like `\"3.14\"`.",
      {
        starter: 'export function toSafeInt(input) {\n  return null;\n}',
        packCode: 'export function toSafeInt(input) {\n  if (typeof input !== "string") return null;\n  const trimmed = input.trim();\n  if (trimmed === "") return null;\n  const n = Number(trimmed);\n  return Number.isInteger(n) ? n : null;\n}',
        tests: 'assert.equal(ex.toSafeInt("42"), 42);\nassert.equal(ex.toSafeInt(" -7 "), -7);\nassert.equal(ex.toSafeInt("42px"), null);\nassert.equal(ex.toSafeInt(""), null);',
      },
    ),
    ex(
      "challenge-parse-bool", "challenge", "Parse boolean flags",
      "Write `parseBool(val)` that returns `true` for `true`, `\"true\"`, `\"1\"`, `\"yes\"` (case-insensitive, trimmed), `false` for `false`, `\"false\"`, `\"0\"`, `\"no\"`, and `null` for anything else.",
      'function parseBool(val) {\n  return null;\n}\n\nconsole.log(parseBool(" YES "), parseBool("0"), parseBool("maybe"));',
      "true false null",
      ["Handle `typeof val === \"boolean\"`, then normalize string with `val.trim().toLowerCase()`."],
      'function parseBool(val) {\n  if (typeof val === "boolean") return val;\n  if (typeof val !== "string") return null;\n  const s = val.trim().toLowerCase();\n  if (s === "true" || s === "1" || s === "yes") return true;\n  if (s === "false" || s === "0" || s === "no") return false;\n  return null;\n}\n\nconsole.log(parseBool(" YES "), parseBool("0"), parseBool("maybe"));',
      "Remember `Boolean(\"false\")` is `true` in JS, so parsing boolean strings explicitly is essential for config/env vars.",
      {
        starter: 'export function parseBool(val) {\n  return null;\n}',
        packCode: 'export function parseBool(val) {\n  if (typeof val === "boolean") return val;\n  if (typeof val !== "string") return null;\n  const s = val.trim().toLowerCase();\n  if (s === "true" || s === "1" || s === "yes") return true;\n  if (s === "false" || s === "0" || s === "no") return false;\n  return null;\n}',
        tests: 'assert.equal(ex.parseBool(" YES "), true);\nassert.equal(ex.parseBool("false"), false);\nassert.equal(ex.parseBool("0"), false);\nassert.equal(ex.parseBool("maybe"), null);',
      },
    ),
  ],
  takeaways: [
    "`Number(\"\")` and `Number(null)` both return `0`; validate empty strings before converting.",
    "Use `String(x)` instead of `x.toString()`, and always pass radix `10` to `parseInt(str, 10)`.",
  ],
  next: { id: "m05-implicit-coercion", connection: "Next, see when JavaScript coerces values implicitly via ToPrimitive and [Symbol.toPrimitive]." },
  references: [
    { title: "MDN: Number()", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number", note: "Numeric conversion rules." },
  ],
});
