import { lesson, p, note, warn, code, part, ex, pack } from "./_kit.js";

export default lesson({
  id: "m48-es2019",
  n: 189,
  module: 48,
  packTitle: "Module 48 practice pack",
  title: "ES2019: flat, fromEntries, trimStart and optional catch",
  subtitle: "Array.flat/flatMap, Object.fromEntries, String.trimStart/trimEnd and catch omission.",
  intro:
    "ES2019 focused on small, high-impact standard library additions: flattening nested arrays (`flat`, `flatMap`), converting key-value pairs back into objects (`Object.fromEntries`), standardising string trimming (`trimStart`/`trimEnd`), and omitting unused `catch` bindings.",
  introExtra: [
    pack("m48", "ECMAScript 2019–2020", "flatMap, Object.fromEntries, ??, ?., BigInt and Promise.allSettled."),
  ],
  objectives: [
    "Flatten arrays with `flat(depth)` and map-then-flatten in one pass with `flatMap()`",
    "Transform objects cleanly using `Object.entries()` + `Object.fromEntries()`",
    "Use `trimStart()`/`trimEnd()` and optional `catch {}` bindings",
  ],
  parts: [
    part(
      "01",
      "Array.prototype.flat and flatMap",
      3,
      p(
        "`flat(depth = 1)` flattens nested arrays up to `depth` levels (pass `Infinity` for arbitrary depth). `flatMap(fn)` maps each element and flattens one level — ideal for 1-to-many or filter-and-map in a single pass."
      ),
      code(
        `console.log([1, [2, [3, 4]]].flat(2));

const sentences = ['hi there', 'es 2019'];
const words = sentences.flatMap((s) => s.split(' '));
console.log(words);`,
        `[ 1, 2, 3, 4 ]\n[ 'hi', 'there', 'es', '2019' ]`
      )
    ),
    part(
      "02",
      "Object.fromEntries",
      3,
      p(
        "`Object.fromEntries(iterable)` turns any `[key, value]` iterable (`Map`, `URLSearchParams`, or `Object.entries(obj).filter(...)`) back into a plain object."
      ),
      code(
        `const prices = { apple: 2, banana: 1, cherry: 5 };
const expensive = Object.fromEntries(
  Object.entries(prices).filter(([, price]) => price >= 2)
);
console.log(expensive);`,
        `{ apple: 2, cherry: 5 }`
      )
    ),
    part(
      "03",
      "trimStart/trimEnd and optional catch binding",
      2,
      p(
        "`trimStart()` and `trimEnd()` replaced non-standard `trimLeft`/`trimRight`. Optional `catch {}` lets you ignore the error variable when you only care that an operation failed."
      ),
      code(
        `console.log('   hello   '.trimStart());
console.log('   hello   '.trimEnd());

function safeJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
console.log(safeJson('{bad}'), safeJson('{"ok":1}'));`,
        `hello   \n   hello\nnull { ok: 1 }`
      )
    ),
  ],
  mistakes: [
    {
      title: "Calling `flat()` expecting deep flattening by default",
      body: "`arr.flat()` defaults to depth `1`. Pass `arr.flat(Infinity)` when nesting depth is unknown.",
    },
  ],
  exercises: [
    ex(
      "m48-e1",
      "code",
      "Filter and transform an object with Object.fromEntries",
      "Write `doubleValues(obj, min)` that keeps entries with value `>= min` and doubles their values using `Object.entries` + `Object.fromEntries`. Log `doubleValues({ a: 1, b: 3, c: 5 }, 3)`.",
      `function doubleValues(obj, min) { /* ... */ }`,
      `{ b: 6, c: 10 }`,
      [
        "Filter `Object.entries(obj)` where `v >= min`, then map `[k, v * 2]`.",
        "Wrap in `Object.fromEntries(...)`.",
      ],
      `function doubleValues(obj, min) {
  return Object.fromEntries(
    Object.entries(obj)
      .filter(([, v]) => v >= min)
      .map(([k, v]) => [k, v * 2])
  );
}
console.log(doubleValues({ a: 1, b: 3, c: 5 }, 3));`,
      "Pairing Object.entries with Object.fromEntries lets you use full Array methods on objects.",
      {
        starter: `function doubleValues(obj, min) {
  // filter >= min and double values
}`,
        packCode: `export function doubleValues(obj, min) {
  return Object.fromEntries(
    Object.entries(obj)
      .filter(([, v]) => v >= min)
      .map(([k, v]) => [k, v * 2])
  );
}`,
        tests: `assert.deepEqual(ex.doubleValues({ a: 1, b: 3, c: 5 }, 3), { b: 6, c: 10 });`,
      }
    ),
  ],
  takeaways: [
    "`flat(depth)` and `flatMap(fn)` handle nested arrays concisely.",
    "`Object.fromEntries` completes the round-trip with `Object.entries` and `Map`.",
    "Optional `catch {}` avoids unused `err` parameters when fallback is all you need.",
  ],
  next: {
    id: "m48-es2020",
    title: "ES2020: ??, ?., BigInt, globalThis and dynamic import",
    why: "Explore ES2020 — the biggest ergonomics upgrade since ES2015.",
  },
});
