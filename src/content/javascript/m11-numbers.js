// JavaScript course, Module 11, Lesson 43: Number representation and utilities.
import { lesson, p, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m11-numbers",
  n: 43,
  module: 11,
  title: "Number representation and utilities",
  subtitle: "MAX_SAFE_INTEGER, toFixed, Number.isNaN, isFinite, isInteger and parseInt radix",
  intro:
    "The `Number` namespace provides strict, non-coercing predicates (`Number.isNaN`, `Number.isFinite`, `Number.isInteger`, `Number.isSafeInteger`) as well as formatting (`toFixed`) and base conversion (`toString(radix)` / `parseInt(s, radix)`).",
  objectives: [
    "Use `Number.isFinite`, `Number.isNaN`, `Number.isInteger`, and `Number.isSafeInteger`",
    "Know that `num.toFixed(2)` returns a **string** (not a number!)",
    "Convert between decimal, binary, and hex with `n.toString(radix)` and `parseInt(s, radix)`",
  ],
  parts: [
    {
      id: "number-predicates",
      short: "Number predicates",
      title: "Number.isNaN, isFinite, isInteger and isSafeInteger",
      minutes: 3,
      blocks: [
        p("Unlike global `isNaN(\"x\")` and `isFinite(\"42\")`, the static `Number.*` methods **never coerce strings**: they return `false` for non-numbers:"),
        code('console.log(Number.isFinite(42), Number.isFinite("42"), Number.isFinite(Infinity));\nconsole.log(Number.isInteger(4.0), Number.isSafeInteger(2 ** 53));', "true false false\ntrue false", { filename: "number-checks.mjs" }),
      ],
    },
    {
      id: "tofixed-radix",
      short: "toFixed & radix",
      title: "toFixed() and base conversion",
      minutes: 2,
      blocks: [
        p("`num.toFixed(n)` formats `num` to `n` decimal places as a **string** (so `(1.5).toFixed(2) + 1` is `\"1.501\"`, not `2.5`!). `num.toString(16)` converts to hex, and `parseInt(\"ff\", 16)` converts back to decimal:"),
        code('console.log(typeof (3.14159).toFixed(2), (3.14159).toFixed(2));\nconsole.log((255).toString(16), parseInt("ff", 16));', "string 3.14\nff 255", { filename: "tofixed-radix.mjs" }),
        note("toFixed returns a string", "If you need a rounded number for further math, use `Math.round(n * 100) / 100` rather than `toFixed(2)`."),
      ],
    },
  ],
  mistakes: [
    { title: "Doing math on `(x).toFixed(2)`", text: "`toFixed(2)` returns a string, so `toFixed(2) + 1` concatenates `\"1\"` at the end!" },
  ],
  exercises: [
    ex(
      "predict-tofixed-type", "predict", "toFixed returns a string",
      "Decide what this script prints before running it.",
      'const price = (12.5).toFixed(2);\nconsole.log(typeof price, price + 1);',
      "string 12.501",
      ["`toFixed(2)` returns `\"12.50\"`, and `\"12.50\" + 1` concatenates."],
      'const price = (12.5).toFixed(2);\nconsole.log(typeof price, price + 1);',
      "Convert back with `Number(...)` or round with `Math.round` if you still need a number.",
    ),
    ex(
      "predict-integer-float", "predict", "4.0 is an integer in JS",
      "What does `Number.isInteger(4.0)` return?",
      'console.log(Number.isInteger(4.0), Number.isInteger(4.1), Number.isInteger("4"));',
      "true false false",
      ["In IEEE 754, `4` and `4.0` are the exact same number, and `Number.isInteger` rejects strings."],
      'console.log(Number.isInteger(4.0), Number.isInteger(4.1), Number.isInteger("4"));',
      "`Number.isInteger(4.0)` is `true` because JS has no separate float vs int storage.",
    ),
    ex(
      "fix-global-isfinite", "fix", "Reject string inputs in isValidCount",
      "Global `isFinite(\"10\")` returns `true` by coercing `\"10\"`. Switch to `Number.isFinite(n)` so `\"10\"` returns `false`.",
      'function isValidCount(n) {\n  return isFinite(n);\n}\nconsole.log(isValidCount(10), isValidCount("10"));',
      "true false",
      ["Use `Number.isFinite(n)`."],
      'function isValidCount(n) {\n  return Number.isFinite(n);\n}\nconsole.log(isValidCount(10), isValidCount("10"));',
      "`Number.isFinite` checks that `n` is actually a `number` and neither `NaN` nor `±Infinity`.",
    ),
    ex(
      "complete-hex", "complete", "Format a byte in uppercase hex",
      "Replace `___` so `toHexByte(15)` returns `\"0F\"`.",
      'function toHexByte(n) {\n  return n.toString(___).toUpperCase().padStart(2, "0");\n}\nconsole.log(toHexByte(15), toHexByte(255));',
      "0F FF",
      ["Pass radix `16` to `toString(16)`."],
      'function toHexByte(n) {\n  return n.toString(16).toUpperCase().padStart(2, "0");\n}\nconsole.log(toHexByte(15), toHexByte(255));',
      "`toString(16)` converts to hexadecimal and `padStart(2, \"0\")` ensures 2 digits.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-round-to", "build", "Round to n decimal places as a number",
      "Write `roundTo(num, decimals)` returning a **number** rounded to `decimals` places (e.g. `roundTo(3.14159, 2)` -> `3.14`).",
      'function roundTo(num, decimals) {\n  return 0;\n}\n\nconsole.log(typeof roundTo(3.14159, 2), roundTo(3.14159, 2));',
      "number 3.14",
      ["Use `const factor = 10 ** decimals; return Math.round(num * factor) / factor;` (or `Number(num.toFixed(decimals))`)."],
      'function roundTo(num, decimals) {\n  const factor = 10 ** decimals;\n  return Math.round(num * factor) / factor;\n}\n\nconsole.log(typeof roundTo(3.14159, 2), roundTo(3.14159, 2));',
      "Multiplying by $10^d$, rounding, and dividing keeps the result a `number`.",
      {
        starter: 'export function roundTo(num, decimals) {\n  return 0;\n}',
        packCode: 'export function roundTo(num, decimals) {\n  const factor = 10 ** decimals;\n  return Math.round(num * factor) / factor;\n}',
        tests: 'assert.equal(ex.roundTo(3.14159, 2), 3.14);\nassert.equal(typeof ex.roundTo(3.14159, 2), "number");',
      },
    ),
    ex(
      "challenge-rgb-hex", "challenge", "RGB to #RRGGBB hex string",
      "Write `rgbToHex(r, g, b)` converting three `0..255` integers into `\"#ff0a00\"` (lowercase).",
      'function rgbToHex(r, g, b) {\n  return "";\n}\n\nconsole.log(rgbToHex(255, 10, 0));',
      "#ff0a00",
      ["Format each channel with `c.toString(16).padStart(2, \"0\")` and join after `\"#\"`."],
      'function rgbToHex(r, g, b) {\n  const hex = (n) => n.toString(16).padStart(2, "0");\n  return `#${hex(r)}${hex(g)}${hex(b)}`;\n}\n\nconsole.log(rgbToHex(255, 10, 0));',
      "`toString(16)` + `padStart(2, \"0\")` guarantees 2-digit hex per color channel.",
      {
        starter: 'export function rgbToHex(r, g, b) {\n  return "";\n}',
        packCode: 'export function rgbToHex(r, g, b) {\n  const hex = (n) => n.toString(16).padStart(2, "0");\n  return `#${hex(r)}${hex(g)}${hex(b)}`;\n}',
        tests: 'assert.equal(ex.rgbToHex(255, 10, 0), "#ff0a00");\nassert.equal(ex.rgbToHex(0, 0, 0), "#000000");',
      },
    ),
  ],
  takeaways: [
    "Prefer `Number.isNaN`, `Number.isFinite`, `Number.isInteger`, and `Number.isSafeInteger` over global functions.",
    "`toFixed` returns a string; `toString(16)` and `parseInt(s, 16)` convert bases.",
  ],
  next: { id: "m11-math-and-bigint", connection: "Next, finish Module 11 with Math utilities, BigInt, numeric separators, and Intl.NumberFormat." },
  references: [
    { title: "MDN: Number", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number", note: "Static Number methods and constants." },
  ],
});
