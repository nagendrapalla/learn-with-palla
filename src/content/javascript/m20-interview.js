// JavaScript course, Module 20 interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m20-interview",
  module: 20,
  title: "Module 20 interview questions",
  about: "structuredClone, Object.freeze/seal, TypedArrays, Symbols and groupBy",
  basic: [
    a("What is the difference between `{ ...obj }` and `structuredClone(obj)`?", "basic", [
      "`{ ...obj }` is a shallow copy (1 level deep; nested objects remain shared references). `structuredClone(obj)` performs a true deep copy, preserving `Date`, `Map`, `Set`, `TypedArray`, and circular references.",
    ]),
    a("What is the difference between `Object.seal` and `Object.freeze`?", "basic", [
      "`Object.seal` prevents adding or deleting properties, while still allowing updates to existing writable properties. `Object.freeze` also marks existing data properties non-writable (read-only).",
    ]),
    a("Why does `Object.freeze({ nested: { a: 1 } })` still allow `obj.nested.a = 2`?", "basic", [
      "`Object.freeze` is shallow—it only freezes the top-level object. Write a recursive `deepFreeze` helper if nested objects must also be immutable.",
    ]),
    a("What is an `ArrayBuffer` vs a `Uint8Array`?", "basic", [
      "`ArrayBuffer` is a raw fixed-length block of binary bytes that cannot be indexed directly. `Uint8Array` is a TypedArray view over an `ArrayBuffer` that interprets those bytes as 8-bit unsigned integers.",
    ]),
  ],
  intermediate: [
    a("What types can `structuredClone` NOT clone?", "intermediate", [
      "Functions, DOM nodes, Symbols, and property descriptors/getters/setters—trying to clone a function or Symbol throws a `DataCloneError`.",
    ]),
    a("How do `Object.groupBy` and `Map.groupBy` differ (ES2024)?", "intermediate", [
      "`Object.groupBy` returns a null-prototype plain object with string/Symbol keys, whereas `Map.groupBy` returns a `Map` that preserves non-string keys such as objects or booleans.",
    ], code('const g = Object.groupBy(["a", "bb", "c"], (s) => s.length);\nconsole.log(g[1].join(","), Object.getPrototypeOf(g));', "a,c null")),
    a("How do `Uint8Array` and `Uint8ClampedArray` handle out-of-range values like `300`?", "intermediate", [
      "`Uint8Array` wraps modulo 256 (`300 & 255 = 44`), whereas `Uint8ClampedArray` clamps to `[0, 255]` (`300 -> 255`, `-5 -> 0`).",
    ]),
    a("Why use a `Symbol` as an object property key?", "intermediate", [
      "`Symbol` keys never collide with string property names and are skipped by `Object.keys()`, `for...in`, and `JSON.stringify()`, making them ideal for library metadata.",
    ]),
    a("What is the difference between `Symbol(\"x\")` and `Symbol.for(\"x\")`?", "intermediate", [
      "`Symbol(\"x\")` creates a brand-new unique symbol every time. `Symbol.for(\"x\")` looks up or creates a shared symbol in the global symbol registry.",
    ]),
  ],
  advanced: [
    a("When do you need `DataView` instead of a TypedArray like `Int32Array`?", "advanced", [
      "TypedArrays use the host CPU's native endianness and hold only one uniform element type. `DataView` lets you read/write mixed types (e.g., a 16-bit header followed by a 32-bit float) at any byte offset with explicit big-endian or little-endian control.",
    ]),
    a("Does `structuredClone` preserve an object's prototype chain (`class` methods)?", "advanced", [
      "No—plain objects and class instances cloned with `structuredClone` become plain objects inheriting from `Object.prototype` (private `#fields` and prototype methods are not copied).",
    ]),
    a("How do you copy all own properties *including* Symbols and non-enumerable descriptors?", "advanced", [
      "Use `Object.defineProperties({}, Object.getOwnPropertyDescriptors(obj))` (shallowly preserving getters, setters, Symbols, and descriptor flags).",
    ]),
    a("How do you avoid infinite loops in `deepFreeze(obj)` when `obj` has circular references?", "advanced", [
      "Call `Object.freeze(obj)` *before* recursing into its values, and skip any child where `Object.isFrozen(val)` is already `true`.",
    ]),
  ],
  takeaways: [
    "Know `structuredClone` limits, `seal` vs `freeze`, `TypedArray` vs `DataView`, `Object.groupBy`, and `Symbol.for`.",
  ],
  next: { id: "m21-overview", connection: "Continue to Module 21 to master Functional Programming patterns in JavaScript." },
});
