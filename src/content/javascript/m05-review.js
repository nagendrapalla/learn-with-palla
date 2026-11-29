// JavaScript course, Module 5 review.
import { review, q, qs } from "./_kit.js";

export default review({
  id: "m05-review",
  module: 5,
  title: "Module 5 review: coercion quiz and safe converter",
  intro:
    "Review explicit conversion (`Number`, `String`, `Boolean`, `parseInt`), implicit coercion (`ToPrimitive`, `Symbol.toPrimitive`), and JSON serialization rules.",
  objectives: [
    "Predict `Number()`, `parseInt(s, 10)`, and `+` results without guessing",
    "Understand `ToPrimitive` and `[Symbol.toPrimitive]`",
    "Serialize and parse JSON defensively",
  ],
  ids: [
    "m05-explicit-conversion",
    "m05-implicit-coercion",
    "m05-json-and-defensive",
  ],
  notes: [
    "Number(), String(), Boolean(), parseInt(str, 10), parseFloat().",
    "Implicit coercion with +, -, ==, ToPrimitive and [Symbol.toPrimitive].",
    "JSON.stringify/parse gotchas and safe defensive conversion.",
  ],
  project: {
    short: "SafeConvert input parser",
    block: {
      title: "SafeConvert Input Parser",
      goal: "Write a `parseField(raw, type)` helper that converts raw string inputs to `\"number\"`, `\"boolean\"`, or `\"json\"` safely, returning `null` on invalid input instead of `NaN` or throwing.",
      requirements: [
        "`\"number\"`: reject empty strings and `NaN`",
        "`\"boolean\"`: accept `\"true\"`/`\"false\"` (case-insensitive)",
        "`\"json\"`: wrap `JSON.parse` in `try/catch`",
      ],
      steps: [
        "Implement `parseField(raw, type)` using a `switch` on `type`.",
        "Test valid and invalid inputs for all three types.",
      ],
      starter: 'function parseField(raw, type) {\n  return null;\n}\nconsole.log(parseField("42", "number"), parseField("", "number"), parseField("true", "boolean"));',
      stretch: [
        "Support `\"int\"` using `Number.isInteger`.",
      ],
      solution: {
        code: 'function parseField(raw, type) {\n  if (typeof raw !== "string") return null;\n  const s = raw.trim();\n  switch (type) {\n    case "number": {\n      if (s === "") return null;\n      const n = Number(s);\n      return Number.isFinite(n) ? n : null;\n    }\n    case "boolean":\n      if (s.toLowerCase() === "true") return true;\n      if (s.toLowerCase() === "false") return false;\n      return null;\n    case "json":\n      try { return JSON.parse(s); } catch { return null; }\n    default:\n      return null;\n  }\n}\nconsole.log(parseField("42", "number"), parseField("", "number"), parseField("true", "boolean"));',
        output: "42 null true",
        explanation: "Explicit validation at the boundary eliminates `Number(\"\") === 0` and `Boolean(\"false\") === true` bugs.",
      },
    },
  },
  real: {
    lead: "Environment variables, query strings, and CSV imports all arrive as strings—defensive conversion prevents silent `0` and `true` bugs.",
    helps: [
      "`Boolean(process.env.FEATURE_FLAG)` is `true` even when set to `\"false\"`—explicit string parsing fixes it.",
      "Guarding `JSON.parse` prevents a single malformed `localStorage` entry from breaking app startup.",
    ],
    title: "The `FEATURE_FLAG=\"false\"` production incident",
    text: "A classic bug in Node.js and browser apps occurs when reading a string flag like `\"false\"` and passing it to `Boolean(flag)` or `if (flag)`. Because `\"false\"` is a non-empty string, it is truthy! Always compare `flag.toLowerCase() === \"true\"` explicitly.",
    takeaway: "Never use `Boolean(str)` to parse a boolean string like `\"false\"` or `\"0\"`.",
    tryIt: [
      "Test `Boolean(\"false\")`, `Number(\"\")`, and `parseInt(\"08\", 10)` in Node REPL.",
    ],
  },
  quiz: [
    q("basic", "What does `Number(\"\")` return?", ["NaN", "0", "null", "undefined"], 1, "`Number(\"\")` and `Number(\"   \")` both return `0`."),
    q("basic", "What does `parseInt(\"42px\", 10)` return?", ["NaN", "42", "0", "Throws SyntaxError"], 1, "`parseInt` reads leading base-10 digits and stops at `'p'`."),
    q("basic", "What does `Boolean(\"false\")` return?", ["false", "true", "null", "Throws TypeError"], 1, "Any non-empty string, including `\"false\"`, is truthy."),
    q("basic", "What does `\"10\" - 3` evaluate to?", ["\"103\"", "7", "NaN", "Throws TypeError"], 1, "`-` always coerces both operands to numbers."),
    q("basic", "What does `\"10\" + 3` evaluate to?", ["13", "\"103\"", "NaN", "Throws TypeError"], 1, "`+` concatenates when either operand is a string."),
    q("intermediate", "What happens when you call `null.toString()`?", ["Returns \"null\"", "Returns \"\"", "Throws TypeError", "Returns undefined"], 2, "Use `String(val)` instead of `.toString()` when `val` might be `null` or `undefined`."),
    q("intermediate", "What does `JSON.stringify({ a: 1, b: undefined })` return?", ["{\"a\":1,\"b\":null}", "{\"a\":1}", "{\"a\":1,\"b\":\"undefined\"}", "Throws TypeError"], 1, "`JSON.stringify` omits object properties whose value is `undefined`."),
    q("intermediate", "What does `JSON.stringify([1, undefined, 2])` return?", ["[1,2]", "[1,null,2]", "[1,\"undefined\",2]", "Throws TypeError"], 1, "In arrays, `undefined` is replaced with `null` to preserve indices."),
    q("intermediate", "What happens when you pass a `BigInt` (`10n`) to `JSON.stringify` without a replacer?", ["Serializes as \"10\"", "Serializes as 10", "Throws TypeError", "Omits it"], 2, "`JSON.stringify` throws `TypeError: Do not know how to serialize a BigInt`."),
    q("intermediate", "Which method does `ToPrimitive` check FIRST on an object?", ["toString()", "valueOf()", "[Symbol.toPrimitive]()", "JSON.stringify()"], 2, "If `[Symbol.toPrimitive]` exists on the object, it is always called first."),
    q("advanced", "What does `Number(null)` vs `Number(undefined)` return?", ["0 and 0", "NaN and NaN", "0 and NaN", "NaN and 0"], 2, "`Number(null)` is `0`, whereas `Number(undefined)` is `NaN`."),
    q("advanced", "What does `[] == ![]` evaluate to in JavaScript?", ["false", "true", "Throws TypeError", "undefined"], 1, "`![]` is `false` (`0`), `[]` coerces via `toString()` to `\"\"` (`0`), and `0 == 0` is `true`—one more reason to always use `===`!"),
    qs("You read `const count = Number(input.trim())` where `input` is `\"  \"`.", "What is `count`?", ["NaN", "null", "0", "undefined"], 2, "`\"  \".trim()` is `\"\"`, and `Number(\"\")` is `0`. Check `trimmed === \"\"` first if blank should be invalid."),
    qs("A function calls `JSON.parse(localStorage.getItem(\"prefs\"))` when nothing is stored yet (`null`).", "What does `JSON.parse(null)` return?", ["Throws SyntaxError", "null", "undefined", "{}"], 1, "`JSON.parse(null)` coerces `null` to `\"null\"` and returns `null`, so callers still must check for `null`."),
    q("advanced", "When `ToPrimitive` runs with hint `\"string\"` (e.g. `` `${obj}` ``) and no `[Symbol.toPrimitive]` is defined, which method is tried first?", ["valueOf()", "toString()", "toJSON()", "valueOfString()"], 1, "With `\"string\"` hint, `toString()` is tried before `valueOf()`."),
  ],
  takeaways: [
    "Explicitly validate strings before `Number()`, use `String()` over `.toString()`, and wrap `JSON.parse()` in `try/catch`.",
  ],
  next: { id: "m05-interview", connection: "Practise explaining coercion and JSON edge cases out loud in the Module 5 interview Q&A." },
});
