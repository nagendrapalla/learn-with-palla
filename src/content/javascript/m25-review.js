import { review, q, qs, code } from "./_kit.js";

export default review({
  id: "m25-review",
  module: 25,
  title: "Module 25 review: async task queue",
  intro:
    "In Module 25 you mastered the event loop's microtask vs macrotask order, Promise creation and chaining, the four combinators, parallel async/await, AbortController, and async iteration.",
  objectives: [
    "Predict microtask vs macrotask timing accurately",
    "Select Promise.all, allSettled, race, or any appropriately",
    "Avoid sequential await waterfalls and handle cancellation cleanly",
  ],
  ids: [
    "m25-event-loop",
    "m25-promises",
    "m25-combinators",
    "m25-async-await",
    "m25-cancellation",
  ],
  notes: {
    "m25-event-loop": "Call stack -> drain all microtasks -> one macrotask.",
    "m25-promises": "States, synchronous executor, .then/.catch/.finally, Promise.withResolvers.",
    "m25-combinators": "all, allSettled, race, and any.",
    "m25-async-await": "Parallelizing independent awaits, avoiding forEach(async).",
    "m25-cancellation": "AbortController, AbortSignal.timeout/any, async function* and for-await-of.",
  },
  project: {
    short:
      "Build a minimal AsyncQueue helper that limits concurrency to N tasks at a time while preserving result order.",
    block: {
      title: "AsyncQueue",
      description:
        "Run an array of async task factories with bounded concurrency and return all results in order.",
      ...code(
        `async function runWithConcurrency(tasks, limit = 2) {
  const results = new Array(tasks.length);
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < tasks.length) {
      const i = nextIndex++;
      results[i] = await tasks[i]();
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(limit, tasks.length) }, worker)
  );
  return results;
}

const tasks = [1, 2, 3, 4].map((n) => async () => n * 10);
console.log(await runWithConcurrency(tasks, 2));`,
        `[ 10, 20, 30, 40 ]`
      ),
    },
  },
  real: {
    lead: "Bounded concurrency and AbortController prevent hammering APIs and leaking stale UI requests.",
    helps: [
      "Cancel superseded search requests on every keystroke with AbortController",
      "Load dashboard widgets in parallel with Promise.allSettled so one failure doesn't blank the screen",
      "Throttle bulk uploads with a bounded AsyncQueue",
    ],
    title: "Cancellable live search",
    text: "Storing an AbortController for the latest search request lets you call controller.abort() as soon as the user types a new character, preventing stale responses from overwriting newer ones.",
    takeaway: "Always pair user-triggered async requests with AbortSignal and proper error boundaries.",
    tryIt: [
      "Predict the console output of a snippet mixing console.log, Promise.resolve().then(), and setTimeout(..., 0), then run it in Node.",
    ],
  },
  quiz: [
    q(
      "recall",
      "Which runs first after the synchronous call stack empties?",
      ["setTimeout(fn, 0)", "Promise.then microtasks", "setInterval", "Next animation frame"],
      1,
      "The microtask queue drains completely before the next macrotask."
    ),
    q(
      "understand",
      "When does the executor function `(resolve, reject) => { ... }` inside `new Promise(...)` run?",
      [
        "On the next microtask",
        "Synchronously, immediately during new Promise()",
        "Only when .then() is called",
        "After setTimeout(0)",
      ],
      1,
      "The Promise executor runs synchronously when new Promise() is constructed."
    ),
    q(
      "recall",
      "Which Promise combinator never rejects when given an array of Promises (some fulfilled, some rejected)?",
      ["Promise.all", "Promise.race", "Promise.any", "Promise.allSettled"],
      3,
      "Promise.allSettled waits for all Promises and returns { status, value | reason } objects."
    ),
    q(
      "understand",
      "How does `Promise.any` differ from `Promise.race`?",
      [
        "Promise.any ignores rejections unless ALL Promises reject",
        "Promise.any runs tasks sequentially",
        "Promise.race returns an array",
        "They are identical",
      ],
      0,
      "Promise.race settles on the first settled Promise (even a rejection); Promise.any waits for the first fulfillment."
    ),
    q(
      "recall",
      "What error type does `Promise.any` reject with if every input Promise rejects?",
      ["TypeError", "RangeError", "AggregateError", "ReferenceError"],
      2,
      "Promise.any rejects with AggregateError containing .errors."
    ),
    q(
      "apply",
      "Why is `await a(); await b();` slower than `await Promise.all([a(), b()])` when `a` and `b` are independent 100ms requests?",
      [
        "Promise.all uses multiple CPU threads",
        "Sequential awaits wait ~200ms total; Promise.all starts both concurrently (~100ms)",
        "async/await disables microtasks",
        "await a() blocks the OS",
      ],
      1,
      "Starting independent requests together overlaps their I/O wait time."
    ),
    q(
      "analyse",
      "What goes wrong with `items.forEach(async (x) => await save(x))`?",
      [
        "Throws SyntaxError",
        "forEach does not await the async callbacks and returns undefined immediately",
        "Runs sequentially in reverse",
        "Freezes the event loop",
      ],
      1,
      "forEach ignores returned Promises; use for-of or Promise.all(items.map(...))."
    ),
    q(
      "understand",
      "Inside `try { return fn(); } catch (e) {}` where `fn` returns a rejecting Promise, does `catch` run?",
      [
        "Yes",
        "No, unless you write `return await fn()`",
        "Only in strict mode",
        "Only in Node.js",
      ],
      1,
      "Without `await`, the function exits the try block before the Promise rejects."
    ),
    q(
      "recall",
      "What does `Promise.withResolvers()` return?",
      [
        "[promise, resolve, reject]",
        "{ promise, resolve, reject }",
        "A resolved Promise",
        "An AbortController",
      ],
      1,
      "ES2024 Promise.withResolvers() returns an object with promise, resolve, and reject."
    ),
    q(
      "recall",
      "Which standard API cancels an in-flight `fetch()` request?",
      ["Promise.cancel()", "AbortController / AbortSignal", "clearPromise()", "task.stop()"],
      1,
      "Pass controller.signal to fetch(url, { signal }) and call controller.abort()."
    ),
    q(
      "understand",
      "What does `AbortSignal.timeout(3000)` create?",
      [
        "A signal that automatically aborts after 3000ms",
        "A setTimeout timer ID",
        "A Promise that resolves in 3000ms",
        "A retry loop",
      ],
      0,
      "AbortSignal.timeout(ms) returns an AbortSignal that aborts automatically after ms milliseconds."
    ),
    q(
      "recall",
      "Which loop consumes an async iterable (`[Symbol.asyncIterator]`)?",
      ["for...in", "for...of", "for await...of", "while...yield"],
      2,
      "for await...of awaits each step yielded by an async iterator."
    ),
    q(
      "understand",
      "What does `.finally(fn)` pass to `fn`?",
      [
        "The resolved value",
        "The rejection error",
        "No arguments—it preserves the previous outcome",
        "Both value and error",
      ],
      2,
      "finally receives no arguments so it stays agnostic to fulfillment vs rejection."
    ),
    qs(
      "You write `new Promise((resolve) => { console.log('A'); resolve('B'); }); console.log('C');`.",
      "In what order do 'A' and 'C' log?",
      ["C then A", "A then C", "Only A", "Random order"],
      1,
      "The Promise executor runs synchronously during construction, so A logs before C."
    ),
    q(
      "understand",
      "What happens if a microtask schedules another microtask in an infinite loop?",
      [
        "Timers still fire every 4ms",
        "Macrotasks (timers, I/O, rendering) are starved indefinitely",
        "Node automatically breaks after 100 microtasks",
        "Nothing, microtasks yield to timers",
      ],
      1,
      "Because the microtask queue must empty before moving to the next macrotask, infinite microtasks starve the event loop."
    ),
  ],
  takeaways: [
    "Microtasks always drain before the next macrotask.",
    "Use Promise.all / Promise.allSettled to avoid sequential await waterfalls.",
    "Use AbortController and async generators for clean cancellation and streaming.",
  ],
  next: {
    id: "m25-interview",
    title: "Module 25 interview questions",
    why: "Practise answering classic async JS and event-loop interview questions.",
  },
});
