import { overview } from "./_kit.js";

export default overview({
  id: "m50-overview",
  module: 50,
  title: "Module 50: ECMAScript 2023–2024",
  subtitle: "Change-array-by-copy, groupBy, ArrayBuffer.transfer, /v flag, Atomics.waitAsync and Symbols in WeakMap.",
  intro:
    "ES2023 made non-mutating array updates first-class (`toSorted`, `toReversed`, `toSpliced`, `with`), added `findLast`/`findLastIndex`, and allowed non-registered `Symbol`s as `WeakMap` keys. ES2024 delivered `Object.groupBy`, `Map.groupBy`, `Promise.withResolvers`, regex `/v` set notation, `isWellFormed`/`toWellFormed`, and `ArrayBuffer.prototype.transfer`.",
  fits:
    "Follows Module 49 by bringing you up to Node.js 22+/24 and modern browser baselines.",
  objectives: [
    "Use immutable array methods (`toSorted`, `toReversed`, `toSpliced`, `with`) and `findLast`/`findLastIndex`",
    "Group collections cleanly with `Object.groupBy` and `Map.groupBy` and defer promises with `Promise.withResolvers`",
    "Use regex `/v` Unicode sets, `isWellFormed`/`toWellFormed`, `ArrayBuffer.transfer`, and `Symbol` keys in `WeakMap`",
  ],
  ids: [
    "m50-es2023",
    "m50-es2024",
    "m50-review",
    "m50-interview",
  ],
  notes: {
    "m50-es2023": "toSorted, toReversed, toSpliced, with, Symbol WeakMap keys and findLast/findLastIndex.",
    "m50-es2024": "withResolvers, Object.groupBy, regex /v set notation, isWellFormed and Atomics.waitAsync.",
    "m50-review": "Recap, FeatureExplorer mini project, real-world case and 15-question quiz.",
    "m50-interview": "Q&A on change-array-by-copy, groupBy, Promise.withResolvers and /v flag.",
  },
  aside: [
    "No more [...arr].sort()",
    "`arr.toSorted(cmp)` returns a sorted copy without mutating `arr` — preventing accidental state mutation bugs.",
  ],
  takeaways: [
    "ES2023 `toSorted`, `toReversed`, `toSpliced`, and `with` eliminate accidental in-place array mutations.",
    "ES2024 `Object.groupBy` and `Promise.withResolvers` replace common utility boilerplate.",
    "Regex `/v` improves Unicode properties and adds set subtraction (`--`) and intersection (`&&`).",
  ],
  next: {
    id: "m50-es2023",
    title: "ES2023: change-array-by-copy, Symbols in WeakMap and findLast",
    why: "Start with ES2023's immutable array methods and WeakMap Symbol keys.",
  },
});
