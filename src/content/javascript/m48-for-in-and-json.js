import { lesson, p, note, code, part, ex } from "./_kit.js";

export default lesson({
  id: "m48-for-in-and-json",
  n: 191,
  module: 48,
  title: "for-in ordering, numeric separators and JSON updates",
  subtitle: "Guaranteed for-in order, numeric separator readability and well-formed JSON.stringify.",
  intro:
    "Alongside headline operators, ES2019–ES2021 tightened long-standing rough edges: making `JSON` a valid subset of JS strings, guaranteeing `for...in` key order across engines, producing well-formed UTF-16 from `JSON.stringify`, and adding `_` numeric separators.",
  objectives: [
    "Predict `for...in` and `Object.keys` key ordering (integer indices ascending, then string keys in insertion order)",
    "Write readable large numbers and hex literals using `_` numeric separators",
    "Explain ES2019 JSON superset and well-formed `JSON.stringify` fixes",
  ],
  parts: [
    part(
      "01",
      "Guaranteed for-in and property enumeration order",
      3,
      p(
        "ES2020 standardised `for...in` order to match `OwnPropertyKeys`: non-negative integer indices in ascending numeric order first, followed by remaining string keys in insertion order."
      ),
      code(
        `const mixed = { b: 1, 10: 2, 2: 3, a: 4 };
console.log(Object.keys(mixed));`,
        `[ '2', '10', 'b', 'a' ]`
      ),
      note(
        "Why '2' comes before '10' and 'b'",
        "Array-index keys (`0 <= k < 2^32 - 1`) are always sorted numerically before string keys regardless of insertion order."
      )
    ),
    part(
      "02",
      "Numeric separators (ES2021)",
      2,
      p(
        "Underscores `_` inside numeric literals act as visual separators without changing the value. They work in decimals, hex, binary, and `BigInt`."
      ),
      code(
        `const billion = 1_000_000_000;
const bytes = 0xff_ec_de_5e;
const big = 1_000_000n;
console.log(billion, bytes, big);`,
        `1000000000 4293713502 1000000n`
      )
    ),
    part(
      "03",
      "JSON superset & well-formed JSON.stringify (ES2019)",
      2,
      p(
        "Before ES2019, unescaped U+2028 (Line Separator) and U+2029 (Paragraph Separator) were valid in JSON strings but caused `SyntaxError` in JS string literals. ES2019 made JS a true JSON superset and updated `JSON.stringify` to escape lone UTF-16 surrogates safely."
      ),
      code(
        `const loneSurrogate = '\\uD800';
console.log(JSON.stringify(loneSurrogate));`,
        `"\\ud800"`
      )
    ),
  ],
  mistakes: [
    {
      title: "Placing `_` at the start, end, or next to a decimal point",
      body: "`_100`, `100_`, `1_.5`, and `1__0` are all `SyntaxError`s. Only single underscores between digits are valid.",
    },
  ],
  exercises: [
    ex(
      "m48-e3",
      "code",
      "Predict property enumeration order",
      "Create `const obj = { z: 1, '100': 2, '20': 3, a: 4 }` and log `Object.keys(obj)` to verify integer-index sorting vs string insertion order.",
      `const obj = { z: 1, '100': 2, '20': 3, a: 4 };`,
      `[ '20', '100', 'z', 'a' ]`,
      [
        "Simply call `console.log(Object.keys(obj));`.",
      ],
      `const obj = { z: 1, '100': 2, '20': 3, a: 4 };
console.log(Object.keys(obj));`,
      "Array-index keys ('20', '100') sort numerically first, then string keys ('z', 'a') follow in insertion order.",
      {
        starter: `const obj = { z: 1, '100': 2, '20': 3, a: 4 };
// log Object.keys(obj)`,
        packCode: `export function orderedKeys(obj) {
  return Object.keys(obj);
}`,
        tests: `assert.deepEqual(ex.orderedKeys({ z: 1, '100': 2, '20': 3, a: 4 }), ['20', '100', 'z', 'a']);`,
      }
    ),
  ],
  takeaways: [
    "Non-negative integer keys always sort numerically before insertion-ordered string keys.",
    "`1_000_000` numeric separators improve readability across decimals, hex, binary, and `BigInt`.",
    "ES2019 made JS a true superset of JSON and guaranteed well-formed UTF-16 output from `JSON.stringify`.",
  ],
  next: {
    id: "m48-review",
    title: "Module 48 review",
    why: "Practise migrating pre-2020 defensive code with CodeMigrator and a 15-question quiz.",
  },
});
