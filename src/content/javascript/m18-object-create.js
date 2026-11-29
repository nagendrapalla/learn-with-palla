// JavaScript course, Module 18, Lesson 70: Object.create and prototypal inheritance.
import { lesson, p, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m18-object-create",
  n: 70,
  module: 18,
  title: "Object.create and prototypal inheritance",
  subtitle: "Object.create(), prototype chain setup and delegation vs classical inheritance",
  intro:
    "`Object.create(proto)` creates a brand-new object whose `[[Prototype]]` is `proto`—letting objects delegate directly to other objects without constructor functions or `new`.",
  objectives: [
    "Create delegation chains with `Object.create(proto)`",
    "Create prototype-less dictionary objects with `Object.create(null)`",
    "Contrast OLOO (Objects Linked to Other Objects) delegation with classical inheritance",
  ],
  parts: [
    {
      id: "oloo",
      short: "Object.create",
      title: "Direct delegation and Object.create(null)",
      minutes: 3,
      blocks: [
        p("Passing an object `proto` to `Object.create(proto)` links the new object directly to `proto`. Passing `null` creates a pure key-value bag with **no** `Object.prototype` methods (`toString`, `constructor`, `__proto__`):"),
        code('const greeterProto = {\n  greet() { return `Hello, ${this.name}`; },\n};\nconst alice = Object.create(greeterProto);\nalice.name = "Alice";\nconsole.log(alice.greet());\n\nconst dict = Object.create(null);\nconsole.log("toString" in dict);', "Hello, Alice\nfalse", { filename: "object-create.mjs" }),
        note("Why Object.setPrototypeOf is discouraged", "Changing an existing object's prototype at runtime via `Object.setPrototypeOf` deoptimises V8 hidden classes; always set the prototype at creation time with `Object.create` or `class`."),
      ],
    },
  ],
  mistakes: [
    { title: "Calling `dict.hasOwnProperty(k)` on `Object.create(null)`", text: "Null-prototype objects have no `Object.prototype` methods, so `dict.hasOwnProperty` throws `TypeError`! Use `Object.hasOwn(dict, k)`." },
  ],
  exercises: [
    ex(
      "predict-null-proto", "predict", "Null-prototype object",
      "Decide what `Object.create(null)` prints for `\"constructor\" in dict`.",
      'const dict = Object.create(null);\ndict.key = 1;\nconsole.log("key" in dict, "constructor" in dict, typeof dict.toString);',
      "true false undefined",
      ["With `null` as prototype, `dict` has no inherited properties at all."],
      'const dict = Object.create(null);\ndict.key = 1;\nconsole.log("key" in dict, "constructor" in dict, typeof dict.toString);',
      "`Object.create(null)` is completely immune to `Object.prototype` collisions.",
    ),
    ex(
      "predict-oloo-this", "predict", "Method delegation with this",
      "What does `child.area()` print?",
      'const shape = { area() { return this.w * this.h; } };\nconst rect = Object.create(shape);\nrect.w = 3; rect.h = 4;\nconsole.log(rect.area());',
      "12",
      ["`rect.area()` finds `area` on `shape`, while `this` inside `area` is still `rect`."],
      'const shape = { area() { return this.w * this.h; } };\nconst rect = Object.create(shape);\nrect.w = 3; rect.h = 4;\nconsole.log(rect.area());',
      "Implicit binding sets `this` to the receiver `rect`, even when `area` lives on `shape`.",
    ),
    ex(
      "fix-null-proto-hasown", "fix", "Fix hasOwnProperty crash on null-prototype object",
      "`dict.hasOwnProperty(\"a\")` throws `TypeError` because `dict` has `null` prototype. Use `Object.hasOwn(dict, \"a\")`.",
      'const dict = Object.create(null);\ndict.a = 1;\nconsole.log(dict.hasOwnProperty("a"));',
      "true",
      ["Use `Object.hasOwn(dict, \"a\")`."],
      'const dict = Object.create(null);\ndict.a = 1;\nconsole.log(Object.hasOwn(dict, "a"));',
      "`Object.hasOwn` works on every object, including `Object.create(null)`.",
      { verify: false, reason: "Starter code throws TypeError on purpose." },
    ),
    ex(
      "complete-create-null", "complete", "Create a prototype-less dictionary",
      "Replace `___` so `safeMap` has no `Object.prototype`.",
      'const safeMap = Object.create(___);\nconsole.log(Object.getPrototypeOf(safeMap));',
      "null",
      ["Pass `null`."],
      'const safeMap = Object.create(null);\nconsole.log(Object.getPrototypeOf(safeMap));',
      "`Object.create(null)` sets `[[Prototype]]` to `null`.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-delegate", "build", "Create a linked object with initial properties",
      "Write `inheritWith(proto, props)` that creates an object linked to `proto` via `Object.create(proto)` and copies own enumerable properties from `props` with `Object.assign`.",
      'function inheritWith(proto, props) {\n  return {};\n}\n\nconst base = { greet() { return `Hi ${this.name}`; } };\nconst u = inheritWith(base, { name: "Asha" });\nconsole.log(u.greet(), Object.getPrototypeOf(u) === base);',
      "Hi Asha true",
      ["Return `Object.assign(Object.create(proto), props)`."],
      'function inheritWith(proto, props) {\n  return Object.assign(Object.create(proto), props);\n}\n\nconst base = { greet() { return `Hi ${this.name}`; } };\nconst u = inheritWith(base, { name: "Asha" });\nconsole.log(u.greet(), Object.getPrototypeOf(u) === base);',
      "`Object.assign(Object.create(proto), props)` sets up delegation and own properties in one clean expression.",
      {
        starter: 'export function inheritWith(proto, props) {\n  return {};\n}',
        packCode: 'export function inheritWith(proto, props) {\n  return Object.assign(Object.create(proto), props);\n}',
        tests: 'const base = { greet() { return `Hi ${this.name}`; } };\nconst u = ex.inheritWith(base, { name: "Asha" });\nassert.equal(u.greet(), "Hi Asha");\nassert.equal(Object.getPrototypeOf(u), base);',
      },
    ),
    ex(
      "challenge-safe-dict", "challenge", "Build a prototype-safe dictionary",
      "Write `createSafeDict(entries = [])` returning an `Object.create(null)` object populated with `[k, v]` pairs from `entries`.",
      'function createSafeDict(entries = []) {\n  return {};\n}\n\nconst d = createSafeDict([["toString", "ok"]]);\nconsole.log(d.toString, Object.getPrototypeOf(d));',
      "ok null",
      ["Create `const dict = Object.create(null);`, loop `for (const [k, v] of entries) dict[k] = v;`, and `return dict;`."],
      'function createSafeDict(entries = []) {\n  const dict = Object.create(null);\n  for (const [k, v] of entries) dict[k] = v;\n  return dict;\n}\n\nconst d = createSafeDict([["toString", "ok"]]);\nconsole.log(d.toString, Object.getPrototypeOf(d));',
      "Keys like `toString` work as ordinary data without colliding with `Object.prototype`.",
      {
        starter: 'export function createSafeDict(entries = []) {\n  return {};\n}',
        packCode: 'export function createSafeDict(entries = []) {\n  const dict = Object.create(null);\n  for (const [k, v] of entries) dict[k] = v;\n  return dict;\n}',
        tests: 'const d = ex.createSafeDict([["toString", "ok"]]);\nassert.equal(d.toString, "ok");\nassert.equal(Object.getPrototypeOf(d), null);',
      },
    ),
  ],
  takeaways: [
    "`Object.create(proto)` sets `[[Prototype]]` at creation time without constructors.",
    "`Object.create(null)` creates prototype-less dictionaries; use `Object.hasOwn(dict, key)` on them.",
  ],
  next: { id: "m18-constructor-functions", connection: "Next, look at constructor functions, the new operator, and instanceof." },
  references: [
    { title: "MDN: Object.create()", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/create", note: "Creating objects with a specified prototype." },
  ],
});
