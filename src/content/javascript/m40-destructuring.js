import {
  lesson,
  p,
  note,
  code,
  part,
  ex,
  pack,
} from "./_kit.js";

export default lesson({
  id: "m40-destructuring",
  n: 153,
  module: 40,
  packTitle: "Module 40 practice pack",
  title: "Advanced destructuring and spread",
  subtitle: "Nested, computed key, alias and rest in destructuring, comma operator, void and delete.",
  intro:
    "Destructuring goes far beyond `const { a, b } = obj`. You can destructure nested structures, rename keys with aliases, compute property names dynamically, mix array/object patterns, and even destructure into existing variables.",
  introExtra: [
    pack("m40", "Advanced Language Features", "Computed destructuring, tagged templates, advanced regex and spec-reading exercises."),
  ],
  objectives: [
    "Combine nested object/array destructuring with aliases and defaults",
    "Use computed property keys `[dynamicKey]: targetVar` in destructuring",
    "Understand `void`, the comma operator, and `delete` edge cases",
  ],
  parts: [
    part(
      "01",
      "Nested, computed-key, and sparse array destructuring",
      3,
      p(
        "You can extract dynamic keys with `{ [key]: value = fallback } = obj`, alias nested fields `{ meta: { id: userId } }`, and even extract specific array indices like `{ 0: first, length } = arr`."
      ),
      code(
        `const key = "score";
const payload = { user: { name: "Ada", tags: ["js", "wasm"] }, score: 98 };

const {
  user: { name: displayName, tags: [primaryTag, ...otherTags] },
  [key]: points = 0,
} = payload;

console.log(displayName, primaryTag, otherTags, points);`,
        `Ada js [ 'wasm' ] 98`
      ),
      note(
        "Defaults trigger only on undefined",
        "If `payload.score` is `null`, `points = 0` keeps `null`—destructuring defaults only activate when the property value is strictly `undefined`."
      )
    ),
    part(
      "02",
      "void, comma operator, and delete",
      2,
      p(
        "- `void expr` evaluates `expr` and always returns `undefined` (useful in arrow functions like `onClick={() => void doSomething()}` when you must return `undefined`).\n- `(a, b)` (comma operator) evaluates `a`, discards it, and returns `b`.\n- `delete obj.prop` removes an own configurable property; `delete` on `let`/`const`/`var` bindings is a SyntaxError in strict mode."
      )
    ),
  ],
  mistakes: [
    {
      title: "Destructuring `null` or `undefined` without a fallback object",
      body: "`const { a } = maybeNull` throws TypeError if `maybeNull` is null/undefined. Guard with `const { a } = maybeObj ?? {}`.",
    },
    {
      title: "Forgetting parentheses when destructuring into already-declared variables",
      body: "`{ a } = obj` parses `{` as a block statement! Wrap in parentheses: `({ a } = obj)`.",
    },
  ],
  exercises: [
    ex(
      "m40-e1",
      "code",
      "Dynamic-key extractor with default",
      "Write `extractField(record, key, fallback = null)` using computed-key destructuring that extracts `record[key]` safely (returning `fallback` if `record` is nullish or `record[key]` is `undefined`).",
      `function extractField(record, key, fallback = null) {
  // use computed-key destructuring with fallback
}`,
      `95 null`,
      [
        "Destructure from `record ?? {}`.",
        "Write `const { [key]: value = fallback } = record ?? {}; return value;`.",
      ],
      `export function extractField(record, key, fallback = null) {
  const { [key]: value = fallback } = record ?? {};
  return value;
}

console.log(extractField({ score: 95 }, "score"), extractField(null, "score"));`,
      "Computed-key destructuring over `record ?? {}` handles missing keys and nullish records concisely.",
      {
        starter: `export function extractField(record, key, fallback = null) {
  // TODO
}`,
        packCode: `export function extractField(record, key, fallback = null) {
  const { [key]: value = fallback } = record ?? {};
  return value;
}`,
        tests: `assert.equal(ex.extractField({ a: 10 }, "a"), 10);
assert.equal(ex.extractField({ a: 10 }, "b", "none"), "none");
assert.equal(ex.extractField(null, "a", 0), 0);`,
      }
    ),
  ],
  takeaways: [
    "Computed keys `[key]: alias = default` work directly inside destructuring.",
    "Guard nullable inputs with `?? {}` before destructuring.",
    "`void expr` evaluates `expr` and yields `undefined`.",
  ],
  next: {
    id: "m40-tagged-templates",
    title: "Tagged template literals and String.raw",
    why: "Next, write custom template tags to build XSS-safe HTML or parameterized SQL strings.",
  },
});
