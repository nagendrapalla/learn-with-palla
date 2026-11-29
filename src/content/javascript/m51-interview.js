import { interview, a } from "./_kit.js";

export default interview({
  id: "m51-interview",
  module: 51,
  title: "Module 51 interview questions",
  about: "iterator helpers, using declarations, new Set methods, and upcoming proposals",
  basic: [
    a(
      "What advantage do ES2025 Iterator helpers have over `Array.prototype.map` and `.filter`?",
      "basic",
      "Array methods are eager: `arr.filter(...).map(...).slice(0, 5)` processes every element and allocates an intermediate array at each step. Iterator helpers (`values().filter(...).map(...).take(5).toArray()`) are lazy, allocating no intermediate arrays and stopping immediately after 5 matches.",
      `const top5 = hugeList.values().filter(valid).map(fmt).take(5).toArray();`
    ),
    a(
      "What new methods were added to `Set.prototype` in ES2025?",
      "basic",
      "`Set.prototype` gained seven mathematical set operations: `union`, `intersection`, `difference`, `symmetricDifference`, `isSubsetOf`, `isSupersetOf`, and `isDisjointFrom`.",
      `const common = setA.intersection(setB);`
    ),
  ],
  intermediate: [
    a(
      "How does `using` / `Symbol.dispose` improve on `try / finally`?",
      "intermediate",
      "`using` ties resource lifetime directly to lexical block scope. Cleanup (`[Symbol.dispose]()`) runs automatically in reverse declaration order on any exit (return or throw), and if both the block and cleanup throw, `SuppressedError` preserves both errors instead of losing the first.",
      `{
  using file = openFile('data.txt');
  process(file);
} // file[Symbol.dispose]() runs here`
    ),
    a(
      "What problem does `Promise.try(fn)` solve?",
      "intermediate",
      "When calling a callback `fn` that might return a synchronous value, return a Promise, or throw synchronously, `Promise.resolve().then(fn)` delays execution to a microtask, while calling `fn()` directly risks an uncaught synchronous throw. `Promise.try(fn)` runs `fn` synchronously and wraps any return value or synchronous throw into a Promise.",
      `Promise.try(() => JSON.parse(raw)).catch(handleInvalid);`
    ),
  ],
  advanced: [
    a(
      "Why is `Temporal` a major improvement over JavaScript's built-in `Date`?",
      "advanced",
      "`Date` suffers from mutability (`setHours` mutates in place), zero-indexed months (`0` = January), weak IANA time-zone arithmetic (especially across DST transitions), and inconsistent string parsing. `Temporal` separates wall-clock types (`PlainDate`, `PlainTime`, `PlainDateTime`) from timezone-aware `ZonedDateTime` and `Instant`, and makes every object immutable.",
      `// Temporal.ZonedDateTime handles DST and IANA zones cleanly`
    ),
  ],
  takeaways: [
    "Emphasise lazy evaluation for Iterator helpers, `SuppressedError` in `using`, and `Temporal` immutability.",
  ],
  next: {
    id: "m52-overview",
    title: "Module 52: ECMAScript Specification, TC39 and Compatibility",
    why: "Finish Level 4 by learning how ECMA-262 is written, how TC39 advances proposals, and how Babel/browserslist ship modern JS safely.",
  },
});
