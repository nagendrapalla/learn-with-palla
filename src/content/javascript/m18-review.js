// JavaScript course, Module 18 review.
import { review, q, qs } from "./_kit.js";

export default review({
  id: "m18-review",
  module: 18,
  title: "Module 18 review: prototypal shape hierarchy",
  intro:
    "Review `[[Prototype]]` delegation, `Object.getPrototypeOf`, `Object.create`, constructor functions + `new`, `instanceof`, mixins, and prototype pollution.",
  objectives: [
    "Explain `[[Prototype]]` vs `.prototype` clearly",
    "Build prototype chains with `Object.create` or constructor functions",
    "Defend against prototype pollution",
  ],
  ids: [
    "m18-prototype-chain",
    "m18-object-create",
    "m18-constructor-functions",
    "m18-mixin-and-pollution",
  ],
  notes: [
    "[[Prototype]] lookup, Object.getPrototypeOf and property shadowing.",
    "Object.create(proto) delegation and Object.create(null) dictionaries.",
    "The 4 steps of new, Fn.prototype and instanceof.",
    "Mixins with Object.assign and blocking __proto__/constructor/prototype.",
  ],
  project: {
    short: "ShapeHierarchy with Object.create",
    block: {
      title: "ShapeHierarchy",
      goal: "Build a prototypal hierarchy using `Object.create`: a `shapeProto` with `describe()` calling `this.area()`, and `createRect(w, h)` / `createCircle(r)` delegating to `shapeProto`.",
      requirements: [
        "Use `Object.create(shapeProto)`",
        "Override `area()` on each shape factory",
      ],
      steps: [
        "Define `shapeProto = { describe() { return `${this.kind}:${Math.round(this.area() * 100) / 100}`; } }`.",
        "Create `rectProto = Object.create(shapeProto)` and `circleProto = Object.create(shapeProto)`.",
      ],
      starter: 'const shapeProto = { describe() { return `${this.kind}:${this.area()}`; } };\nconsole.log(typeof shapeProto.describe);',
      stretch: [
        "Verify `shapeProto.isPrototypeOf(rect)` is `true`.",
      ],
      solution: {
        code: 'const shapeProto = { describe() { return `${this.kind}:${Math.round(this.area() * 100) / 100}`; } };\nconst rectProto = Object.assign(Object.create(shapeProto), { area() { return this.w * this.h; } });\nfunction createRect(w, h) { return Object.assign(Object.create(rectProto), { kind: "rect", w, h }); }\nconst r = createRect(3, 4);\nconsole.log(r.describe(), shapeProto.isPrototypeOf(r));',
        output: "rect:12 true",
        explanation: "Direct `Object.create` delegation shares `describe()` and `area()` without `class` or `new`.",
      },
    },
  },
  real: {
    lead: "Prototype pollution has caused high-severity CVEs in popular JavaScript deep-merge and query-string libraries.",
    helps: [
      "Using `Map` or `Object.create(null)` for untrusted key-value data prevents `Object.prototype` tampering.",
      "Blocking `__proto__`, `constructor`, and `prototype` in merge utilities stops pollution at the boundary.",
    ],
    title: "How `merge({}, JSON.parse(payload))` led to RCE/auth bypass CVEs",
    text: "When a deep-merge utility walks `target[\"__proto__\"][\"isAdmin\"] = true`, it mutates `Object.prototype` globally across the entire Node.js process, causing `if (user.isAdmin)` checks to pass for unauthenticated users. Guarding `__proto__`/`constructor`/`prototype` or using `Map` eliminates the vulnerability.",
    takeaway: "Never assign or merge arbitrary untrusted keys onto plain objects without blocking `__proto__`, `constructor`, and `prototype`.",
    tryIt: [
      "Inspect `Object.getPrototypeOf(Object.create(null))` vs `Object.getPrototypeOf({})` in Node REPL.",
    ],
  },
  quiz: [
    q("basic", "What terminates every JavaScript prototype chain?", ["Object.prototype", "undefined", "null", "Function.prototype"], 2, "`Object.getPrototypeOf(Object.prototype)` is `null`."),
    q("basic", "What is the standard method to read an object's `[[Prototype]]`?", ["obj.__proto__", "Object.getPrototypeOf(obj)", "obj.prototype", "Object.proto(obj)"], 1, "`Object.getPrototypeOf(obj)` is the standard API."),
    q("basic", "What happens when you write `child.x = 5` where `parent` has `x: 1`?", ["parent.x becomes 5", "child gets an own property `x: 5`, shadowing parent.x", "Throws TypeError", "Nothing happens"], 1, "Writes create own properties on `child` rather than mutating the prototype."),
    q("basic", "What does `Object.create(null)` create?", ["null", "An empty object with NO prototype (`[[Prototype]] === null`)", "A frozen object", "Throws TypeError"], 1, "`Object.create(null)` has no `Object.prototype` methods."),
    q("basic", "What does `obj instanceof Ctor` check?", ["Whether obj was created with class syntax", "Whether `Ctor.prototype` appears anywhere in `obj`'s `[[Prototype]]` chain", "Whether obj has Ctor's own properties", "Whether obj.constructor === Ctor"], 1, "`instanceof` walks `obj`'s prototype chain comparing against `Ctor.prototype`."),
    q("intermediate", "What is the difference between `obj`'s `[[Prototype]]` and `Fn.prototype`?", ["They are the same", "`[[Prototype]]` is an object's actual parent link; `Fn.prototype` is the object assigned as `[[Prototype]]` to instances created by `new Fn()`", "Fn.prototype is null", "Only classes have [[Prototype]]"], 1, "Ordinary objects don't have a `.prototype` property—functions do."),
    q("intermediate", "Why does `dict.hasOwnProperty(\"k\")` throw `TypeError` on `const dict = Object.create(null)`?", ["dict is frozen", "`dict` does not inherit from `Object.prototype`, so it has no `hasOwnProperty` method", "hasOwnProperty is deprecated", "Strict mode blocks it"], 1, "Use `Object.hasOwn(dict, \"k\")` instead."),
    q("intermediate", "In `new Fn()`, what happens if `Fn` explicitly executes `return { custom: true };`?", ["It is ignored", "`new Fn()` returns `{ custom: true }` instead of `this`", "Throws TypeError", "Returns undefined"], 1, "Returning a non-null object from a constructor overrides `this`."),
    q("intermediate", "In `new Fn()`, what happens if `Fn` explicitly executes `return 42;`?", ["new Fn() returns 42", "Primitive `42` is ignored and `new Fn()` still returns `this`", "Throws TypeError", "Returns null"], 1, "Returning a primitive from a constructor is ignored by `new`."),
    q("intermediate", "Which three property keys must be blocked when merging untrusted objects to prevent prototype pollution?", ["toString, valueOf, hasOwn", "__proto__, constructor, prototype", "id, name, length", "keys, values, entries"], 1, "Blocking `__proto__`, `constructor`, and `prototype` stops prototype-chain tampering."),
    q("advanced", "Why is `Object.setPrototypeOf(obj, proto)` discouraged in performance-sensitive code?", ["It is a SyntaxError in strict mode", "Changing `[[Prototype]]` after creation invalidates V8 hidden-class and inline-cache optimizations", "It copies all properties", "It leaks memory"], 1, "Set the prototype at creation time with `Object.create(proto)` or `class`."),
    q("advanced", "What does `proto.isPrototypeOf(obj)` return for multi-level inheritance `grand -> parent -> child` when called as `grand.isPrototypeOf(child)`?", ["false", "true", "undefined", "Throws TypeError"], 1, "`isPrototypeOf` checks the entire `[[Prototype]]` chain."),
    qs("You run `const d = JSON.parse('{\"__proto__\":{\"pwn\":1}}');`.", "Is `Object.prototype.pwn` set immediately by `JSON.parse`?", ["Yes", "No — `JSON.parse` creates `\"__proto__\"` as an own data property; pollution happens only if a merge walks `target[\"__proto__\"]`", "Only in Node.js", "Throws SyntaxError"], 1, "`JSON.parse` is safe by itself; naive recursive merges are the vulnerability."),
    qs("A constructor function `function Dog(name) { this.name = name; }` is called WITHOUT `new` in strict mode.", "What happens?", ["Returns { name }", "Throws TypeError because `this` is `undefined`", "Creates window.name", "Returns undefined"], 1, "In strict mode, `this` is `undefined` without `new`, throwing `TypeError`."),
    q("advanced", "Why do mixins use `Object.assign(target, mixin)` instead of `Object.setPrototypeOf`?", ["Object.assign supports combining multiple independent behaviour objects onto one target", "Object.assign is deep", "Object.setPrototypeOf throws", "Mixins require async"], 0, "Since an object only has one `[[Prototype]]`, mixins copy methods from multiple sources."),
  ],
  takeaways: [
    "Understand `[[Prototype]]` vs `.prototype`, the 4 steps of `new`, `Object.create(null)`, and prototype pollution defences.",
  ],
  next: { id: "m18-interview", connection: "Practise explaining prototypes and inheritance out loud in the Module 18 interview Q&A." },
});
