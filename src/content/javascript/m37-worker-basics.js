import {
  lesson,
  p,
  note,
  warn,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m37-worker-basics",
  n: 141,
  module: 37,
  title: "Dedicated Workers: postMessage and structured clone",
  subtitle: "Worker lifecycle, postMessage, onmessage, structured clone algorithm and what can't be cloned.",
  intro:
    "A Dedicated Web Worker runs a script on a separate OS thread so CPU-intensive work never freezes animations or clicks. The main thread and worker communicate asynchronously via `postMessage()` and `'message'` events.",
  objectives: [
    "Create and terminate a Dedicated Worker (`new Worker(url, { type: 'module' })`)",
    "Know what types the Structured Clone algorithm supports—and what throws DataCloneError",
    "Handle worker errors via `worker.onerror`",
  ],
  parts: [
    part(
      "01",
      "Spawning a Worker and exchanging messages",
      3,
      p(
        "Pass `{ type: 'module' }` to `new Worker(...)` to use ES modules inside workers. Always call `worker.terminate()` when a worker is no longer needed."
      ),
      code(
        `// main.js
const worker = new Worker(new URL("./sort-worker.js", import.meta.url), {
  type: "module",
});

worker.addEventListener("message", (e) => {
  console.log("Sorted length:", e.data.length);
  worker.terminate();
});
worker.addEventListener("error", (e) => console.error("Worker error:", e.message));

worker.postMessage([5, 1, 9, 3]);

// sort-worker.js
self.addEventListener("message", (e) => {
  const sorted = e.data.toSorted((a, b) => a - b);
  self.postMessage(sorted);
});`,
        undefined,
        { verify: false, reason: "Requires browser Web Worker API; cannot run in Node.js." }
      )
    ),
    part(
      "02",
      "Structured Clone rules",
      2,
      p(
        "`postMessage()` uses the **Structured Clone Algorithm**—it handles `Map`, `Set`, `Date`, `RegExp`, `TypedArray`, `Blob`, and circular references, **but throws `DataCloneError`** on functions, DOM nodes, `Error` (in older engines), or Symbols."
      ),
      warn(
        "Copying huge arrays has a serialization cost",
        "Structured-cloning a 50 MB buffer copies all 50 MB between heaps. For large binary buffers, pass a Transferable list as the second argument to postMessage()."
      ),
      note(
        "SharedWorker vs Dedicated Worker",
        "A Dedicated Worker belongs to one tab; a SharedWorker (`new SharedWorker(...)`) can be shared across multiple same-origin tabs via `port.postMessage()`."
      )
    ),
  ],
  mistakes: [
    {
      title: "Trying to pass a callback function or DOM element through postMessage",
      body: "Functions and DOM nodes cannot be cloned and throw DataCloneError.",
    },
    {
      title: "Forgetting to terminate short-lived workers",
      body: "Idle workers retain their own V8 isolate/Realm in memory until `worker.terminate()` or `self.close()` is called.",
    },
  ],
  exercises: [
    ex(
      "m37-e1",
      "code",
      "Promise wrapper around a Worker request",
      "Write `runInWorker(workerUrl, payload)` returning a Promise that creates a module Worker, posts `payload`, resolves with `e.data` on `'message'`, rejects on `'error'`, and terminates the worker in both cases.",
      `function runInWorker(workerUrl, payload) {
  // wrap one-shot Worker call in a Promise
}`,
      undefined,
      [
        "Inside `new Promise((resolve, reject) => ...)`, create `const w = new Worker(workerUrl, { type: 'module' })`.",
        "Terminate `w.terminate()` inside both `'message'` and `'error'` listeners before calling `resolve`/`reject`.",
      ],
      `function runInWorker(workerUrl, payload) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(workerUrl, { type: "module" });
    worker.addEventListener("message", (e) => {
      worker.terminate();
      resolve(e.data);
    });
    worker.addEventListener("error", (e) => {
      worker.terminate();
      reject(e.error ?? new Error(e.message));
    });
    worker.postMessage(payload);
  });
}`,
      "Terminating the worker in both handlers prevents leaked worker threads.",
      { verify: false, reason: "Requires browser Web Worker API; cannot run in Node.js." }
    ),
  ],
  takeaways: [
    "Dedicated Workers run JS in parallel on an isolated background thread with no DOM access.",
    "postMessage copies values via Structured Clone (functions and DOM nodes throw DataCloneError).",
    "Always terminate unused workers with worker.terminate() or self.close().",
  ],
  next: {
    id: "m37-transferables",
    title: "Transferable objects and SharedArrayBuffer",
    why: "Next, eliminate copy overhead with Transferables and share memory directly with SharedArrayBuffer.",
  },
});
