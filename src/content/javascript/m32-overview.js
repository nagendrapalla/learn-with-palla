import { overview } from "./_kit.js";

export default overview({
  id: "m32-overview",
  module: 32,
  title: "Module 32: Memory Management",
  subtitle: "JS heap, mark-and-sweep, generational GC, WeakRef, FinalizationRegistry and leak detection.",
  intro:
    "JavaScript manages memory automatically with a Garbage Collector (GC), yet memory leaks still happen whenever unreachable-looking objects stay accidentally reachable from roots—via forgotten timers, detached DOM nodes, or unbounded caches.",
  fits:
    "Builds on Module 31 (V8 Internals) by examining how V8's heap and generational GC work, and sets up Module 33 (Advanced Scope, Closures and WeakRefs).",
  objectives: [
    "Explain reachability, mark-and-sweep, and V8's generational Young/Old heap spaces",
    "Use WeakMap, WeakSet, WeakRef, and FinalizationRegistry appropriately",
    "Identify and fix the four classic JavaScript memory leak patterns",
    "Take and compare Chrome DevTools Heap Snapshots and Allocation Timelines",
  ],
  ids: [
    "m32-gc-algorithm",
    "m32-weakref",
    "m32-leak-patterns",
    "m32-devtools-memory",
    "m32-review",
    "m32-interview",
  ],
  notes: {
    "m32-gc-algorithm": "Reachability, mark-and-sweep, generational hypothesis and Orinoco incremental GC.",
    "m32-weakref": "WeakMap, WeakSet, WeakRef and FinalizationRegistry for non-retaining caches.",
    "m32-leak-patterns": "Detached DOM nodes, uncleaned listeners/timers, globals and closure retention.",
    "m32-devtools-memory": "Heap snapshots, Comparison view, Allocation Timelines and Retainers.",
    "m32-review": "WeakCache mini project, real-world SPA leak case and 15-question quiz.",
    "m32-interview": "Interview Q&A on GC algorithms, WeakRef and memory leak debugging.",
  },
  aside: [
    "Reachability, not reference counting",
    "Modern JS GCs trace reachability from roots (globalThis, stack frames, active closures)—so cyclic references { a -> b -> a } are collected cleanly once unreachable from any root.",
  ],
  takeaways: [
    "Most objects die young (Young Generation Scavenger); survivors move to Old Generation.",
    "WeakMap and WeakRef hold references without preventing garbage collection.",
    "Always clean up timers, listeners, and detached DOM references.",
  ],
  next: {
    id: "m32-gc-algorithm",
    title: "Mark-and-sweep and generational GC in V8",
    why: "Start by seeing how V8 allocates objects and reclaims unreachable memory.",
  },
});
