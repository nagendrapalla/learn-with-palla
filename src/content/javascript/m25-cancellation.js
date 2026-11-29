import {
  lesson,
  p,
  note,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m25-cancellation",
  n: 97,
  module: 25,
  title: "Cancellation, top-level await and async iteration",
  subtitle: "AbortController, AbortSignal, top-level await and for-await-of basics.",
  intro:
    "Promises themselves have no .cancel() method. Instead, modern JavaScript across browsers and Node.js standardizes cooperative cancellation with AbortController and AbortSignal—alongside top-level await and async iterators (for-await-of).",
  objectives: [
    "Create an AbortController and pass its signal to async APIs or custom functions",
    "Use AbortSignal.timeout(ms) and AbortSignal.any([...])",
    "Write and consume async generators with async function* and for-await-of",
  ],
  parts: [
    part(
      "01",
      "Cooperative cancellation with AbortController",
      3,
      p(
        "Calling `controller.abort(reason)` flips `controller.signal.aborted` to `true`, sets `signal.reason`, and fires an `'abort'` event so listeners (like `fetch`, timers, or custom tasks) can clean up and reject early."
      ),
      code(
        `function cancellableDelay(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);
    const id = setTimeout(() => resolve("completed"), ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(id);
      reject(signal.reason);
    }, { once: true });
  });
}

const controller = new AbortController();
setTimeout(() => controller.abort(new Error("user cancelled")), 5);

try {
  await cancellableDelay(100, controller.signal);
} catch (err) {
  console.log("Aborted:", err.message);
}`,
        `Aborted: user cancelled`
      ),
      note(
        "AbortSignal.timeout & AbortSignal.any",
        "Use AbortSignal.timeout(5000) to auto-abort after 5 seconds, and AbortSignal.any([userSignal, timeoutSignal]) to combine multiple abort sources."
      )
    ),
    part(
      "02",
      "Async generators and for-await-of",
      3,
      p(
        "An `async function*` combines `await` and `yield`, implementing `[Symbol.asyncIterator]()`. Consumers read one async chunk at a time using `for await (const chunk of stream)`."
      ),
      code(
        `async function* pages() {
  for (const page of [1, 2, 3]) {
    await Promise.resolve();
    yield \`page-\${page}\`;
  }
}

const seen = [];
for await (const item of pages()) {
  seen.push(item);
}
console.log(seen);`,
        `[ 'page-1', 'page-2', 'page-3' ]`
      )
    ),
  ],
  mistakes: [
    {
      title: "Checking abort only via event listener without checking signal.aborted upfront",
      body: "If signal is already aborted before your function is called, the 'abort' event has already fired and won't fire again. Always check `if (signal?.aborted)` first.",
    },
    {
      title: "Forgetting { once: true } or removeEventListener on long-lived signals",
      body: "Attaching listeners to a shared AbortSignal without `{ once: true }` or cleanup on completion can leak memory.",
    },
  ],
  exercises: [
    ex(
      "m25-e5",
      "code",
      "Async generator stream",
      "Write `async function* asyncChunks(items)` that yields each item asynchronously (using `await Promise.resolve()`), and `async function collectAsync(iterable)` that collects all yielded items using `for await...of`.",
      `async function* asyncChunks(items) { /* ... */ }
async function collectAsync(iterable) { /* ... */ }`,
      `[ 'x', 'y', 'z' ]`,
      [
        "Inside `asyncChunks`, loop `for (const item of items)`, `await Promise.resolve()`, then `yield item`.",
        "Inside `collectAsync`, use `for await (const v of iterable) out.push(v)`.",
      ],
      `export async function* asyncChunks(items) {
  for (const item of items) {
    await Promise.resolve();
    yield item;
  }
}

export async function collectAsync(iterable) {
  const out = [];
  for await (const v of iterable) out.push(v);
  return out;
}

console.log(await collectAsync(asyncChunks(["x", "y", "z"])));`,
      "async function* yields Promises seamlessly to for-await-of consumers.",
      {
        starter: `export async function* asyncChunks(items) {
  // TODO
}

export async function collectAsync(iterable) {
  // TODO
}`,
        packCode: `export async function* asyncChunks(items) {
  for (const item of items) {
    await Promise.resolve();
    yield item;
  }
}

export async function collectAsync(iterable) {
  const out = [];
  for await (const v of iterable) out.push(v);
  return out;
}`,
        tests: `return (async () => {
  const out = await ex.collectAsync(ex.asyncChunks([10, 20, 30]));
  assert.deepEqual(out, [10, 20, 30]);
})();`,
      }
    ),
  ],
  takeaways: [
    "AbortController + AbortSignal is the standard cancellation mechanism in JS.",
    "Always check signal.aborted upfront and clean up listeners with { once: true }.",
    "async function* + for-await-of models pull-based async streams cleanly.",
  ],
  next: {
    id: "m25-review",
    title: "Module 25 review: async task queue",
    why: "Bring event loop order, Promises, combinators, and cancellation together in a mini project and quiz.",
  },
});
