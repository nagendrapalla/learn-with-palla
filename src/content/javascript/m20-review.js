// JavaScript course, Module 20 review.
import { review, q, qs } from "./_kit.js";

export default review({
  id: "m20-review",
  module: 20,
  title: "Module 20 review: immutable config store",
  intro:
    "Review `structuredClone`, `Object.freeze`/`seal`/`preventExtensions`, `ArrayBuffer` & TypedArrays, `Symbol` keys, and ES2024 `Object.groupBy`/`Map.groupBy`.",
  objectives: [
    "Deep-clone safely with `structuredClone` and freeze recursively with `deepFreeze`",
    "Read and write binary data with `Uint8Array` and `DataView`",
    "Group data with `Object.groupBy`/`Map.groupBy` and hide metadata with `Symbol` keys",
  ],
  ids: [
    "m20-copy-and-clone",
    "m20-freeze-seal",
    "m20-typed-arrays",
    "m20-symbols-and-groupby",
  ],
  notes: [
    "Shallow copy vs JSON round-trip vs structuredClone.",
    "preventExtensions, seal, freeze and recursive deepFreeze.",
    "ArrayBuffer, Uint8Array, Uint8ClampedArray and DataView.",
    "Symbol keys, Symbol.for, Object.groupBy and Map.groupBy.",
  ],
  project: {
    short: "ConfigStore with clone + freeze",
    block: {
      title: "Immutable ConfigStore",
      goal: "Build `createConfigStore(initial)` that deep-clones `initial` with `structuredClone`, freezes it deeply, and provides `update(mutatorFn)` returning a new deep-frozen snapshot.",
      requirements: [
        "Never mutate previous snapshots",
        "Return frozen snapshots from `get()` and `update()`",
      ],
      steps: [
        "Implement `deepFreeze(obj)`.",
        "Implement `createConfigStore(initial)` with `get()` and `update(fn)`.",
      ],
      starter: 'function createConfigStore(initial) { return { get: () => initial }; }\nconsole.log(typeof createConfigStore);',
      stretch: [
        "Track a `history` array of past frozen snapshots.",
      ],
      solution: {
        code: 'function deepFreeze(obj) {\n  if (obj === null || typeof obj !== "object") return obj;\n  Object.freeze(obj);\n  for (const v of Object.values(obj)) if (!Object.isFrozen(v)) deepFreeze(v);\n  return obj;\n}\nfunction createConfigStore(initial) {\n  let current = deepFreeze(structuredClone(initial));\n  return {\n    get: () => current,\n    update(fn) {\n      const draft = structuredClone(current);\n      fn(draft);\n      current = deepFreeze(draft);\n      return current;\n    },\n  };\n}\nconst store = createConfigStore({ db: { port: 5432 } });\nconst snap1 = store.get();\nstore.update((d) => { d.db.port = 6432; });\nconsole.log(snap1.db.port, store.get().db.port, Object.isFrozen(store.get().db));',
        output: "5432 6432 true",
        explanation: "Combining `structuredClone` and `deepFreeze` gives immutable snapshots with ergonomic draft updates.",
      },
    },
  },
  real: {
    lead: "`structuredClone` and `Object.groupBy` replace two of the most common utility dependencies (`lodash.cloneDeep` and `lodash.groupBy`) natively in modern JS.",
    helps: [
      "`structuredClone` preserves `Date`, `Map`, `Set`, and circular references without extra npm packages.",
      "`Object.groupBy` returns a null-prototype object, eliminating prototype collisions.",
    ],
    title: "Dropping lodash.cloneDeep and lodash.groupBy in modern codebases",
    text: "Historically, teams pulled in external packages just for deep cloning and array grouping. Modern ES2022–ES2024 runtimes (Node 20+ and all evergreen browsers) provide `structuredClone` and `Object.groupBy`/`Map.groupBy` natively with zero bundle overhead.",
    takeaway: "Use built-in `structuredClone` and `Object.groupBy` / `Map.groupBy` before reaching for third-party helpers.",
    tryIt: [
      "Test `structuredClone` with a `Map` containing `Date` values in Node.js.",
    ],
  },
  quiz: [
    q("basic", "Which built-in function deep-clones `Date`, `Map`, `Set`, and circular references?", ["Object.assign", "JSON.parse(JSON.stringify(x))", "structuredClone", "Object.freeze"], 2, "`structuredClone` is the native deep-clone API."),
    q("basic", "What does `structuredClone` throw on?", ["Date objects", "Nested arrays", "Functions and Symbols", "Map and Set"], 2, "Functions and Symbols cannot be structured-cloned (`DataCloneError`)."),
    q("basic", "Which lock level still allows updating values of existing writable properties, while forbidding adding or deleting keys?", ["Object.freeze", "Object.seal", "Object.preventExtensions", "Object.create"], 1, "`Object.seal` allows modifying existing writable properties, while blocking add/delete."),
    q("basic", "Is `Object.freeze(obj)` deep or shallow?", ["Deep", "Shallow (only freezes top-level properties)", "Only freezes arrays", "Only freezes strings"], 1, "Nested objects must be frozen recursively."),
    q("basic", "Can you call `.push()` on a `Uint8Array`?", ["Yes", "No — TypedArrays have a fixed byte length", "Only if created with ArrayBuffer", "Only in Node.js"], 1, "TypedArrays are fixed-length binary views."),
    q("intermediate", "What does `new Uint8ClampedArray([300, -10])` store?", ["[44, 246]", "[255, 0]", "[300, -10]", "Throws RangeError"], 1, "`Uint8ClampedArray` clamps values to `0..255` instead of wrapping modulo 256."),
    q("intermediate", "What does `Object.groupBy(items, fn)` return as the prototype of the result object?", ["Object.prototype", "Array.prototype", "null (null-prototype object)", "Map.prototype"], 2, "`Object.groupBy` returns a null-prototype object."),
    q("intermediate", "When is `Map.groupBy` better than `Object.groupBy`?", ["Never", "When group keys are non-strings (like objects, numbers, or booleans)", "When you want JSON output directly", "When items is empty"], 1, "`Map` supports any value as a key without coercing it to a string."),
    q("intermediate", "How do `Symbol(\"id\")` and `Symbol.for(\"id\")` differ?", ["No difference", "`Symbol(\"id\")` always creates a unique symbol; `Symbol.for(\"id\")` shares a single symbol in the global registry", "Symbol.for is private", "Symbol.for throws in strict mode"], 1, "`Symbol.for` is a global key-based registry."),
    q("intermediate", "Which method lists an object's own `Symbol` keys?", ["Object.keys(obj)", "Object.getOwnPropertyNames(obj)", "Object.getOwnPropertySymbols(obj)", "for...in"], 2, "`Object.getOwnPropertySymbols(obj)` (and `Reflect.ownKeys(obj)`) returns Symbol keys."),
    q("advanced", "How many bytes does `new Float64Array(5)` occupy?", ["5 bytes", "20 bytes", "40 bytes", "64 bytes"], 2, "Each 64-bit float takes 8 bytes, so `5 * 8 = 40` bytes."),
    q("advanced", "What does `DataView` provide that `Int32Array` does not?", ["Faster loops", "Mixed-type reads/writes at arbitrary byte offsets with explicit endianness control", "Resizable length", "String encoding"], 1, "`DataView` lets you specify `littleEndian` true/false per read/write."),
    qs("You write `const a = Object.freeze({ nested: [1] }); a.nested.push(2);`.", "What happens?", ["Throws TypeError", "`a.nested` now has `[1, 2]` because `Object.freeze` is shallow", "a.nested becomes [2]", "SyntaxError"], 1, "`a.nested` itself was not frozen."),
    qs("You store `obj[Symbol(\"tag\")] = \"v1\"` and run `JSON.stringify(obj)`.", "Is the Symbol property included in the JSON string?", ["Yes", "No — JSON.stringify ignores Symbol keys", "Only with Symbol.for", "Throws TypeError"], 1, "JSON has no representation for Symbols."),
    q("advanced", "Why does `deepFreeze` check `!Object.isFrozen(val)` before recursing?", ["For syntax validity", "To avoid infinite recursion if `obj` contains circular references", "Because primitives are frozen", "To unfreeze children"], 1, "Freezing `obj` first and skipping already-frozen children handles cycles safely."),
  ],
  takeaways: [
    "Use `structuredClone` for deep cloning, `Object.freeze` + recursion for deep immutability, `TypedArray`/`DataView` for binary data, and `Object.groupBy`/`Map.groupBy` for grouping.",
  ],
  next: { id: "m20-interview", connection: "Practise explaining deep cloning, freezing, TypedArrays, and Symbols out loud in the Module 20 interview Q&A." },
});
