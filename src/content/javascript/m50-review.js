import { review, q, qs } from "./_kit.js";

export default review({
  id: "m50-review",
  module: 50,
  title: "Module 50 review: ES2023-2024 feature explorer",
  intro:
    "ES2023 and ES2024 focused on immutable array updates, collection grouping, deferred Promises, zero-copy `ArrayBuffer.transfer`, and Unicode-aware regexes.",
  objectives: [
    "Use `toSorted`, `toReversed`, `toSpliced`, `with`, and `findLast` without mutating inputs",
    "Apply `Object.groupBy`, `Map.groupBy`, and `Promise.withResolvers()`",
    "Explain regex `/v`, `isWellFormed()`, `ArrayBuffer.transfer()`, and `Symbol` keys in `WeakMap`",
  ],
  ids: ["m50-es2023", "m50-es2024"],
  notes: {
    "m50-es2023": "toSorted, toReversed, toSpliced, with, findLast/findLastIndex, Symbol in WeakMap.",
    "m50-es2024": "Object.groupBy, Map.groupBy, Promise.withResolvers, /v flag, isWellFormed, transfer.",
  },
  project: {
    short: "FeatureExplorer",
    block: {
      title: "FeatureExplorer",
      description:
        "Build a task-queue summary using `Object.groupBy`, `toSorted`, `findLast`, and `Promise.withResolvers()`.",
      solution: {
        code: `const tasks = [
  { id: 1, priority: 2, state: 'done' },
  { id: 2, priority: 1, state: 'todo' },
  { id: 3, priority: 3, state: 'done' },
];

const byState = Object.groupBy(tasks, (t) => t.state);
const orderedTodo = (byState.todo ?? []).toSorted((a, b) => a.priority - b.priority);
const lastDone = tasks.findLast((t) => t.state === 'done');

const { promise, resolve } = Promise.withResolvers();
resolve({ todoCount: orderedTodo.length, lastDoneId: lastDone.id });
promise.then((summary) => console.log(summary));`,
        output: `{ todoCount: 1, lastDoneId: 3 }`,
      },
    },
  },
  real: {
    lead: "Immutable array methods and `Object.groupBy` remove the top causes of subtle UI state bugs.",
    helps: [
      "`toSorted` inside React/Vue state selectors never mutates props or store arrays",
      "`Object.groupBy` replaces lodash `_.groupBy` with zero bundle cost",
      "`Promise.withResolvers` simplifies WebSocket / RPC request-response correlation maps",
    ],
    title: "Dropping lodash.groupBy and sort-clone bugs",
    text:
      "A frontend codebase replaced `[...items].sort(fn)` and `_.groupBy(items, 'category')` with `items.toSorted(fn)` and `Object.groupBy(items, i => i.category)`, eliminating a subtle bug where one missed `[...]` spread mutated Redux state in place.",
    takeaway:
      "Prefer non-mutating `toSorted` / `toReversed` / `toSpliced` / `with` by default in modern JS.",
    tryIt: [
      "Replace one `[...arr].sort(...)` with `arr.toSorted(...)`",
      "Replace one `reduce` grouping helper with `Object.groupBy(...)`",
    ],
  },
  quiz: [
    q("basic", "Does `arr.toSorted()` mutate `arr`?", ["No — it returns a new sorted array", "Yes — it sorts in place", "Only when a comparator is omitted", "It throws in strict mode"], 0, "`toSorted` is the non-mutating counterpart to `sort`."),
    q("basic", "What does `[10, 20, 30].with(1, 99)` return?", ["`[10, 99, 30]`", "`[99, 20, 30]`", "`[10, 20, 99]`", "`[10, 99]`"], 0, "`with(index, value)` returns a copy with index `1` replaced by `99`."),
    q("basic", "What does `Object.groupBy` return?", ["A null-prototype object mapping group keys to arrays of items", "A `Map`", "An array of arrays", "A `Set`"], 0, "`Object.groupBy` returns a null-prototype object (`Object.create(null)`)."),
    q("basic", "What does `Promise.withResolvers()` return?", ["`{ promise, resolve, reject }`", "`[promise, resolve]`", "A settled Promise", "An `AbortController`"], 0, "`Promise.withResolvers()` returns `{ promise, resolve, reject }`."),
    q("basic", "Which method finds the last element matching a predicate?", ["`findLast()`", "`lastFind()`", "`reverseFind()`", "`indexOfLast()`"], 0, "`Array.prototype.findLast()` scans from the end without reversing the array."),
    q("intermediate", "Why does `new WeakMap().set(Symbol.for('x'), 1)` throw?", ["Registered global symbols live forever and cannot be garbage-collected", "Symbols are primitives and never allowed in WeakMap", "`WeakMap` only accepts strings", "You must use `WeakSet` for symbols"], 0, "ES2023 allows unique `Symbol()` keys in `WeakMap`, but rejects registered `Symbol.for()` keys."),
    q("intermediate", "When should you use `Map.groupBy` instead of `Object.groupBy`?", ["When group keys are objects, numbers, or booleans rather than strings", "When you want JSON serialisation directly", "When items are strings only", "When the array is empty"], 0, "`Object.groupBy` coerces keys to strings/symbols; `Map.groupBy` preserves arbitrary key types."),
    q("intermediate", "What happens to the original `ArrayBuffer` after `buf.transfer()`?", ["It becomes detached (`buf.detached === true`, `byteLength === 0`)", "It remains unchanged as a copy", "It is frozen", "It shrinks to 1 byte"], 0, "`transfer()` moves ownership to the new buffer and detaches the original."),
    q("intermediate", "What does `'\\uD800'.isWellFormed()` return?", ["`false`", "`true`", "Throws `URIError`", "`undefined`"], 0, "`\\uD800` is a lone UTF-16 surrogate, so `isWellFormed()` returns `false`."),
    q("intermediate", "What is new in regex `/v` compared to `/u`?", ["Set notation (`--` difference, `&&` intersection) and string properties like `\\p{RGI_Emoji}`", "Named capture groups", "Lookbehind assertions", "Match indices"], 0, "`/v` (`unicodeSets`) adds character-class set operations and multi-codepoint properties."),
    qs(
      "You run `const r = /\\d+/uv;`.",
      "What happens?",
      ["Throws `SyntaxError` because `/u` and `/v` cannot be combined", "Works normally", "Uses `/v` and ignores `/u`", "Uses `/u` and ignores `/v`"],
      0,
      "`/v` replaces `/u`; specifying both flags is a `SyntaxError`."
    ),
    qs(
      "A developer accesses `Object.groupBy(items, x => x.type).hasOwnProperty('a')`.",
      "Why does this throw `TypeError`?",
      ["`Object.groupBy` returns a null-prototype object with no `.hasOwnProperty` method", "`groupBy` returns a `Map`", "`hasOwnProperty` is removed in ES2024", "Keys must be symbols"],
      0,
      "`Object.groupBy` creates a null-prototype object to avoid key collisions like `'toString'`. Use `Object.hasOwn(grouped, 'a')`."
    ),
    q("advanced", "How does `arr.toSpliced(1, 1, 'x', 'y')` differ from `arr.splice(1, 1, 'x', 'y')` in both mutation AND return value?", ["`toSpliced` does not mutate `arr` and returns the **new full array**; `splice` mutates `arr` and returns the **removed elements**", "Both return removed elements", "Both return the new full array", "`toSpliced` only accepts 2 arguments"], 0, "`splice` returns deleted items; `toSpliced` returns the entire resulting array copy."),
    q("advanced", "What does `Atomics.waitAsync(view, index, expected)` return?", ["An object `{ async, value }` where `value` is a Promise when waiting asynchronously", "Blocks the main thread synchronously", "Always `undefined`", "A boolean only"], 0, "`Atomics.waitAsync` enables non-blocking waiting on shared memory, safe for the main thread."),
    q("advanced", "What does `'hi\\uD800'.toWellFormed()` return?", ["`'hi\\uFFFD'` (replacing lone surrogates with U+FFFD)", "Throws `Error`", "`'hi'`", "`''`"], 0, "`toWellFormed()` replaces each lone surrogate with the Unicode replacement character U+FFFD."),
  ],
  takeaways: [
    "ES2023 gave us non-mutating array updates (`toSorted`, `toReversed`, `toSpliced`, `with`) and `findLast`.",
    "ES2024 delivered `Object.groupBy`, `Map.groupBy`, `Promise.withResolvers`, `/v` regexes, and `ArrayBuffer.transfer`.",
  ],
  next: {
    id: "m50-interview",
    title: "Module 50 interview questions",
    why: "Practise explaining change-array-by-copy, `groupBy`, `Promise.withResolvers`, and `/v`.",
  },
});
