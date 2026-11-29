import { review, q, qs, code } from "./_kit.js";

export default review({
  id: "m36-review",
  module: 36,
  title: "Module 36 review: resilient fetcher",
  intro:
    "In Module 36 you learned microtask interleaving and Promise.try, async generators with back-pressure, Explicit Resource Management (`using` / `await using`), and resilient retry + Semaphore patterns.",
  objectives: [
    "Trace Promise/microtask ordering and use Promise.try for sync-or-async callbacks",
    "Stream async data cleanly with `async function*` and `for-await-of`",
    "Manage resource lifetimes with `using`/`await using` and coordinate retries with AbortSignal",
  ],
  ids: [
    "m36-promise-internals",
    "m36-async-iteration",
    "m36-resource-management",
    "m36-abortsignal-retry",
  ],
  notes: {
    "m36-promise-internals": "Interleaved microtasks, Promise.try, thenables, unhandledRejection timing.",
    "m36-async-iteration": "async function*, Symbol.asyncIterator, back-pressure, break -> finally.",
    "m36-resource-management": "using / await using, Symbol.dispose / asyncDispose, DisposableStack, SuppressedError.",
    "m36-abortsignal-retry": "AbortSignal.any/timeout, exponential backoff retry, Semaphore.",
  },
  project: {
    short:
      "Build a ResilientFetcher combining a Semaphore (with `using` auto-release) and bounded retries so concurrent callers stay within limits even when tasks fail.",
    block: {
      title: "ResilientFetcher",
      description:
        "Pair a Semaphore's [Symbol.dispose] guard with `using` and retry logic.",
      ...code(
        `class Semaphore {
  #permits;
  #waiters = [];
  constructor(permits) { this.#permits = permits; }
  async acquire() {
    if (this.#permits === 0) {
      await new Promise((r) => this.#waiters.push(r));
    } else {
      this.#permits--;
    }
    return {
      [Symbol.dispose]: () => {
        if (this.#waiters.length) this.#waiters.shift()();
        else this.#permits++;
      },
    };
  }
}

const sem = new Semaphore(1);
async function fetchWithPermit(label) {
  using _permit = await sem.acquire();
  return \`done:\${label}\`;
}

console.log(await Promise.all([fetchWithPermit("A"), fetchWithPermit("B")]));`,
        `[ 'done:A', 'done:B' ]`
      ),
    },
  },
  real: {
    lead: "Combining Explicit Resource Management (`using`) with Semaphores and AbortSignal eliminates entire classes of resource leaks and retry storms.",
    helps: [
      "Guarantee locks/permits/temp files close even when an `await` throws",
      "Stream multi-gigabyte HTTP or file chunks in O(1) memory via `for-await-of`",
      "Prevent thundering-herd retries with exponential backoff + jitter",
    ],
    title: "Streaming ETL with `await using`",
    text: "Opening a database transaction or file handle with `await using` inside an `async function*` generator guarantees cleanup both on normal completion and when a consumer `break`s early.",
    takeaway: "Use `using`/`await using` for deterministic cleanup and `AbortSignal.any` for composable cancellation.",
    tryIt: [
      "Run the `using` LIFO disposal example in Node.js 24 and verify reverse disposal order when an error is thrown inside the block.",
    ],
  },
  quiz: [
    q(
      "recall",
      "What does ES2025 `Promise.try(fn, ...args)` solve?",
      [
        "Retrying failed Promises automatically",
        "Running `fn` synchronously and turning both sync throws and async rejections into one unified Promise",
        "Cancelling Promises",
        "Running `fn` in a Web Worker",
      ],
      1,
      "Promise.try executes `fn(...args)` synchronously and wraps sync exceptions or returned values/Promises in a Promise."
    ),
    q(
      "understand",
      "When `await Promise.resolve(42)` executes inside an `async` function, does the next line run synchronously?",
      [
        "Yes, because it is already resolved",
        "No—`await` always suspends and schedules the continuation as a microtask",
        "Only in strict mode",
        "Only in Node.js",
      ],
      1,
      "Even an already-fulfilled Promise pauses the async function until a microtask runs."
    ),
    q(
      "recall",
      "Which symbol must an object implement to work with `for await (const x of obj)`?",
      ["Symbol.iterator", "Symbol.asyncIterator", "Symbol.dispose", "Symbol.species"],
      1,
      "for-await-of consumes `[Symbol.asyncIterator]()` (or falls back to sync `[Symbol.iterator]()`)."
    ),
    q(
      "understand",
      "If a `for await (const x of gen())` loop executes `break`, what runs inside `gen()`?",
      [
        "Nothing—the generator freezes forever",
        "Any enclosing `finally` block inside `gen()`, because `for-await-of` calls `gen.return()`",
        "catch() block",
        "Process exits",
      ],
      1,
      "Breaking out of for-await-of triggers `return()` on the async iterator, running `finally`."
    ),
    q(
      "recall",
      "In what order are two `using` declarations (`using a = ...; using b = ...;`) disposed at the end of a block?",
      ["a then b (FIFO)", "b then a (LIFO / reverse order)", "Random order", "Simultaneously"],
      1,
      "Explicit Resource Management disposes bindings in reverse declaration order (LIFO), just like nested try/finally."
    ),
    q(
      "recall",
      "Which symbol does `await using x = ...` invoke on scope exit?",
      ["Symbol.dispose only", "Symbol.asyncDispose (falling back to Symbol.dispose)", "Symbol.iterator", "Symbol.toPrimitive"],
      1,
      "`await using` prefers `[Symbol.asyncDispose]()` and falls back to `[Symbol.dispose]()`."
    ),
    q(
      "understand",
      "What error is thrown if BOTH the body of a `using` block throws AND `[Symbol.dispose]()` throws?",
      ["AggregateError", "SuppressedError", "TypeError", "Only the first error"],
      1,
      "SuppressedError preserves both `.error` (the disposal error) and `.suppressed` (the original body error)."
    ),
    q(
      "recall",
      "Which utility manages a dynamic number of disposable resources or `defer(() => ...)` cleanup callbacks?",
      ["WeakMap", "DisposableStack / AsyncDisposableStack", "FinalizationRegistry", "Promise.allSettled"],
      1,
      "DisposableStack and AsyncDisposableStack collect dynamic resources/callbacks and dispose them LIFO."
    ),
    q(
      "apply",
      "How do you combine a user-controlled `AbortController` signal with a 5-second timeout signal?",
      [
        "AbortSignal.all([userSignal, AbortSignal.timeout(5000)])",
        "AbortSignal.any([userSignal, AbortSignal.timeout(5000)])",
        "Promise.race([userSignal, 5000])",
        "userSignal.merge(5000)",
      ],
      1,
      "AbortSignal.any([...]) aborts as soon as any input signal aborts."
    ),
    q(
      "understand",
      "Why do production retry helpers add random jitter to exponential backoff?",
      [
        "To make code shorter",
        "To spread out retries from many clients so they don't hit a recovering server at the exact same instant (thundering herd)",
        "To convert Promises to microtasks",
        "To avoid using setTimeout",
      ],
      1,
      "Jitter prevents synchronized retry spikes."
    ),
    q(
      "apply",
      "Why should HTTP 400 Bad Request errors generally NOT be retried?",
      [
        "400 errors are client/validation errors that will fail identically on every retry",
        "fetch() rejects 400 automatically",
        "400 freezes the event loop",
        "400 cannot be caught",
      ],
      0,
      "Only retry transient failures (network timeouts, 429, 502/503/504) on idempotent operations."
    ),
    q(
      "understand",
      "Why is a Web `ReadableStream` directly usable in `for await (const chunk of res.body)`?",
      [
        "Because ReadableStream is an Array",
        "Because ReadableStream implements `[Symbol.asyncIterator]()`",
        "Because fetch() buffers everything first",
        "Because streams use Web Workers",
      ],
      1,
      "Modern ReadableStream implements the async iterable protocol."
    ),
    q(
      "recall",
      "When does V8 emit an `unhandledRejection` event?",
      [
        "Immediately when `Promise.reject()` is called, even if `.catch()` is on the next line",
        "At the end of the microtask checkpoint if the rejected Promise still has no rejection handler",
        "Only on process exit",
        "Only for async functions",
      ],
      1,
      "Engines wait until the microtask checkpoint finishes before reporting unhandled rejections."
    ),
    qs(
      "You write `{ using lock = acquireLock(); return lock; }`.",
      "What happens to `lock` when the function returns?",
      [
        "It stays alive until the caller disposes it",
        "It is disposed IMMEDIATELY as the block exits, returning an already-disposed lock!",
        "Throws SyntaxError",
        "Disposes after 10ms",
      ],
      1,
      "`using` always disposes at the end of its declaring block; use `DisposableStack.move()` to transfer ownership."
    ),
    q(
      "understand",
      "What happens if a Semaphore user forgets `release()` when an `await` throws?",
      [
        "The permit is auto-returned by GC",
        "That permit leaks permanently, eventually starving/deadlocking waiting callers",
        "Semaphore throws RangeError",
        "Node restarts the function",
      ],
      1,
      "Always release permits in `try/finally` or via `using` + `[Symbol.dispose]()`."
    ),
  ],
  takeaways: [
    "Promise.try normalizes sync throws and async rejections cleanly.",
    "`using` / `await using` + `AsyncDisposableStack` give deterministic LIFO resource cleanup.",
    "Async generators provide pull-based back-pressure; retries need backoff, jitter, and AbortSignal.",
  ],
  next: {
    id: "m36-interview",
    title: "Module 36 interview questions",
    why: "Practise answering microtask, async generator, `using`, and retry interview questions.",
  },
});
