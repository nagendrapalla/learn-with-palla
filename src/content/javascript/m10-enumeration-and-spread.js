// JavaScript course, Module 10, Lesson 37: Object enumeration, spread and assign.
import { lesson, p, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m10-enumeration-and-spread",
  n: 37,
  module: 10,
  title: "Object enumeration, spread and assign",
  subtitle: "Object.keys/values/entries, for-in, spread and Object.assign patterns",
  intro:
    "Modern JavaScript inspects and transforms objects using `Object.keys`, `Object.values`, `Object.entries`, `Object.fromEntries`, and object spread (`{ ...a, ...b }`).",
  objectives: [
    "Iterate own enumerable keys, values, and `[key, value]` pairs with `Object.keys/values/entries`",
    "Transform object entries with `Object.entries(obj)` -> `.map()`/`.filter()` -> `Object.fromEntries(...)`",
    "Merge objects immutably with `{ ...defaults, ...overrides }` vs mutating `Object.assign(target, src)`",
  ],
  parts: [
    {
      id: "entries-fromentries",
      short: "keys, entries, fromEntries",
      title: "Object.keys, values, entries and fromEntries",
      minutes: 3,
      blocks: [
        p("`Object.entries(obj)` turns an object into an array of `[key, value]` pairs so you can use `map` and `filter`, then `Object.fromEntries(pairs)` turns the pairs back into an object:"),
        code('const prices = { tea: 3, cake: 6, water: 1 };\nconst doubled = Object.fromEntries(\n  Object.entries(prices).map(([k, v]) => [k, v * 2])\n);\nconsole.log(JSON.stringify(doubled));', '{"tea":6,"cake":12,"water":2}', { since: "2019", filename: "entries-transform.mjs" }),
      ],
    },
    {
      id: "spread-assign",
      short: "Spread & assign",
      title: "Object spread vs Object.assign",
      minutes: 2,
      blocks: [
        p("`{ ...a, ...b }` creates a brand-new object where later properties overwrite earlier ones. By contrast, `Object.assign(target, src)` **mutates `target` in place** and returns it—so pass `{}` as the first argument (`Object.assign({}, a, b)`) if you don't want to mutate `a`."),
        code('const defaults = { host: "localhost", port: 3000 };\nconst merged = { ...defaults, port: 8080 };\nconsole.log(defaults.port, merged.port);', "3000 8080", { filename: "object-spread.mjs" }),
        note("Shallow copy reminder", "Both `{ ...obj }` and `Object.assign({}, obj)` are shallow copies: nested objects still share references."),
      ],
    },
  ],
  mistakes: [
    { title: "Calling `Object.assign(defaults, userOpts)`", text: "Mutates `defaults` in place! Use `{ ...defaults, ...userOpts }` instead." },
  ],
  exercises: [
    ex(
      "predict-spread-order", "predict", "Property override order in spread",
      "Decide what this script prints before running it.",
      'const a = { x: 1, y: 2 };\nconst b = { y: 99, z: 3 };\nconsole.log(JSON.stringify({ ...a, ...b }));',
      '{"x":1,"y":99,"z":3}',
      ["Later keys overwrite earlier keys: `b.y` (`99`) overwrites `a.y` (`2`)."],
      'const a = { x: 1, y: 2 };\nconst b = { y: 99, z: 3 };\nconsole.log(JSON.stringify({ ...a, ...b }));',
      "Object spread applies properties left-to-right, so later spreads win on collisions.",
    ),
    ex(
      "predict-fromentries", "predict", "Filtering an object with fromEntries",
      "What does filtering `Object.entries` produce?",
      'const scores = { a: 10, b: 40, c: 25 };\nconst high = Object.fromEntries(Object.entries(scores).filter(([, v]) => v >= 25));\nconsole.log(JSON.stringify(high));',
      '{"b":40,"c":25}',
      ["Only entries with `v >= 25` remain."],
      'const scores = { a: 10, b: 40, c: 25 };\nconst high = Object.fromEntries(Object.entries(scores).filter(([, v]) => v >= 25));\nconsole.log(JSON.stringify(high));',
      "`Object.entries` -> `filter` -> `Object.fromEntries` is the idiomatic way to filter an object by value or key.",
    ),
    ex(
      "fix-assign-mutation", "fix", "Stop mutating defaults with Object.assign",
      "`mergeConfig` mutates `DEFAULTS` in place because `DEFAULTS` is the first argument to `Object.assign`. Use `{ ...DEFAULTS, ...overrides }`.",
      'const DEFAULTS = { retries: 3, timeout: 1000 };\nfunction mergeConfig(overrides) {\n  return Object.assign(DEFAULTS, overrides);\n}\nconst cfg = mergeConfig({ retries: 5 });\nconsole.log(DEFAULTS.retries, cfg.retries);',
      "3 5",
      ["Replace `Object.assign(DEFAULTS, overrides)` with `{ ...DEFAULTS, ...overrides }`."],
      'const DEFAULTS = { retries: 3, timeout: 1000 };\nfunction mergeConfig(overrides) {\n  return { ...DEFAULTS, ...overrides };\n}\nconst cfg = mergeConfig({ retries: 5 });\nconsole.log(DEFAULTS.retries, cfg.retries);',
      "Spreading into `{}` leaves `DEFAULTS` untouched.",
    ),
    ex(
      "complete-from-entries", "complete", "Rebuild object from entries",
      "Replace `___` so `invert(obj)` swaps keys and values.",
      'function invert(obj) {\n  return Object.___(Object.entries(obj).map(([k, v]) => [v, k]));\n}\nconsole.log(JSON.stringify(invert({ a: "1", b: "2" })));',
      '{"1":"a","2":"b"}',
      ["Use `Object.fromEntries(...)`."],
      'function invert(obj) {\n  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [v, k]));\n}\nconsole.log(JSON.stringify(invert({ a: "1", b: "2" })));',
      "`Object.fromEntries` constructs an object from `[key, value]` pairs.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-pick", "build", "Pick selected keys from an object",
      "Write `pick(obj, keys)` returning a new object containing only the keys in `keys` that exist on `obj` (`Object.hasOwn(obj, k)`).",
      'function pick(obj, keys) {\n  return {};\n}\n\nconsole.log(JSON.stringify(pick({ a: 1, b: 2, c: 3 }, ["a", "c", "missing"])));',
      '{"a":1,"c":3}',
      ["Loop over `keys` (or `Object.fromEntries(keys.filter(k => Object.hasOwn(obj, k)).map(k => [k, obj[k]]))`)."],
      'function pick(obj, keys) {\n  const out = {};\n  for (const k of keys) {\n    if (Object.hasOwn(obj, k)) out[k] = obj[k];\n  }\n  return out;\n}\n\nconsole.log(JSON.stringify(pick({ a: 1, b: 2, c: 3 }, ["a", "c", "missing"])));',
      "Checking `Object.hasOwn(obj, k)` ensures missing or inherited keys are not copied.",
      {
        starter: 'export function pick(obj, keys) {\n  return {};\n}',
        packCode: 'export function pick(obj, keys) {\n  const out = {};\n  for (const k of keys) {\n    if (Object.hasOwn(obj, k)) out[k] = obj[k];\n  }\n  return out;\n}',
        tests: 'assert.deepEqual(ex.pick({ a: 1, b: 2, c: 3 }, ["a", "c", "missing"]), { a: 1, c: 3 });',
      },
    ),
    ex(
      "challenge-map-values", "challenge", "Transform every value in an object",
      "Write `mapValues(obj, fn)` that returns a new object with the same own keys and each value transformed by `fn(val, key)`.",
      'function mapValues(obj, fn) {\n  return {};\n}\n\nconsole.log(JSON.stringify(mapValues({ x: 2, y: 5 }, (v) => v * 10)));',
      '{"x":20,"y":50}',
      ["Use `Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, fn(v, k)]))`."],
      'function mapValues(obj, fn) {\n  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, fn(v, k)]));\n}\n\nconsole.log(JSON.stringify(mapValues({ x: 2, y: 5 }, (v) => v * 10)));',
      "`Object.entries` + `Object.fromEntries` makes `mapValues` a clean one-liner.",
      {
        starter: 'export function mapValues(obj, fn) {\n  return {};\n}',
        packCode: 'export function mapValues(obj, fn) {\n  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, fn(v, k)]));\n}',
        tests: 'assert.deepEqual(ex.mapValues({ x: 2, y: 5 }, (v) => v * 10), { x: 20, y: 50 });\nassert.deepEqual(ex.mapValues({}, (v) => v), {});',
      },
    ),
  ],
  takeaways: [
    "Use `Object.entries(obj)` + `Object.fromEntries(pairs)` to filter or map objects immutably.",
    "Use `{ ...a, ...b }` instead of mutating `Object.assign(a, b)`.",
  ],
  next: { id: "m10-destructuring", connection: "Next, master object destructuring, aliasing, defaults, and nested extraction." },
  references: [
    { title: "MDN: Object.fromEntries()", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/fromEntries", note: "Building objects from key-value pairs." },
  ],
});
