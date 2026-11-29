// JavaScript course, Module 10 interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m10-interview",
  module: 10,
  title: "Module 10 interview questions",
  about: "object access, destructuring, descriptors and JSON",
  basic: [
    a("When do you need bracket notation `obj[key]` instead of dot notation `obj.key`?", "basic", [
      "Whenever the property name is held in a variable, computed dynamically, or contains characters that aren't valid identifiers (like spaces or hyphens).",
    ]),
    a("What is the difference between `{ ...a, ...b }` and `Object.assign(a, b)`?", "basic", [
      "`{ ...a, ...b }` creates a brand-new shallow copy without modifying `a`. `Object.assign(a, b)` mutates `a` in place by copying `b`'s enumerable own properties onto it.",
    ]),
    a("Why should a function taking destructured options write `function init({ port = 8080 } = {})`?", "basic", [
      "Without the trailing `= {}`, calling `init()` with no arguments tries to destructure `undefined` and throws a `TypeError`.",
    ]),
    a("What does `delete obj.prop` do compared to `obj.prop = undefined`?", "basic", [
      "`delete obj.prop` removes the property key from the object completely (`Object.hasOwn(obj, \"prop\")` becomes `false`). Assigning `undefined` keeps the key present.",
    ]),
  ],
  intermediate: [
    a("What are the four attributes in a data property descriptor?", "intermediate", [
      "`value`, `writable` (can be reassigned), `enumerable` (appears in `Object.keys`, `for...in`, and spread), and `configurable` (can be deleted or reconfigured).",
    ]),
    a("What is the gotcha with `Object.defineProperty(obj, \"k\", { value: 1 })`?", "intermediate", [
      "Any descriptor flags you omit default to `false` (whereas object literal `{ k: 1 }` sets `writable`, `enumerable`, and `configurable` to `true`).",
    ]),
    a("How do getters and setters work, and what causes infinite recursion in a setter?", "intermediate", [
      "`get prop()` and `set prop(v)` run functions on property read/write. Assigning `this.prop = v` inside `set prop(v)` re-invokes the same setter infinitely until stack overflow; store the backing value in a separate property like `this._prop`.",
    ]),
    a("How do `Object.entries` and `Object.fromEntries` work together?", "intermediate", [
      "`Object.entries(obj)` converts an object to `[key, value]` pairs so you can use `Array` methods like `map` and `filter`, and `Object.fromEntries(pairs)` builds a new object from the transformed pairs.",
    ], code('const doubled = Object.fromEntries(\n  Object.entries({ a: 1, b: 2 }).map(([k, v]) => [k, v * 2])\n);\nconsole.log(JSON.stringify(doubled));', '{"a":2,"b":4}')),
    a("How does `toJSON()` affect `JSON.stringify`?", "intermediate", [
      "If an object has a `toJSON()` method, `JSON.stringify` calls it and serializes whatever `toJSON()` returns instead of the raw object properties.",
    ]),
  ],
  advanced: [
    a("Why is `JSON.parse(JSON.stringify(obj))` inferior to `structuredClone(obj)` for deep cloning?", "advanced", [
      "JSON round-tripping drops `undefined`, functions, and Symbols, turns `Date` into ISO strings, turns `NaN`/`Infinity` into `null`, and throws on `BigInt` or circular references. `structuredClone` preserves `Date`, `Map`, `Set`, `RegExp`, `TypedArray`, and handles circular references natively.",
    ]),
    a("How can you serialize an object that may contain circular references without crashing?", "advanced", [
      "Pass a `replacer` function to `JSON.stringify` that tracks visited objects in a `WeakSet` and returns a placeholder like `\"[Circular]\"` if an object was already seen.",
    ]),
    a("Why does `Object.keys(obj)` skip `Symbol` keys and non-enumerable properties?", "advanced", [
      "`Object.keys` only returns own, enumerable, string-keyed properties. Use `Object.getOwnPropertyNames` for non-enumerable string keys, `Object.getOwnPropertySymbols` for Symbol keys, or `Reflect.ownKeys` for all own keys.",
    ]),
    a("What does `Object.isFrozen(obj)` imply about descriptors?", "advanced", [
      "`Object.freeze(obj)` prevents adding new properties and marks all existing own properties `configurable: false` and (for data properties) `writable: false`.",
    ]),
  ],
  takeaways: [
    "Know descriptor defaults in `defineProperty`, setter recursion, `Object.fromEntries`, and `structuredClone` vs JSON.",
  ],
  next: { id: "m11-overview", connection: "Continue to Module 11 to master Strings, Numbers, Math, BigInt, and Intl." },
});
