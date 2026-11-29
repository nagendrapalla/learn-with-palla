import { interview, a } from "./_kit.js";

export default interview({
  id: "m32-interview",
  module: 32,
  title: "Module 32 interview questions",
  about: "GC algorithms, WeakRef and common memory leak patterns",
  basic: [
    a(
      "How does JavaScript garbage collection work, and do circular references leak?",
      "basic",
      "Modern JS engines use reachability-based mark-and-sweep GC starting from roots (call stack, globalThis, active timers/DOM). Circular references do not leak once unreachable from every root."
    ),
    a(
      "What is the difference between Map and WeakMap?",
      "basic",
      "Map accepts any key type, is iterable, and holds strong references to keys. WeakMap only accepts object (or unregistered Symbol) keys, is not iterable, and holds weak references so entries auto-collect when keys have no other references."
    ),
  ],
  intermediate: [
    a(
      "What are the four most common JavaScript memory leaks?",
      "intermediate",
      "(1) Detached DOM nodes still referenced by JS variables or maps; (2) uncleaned setInterval timers or window/document event listeners; (3) unbounded global caches/arrays; (4) closures sharing a V8 Context with a large unused object."
    ),
    a(
      "How do you find a memory leak in Chrome DevTools?",
      "intermediate",
      "Use the 3-snapshot method in the Memory tab: take a baseline snapshot, repeat the suspected action (e.g. open/close a view), take Snapshot 2, repeat again, take Snapshot 3, and inspect 'Objects allocated between Snapshot 1 and 2' sorted by Retained Size, checking the Retainers chain and filtering for 'Detached'."
    ),
  ],
  advanced: [
    a(
      "When would you use WeakRef and FinalizationRegistry, and what are their caveats?",
      "advanced",
      "Use WeakRef (with .deref()) for large optional caches that can be evicted under memory pressure, and FinalizationRegistry to prune stale map keys after GC. Never use FinalizationRegistry for critical resource cleanup (files/sockets) because GC timing is non-deterministic, and never pass the target object as its own heldValue."
    ),
  ],
  takeaways: [
    "Emphasize reachability + Young/Old generational GC.",
    "List concrete leak patterns and how AbortController/WeakMap/LRU fix them.",
    "Explain the 3-snapshot DevTools workflow clearly.",
  ],
  next: {
    id: "m33-overview",
    title: "Module 33: Advanced Scope, Closures and WeakRefs",
    why: "Next, combine V8 closure internals with WeakRef caching and async closure safety.",
  },
});
