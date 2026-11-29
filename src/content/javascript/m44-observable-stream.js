import { project, ol, t } from "./_kit.js";

export default project({
  id: "m44-observable-stream",
  n: 171,
  base: 167,
  module: 44,
  title: "Project 4: Observable stream library with async generators",
  subtitle: "Async iterables, back-pressure and operator chaining.",
  intro:
    "Build a chainable `AsyncStream` wrapper around `async function*` supporting `.map(fn)`, `.filter(pred)`, `.take(n)`, and `.toArray()`—giving you lazy async pipelines with automatic back-pressure and `finally` cleanup.",
  uses: "Modules 22 (Iterators), 23 (Generators) and 36 (Async Iteration)",
  objectives: [
    "Wrap any async iterable in a fluent `AsyncStream` class implementing `[Symbol.asyncIterator]()`",
    "Chain `.filter()`, `.map()`, and `.take()` lazily without buffering intermediate arrays",
    "Propagate early `.take(n)` termination back to the source generator",
  ],
  plan: [
    ol(
      t("Wrapper class", "Store `this.#source` and implement `[Symbol.asyncIterator]()` delegating to it."),
      t("Lazy operators", "Each operator returns `new AsyncStream(async function* () { ... }())`."),
      t("Terminal collector", "Implement `async toArray()` using `for await...of`.")
    ),
  ],
  project: {
    title: "AsyncStream library",
    description:
      "Fluent async-generator stream operators with pull-based back-pressure.",
    solution: {
      code: `class AsyncStream {
  #source;
  constructor(source) {
    this.#source = source;
  }
  static from(iterable) {
    return new AsyncStream(iterable);
  }
  [Symbol.asyncIterator]() {
    return this.#source[Symbol.asyncIterator]();
  }
  map(fn) {
    const src = this;
    return new AsyncStream((async function* () {
      for await (const item of src) yield await fn(item);
    })());
  }
  filter(pred) {
    const src = this;
    return new AsyncStream((async function* () {
      for await (const item of src) if (await pred(item)) yield item;
    })());
  }
  take(limit) {
    const src = this;
    return new AsyncStream((async function* () {
      let count = 0;
      if (limit <= 0) return;
      for await (const item of src) {
        yield item;
        if (++count >= limit) break;
      }
    })());
  }
  async toArray() {
    const out = [];
    for await (const item of this) out.push(item);
    return out;
  }
}

async function* ticks() {
  for (let i = 1; i <= 100; i++) {
    await Promise.resolve();
    yield i;
  }
}

const res = await AsyncStream.from(ticks())
  .filter((n) => n % 2 === 0)
  .map((n) => n * 10)
  .take(4)
  .toArray();

console.log(res);`,
      output: `[ 20, 40, 60, 80 ]`,
      explanation:
        "Breaking inside `.take(4)` stops pulling from `ticks()` after 8 items instead of generating all 100.",
    },
  },
  extend: [
    t("Batch operator", "Add `.batch(size)` yielding arrays of up to `size` async items."),
    t("AbortSignal support", "Accept an `AbortSignal` in `toArray(signal)` to cancel long streams cleanly."),
  ],
  takeaways: [
    "Wrapping `async function*` in a small class gives fluent `.filter().map().take()` pipelines.",
    "Early `break` in `take()` triggers `return()` and `finally` cleanup upstream.",
  ],
  next: {
    id: "m44-kv-store",
    title: "Project 5: In-memory key-value store with TTL",
    why: "Next, build an in-memory TTL store with LRU eviction and WeakRef/FinalizationRegistry.",
  },
});
