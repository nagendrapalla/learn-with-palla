import { interview, a } from "./_kit.js";

export default interview({
  id: "m37-interview",
  module: 37,
  title: "Module 37 interview questions",
  about: "Workers, postMessage, SAB, Atomics and Service Workers",
  basic: [
    a(
      "What is the difference between a Web Worker and a Service Worker?",
      "basic",
      "A Dedicated Web Worker offloads CPU-heavy tasks (sorting, parsing, image filters) from a single page. A Service Worker acts as a programmable network proxy for an origin—persisting across tabs to intercept `fetch` requests, manage offline caches, and handle push notifications."
    ),
    a(
      "What cannot be sent through `worker.postMessage()`?",
      "basic",
      "Structured Clone copies objects, Maps, Sets, Dates, and TypedArrays, but throws `DataCloneError` on functions, DOM nodes, and Symbols."
    ),
  ],
  intermediate: [
    a(
      "How do Transferable objects speed up `postMessage()`?",
      "intermediate",
      "Passing `[buffer]` in `postMessage(data, [buffer])` transfers ownership of the `ArrayBuffer` (or `MessagePort` / `OffscreenCanvas`) in O(1) without copying bytes. The sender's buffer immediately becomes detached (`byteLength === 0`)."
    ),
    a(
      "Why is `SharedArrayBuffer` disabled unless COOP and COEP headers are set?",
      "intermediate",
      "High-resolution timing via shared memory can be abused for Spectre-like side-channel attacks. Sending `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` isolates the browsing context so cross-origin data isn't loaded into the same process."
    ),
  ],
  advanced: [
    a(
      "How do `Atomics.compareExchange` and `Atomics.waitAsync` work together?",
      "advanced",
      "`Atomics.compareExchange(view, idx, expected, next)` performs an atomic compare-and-swap (CAS) for lock-free updates, retrying if another thread modified `view[idx]`. For signaling, Workers can sleep with `Atomics.wait`, while the main thread uses non-blocking `Atomics.waitAsync` (returning a Promise) and either thread wakes waiters with `Atomics.notify`."
    ),
  ],
  takeaways: [
    "Distinguish Dedicated Worker vs Service Worker cleanly.",
    "Know Structured Clone vs Transferable vs SharedArrayBuffer.",
    "Mention COOP/COEP and Atomics.wait vs waitAsync.",
  ],
  next: {
    id: "m38-overview",
    title: "Module 38: JavaScript Performance",
    why: "Next, measure and optimize JavaScript execution, rendering pipelines, flame charts, and allocations.",
  },
});
