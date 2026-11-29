import { overview } from "./_kit.js";

export default overview({
  id: "m48-overview",
  module: 48,
  title: "Module 48: ECMAScript 2019–2020",
  subtitle: "flat/flatMap, fromEntries, optional catch, BigInt, ??, ?., globalThis and dynamic import.",
  intro:
    "ES2019 smoothed everyday ergonomics (`flat`, `flatMap`, `Object.fromEntries`, optional `catch` binding). ES2020 delivered two of the most-loved operators in JavaScript — optional chaining `?.` and nullish coalescing `??` — alongside `BigInt`, `globalThis`, `Promise.allSettled`, and standardised `import()`.",
  fits:
    "Follows Module 47 by covering the 2019–2020 releases that eliminated `||` falsy-default bugs and verbose `&&` property guards.",
  objectives: [
    "Use ES2019 array/object helpers (`flat`, `flatMap`, `Object.fromEntries`, `trimStart`/`trimEnd`) and optional `catch`",
    "Replace `&&` chains and `||` fallbacks with `?.` and `??`, and use `BigInt`, `globalThis`, `matchAll`, and `Promise.allSettled`",
    "Explain `for-in` enumeration order, numeric separators (`1_000_000`), and well-formed `JSON.stringify`",
  ],
  ids: [
    "m48-es2019",
    "m48-es2020",
    "m48-for-in-and-json",
    "m48-review",
    "m48-interview",
  ],
  notes: {
    "m48-es2019": "Array.flat/flatMap, Object.fromEntries, String.trimStart/trimEnd and catch omission.",
    "m48-es2020": "Nullish coalescing, optional chaining, BigInt, globalThis, matchAll and Promise.allSettled.",
    "m48-for-in-and-json": "Guaranteed for-in order, numeric separator readability and well-formed JSON.stringify.",
    "m48-review": "Recap, CodeMigrator mini project, real-world case and 15-question quiz.",
    "m48-interview": "Q&A on nullish coalescing, optional chaining, BigInt and dynamic import.",
  },
  aside: [
    "?? vs ||",
    "`0 || 10` returns `10` because `0` is falsy. `0 ?? 10` returns `0` because `0` is neither `null` nor `undefined`.",
  ],
  takeaways: [
    "`Object.fromEntries` is the exact inverse of `Object.entries`, making object filtering/mapping clean.",
    "`?.` and `??` eliminate the two most common defensive-coding bugs in JavaScript.",
    "`BigInt` brings arbitrary-precision integers, and `globalThis` unifies global access across environments.",
  ],
  next: {
    id: "m48-es2019",
    title: "ES2019: flat, fromEntries, trimStart and optional catch",
    why: "Start with ES2019's collection and syntax cleanups.",
  },
});
