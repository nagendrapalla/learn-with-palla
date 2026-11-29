import {
  lesson,
  p,
  note,
  warn,
  code,
  part,
  ex,
  pack,
} from "./_kit.js";

export default lesson({
  id: "m36-promise-internals",
  n: 137,
  module: 36,
  packTitle: "Module 36 practice pack",
  title: "Promise internals and microtask scheduling",
  subtitle: "Microtask queue depth, unhandled rejection tracking, Promise.withResolvers().",
  intro:
    "Every `.then()` or `await` enqueues a PromiseReaction job onto the microtask queue once the Promise settles. Knowing exact microtask scheduling—and normalizing sync-or-async callbacks with ES2025 `Promise.try`—eliminates subtle async ordering bugs.",
  introExtra: [
    pack("m36", "Advanced Async Engineering", "Promise.try, async generators, Explicit Resource Management (`using`), and retry/semaphore exercises."),
  ],
  objectives: [
    "Trace interleaved `await` and `.then()` microtask ordering accurately",
    "Normalize sync-throwing or async functions with ES2025 `Promise.try`",
    "Bridge callback/event APIs cleanly using `Promise.withResolvers()`",
  ],
  parts: [
    part(
      "01",
      "Microtask interleaving with await and .then()",
      3,
      p(
        "Each `.then()` callback and each `await` continuation schedules one microtask when its awaited Promise is already settled. When two independent chains run side by side, their microtasks interleave turn by turn."
      ),
      code(
        `Promise.resolve()
  .then(() => console.log("A1"))
  .then(() => console.log("A2"));

Promise.resolve()
  .then(() => console.log("B1"))
  .then(() => console.log("B2"));`,
        `A1
B1
A2
B2`
      )
    ),
    part(
      "02",
      "ES2025 Promise.try() and unhandled rejections",
      3,
      p(
        "If you call a user callback `fn()` that might throw synchronously *or* return a Promise, `Promise.resolve().then(fn)` delays execution by one microtask, whereas `new Promise(r => r(fn()))` is verbose. **ES2025 `Promise.try(fn, ...args)`** invokes `fn(...args)` synchronously and wraps any sync throw or returned value/Promise into a single Promise."
      ),
      code(
        `function risky(flag) {
  if (flag === "sync-throw") throw new Error("sync boom");
  return Promise.resolve("ok");
}

const p1 = Promise.try(risky, "sync-throw").catch((e) => e.message);
const p2 = Promise.try(risky, "fine");
console.log(await p1, await p2);`,
        `sync boom ok`,
        { since: "ES2025" }
      ),
      warn(
        "Don't attach .catch() asynchronously in a later timer",
        "Engines check for unhandled rejections at the end of the microtask checkpoint. Always attach `.catch()` synchronously or in the same microtask turn."
      ),
      note(
        "Thenables",
        "Any object with a `.then(onFulfilled, onRejected)` method is treated as a 'thenable' by Promise.resolve() and `await`."
      )
    ),
  ],
  mistakes: [
    {
      title: "Assuming `await` runs the rest of the function synchronously if the Promise is already resolved",
      body: "`await Promise.resolve(1)` ALWAYS suspends the async function and resumes in a microtask.",
    },
    {
      title: "Attaching `.catch()` inside a `setTimeout` after creating a rejected Promise",
      body: "By the time `setTimeout` fires, the microtask turn has ended and Node/browsers already emitted `unhandledRejection`.",
    },
  ],
  exercises: [
    ex(
      "m36-e1",
      "code",
      "Safe sync-or-async runner with Promise.try",
      "Write `runSafely(fn, ...args)` using `Promise.try` that returns `{ ok: true, value }` on success or `{ ok: false, error: err.message }` if `fn` throws synchronously or rejects asynchronously.",
      `async function runSafely(fn, ...args) {
  // use Promise.try
}`,
      `{ ok: false, error: 'bad input' }`,
      [
        "Return `Promise.try(fn, ...args).then((value) => ({ ok: true, value }), (err) => ({ ok: false, error: err.message }))`.",
      ],
      `export function runSafely(fn, ...args) {
  return Promise.try(fn, ...args).then(
    (value) => ({ ok: true, value }),
    (err) => ({ ok: false, error: err?.message ?? String(err) })
  );
}

console.log(await runSafely(() => { throw new Error("bad input"); }));`,
      "Promise.try executes fn synchronously and captures both synchronous throws and rejected Promises in one unified Promise.",
      {
        starter: `export function runSafely(fn, ...args) {
  // TODO
}`,
        packCode: `export function runSafely(fn, ...args) {
  return Promise.try(fn, ...args).then(
    (value) => ({ ok: true, value }),
    (err) => ({ ok: false, error: err?.message ?? String(err) })
  );
}`,
        tests: `return (async () => {
  assert.deepEqual(await ex.runSafely((a, b) => a + b, 2, 3), { ok: true, value: 5 });
  assert.deepEqual(await ex.runSafely(() => { throw new Error("sync"); }), { ok: false, error: "sync" });
  assert.deepEqual(await ex.runSafely(async () => { throw new Error("async"); }), { ok: false, error: "async" });
})();`,
      }
    ),
  ],
  takeaways: [
    "Every `.then()` and `await` schedules a microtask.",
    "ES2025 `Promise.try(fn, ...args)` turns sync throws and async rejections into one Promise.",
    "Attach rejection handlers in the same synchronous/microtask turn to avoid `unhandledRejection`.",
  ],
  next: {
    id: "m36-async-iteration",
    title: "Async iteration and async generators",
    why: "Next, produce and transform asynchronous streams lazily with `async function*` and `for-await-of`.",
  },
});
