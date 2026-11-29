import { interview, a } from "./_kit.js";

export default interview({
  id: "m36-interview",
  module: 36,
  title: "Module 36 interview questions",
  about: "microtask depth, async generators, using declarations and AbortSignal",
  basic: [
    a(
      "What is the difference between `for...of` and `for await...of`?",
      "basic",
      "`for...of` consumes synchronous iterables (`Symbol.iterator`). `for await...of` consumes async iterables (`Symbol.asyncIterator`, such as `async function*` or `ReadableStream`), awaiting each yielded Promise before entering the loop body."
    ),
    a(
      "What does `Promise.try(fn)` do in ES2025?",
      "basic",
      "It invokes `fn` synchronously and returns a Promise—catching any synchronous throw into a rejected Promise while also passing through any returned Promise or value."
    ),
  ],
  intermediate: [
    a(
      "How do `using` and `await using` improve on `try/finally`?",
      "intermediate",
      "Block-scoped `using` declarations automatically invoke `[Symbol.dispose]()` (or `[Symbol.asyncDispose]()` for `await using`) in reverse LIFO order whenever execution leaves the block—even on early returns or exceptions—wrapping double errors in `SuppressedError`."
    ),
    a(
      "How do you design a safe retry utility?",
      "intermediate",
      "Retry only idempotent operations on transient errors, use exponential backoff with random jitter to prevent thundering herds, cap max attempts, and accept an `AbortSignal` (checked before each attempt and during sleep) so callers can cancel."
    ),
  ],
  advanced: [
    a(
      "Why do async generators naturally provide back-pressure?",
      "advanced",
      "`for await...of` does not call `.next()` on the async generator until the consumer finishes awaiting the previous iteration's body. The producer automatically pauses at `yield` until the consumer is ready for the next chunk."
    ),
  ],
  takeaways: [
    "Know `Promise.try`, `using`/`await using`, and `SuppressedError`.",
    "Connect `for-await-of` to pull-based back-pressure.",
    "Include jitter + AbortSignal + idempotency in retry answers.",
  ],
  next: {
    id: "m37-overview",
    title: "Module 37: Web Workers and Parallel Execution",
    why: "Next, move CPU-heavy work off the main thread with Web Workers, Transferables, SharedArrayBuffer, and Atomics.",
  },
});
