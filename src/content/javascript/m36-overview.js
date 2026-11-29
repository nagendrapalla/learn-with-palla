import { overview } from "./_kit.js";

export default overview({
  id: "m36-overview",
  module: 36,
  title: "Module 36: Advanced Promise Patterns and Async Engineering",
  subtitle: "Promise internals, async iteration, explicit resource management (`using`), AbortSignal and retry patterns.",
  intro:
    "Production async engineering goes beyond `await fetch(url)`. You need to reason about microtask ordering, stream data with `for await...of`, guarantee deterministic cleanup with `using` / `await using` (Explicit Resource Management), and build resilient retry + timeout + semaphore helpers.",
  fits:
    "Builds on Level 2's async/event-loop foundations (Modules 25–26) and sets up Module 37 (Web Workers & Parallel Execution).",
  objectives: [
    "Trace Promise reaction records, `await` microtask ticks, and unhandled rejection tracking",
    "Build and compose `async function*` streams with `Symbol.asyncIterator` and `for-await-of`",
    "Use `using`, `await using`, `Symbol.dispose`, and `AsyncDisposableStack` for deterministic cleanup",
    "Implement exponential backoff retries, AbortSignal composition, and async semaphores",
  ],
  ids: [
    "m36-promise-internals",
    "m36-async-iteration",
    "m36-resource-management",
    "m36-abortsignal-retry",
    "m36-review",
    "m36-interview",
  ],
  notes: {
    "m36-promise-internals": "Microtask ticks, Promise.try (ES2025), unhandledRejection and Promise.withResolvers.",
    "m36-async-iteration": "Symbol.asyncIterator, async function*, for-await-of and streaming chunks.",
    "m36-resource-management": "using, await using, Symbol.dispose, Symbol.asyncDispose and DisposableStack.",
    "m36-abortsignal-retry": "AbortSignal.any/timeout, exponential backoff retry and async Semaphore.",
    "m36-review": "ResilientFetcher mini project, real-world retry case and 15-question quiz.",
    "m36-interview": "Interview Q&A on Promise microtask ticks, async generators, `using` and AbortSignal.",
  },
  aside: [
    "Promise.try (ES2025)",
    "Wrapping a function that might throw synchronously OR return a Promise is now built in: `Promise.try(() => mayThrowOrReturnPromise())`.",
  ],
  takeaways: [
    "Promise.try normalizes sync throws and async rejections into one rejected Promise.",
    "`using` and `await using` run `[Symbol.dispose]` / `[Symbol.asyncDispose]` deterministically in reverse order on scope exit.",
    "Always pair retries with AbortSignal, jittered backoff, and idempotency awareness.",
  ],
  next: {
    id: "m36-promise-internals",
    title: "Promise internals and microtask scheduling",
    why: "Start by tracing Promise reaction queues, Promise.try, and unhandled rejection events.",
  },
});
