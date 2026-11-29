// JavaScript course, Module 20, Lesson 80: Symbols as keys, groupBy and Object.fromEntries.
import { lesson, p, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m20-symbols-and-groupby",
  n: 80,
  module: 20,
  title: "Symbols as keys, groupBy and Object.fromEntries",
  subtitle: "Symbol property keys, Object.getOwnPropertySymbols, Object.groupBy and Map.groupBy",
  intro:
    "`Symbol` keys let libraries attach metadata to any object without colliding with user properties or showing up in `Object.keys` / `JSON.stringify`. Meanwhile, ES2024 `Object.groupBy` and `Map.groupBy` group arrays in a single built-in call.",
  objectives: [
    "Attach collision-free metadata using `Symbol` property keys and read them with `Object.getOwnPropertySymbols`",
    "Use `Symbol.for(key)` / `Symbol.keyFor(sym)` for shared global symbols",
    "Group arrays cleanly with ES2024 `Object.groupBy` and `Map.groupBy`",
  ],
  parts: [
    {
      id: "symbol-keys",
      short: "Symbol keys",
      title: "Symbols as hidden metadata keys",
      minutes: 2,
      blocks: [
        p("A `Symbol` key (`obj[META] = ...`) is skipped by `Object.keys()`, `for...in`, and `JSON.stringify()`, yet visible via `Object.getOwnPropertySymbols(obj)` or `Reflect.ownKeys(obj)`."),
        code('const META = Symbol("meta");\nconst user = { name: "Asha", [META]: { version: 2 } };\nconsole.log(Object.keys(user).join(","), Object.getOwnPropertySymbols(user).length, user[META].version);', "name 1 2", { filename: "symbol-keys.mjs" }),
      ],
    },
    {
      id: "groupby",
      short: "groupBy",
      title: "Grouping with Object.groupBy and Map.groupBy",
      minutes: 3,
      blocks: [
        p("ES2024 added `Object.groupBy(items, callback)` (returns a **null-prototype** object) and `Map.groupBy(items, callback)` (returns a `Map`, great when group keys are objects or booleans):"),
        code('const items = [\n  { name: "Apple", kind: "fruit" },\n  { name: "Carrot", kind: "veg" },\n  { name: "Pear", kind: "fruit" },\n];\nconst grouped = Object.groupBy(items, (x) => x.kind);\nconsole.log(grouped.fruit.length, Object.getPrototypeOf(grouped));', "2 null", { since: "2024", filename: "group-by.mjs" }),
        note("Object.groupBy returns null-prototype", "Because `Object.groupBy` creates an `Object.create(null)` object, grouping by a key named `\"toString\"` or `\"constructor\"` never collides with `Object.prototype`!"),
      ],
    },
  ],
  mistakes: [
    { title: "Using `JSON.stringify` expecting Symbol keys to serialize", text: "`JSON.stringify` ignores Symbol keys and Symbol values completely." },
  ],
  exercises: [
    ex(
      "predict-symbol-for", "predict", "Symbol.for global registry",
      "Decide what `Symbol.for(\"app.id\") === Symbol.for(\"app.id\")` prints.",
      'const a = Symbol.for("app.id");\nconst b = Symbol.for("app.id");\nconsole.log(a === b, Symbol.keyFor(a));',
      "true app.id",
      ["Unlike `Symbol(\"x\")`, `Symbol.for(\"x\")` looks up or registers in the global symbol registry."],
      'const a = Symbol.for("app.id");\nconst b = Symbol.for("app.id");\nconsole.log(a === b, Symbol.keyFor(a));',
      "`Symbol.for` shares symbols by string key across realms; `Symbol()` always makes a fresh unique symbol.",
    ),
    ex(
      "predict-groupby-proto", "predict", "Object.groupBy null-prototype",
      "What does `Object.getPrototypeOf(Object.groupBy(...))` return?",
      'const g = Object.groupBy([1, 2, 3], (n) => (n % 2 === 0 ? "even" : "odd"));\nconsole.log(g.even.join(","), Object.getPrototypeOf(g));',
      "2 null",
      ["`Object.groupBy` returns a null-prototype object."],
      'const g = Object.groupBy([1, 2, 3], (n) => (n % 2 === 0 ? "even" : "odd"));\nconsole.log(g.even.join(","), Object.getPrototypeOf(g));',
      "`Object.groupBy` uses `null` prototype for prototype-pollution safety.",
    ),
    ex(
      "fix-symbol-bracket", "fix", "Use bracket notation for Symbol keys",
      "`obj.META` looks up the string key `\"META\"`, not the Symbol `META`. Use `obj[META]`.",
      'const META = Symbol("meta");\nconst obj = { [META]: "secret" };\nconsole.log(obj.META);',
      "secret",
      ["Write `obj[META]`."],
      'const META = Symbol("meta");\nconst obj = { [META]: "secret" };\nconsole.log(obj[META]);',
      "Symbol keys must always be accessed with bracket notation `[sym]`.",
    ),
    ex(
      "complete-map-groupby", "complete", "Group by boolean with Map.groupBy",
      "Replace `___` so `Map.groupBy` groups numbers into `true` and `false` buckets.",
      'const byEven = Map.___([1, 2, 3, 4], (n) => n % 2 === 0);\nconsole.log(byEven.get(true).join(","));',
      "2,4",
      ["Call `Map.groupBy`."],
      'const byEven = Map.groupBy([1, 2, 3, 4], (n) => n % 2 === 0);\nconsole.log(byEven.get(true).join(","));',
      "`Map.groupBy` preserves non-string keys like booleans (`true`/`false`) or objects.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-group-by-first-letter", "build", "Group words by first letter",
      "Write `groupByInitial(words)` using `Object.groupBy` keyed by `w[0].toLowerCase()`.",
      'function groupByInitial(words) {\n  return {};\n}\n\nconst g = groupByInitial(["Apple", "ant", "Boat"]);\nconsole.log(g.a.join(","), g.b.join(","));',
      "Apple,ant Boat",
      ["Return `Object.groupBy(words, (w) => w[0].toLowerCase())`."],
      'function groupByInitial(words) {\n  return Object.groupBy(words, (w) => w[0].toLowerCase());\n}\n\nconst g = groupByInitial(["Apple", "ant", "Boat"]);\nconsole.log(g.a.join(","), g.b.join(","));',
      "`Object.groupBy` replaces verbose `reduce` grouping boilerplate.",
      {
        starter: 'export function groupByInitial(words) {\n  return {};\n}',
        packCode: 'export function groupByInitial(words) {\n  return Object.groupBy(words, (w) => w[0].toLowerCase());\n}',
        tests: 'const g = ex.groupByInitial(["Apple", "ant", "Boat"]);\nassert.deepEqual(g.a, ["Apple", "ant"]);\nassert.deepEqual(g.b, ["Boat"]);',
      },
    ),
    ex(
      "challenge-attach-meta", "challenge", "Non-colliding Symbol metadata",
      "Write `tagWithId(obj, id)` using a module-level `const ID_SYM = Symbol(\"id\")` to store `obj[ID_SYM] = id` (returning `obj`), and `readId(obj)` returning `obj[ID_SYM]`.",
      'const ID_SYM = Symbol("id");\nfunction tagWithId(obj, id) { return obj; }\nfunction readId(obj) { return undefined; }\n\nconst item = tagWithId({ id: "user-field" }, 99);\nconsole.log(item.id, readId(item));',
      "user-field 99",
      ["Assign `obj[ID_SYM] = id;` in `tagWithId` and return `obj[ID_SYM]` in `readId`."],
      'const ID_SYM = Symbol("id");\nfunction tagWithId(obj, id) {\n  obj[ID_SYM] = id;\n  return obj;\n}\nfunction readId(obj) {\n  return obj[ID_SYM];\n}\n\nconst item = tagWithId({ id: "user-field" }, 99);\nconsole.log(item.id, readId(item));',
      "`item.id` and `item[ID_SYM]` coexist with zero collision.",
      {
        starter: 'const ID_SYM = Symbol("id");\nexport function tagWithId(obj, id) { return obj; }\nexport function readId(obj) { return undefined; }',
        packCode: 'const ID_SYM = Symbol("id");\nexport function tagWithId(obj, id) {\n  obj[ID_SYM] = id;\n  return obj;\n}\nexport function readId(obj) {\n  return obj[ID_SYM];\n}',
        tests: 'const item = ex.tagWithId({ id: "user-field" }, 99);\nassert.equal(item.id, "user-field");\nassert.equal(ex.readId(item), 99);',
      },
    ),
  ],
  takeaways: [
    "Symbol property keys avoid name collisions and stay hidden from `Object.keys` and `JSON.stringify`.",
    "ES2024 `Object.groupBy` and `Map.groupBy` group arrays cleanly in one call.",
  ],
  next: { id: "m20-review", connection: "Review Module 20 with the ConfigStore mini project and 15-question quiz." },
  references: [
    { title: "MDN: Object.groupBy()", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/groupBy", note: "ES2024 grouping." },
  ],
});
