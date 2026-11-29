// JavaScript course, Module 10, Lesson 40: JSON: stringify, parse and serialization gotchas.
import { lesson, p, ul, t, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m10-json",
  n: 40,
  module: 10,
  title: "JSON: stringify, parse and serialization gotchas",
  subtitle: "JSON.stringify/parse, replacer/reviver, circular references and undefined handling",
  intro:
    "`JSON.stringify` and `JSON.parse` convert objects to text and back, with powerful hooks—`toJSON()` on objects, `replacer` / `space` formatting on `stringify`, and `reviver` on `parse`.",
  objectives: [
    "Customize object serialization with `toJSON()` and `JSON.stringify(obj, replacer, space)`",
    "Transform parsed values bottom-up with `JSON.parse(text, reviver)`",
    "Handle circular references without crashing `JSON.stringify`",
  ],
  parts: [
    {
      id: "tojson-and-replacer",
      short: "toJSON & replacer",
      title: "Customizing JSON with toJSON() and replacer",
      minutes: 3,
      blocks: [
        p("If an object defines a `toJSON()` method (just like `Date.prototype.toJSON` does!), `JSON.stringify` calls it automatically before serializing. You can also pass a `replacer` array (an allowlist of keys) or function, plus `space` (`2`) for pretty-printing:"),
        code('const secretUser = {\n  name: "Asha",\n  token: "xyz",\n  toJSON() {\n    return { name: this.name };\n  },\n};\nconsole.log(JSON.stringify(secretUser));\nconsole.log(JSON.stringify({ a: 1, b: 2 }, ["a"]));', '{"name":"Asha"}\n{"a":1}', { filename: "json-hooks.mjs" }),
      ],
    },
    {
      id: "reviver-and-circular",
      short: "reviver & circular",
      title: "JSON.parse reviver and circular references",
      minutes: 2,
      blocks: [
        p("A `reviver(key, value)` in `JSON.parse` lets you reconstruct `Date` or `Map` values during parsing. Meanwhile, circular references (`a.self = a`) throw `TypeError: Converting circular structure to JSON` unless you track seen objects in a `WeakSet`."),
        code('const parsed = JSON.parse(\'{"created":"2026-01-15T00:00:00.000Z"}\', (k, v) =>\n  k === "created" ? new Date(v) : v\n);\nconsole.log(parsed.created instanceof Date, parsed.created.getUTCFullYear());', "true 2026", { filename: "reviver.mjs" }),
        note("Circular check", "A `WeakSet` inside a `replacer` lets you replace any already-seen object with `\"[Circular]\"` instead of crashing."),
      ],
    },
  ],
  mistakes: [
    { title: "Using `JSON.parse(JSON.stringify(obj))` as a general deep clone", text: "It silently drops `undefined`, functions, `Map`/`Set`, and turns `Date` into strings. Use `structuredClone(obj)` instead." },
  ],
  exercises: [
    ex(
      "predict-tojson", "predict", "toJSON() hook",
      "Decide what `JSON.stringify` prints when `toJSON()` is present.",
      'const box = { secret: 123, label: "public", toJSON() { return { label: this.label }; } };\nconsole.log(JSON.stringify(box));',
      '{"label":"public"}',
      ["`JSON.stringify` calls `box.toJSON()` first."],
      'const box = { secret: 123, label: "public", toJSON() { return { label: this.label }; } };\nconsole.log(JSON.stringify(box));',
      "`toJSON()` lets an object control its own JSON representation, hiding `secret`.",
    ),
    ex(
      "predict-allowlist", "predict", "Array replacer allowlist",
      "What does `JSON.stringify(obj, [\"id\", \"name\"])` keep?",
      'const obj = { id: 1, name: "Asha", password: "123" };\nconsole.log(JSON.stringify(obj, ["id", "name"]));',
      '{"id":1,"name":"Asha"}',
      ["An array replacer acts as a strict allowlist of property names."],
      'const obj = { id: 1, name: "Asha", password: "123" };\nconsole.log(JSON.stringify(obj, ["id", "name"]));',
      "`password` is excluded because it is not in the allowlist.",
    ),
    ex(
      "fix-circular-json", "fix", "Prevent circular TypeError",
      "`JSON.stringify(node)` throws `TypeError` because `node.self = node`. Pass a `replacer` with a `WeakSet` that returns `\"[Circular]\"` for seen objects.",
      'const node = { name: "root" };\nnode.self = node;\nconsole.log(JSON.stringify(node));',
      '{"name":"root","self":"[Circular]"}',
      ["Track `seen = new WeakSet()` in a replacer `(k, v)`."],
      'const node = { name: "root" };\nnode.self = node;\nconst seen = new WeakSet();\nconsole.log(JSON.stringify(node, (k, v) => {\n  if (typeof v === "object" && v !== null) {\n    if (seen.has(v)) return "[Circular]";\n    seen.add(v);\n  }\n  return v;\n}));',
      "Recording each visited object in a `WeakSet` breaks cycles safely.",
      { verify: false, reason: "Starter code throws TypeError on circular object." },
    ),
    ex(
      "complete-pretty-json", "complete", "Pretty-print JSON with 2 spaces",
      "Replace `___` so `JSON.stringify` indents with 2 spaces.",
      'const text = JSON.stringify({ a: 1 }, null, ___);\nconsole.log(text);',
      '{\n  "a": 1\n}',
      ["Pass `2` as the third (`space`) argument."],
      'const text = JSON.stringify({ a: 1 }, null, 2);\nconsole.log(text);',
      "The third argument to `JSON.stringify` sets indentation.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-redact-keys", "build", "Redact sensitive keys during JSON.stringify",
      "Write `redactJson(obj, secretKeys)` that serializes `obj` while replacing any property whose key is in `secretKeys` with `\"[REDACTED]\"`.",
      'function redactJson(obj, secretKeys) {\n  return "";\n}\n\nconsole.log(redactJson({ user: "asha", token: "abc" }, ["token"]));',
      '{"user":"asha","token":"[REDACTED]"}',
      ["Pass `(k, v) => (secretKeys.includes(k) ? \"[REDACTED]\" : v)` to `JSON.stringify`."],
      'function redactJson(obj, secretKeys) {\n  return JSON.stringify(obj, (k, v) => (secretKeys.includes(k) ? "[REDACTED]" : v));\n}\n\nconsole.log(redactJson({ user: "asha", token: "abc" }, ["token"]));',
      "A replacer function redacts secrets at any nesting depth.",
      {
        starter: 'export function redactJson(obj, secretKeys) {\n  return "";\n}',
        packCode: 'export function redactJson(obj, secretKeys) {\n  return JSON.stringify(obj, (k, v) => (secretKeys.includes(k) ? "[REDACTED]" : v));\n}',
        tests: 'assert.equal(ex.redactJson({ user: "asha", token: "abc" }, ["token"]), \'{"user":"asha","token":"[REDACTED]"}\');',
      },
    ),
    ex(
      "challenge-revive-dates", "challenge", "Revive ISO dates in JSON.parse",
      "Write `parseWithDates(jsonStr)` that uses a `reviver` to turn ISO date strings matching `/^\\d{4}-\\d{2}-\\d{2}T/` into `Date` objects.",
      'function parseWithDates(jsonStr) {\n  return null;\n}\n\nconst out = parseWithDates(\'{"at":"2026-05-01T10:00:00.000Z","n":3}\');\nconsole.log(out.at instanceof Date, out.n);',
      "true 3",
      ["In the reviver `(k, v)`, if `typeof v === \"string\" && /^\\d{4}-\\d{2}-\\d{2}T/.test(v)` return `new Date(v)`, else `v`."],
      'function parseWithDates(jsonStr) {\n  return JSON.parse(jsonStr, (k, v) =>\n    typeof v === "string" && /^\\d{4}-\\d{2}-\\d{2}T/.test(v) ? new Date(v) : v\n  );\n}\n\nconst out = parseWithDates(\'{"at":"2026-05-01T10:00:00.000Z","n":3}\');\nconsole.log(out.at instanceof Date, out.n);',
      "A reviver restores `Date` instances automatically across nested JSON payloads.",
      {
        starter: 'export function parseWithDates(jsonStr) {\n  return null;\n}',
        packCode: 'export function parseWithDates(jsonStr) {\n  return JSON.parse(jsonStr, (k, v) =>\n    typeof v === "string" && /^\\d{4}-\\d{2}-\\d{2}T/.test(v) ? new Date(v) : v\n  );\n}',
        tests: 'const out = ex.parseWithDates(\'{"at":"2026-05-01T10:00:00.000Z","n":3}\');\nassert.equal(out.at instanceof Date, true);\nassert.equal(out.n, 3);',
      },
    ),
  ],
  takeaways: [
    "Use `toJSON()` or a `replacer` to customize `JSON.stringify`, and a `reviver` to restore types in `JSON.parse`.",
    "Use `structuredClone(obj)`—not `JSON.parse(JSON.stringify(obj))`—for deep cloning.",
  ],
  next: { id: "m10-review", connection: "Review Module 10 with the ContactBook mini project and 15-question quiz." },
  references: [
    { title: "MDN: structuredClone()", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone", note: "Modern deep cloning." },
  ],
});
