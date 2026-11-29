import { review, q, qs, code } from "./_kit.js";

export default review({
  id: "m37-review",
  module: 37,
  title: "Module 37 review: off-thread sorter",
  intro:
    "In Module 37 you learned Dedicated/Shared Workers, Structured Clone limits, zero-copy Transferables, SharedArrayBuffer + COOP/COEP, Atomics CAS loops, and Service Worker caching strategies.",
  objectives: [
    "Offload CPU-heavy sorting/parsing to Workers without freezing the UI",
    "Transfer ArrayBuffers in O(1) instead of cloning megabytes",
    "Use Atomics on SharedArrayBuffer and choose Service Worker cache strategies cleanly",
  ],
  ids: [
    "m37-worker-basics",
    "m37-transferables",
    "m37-atomics",
    "m37-service-workers",
  ],
  notes: {
    "m37-worker-basics": "Dedicated Workers, postMessage, Structured Clone (no functions/DOM), termination.",
    "m37-transferables": "Zero-copy ArrayBuffer transfer, detached sender buffer, COOP/COEP for SAB.",
    "m37-atomics": "Atomics.load/store/add/compareExchange, wait vs waitAsync, notify.",
    "m37-service-workers": "install/activate/fetch, waitUntil, res.clone(), cache-first vs network-first.",
  },
  project: {
    short:
      "Build an OffThreadSorter coordinator pattern using SharedArrayBuffer + Atomics flags to track worker completion cleanly.",
    block: {
      title: "OffThreadSorter",
      description:
        "Coordinate a shared Int32Array status slot with Atomics alongside an array slice sort.",
      ...code(
        `const sab = new SharedArrayBuffer(4);
const status = new Int32Array(sab); // 0 = idle, 1 = done

const nums = new Int32Array([42, 7, 19, 3]);
nums.sort();
Atomics.store(status, 0, 1);

console.log("status:", Atomics.load(status, 0), "sorted:", [...nums]);`,
        `status: 1 sorted: [ 3, 7, 19, 42 ]`
      ),
    },
  },
  real: {
    lead: "Audio/video editors, in-browser IDEs, and offline-first PWAs rely on Workers, Transferables, and Service Workers.",
    helps: [
      "Keep 60fps canvas/UI interactions smooth while sorting or filtering 500k rows in a Worker",
      "Pass camera/audio TypedArrays zero-copy via postMessage transfer lists",
      "Serve instant offline-ready app shells with Service Worker Cache Storage",
    ],
    title: "Browser-side image filter pipeline",
    text: "Transferring an ImageData's ArrayBuffer to a Worker, applying pixel convolution off-thread, and transferring the buffer back keeps UI animations at 60fps with zero copy overhead.",
    takeaway: "Use Transferables for single-owner buffers, SharedArrayBuffer + Atomics for shared state, and Service Workers for network caching.",
    tryIt: [
      "Run an Atomics.compareExchange loop in Node.js 24 to verify lock-free updates on Int32Array.",
    ],
  },
  quiz: [
    q(
      "recall",
      "Can a Dedicated Web Worker directly access `document` or `window`?",
      ["Yes", "No—Workers run in an isolated thread/Realm with no DOM access", "Only in module workers", "Only with passive: true"],
      1,
      "Workers cannot access the DOM directly; they communicate with the main thread via messages or shared memory."
    ),
    q(
      "understand",
      "Which value throws `DataCloneError` when passed to `worker.postMessage(val)`?",
      ["A Map", "A Uint8Array", "A function or DOM Element", "A Date"],
      2,
      "Structured Clone supports Map, Set, Date, TypedArrays, and cycles, but not functions or DOM nodes."
    ),
    q(
      "recall",
      "What happens to `buf.byteLength` on the sending thread right after `worker.postMessage(buf, [buf])`?",
      [
        "Remains unchanged",
        "Becomes 0 (the buffer is detached because ownership transferred)",
        "Doubles",
        "Throws RangeError",
      ],
      1,
      "Transferring moves ownership in O(1) and detaches the sender's ArrayBuffer."
    ),
    q(
      "recall",
      "Which two HTTP response headers are required for `SharedArrayBuffer` in browsers?",
      [
        "Content-Security-Policy and Strict-Transport-Security",
        "Cross-Origin-Opener-Policy: same-origin and Cross-Origin-Embedder-Policy: require-corp",
        "Access-Control-Allow-Origin: * and Cache-Control",
        "X-Frame-Options and Referrer-Policy",
      ],
      1,
      "COOP + COEP enable cross-origin isolation (`crossOriginIsolated === true`), gating SharedArrayBuffer."
    ),
    q(
      "understand",
      "Why does `Atomics.wait(view, 0, 0)` throw on the browser main thread?",
      [
        "Blocking the browser UI thread synchronously is forbidden; use `Atomics.waitAsync()` instead",
        "Atomics only works on Float64Array",
        "wait() is deprecated",
        "It requires Service Worker",
      ],
      0,
      "Use `Atomics.wait` inside Workers and `Atomics.waitAsync` on the main thread."
    ),
    q(
      "recall",
      "Which TypedArray types work with `Atomics`?",
      [
        "Only Float32Array and Float64Array",
        "Integer TypedArrays (Int32Array, Uint32Array, BigInt64Array, etc.)",
        "Any Array",
        "Uint8ClampedArray only",
      ],
      1,
      "Atomics operates on integer TypedArrays (not floats or clamped arrays)."
    ),
    q(
      "understand",
      "What does `Atomics.compareExchange(view, idx, expected, replacement)` return?",
      [
        "A boolean true/false",
        "The value that was in `view[idx]` before the operation (equals `expected` if the swap succeeded)",
        "The new value always",
        "undefined",
      ],
      1,
      "compareExchange returns the previous value so callers know whether the atomic swap succeeded."
    ),
    q(
      "recall",
      "What protocol requirement applies to registering a Service Worker?",
      [
        "FTP only",
        "HTTPS (or localhost during development)",
        "HTTP/1.0 only",
        "WebSockets",
      ],
      1,
      "Service Workers require a secure context (HTTPS or localhost)."
    ),
    q(
      "understand",
      "Why must you call `res.clone()` before `cache.put(req, res.clone())` in a Service Worker `fetch` handler?",
      [
        "Response bodies are single-use streams—putting `res` directly consumes the stream before returning `res` to the page",
        "Cache.put mutates headers synchronously",
        "res.clone() compresses the file",
        "Service Workers cannot return Response objects",
      ],
      0,
      "Cloning duplicates the stream so both Cache Storage and the browser page can read it."
    ),
    q(
      "apply",
      "Which Service Worker caching strategy is best for content-hashed static bundles like `/app.8f3a2c.js`?",
      ["Network-Only", "Cache-First", "Network-First", "No-Cache"],
      1,
      "Content-hashed files are immutable, so serving from Cache-First is instant and safe."
    ),
    q(
      "recall",
      "Why do Service Worker `install` and `activate` handlers wrap async Promises in `event.waitUntil(...)`?",
      [
        "To block the main UI thread",
        "To prevent the browser from terminating the worker or advancing lifecycle phases before setup/cleanup completes",
        "To enable SharedArrayBuffer",
        "To convert fetch to sync",
      ],
      1,
      "waitUntil extends the lifecycle event until its Promise settles."
    ),
    q(
      "understand",
      "How does `SharedWorker` differ from a regular Dedicated `Worker`?",
      [
        "SharedWorker has DOM access",
        "SharedWorker can be shared across multiple tabs/iframes of the same origin via `worker.port`",
        "SharedWorker is synchronous",
        "Dedicated Workers share memory automatically without SharedArrayBuffer",
      ],
      1,
      "SharedWorker provides one shared background worker per origin across tabs."
    ),
    q(
      "recall",
      "Which canvas API lets a Web Worker draw 2D or WebGL graphics off the main thread?",
      ["Canvas2DWorker", "OffscreenCanvas (via transferControlToOffscreen)", "ShadowCanvas", "BitmapCanvas"],
      1,
      "OffscreenCanvas can be transferred to a Worker for off-main-thread rendering."
    ),
    qs(
      "Two workers both run `view[0] = view[0] + 1` on a shared `Int32Array` 10,000 times without `Atomics`.",
      "Why is the final `view[0]` often less than 20,000?",
      [
        "Int32Array overflows at 10,000",
        "Read-modify-write isn't atomic, so both workers read the same value and overwrite each other's increment",
        "SharedArrayBuffer drops odd numbers",
        "Workers run sequentially",
      ],
      1,
      "Use `Atomics.add(view, 0, 1)` for race-free concurrent increments."
    ),
    q(
      "understand",
      "When should you delete old cache keys (`caches.delete(oldKey)`) in a Service Worker?",
      [
        "During `fetch` on every request",
        "During the `activate` event (wrapped in `event.waitUntil`)",
        "Before registering the worker",
        "Never",
      ],
      1,
      "Cleaning up old caches during `activate` avoids breaking a still-open older tab while the new SW is waiting."
    ),
  ],
  takeaways: [
    "Workers move CPU work off the main thread; Transferables avoid cloning costs.",
    "SharedArrayBuffer + Atomics provide safe shared-memory synchronization.",
    "Service Workers power offline caching via install -> activate -> fetch.",
  ],
  next: {
    id: "m37-interview",
    title: "Module 37 interview questions",
    why: "Practise answering Worker, Transferable, SharedArrayBuffer, Atomics, and Service Worker questions.",
  },
});
