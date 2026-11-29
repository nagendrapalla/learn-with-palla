// JavaScript course, Module 18 interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m18-interview",
  module: 18,
  title: "Module 18 interview questions",
  about: "prototypes, [[Prototype]], Object.create, new and prototype pollution",
  basic: [
    a("How does prototypal inheritance work in JavaScript?", "basic", [
      "Every object has an internal `[[Prototype]]` link to another object (or `null`). When a property isn't found on the object itself, JavaScript walks up the `[[Prototype]]` chain until it finds the property or reaches `null`.",
    ]),
    a("What is the difference between `[[Prototype]]` and `.prototype`?", "basic", [
      "`[[Prototype]]` (read via `Object.getPrototypeOf(obj)`) is an object's actual parent link. `.prototype` is a property on constructor functions/classes that becomes the `[[Prototype]]` of instances created with `new`.",
    ]),
    a("What does `Object.create(proto)` do?", "basic", [
      "It creates a new empty object whose `[[Prototype]]` is set to `proto`. Passing `null` creates a pure dictionary with no inherited `Object.prototype` methods.",
    ]),
    a("What does `instanceof` check?", "basic", [
      "`obj instanceof Ctor` walks `obj`'s `[[Prototype]]` chain and returns `true` if `Ctor.prototype` appears anywhere in that chain.",
    ]),
  ],
  intermediate: [
    a("What are the four steps performed by the `new` operator?", "intermediate", [
      "1) Creates a new empty object; 2) links its `[[Prototype]]` to `Ctor.prototype`; 3) invokes `Ctor` with `this` bound to the new object; 4) returns that object (unless `Ctor` explicitly returns a non-null object).",
    ], code('function Box(v) { this.v = v; }\nconst b = new Box(7);\nconsole.log(Object.getPrototypeOf(b) === Box.prototype);', "true")),
    a("Why does writing `child.prop = 1` not overwrite `parent.prop`?", "intermediate", [
      "Property assignment sets an own property directly on `child` (shadowing `parent.prop`), rather than modifying the prototype.",
    ]),
    a("Why is `Object.hasOwn(obj, key)` safer than `obj.hasOwnProperty(key)`?", "intermediate", [
      "Objects created with `Object.create(null)` don't have `hasOwnProperty`, and plain objects can have a user-defined `hasOwnProperty` property shadowing it. Static `Object.hasOwn` works safely on all objects.",
    ]),
    a("What is prototype pollution and how do you prevent it?", "intermediate", [
      "Prototype pollution happens when untrusted input containing `__proto__`, `constructor`, or `prototype` keys is recursively merged into plain objects, modifying `Object.prototype` for the whole process. Prevent it by blocking those keys, using `Map`, or using `Object.create(null)`.",
    ]),
    a("How do mixins solve single-prototype inheritance?", "intermediate", [
      "Since an object only has one `[[Prototype]]`, mixins copy methods from multiple behaviour objects onto a target or prototype using `Object.assign`.",
    ]),
  ],
  advanced: [
    a("Why should you avoid `Object.setPrototypeOf` on existing objects?", "advanced", [
      "Mutating `[[Prototype]]` after an object is created forces engines like V8 to discard hidden-class and inline-cache assumptions, hurting performance across call sites.",
    ]),
    a("How does `new.target` work inside a function or constructor?", "advanced", [
      "`new.target` references the constructor invoked with `new` (or `undefined` if called as a regular function), allowing functions to detect whether they were called with `new`.",
    ]),
    a("Why can `Object.freeze(Object.prototype)` break third-party libraries?", "advanced", [
      "If any code assigns or defines a property that already exists on `Object.prototype` (or tries to attach a polyfill), freezing `Object.prototype` causes a `TypeError` in strict mode.",
    ]),
    a("Why is `class` preferred over manual `Fn.prototype` wiring for new code?", "advanced", [
      "`class` uses the exact same prototype mechanism under the hood while enforcing `new`, making methods non-enumerable automatically, and supporting `super`, `#private` fields, and `extends` cleanly.",
    ]),
  ],
  takeaways: [
    "Know `[[Prototype]]` vs `.prototype`, the 4 steps of `new`, `Object.hasOwn` on null-prototype dicts, and prototype pollution.",
  ],
  next: { id: "m19-overview", connection: "Continue to Module 19 to master ES6+ Classes, private fields (#), extends, and super." },
});
