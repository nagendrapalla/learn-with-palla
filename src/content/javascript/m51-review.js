import { review, q, qs } from "./_kit.js";

export default review({
  id: "m51-review",
  module: 51,
  title: "Module 51 review: ES2025 features workshop",
  intro:
    "ES2025 delivered lazy Iterator helpers, new `Set` methods, `Promise.try()`, `RegExp.escape()`, and import attributes, while `using`, `Temporal`, and Signals shape JavaScript's next chapter.",
  objectives: [
    "Build lazy pipelines with `Iterator` helpers",
    "Perform set algebra natively with `Set.prototype` methods",
    "Use `Promise.try`, `RegExp.escape`, import attributes, and explain `Temporal` and `using`",
  ],
  ids: ["m51-es2025", "m51-es2025-more", "m51-upcoming-proposals"],
  notes: {
    "m51-es2025": "Iterator helpers, Set methods, using / Symbol.dispose.",
    "m51-es2025-more": "Import attributes (with { type }), Promise.try, RegExp.escape, scheduler.yield.",
    "m51-upcoming-proposals": "Temporal, pattern matching, Signals, pipeline operator.",
  },
  project: {
    short: "ES2025Workshop",
    block: {
      title: "ES2025Workshop",
      description:
        "Combine `Set.prototype.intersection` / `difference` with a lazy `.values().filter().take().toArray()` iterator pipeline.",
      solution: {
        code: `const required = new Set(['auth', 'logging', 'metrics', 'cache']);
const enabled = new Set(['logging', 'cache', 'beta']);

const missing = required.difference(enabled);
const activeCore = required.intersection(enabled);

const topMissing = missing
  .values()
  .map((name) => name.toUpperCase())
  .take(2)
  .toArray();

console.log([...activeCore], topMissing);`,
        output: `[ 'logging', 'cache' ] [ 'AUTH', 'METRICS' ]`,
      },
    },
  },
  real: {
    lead: "Lazy iterator pipelines and native `Set` algebra remove utility dependencies while cutting memory allocations.",
    helps: [
      "Streaming large datasets with `.values().filter().take(n)` avoids allocating full intermediate arrays",
      "`Set.prototype.intersection` / `difference` replace hand-rolled `[...a].filter(x => b.has(x))`",
      "`Promise.try()` simplifies plugin hooks that might return a value, return a Promise, or throw synchronously",
    ],
    title: "Cutting peak memory in a log-filtering CLI",
    text:
      "A CLI tool used `lines.filter(...).map(...).slice(0, 10)` on 500,000 log lines. Switching to `lines.values().filter(...).map(...).take(10).toArray()` stopped processing as soon as 10 matches were found, cutting runtime by 90%.",
    takeaway:
      "Whenever you `.filter().map().slice(0, k)`, an Iterator helper pipeline with `.take(k)` saves both CPU and allocations.",
    tryIt: [
      "Replace one `[...a].filter(x => b.has(x))` with `a.intersection(b)`",
      "Replace one `new Promise(res => res(fn()))` wrapper with `Promise.try(fn)`",
    ],
  },
  quiz: [
    q("basic", "Why are `Iterator.prototype.map` and `.filter` called lazy?", ["They pull values one by one only when consumed (e.g. by `.take()` or `.toArray()`)", "They run in a Web Worker", "They defer execution by 10 ms", "They cache results on disk"], 0, "Iterator helpers only advance the underlying iterator as downstream consumers request values."),
    q("basic", "Which `Set` method returns elements in `a` that are NOT in `b`?", ["`a.difference(b)`", "`a.symmetricDifference(b)`", "`a.intersection(b)`", "`a.union(b)`"], 0, "`a.difference(b)` returns elements present in `a` and absent from `b`."),
    q("basic", "What keyword declares a synchronous disposable resource that cleans up at block exit?", ["`using`", "`dispose`", "`defer`", "`with`"], 0, "`using` invokes `[Symbol.dispose]()` automatically when leaving the block."),
    q("basic", "What syntax imports a JSON module with ES2025 import attributes?", ["`import cfg from './cfg.json' with { type: 'json' }`", "`import cfg from './cfg.json' assert { type: 'json' }`", "`import json cfg from './cfg.json'`", "`require('./cfg.json')`"], 0, "ES2025 standardised `with { type: 'json' }`."),
    q("basic", "What does `RegExp.escape('a+b')` return?", ["A regex-safe string where `+` is escaped", "`/a+b/`", "`true`", "`['a', 'b']`"], 0, "`RegExp.escape` escapes special regex metacharacters so arbitrary strings match literally."),
    q("intermediate", "What does `Promise.try(fn)` do if `fn()` throws synchronously?", ["Catches the throw and returns a rejected `Promise`", "Crashes with an uncaught synchronous exception", "Returns `undefined`", "Retries `fn()` once"], 0, "`Promise.try(fn)` turns synchronous throws into rejected Promises, matching `async` function semantics."),
    q("intermediate", "In what order do multiple `using` declarations in the same block dispose?", ["Reverse declaration order (LIFO)", "Declaration order (FIFO)", "Alphabetical order", "Random GC order"], 0, "Just like a stack, later `using` resources often depend on earlier ones, so disposal runs in reverse order."),
    q("intermediate", "What does `a.symmetricDifference(b)` return?", ["Elements in either `a` or `b`, but NOT in both", "Elements in both `a` and `b`", "Elements only in `a`", "All elements in `a` and `b`"], 0, "Symmetric difference is `(A \\ B) ∪ (B \\ A)`."),
    q("intermediate", "How does `import defer * as mod from './mod.mjs'` change module execution?", ["Parses/loads the module graph early, but delays executing `mod`'s top-level code until a property on `mod` is read", "Loads over HTTP only on click", "Runs `mod` in a Worker", "Skips `mod` completely"], 0, "Deferred imports avoid startup evaluation cost for rarely used modules."),
    q("intermediate", "Which major Stage 3 proposal replaces `Date`?", ["`Temporal`", "`Chrono`", "`InstantDate`", "`MomentJS`"], 0, "`Temporal` provides immutable, calendar- and timezone-aware date/time types."),
    qs(
      "You run `const it = [1, 2, 3].values().map(x => x * 2);` and log `it.toArray()`, then log `it.toArray()` again.",
      "What does the second `it.toArray()` return?",
      ["`[]` because iterators are single-use and exhausted after the first pass", "`[2, 4, 6]`", "Throws `TypeError`", "`undefined`"],
      0,
      "Once an iterator finishes, subsequent iterations yield no further items."
    ),
    qs(
      "A browser animation task loops over 5,000 items and freezes scrolling.",
      "Which web API yields to user input while preserving continuation priority?",
      ["`await scheduler.yield()`", "`await Promise.resolve()`", "`await Atomics.wait()`", "`RegExp.escape()`"],
      0,
      "`scheduler.yield()` yields to the browser event loop for rendering/input without dropping to the back of the macrotask queue."
    ),
    q("advanced", "Why did TC39 rename `assert { type: 'json' }` to `with { type: 'json' }`?", ["`with` reflects that attributes can alter how a module is fetched/interpreted, not just assert after loading", "`assert` conflicted with `node:assert`", "`with` was shorter", "`assert` was reserved for TypeScript"], 0, "Import attributes may influence HTTP `Accept` headers or MIME handling, not merely assert post-fetch."),
    q("advanced", "What happens if both a `using` block body and `[Symbol.dispose]()` throw errors?", ["Both errors are preserved inside a `SuppressedError` (`.error` and `.suppressed`)", "The dispose error silently overwrites the body error", "The body error skips disposal", "Process exits immediately"], 0, "Explicit Resource Management wraps cascading disposal errors in `SuppressedError` so neither error is lost."),
    q("advanced", "Why can `Iterator.from(customIterable)` be useful?", ["It wraps any object with `[Symbol.iterator]` into a true `Iterator` instance inheriting `.map()`, `.filter()`, and `.take()`", "It converts an iterator into a `Set`", "It clones an array deeply", "It makes sync iterators async"], 0, "`Iterator.from()` ensures custom iterables gain all `Iterator.prototype` helper methods."),
  ],
  takeaways: [
    "ES2025 brings lazy iterator pipelines, native `Set` algebra, `Promise.try`, `RegExp.escape`, and import attributes.",
    "`using` and `Temporal` solve deterministic cleanup and date/time bugs cleanly.",
  ],
  next: {
    id: "m51-interview",
    title: "Module 51 interview questions",
    why: "Practise explaining ES2025 features and upcoming TC39 proposals.",
  },
});
