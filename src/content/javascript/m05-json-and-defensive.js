// JavaScript course, Module 5, Lesson 20: JSON, toString/valueOf and defensive patterns.
import { lesson, p, ul, t, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m05-json-and-defensive",
  n: 20,
  module: 5,
  title: "JSON, toString/valueOf and defensive patterns",
  subtitle: "JSON.stringify/parse, serialization gotchas and type-safe conversion idioms",
  intro:
    "Converting JavaScript values to JSON text (`JSON.stringify`) and back (`JSON.parse`) is how data crosses networks and storage. Knowing what JSON drops or throws on prevents silent data loss.",
  objectives: [
    "Predict what `JSON.stringify` does to `undefined`, functions, `NaN`, `Infinity`, `Date`, and `BigInt`",
    "Handle malformed JSON safely with `try/catch` around `JSON.parse`",
    "Apply defensive conversion patterns at input boundaries",
  ],
  parts: [
    {
      id: "json-gotchas",
      short: "JSON gotchas",
      title: "What JSON.stringify drops or rejects",
      minutes: 3,
      blocks: [
        p("JSON supports only six value kinds: strings, finite numbers, booleans, `null`, arrays, and plain objects. Everything else is transformed, omitted, or throws:"),
        ul(
          t("`undefined`, functions, Symbols", "Omitted from object properties; converted to `null` inside arrays."),
          t("`NaN` and `Infinity`", "Converted to `null`."),
          t("`BigInt` and circular references", "Throw `TypeError`."),
        ),
        code('const data = { a: 1, b: undefined, fn: () => {}, nums: [NaN, undefined] };\nconsole.log(JSON.stringify(data));', '{"a":1,"nums":[null,null]}', { filename: "json-gotchas.mjs" }),
      ],
    },
    {
      id: "safe-json",
      short: "Safe parsing",
      title: "Safe JSON parsing and defensive idioms",
      minutes: 2,
      blocks: [
        p("`JSON.parse` throws a `SyntaxError` on invalid input (or trailing commas!). Always wrap untrusted input in `try/catch`."),
        code('function parseJsonOr(text, fallback) {\n  try {\n    return JSON.parse(text);\n  } catch {\n    return fallback;\n  }\n}\nconsole.log(parseJsonOr("{bad}", null), parseJsonOr(\'{"ok":true}\', null));', "null { ok: true }", { filename: "safe-json.mjs" }),
      ],
    },
  ],
  mistakes: [
    t("Calling `JSON.parse` without `try/catch` on user or storage input", "Corrupted JSON throws `SyntaxError` and crashes the script."),
    t("Assuming `JSON.stringify` preserves `undefined` or `BigInt`", "`undefined` keys vanish silently; `BigInt` throws `TypeError`."),
  ],
  exercises: [
    ex(
      "predict-json-drop", "predict", "What JSON.stringify omits",
      "Decide what this script prints before running it.",
      'console.log(JSON.stringify({ ok: true, missing: undefined, bad: Infinity }));',
      '{"ok":true,"bad":null}',
      ["`undefined` object properties are omitted; `Infinity` becomes `null`."],
      'console.log(JSON.stringify({ ok: true, missing: undefined, bad: Infinity }));',
      "`JSON.stringify` drops `undefined` keys and turns non-finite numbers into `null`.",
    ),
    ex(
      "predict-json-array", "predict", "Array elements in JSON.stringify",
      "What happens to `undefined` inside an array?",
      'console.log(JSON.stringify([1, undefined, () => {}]));',
      "[1,null,null]",
      ["Inside arrays, `undefined` and functions become `null` to preserve array indices."],
      'console.log(JSON.stringify([1, undefined, () => {}]));',
      "Unlike object properties, array slots cannot be omitted, so JSON replaces them with `null`.",
    ),
    ex(
      "fix-json-crash", "fix", "Handle invalid JSON without crashing",
      "`readConfig(\"{oops}\")` crashes with `SyntaxError`. Wrap `JSON.parse` in `try/catch` and return `{}` on error.",
      'function readConfig(raw) {\n  return JSON.parse(raw);\n}\nconsole.log(readConfig("{oops}"));',
      "{}",
      ["Return `JSON.parse(raw)` inside `try`, and `return {};` inside `catch`."],
      'function readConfig(raw) {\n  try {\n    return JSON.parse(raw);\n  } catch {\n    return {};\n  }\n}\nconsole.log(readConfig("{oops}"));',
      "Guarding `JSON.parse` with `try/catch` turns corrupt input into a safe fallback.",
      { verify: false, reason: "Starter code throws SyntaxError on purpose." },
    ),
    ex(
      "complete-reviver", "complete", "JSON.stringify replacer for BigInt",
      "Replace `___` in the replacer so `BigInt` values serialize as strings instead of throwing.",
      'const obj = { id: 9007199254740993n };\nconst text = JSON.stringify(obj, (k, v) => (typeof v === "___" ? v.toString() : v));\nconsole.log(text);',
      '{"id":"9007199254740993"}',
      ["Check `typeof v === \"bigint\"`."],
      'const obj = { id: 9007199254740993n };\nconst text = JSON.stringify(obj, (k, v) => (typeof v === "bigint" ? v.toString() : v));\nconsole.log(text);',
      "A `JSON.stringify` replacer lets you convert `BigInt` to a string safely.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-safe-parse", "build", "Safe JSON parser",
      "Write `safeJsonParse(text, fallback = null)` returning parsed JSON or `fallback` if `text` is not a string or fails to parse.",
      'function safeJsonParse(text, fallback = null) {\n  return fallback;\n}\n\nconsole.log(safeJsonParse(\'{"a":1}\').a, safeJsonParse("bad", 0));',
      "1 0",
      ["Check `if (typeof text !== \"string\") return fallback;` and wrap `JSON.parse(text)` in `try/catch`."],
      'function safeJsonParse(text, fallback = null) {\n  if (typeof text !== "string") return fallback;\n  try {\n    return JSON.parse(text);\n  } catch {\n    return fallback;\n  }\n}\n\nconsole.log(safeJsonParse(\'{"a":1}\').a, safeJsonParse("bad", 0));',
      "Checking `typeof text === \"string\"` plus `try/catch` prevents `\"undefined\"` or bad strings from crashing.",
      {
        starter: 'export function safeJsonParse(text, fallback = null) {\n  return fallback;\n}',
        packCode: 'export function safeJsonParse(text, fallback = null) {\n  if (typeof text !== "string") return fallback;\n  try {\n    return JSON.parse(text);\n  } catch {\n    return fallback;\n  }\n}',
        tests: 'assert.deepEqual(ex.safeJsonParse(\'{"a":1}\'), { a: 1 });\nassert.equal(ex.safeJsonParse("{bad}", "err"), "err");\nassert.equal(ex.safeJsonParse(null, "err"), "err");',
      },
    ),
    ex(
      "challenge-json-bigint", "challenge", "Serialize objects with BigInt",
      "Write `stringifyWithBigInt(value)` using a replacer that converts any `bigint` to `v.toString()`.",
      'function stringifyWithBigInt(value) {\n  return "";\n}\n\nconsole.log(stringifyWithBigInt({ id: 42n, ok: true }));',
      '{"id":"42","ok":true}',
      ["Call `JSON.stringify(value, (_, v) => (typeof v === \"bigint\" ? v.toString() : v))`."],
      'function stringifyWithBigInt(value) {\n  return JSON.stringify(value, (_, v) => (typeof v === "bigint" ? v.toString() : v));\n}\n\nconsole.log(stringifyWithBigInt({ id: 42n, ok: true }));',
      "Replacer functions handle `BigInt` cleanly anywhere in nested objects or arrays.",
      {
        starter: 'export function stringifyWithBigInt(value) {\n  return "";\n}',
        packCode: 'export function stringifyWithBigInt(value) {\n  return JSON.stringify(value, (_, v) => (typeof v === "bigint" ? v.toString() : v));\n}',
        tests: 'assert.equal(ex.stringifyWithBigInt({ id: 42n, ok: true }), \'{"id":"42","ok":true}\');',
      },
    ),
  ],
  takeaways: [
    "`JSON.stringify` omits `undefined`/functions in objects, turns `NaN`/`Infinity` into `null`, and throws on `BigInt`.",
    "Always wrap `JSON.parse` on untrusted strings in `try/catch`.",
  ],
  next: { id: "m05-review", connection: "Review Module 5 with the SafeConvert mini project and 15-question quiz." },
  references: [
    { title: "MDN: JSON.stringify()", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify", note: "Serialization rules and replacer." },
  ],
});
