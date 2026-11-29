// JavaScript course, Module 20 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m20-overview",
  module: 20,
  title: "Module 20: Advanced Arrays and Objects",
  subtitle: "What you will learn, in what order, and how to practise",
  intro:
    "Module 20 covers advanced object and array capabilities: deep cloning with `structuredClone`, locking objects with `Object.freeze`/`seal`/`preventExtensions`, binary data with `ArrayBuffer` and TypedArrays, `Symbol` keys, and ES2024 `Object.groupBy` / `Map.groupBy`.",
  fits:
    "When applications handle nested state, binary buffers, or grouped datasets, knowing `structuredClone`, `Object.freeze`, `Uint8Array`, and `Object.groupBy` avoids external utility libraries.",
  objectives: [
    "Deep-clone nested structures (including `Date`, `Map`, `Set`, and cycles) with `structuredClone`",
    "Choose among `Object.preventExtensions`, `Object.seal`, and `Object.freeze`",
    "Work with `ArrayBuffer`, `Uint8Array`/`Int32Array`, and `DataView`",
    "Group collections cleanly with `Object.groupBy` / `Map.groupBy` and use `Symbol` property keys",
  ],
  ids: [
    "m20-copy-and-clone",
    "m20-freeze-seal",
    "m20-typed-arrays",
    "m20-symbols-and-groupby",
    "m20-review",
    "m20-interview",
  ],
  notes: [
    "Shallow spread/assign vs JSON round-trip pitfalls vs structuredClone.",
    "Object.preventExtensions, Object.seal, Object.freeze and deepFreeze.",
    "ArrayBuffer, Uint8Array, Float64Array, DataView and binary views.",
    "Symbol keys, Object.getOwnPropertySymbols, Object.groupBy and Map.groupBy.",
    "A recap, a ConfigStore mini project, a real-world case and a 15-question quiz.",
    "Interview questions on deep copy, freeze, typed arrays and Symbol keys.",
  ],
  takeaways: [
    "Module 20 has four lessons, a review with a mini project and 15-question quiz, and an interview-questions page.",
    "`structuredClone` is the built-in deep clone; `Object.freeze` is shallow unless applied recursively.",
  ],
  next: { id: "m20-copy-and-clone", connection: "Start with Lesson 77 to compare shallow copies, JSON cloning, and structuredClone." },
});
