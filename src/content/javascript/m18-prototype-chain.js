// JavaScript course, Module 18, Lesson 69: The prototype chain and property lookup.
import { lesson, p, note, pack, code, ex } from "./_kit.js";

export default lesson({
  id: "m18-prototype-chain",
  n: 69,
  module: 18,
  packTitle: "Module 18: Prototypes and Inheritance",
  title: "The prototype chain and property lookup",
  subtitle: "[[Prototype]] vs .prototype, Object.getPrototypeOf and property shadowing",
  intro:
    "Every object in JavaScript has a hidden `[[Prototype]]` link to another object (or `null`). When you read a property that isn't on the object itself, JavaScript walks up the `[[Prototype]]` chain until it finds it or reaches `null`.",
  objectives: [
    "Inspect `[[Prototype]]` with `Object.getPrototypeOf(obj)` (never rely on legacy `__proto__`)",
    "Distinguish `[[Prototype]]` (on every object) from `Fn.prototype` (a property on constructor functions)",
    "Predict property shadowing when writing `child.prop = value`",
  ],
  introExtra: [
    pack("m18", "Module 18 practice pack", "Starter functions and Node tests for Module 18."),
  ],
  parts: [
    {
      id: "proto-lookup",
      short: "Prototype lookup",
      title: "[[Prototype]] delegation and shadowing",
      minutes: 3,
      blocks: [
        p("Reading `child.greet()` walks `child` -> `parent` -> `Object.prototype` -> `null`. Writing `child.x = 2` sets `x` directly on `child` (shadowing `parent.x` without mutating `parent`!):"),
        code('const animal = { kind: "mammal", speak() { return this.sound; } };\nconst dog = Object.create(animal);\ndog.sound = "woof";\nconsole.log(dog.kind, dog.speak(), Object.getPrototypeOf(dog) === animal);', "mammal woof true", { filename: "proto-chain.mjs" }),
        note("[[Prototype]] vs .prototype", "`Object.getPrototypeOf(obj)` is `obj`'s own `[[Prototype]]` link. `Fn.prototype` is the object that *will become* the `[[Prototype]]` of instances created by `new Fn()`."),
      ],
    },
  ],
  mistakes: [
    { title: "Thinking `child.prop = val` modifies `parent.prop`", text: "Assignment creates an own property on `child` (shadowing `parent.prop`), leaving `parent.prop` untouched." },
  ],
  exercises: [
    ex(
      "predict-shadowing", "predict", "Property shadowing on write",
      "Decide what `parent.x` and `child.x` print.",
      'const parent = { x: 1 };\nconst child = Object.create(parent);\nchild.x = 99;\nconsole.log(parent.x, child.x, Object.hasOwn(child, "x"));',
      "1 99 true",
      ["Assigning `child.x = 99` creates an own property on `child`, leaving `parent.x` at `1`."],
      'const parent = { x: 1 };\nconst child = Object.create(parent);\nchild.x = 99;\nconsole.log(parent.x, child.x, Object.hasOwn(child, "x"));',
      "Writes do not mutate the prototype; they shadow the property on `child`.",
    ),
    ex(
      "predict-chain-end", "predict", "End of the prototype chain",
      "What is `Object.getPrototypeOf(Object.prototype)`?",
      'const obj = {};\nconsole.log(Object.getPrototypeOf(obj) === Object.prototype);\nconsole.log(Object.getPrototypeOf(Object.prototype));',
      "true\nnull",
      ["`Object.prototype` is the root of plain objects, and its prototype is `null`."],
      'const obj = {};\nconsole.log(Object.getPrototypeOf(obj) === Object.prototype);\nconsole.log(Object.getPrototypeOf(Object.prototype));',
      "All prototype chains terminate at `null`.",
    ),
    ex(
      "fix-proto-method", "fix", "Use Object.getPrototypeOf instead of __proto__",
      "Replace legacy `obj.__proto__` with standard `Object.getPrototypeOf(obj)`.",
      'const base = { ok: true };\nconst sub = Object.create(base);\nconsole.log(sub.__proto__ === base);',
      "true",
      ["Use `Object.getPrototypeOf(sub) === base`."],
      'const base = { ok: true };\nconst sub = Object.create(base);\nconsole.log(Object.getPrototypeOf(sub) === base);',
      "`Object.getPrototypeOf` is the standard, spec-clean way to inspect `[[Prototype]]`.",
    ),
    ex(
      "complete-proto-check", "complete", "Check prototype ancestry",
      "Replace `___` so `base.isPrototypeOf(leaf)` returns `true` across two levels.",
      'const base = { a: 1 };\nconst mid = Object.create(base);\nconst leaf = Object.create(mid);\nconsole.log(base.___(leaf));',
      "true",
      ["Call `base.isPrototypeOf(leaf)`."],
      'const base = { a: 1 };\nconst mid = Object.create(base);\nconst leaf = Object.create(mid);\nconsole.log(base.isPrototypeOf(leaf));',
      "`isPrototypeOf` checks anywhere along `leaf`'s `[[Prototype]]` chain.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-chain-depth", "build", "Measure prototype chain depth",
      "Write `chainDepth(obj)` that counts how many prototype links exist above `obj` (e.g. `Object.create(null)` -> `0`, `{}` -> `1`).",
      'function chainDepth(obj) {\n  return 0;\n}\n\nconsole.log(chainDepth(Object.create(null)), chainDepth({}), chainDepth([]));',
      "0 1 2",
      ["Walk `let cur = Object.getPrototypeOf(obj); let d = 0; while (cur !== null) { d++; cur = Object.getPrototypeOf(cur); } return d;`."],
      'function chainDepth(obj) {\n  let d = 0;\n  let cur = Object.getPrototypeOf(obj);\n  while (cur !== null) {\n    d++;\n    cur = Object.getPrototypeOf(cur);\n  }\n  return d;\n}\n\nconsole.log(chainDepth(Object.create(null)), chainDepth({}), chainDepth([]));',
      "`[]` -> `Array.prototype` -> `Object.prototype` -> `null` gives depth `2`.",
      {
        starter: 'export function chainDepth(obj) {\n  return 0;\n}',
        packCode: 'export function chainDepth(obj) {\n  let d = 0;\n  let cur = Object.getPrototypeOf(obj);\n  while (cur !== null) {\n    d++;\n    cur = Object.getPrototypeOf(cur);\n  }\n  return d;\n}',
        tests: 'assert.equal(ex.chainDepth(Object.create(null)), 0);\nassert.equal(ex.chainDepth({}), 1);\nassert.equal(ex.chainDepth([]), 2);',
      },
    ),
    ex(
      "challenge-own-vs-inherited", "challenge", "Separate own vs inherited keys",
      "Write `allEnumerableKeys(obj)` returning `{ own: [...], inherited: [...] }` by walking `for (const k in obj)` and checking `Object.hasOwn(obj, k)`.",
      'function allEnumerableKeys(obj) {\n  return { own: [], inherited: [] };\n}\n\nconst p = { a: 1 };\nconst c = Object.create(p);\nc.b = 2;\nconsole.log(JSON.stringify(allEnumerableKeys(c)));',
      '{"own":["b"],"inherited":["a"]}',
      ["Inside `for (const k in obj)`, push to `own` if `Object.hasOwn(obj, k)` else to `inherited`."],
      'function allEnumerableKeys(obj) {\n  const own = [];\n  const inherited = [];\n  for (const k in obj) {\n    if (Object.hasOwn(obj, k)) own.push(k);\n    else inherited.push(k);\n  }\n  return { own, inherited };\n}\n\nconst p = { a: 1 };\nconst c = Object.create(p);\nc.b = 2;\nconsole.log(JSON.stringify(allEnumerableKeys(c)));',
      "Separating `own` from `inherited` demonstrates exactly what `for...in` vs `Object.keys` sees.",
      {
        starter: 'export function allEnumerableKeys(obj) {\n  return { own: [], inherited: [] };\n}',
        packCode: 'export function allEnumerableKeys(obj) {\n  const own = [];\n  const inherited = [];\n  for (const k in obj) {\n    if (Object.hasOwn(obj, k)) own.push(k);\n    else inherited.push(k);\n  }\n  return { own, inherited };\n}',
        tests: 'const p = { a: 1 };\nconst c = Object.create(p);\nc.b = 2;\nassert.deepEqual(ex.allEnumerableKeys(c), { own: ["b"], inherited: ["a"] });',
      },
    ),
  ],
  takeaways: [
    "Reads walk the `[[Prototype]]` chain up to `null`; writes create own properties on the target object.",
    "Use `Object.getPrototypeOf(obj)` and `proto.isPrototypeOf(obj)` instead of `__proto__`.",
  ],
  next: { id: "m18-object-create", connection: "Next, use Object.create() for direct prototypal delegation and null-prototype dictionaries." },
  references: [
    { title: "MDN: Inheritance and the prototype chain", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain", note: "How JavaScript delegates property lookups." },
  ],
});
