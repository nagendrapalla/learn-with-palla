import { overview } from "./_kit.js";

export default overview({
  id: "m37-overview",
  module: 37,
  title: "Module 37: Web Workers and Parallel Execution",
  subtitle: "Dedicated/Shared Workers, postMessage, Transferables, SharedArrayBuffer, Atomics and Service Workers.",
  intro:
    "When heavy image processing, encryption, or large-dataset sorting would block the browser's UI thread, Web Workers move JavaScript execution onto true OS background threads—communicating via message passing, zero-copy Transferables, or shared memory with Atomics.",
  fits:
    "Complements Module 36 (Async Engineering) with true multi-core parallelism and sets up Module 38 (Performance).",
  objectives: [
    "Spawn Dedicated Workers and exchange messages via postMessage and structured clone",
    "Avoid copying megabytes of binary data using Transferable objects (ArrayBuffer, MessagePort, OffscreenCanvas)",
    "Coordinate SharedArrayBuffer memory safely using Atomics (add, compareExchange, wait/notify)",
    "Explain Service Worker lifecycle (install, activate, fetch) and caching strategies",
  ],
  ids: [
    "m37-worker-basics",
    "m37-transferables",
    "m37-atomics",
    "m37-service-workers",
    "m37-review",
    "m37-interview",
  ],
  notes: {
    "m37-worker-basics": "Dedicated Workers, postMessage/onmessage, structured clone rules and DOM limits.",
    "m37-transferables": "Zero-copy ArrayBuffer transfer, MessagePort, OffscreenCanvas and COOP/COEP headers.",
    "m37-atomics": "SharedArrayBuffer, Atomics.add/compareExchange/wait/notify and lock-free synchronization.",
    "m37-service-workers": "Service Worker install/activate/fetch lifecycle and cache-first vs network-first.",
    "m37-review": "OffThreadSorter mini project, real-world audio/image case and 15-question quiz.",
    "m37-interview": "Interview Q&A on Workers, Transferables, SharedArrayBuffer, Atomics and Service Workers.",
  },
  aside: [
    "Workers have no DOM access",
    "A Web Worker runs in its own isolated global scope (self) and Realm—it cannot touch `document` or `window`, communicating solely via messages or shared memory.",
  ],
  takeaways: [
    "postMessage uses structured clone by default (deep copy, no functions or DOM nodes).",
    "Transferring an ArrayBuffer moves ownership in O(1) and detaches it from the sender.",
    "SharedArrayBuffer requires cross-origin isolation (COOP + COEP) in browsers and Atomics for thread safety.",
  ],
  next: {
    id: "m37-worker-basics",
    title: "Dedicated Workers: postMessage and structured clone",
    why: "Start by spawning a background worker thread and exchanging structured messages.",
  },
});
