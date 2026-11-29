import { overview } from "./_kit.js";

export default overview({
  id: "m33-overview",
  module: 33,
  title: "Module 33: Advanced Scope, Closures and WeakRefs",
  subtitle: "Closure internals in V8, deopt triggers, WeakRef caching patterns and async closure safety.",
  intro:
    "Closures are everywhere in JavaScript—callbacks, React hooks, event handlers, and module factories. At an advanced level, you need to know how V8 allocates closure Contexts, why dynamic features like eval disable static scope analysis, how to combine WeakMap/WeakRef for leak-free memoisation, and how to avoid stale async closure captures.",
  fits:
    "Connects Module 31 ([[Environment]] & V8) and Module 32 (WeakRef & Memory) into practical production patterns.",
  objectives: [
    "Explain V8 Context allocation, shared closure Contexts, and eval() deoptimisation",
    "Build WeakMap + WeakRef + FinalizationRegistry memoisation caches",
    "Prevent stale state captures in async closures and inject dependencies cleanly",
  ],
  ids: [
    "m33-closure-internals",
    "m33-weakref-caching",
    "m33-async-closures",
    "m33-review",
    "m33-interview",
  ],
  notes: {
    "m33-closure-internals": "V8 Context objects, shared sibling closure retention and eval penalties.",
    "m33-weakref-caching": "WeakMap+WeakRef caching, FinalizationRegistry cleanup and weak observables.",
    "m33-async-closures": "WeakMap memoisation, stale async closure traps and closure DI.",
    "m33-review": "AdvancedMemoiser mini project, real-world async stale-closure case and 15-question quiz.",
    "m33-interview": "Interview Q&A on closure internals, WeakRef caching and async closure safety.",
  },
  aside: [
    "Watch out for stale async state",
    "A closure created before an async await captures the variable binding at that moment—or reads a mutated outer binding later. Decide explicitly which one you want.",
  ],
  takeaways: [
    "Direct eval() prevents the parser from knowing which outer variables are unused, forcing full Context retention.",
    "WeakMap memoises object-keyed computations without leaking memory.",
    "Prefer explicit parameters or version/AbortSignal checks to prevent stale async closure bugs.",
  ],
  next: {
    id: "m33-closure-internals",
    title: "Closure internals in V8 and deoptimisation",
    why: "Start by seeing how V8 allocates closure Contexts and when dynamic scope breaks optimization.",
  },
});
